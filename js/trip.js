// The avenue: the same 2.4 km driven by different people. Pure simulation, no page.
import { burn, CAR, ENGINE, engineLosses, forces, DEFAULTS, FUEL, rpmAt, torqueAt } from './physics.js';

export const AVENUE = { length: 2400, lights: [700, 1500, 2400], wait: 4 }; // m, m, s
const INERTIA = CAR.rotating * DEFAULTS.mass;
const GRIP = forces(0, DEFAULTS).grip;
const IDLE = burn(0, ENGINE.idleRpm).fuel;
const CREEP = 20 / 3.6; // coasting never drops below this before the light
const resistance = (v) => forces(v, DEFAULTS).total;

/**
 * Drive the avenue. `driver` = {
 *   pedal (0 to 1), shiftRpm, cruise (km/h), liftOff (m before the light), brake (m/s²),
 *   coast: 'gear' | 'neutral' | 'off', glideTo (km/h, optional: pulse and glide) }
 * Returns the samples [time, position, km/h, mL so far, phase], the totals and the energy audit.
 * Phases: a accelerating, h holding, c coasting, b braking, s stopped.
 */
export function driveAvenue(driver, dt = 0.05) {
  const { lights, wait } = AVENUE;
  const cruise = driver.cruise / 3.6;
  const glideTo = (driver.glideTo || 0) / 3.6;
  const off = driver.coast === 'off';
  const top = CAR.gears.length - 1;
  const samples = [[0, 0, 0, 0, 'a']];
  const audit = { traction: 0, resistance: 0, brakes: 0, engineBraking: 0 };
  let x = 0, v = 0, t = 0, fuel = 0, gear = 0, next = 0, stopped = 0, gliding = false, phase = 'a', step = 0;

  while (next < lights.length && t < 900) {
    const distance = lights[next] - x;
    let accel = 0, burning = 0;
    if (stopped > 0) {
      stopped -= dt;
      phase = 's';
      burning = off ? 0 : IDLE;
      if (stopped <= 0) {
        next++;
        gear = 0;
        gliding = false;
      }
    } else {
      const needed = (v * v) / (2 * Math.max(distance, 0.01));
      const nearLight = distance <= driver.liftOff;
      if (v > 0.3 && needed >= driver.brake) {
        phase = 'b';
        accel = -needed;
        audit.brakes += Math.max(0, INERTIA * needed - resistance(v)) * v * dt;
        if (rpmAt(v, gear) < ENGINE.minRpm && gear > 0) gear--;
        burning = off || rpmAt(v, gear) > 1100 ? 0 : IDLE;
      } else if ((nearLight || gliding) && v > (nearLight ? CREEP : glideTo)) {
        phase = 'c';
        while (gear < top && rpmAt(v, gear + 1) >= ENGINE.minRpm) gear++;
        while (gear > 0 && rpmAt(v, gear) < ENGINE.minRpm) gear--;
        const rpm = rpmAt(v, gear);
        const engineBrake = driver.coast === 'gear' ? engineLosses(rpm, 0) / v : 0;
        accel = -(resistance(v) + engineBrake) / INERTIA;
        audit.engineBraking += engineBrake * v * dt;
        burning = off || (driver.coast === 'gear' && rpm > 1100) ? 0 : IDLE;
      } else {
        gliding = false;
        const target = nearLight ? CREEP : cruise;
        if (v < target - 0.02) {
          phase = 'a';
          while (gear < top && rpmAt(v, gear) > driver.shiftRpm && rpmAt(v, gear + 1) >= ENGINE.minRpm) gear++;
          const rpm = Math.max(rpmAt(v, gear), ENGINE.minRpm);
          const torque = driver.pedal * torqueAt(Math.min(rpm, ENGINE.maxRpm));
          const push = Math.min(((torque * CAR.gears[gear]) / CAR.wheelRadius) * CAR.driveline, GRIP);
          accel = (push - resistance(v)) / INERTIA;
          burning = burn((torque * rpm * Math.PI) / 30, rpm).fuel;
          if (v + accel * dt > target) accel = (target - v) / dt;
          if (glideTo && !nearLight && v + accel * dt >= target - 0.02) gliding = true;
        } else {
          phase = 'h';
          burning = Infinity;
          for (let g = 0; g <= top; g++) {
            const rpm = rpmAt(v, g);
            if (rpm < ENGINE.minRpm || rpm > ENGINE.maxRpm) continue;
            const b = burn((resistance(v) * v) / CAR.driveline, rpm).fuel;
            if (b < burning) [burning, gear] = [b, g];
          }
        }
        audit.traction += Math.max(0, accel * INERTIA + resistance(v)) * v * dt;
      }
      audit.resistance += resistance(v) * v * dt;
      v = Math.max(0, v + accel * dt);
      x += v * dt;
      if (lights[next] - x < 0.4 || (phase === 'b' && v < 0.15)) {
        x = lights[next];
        v = 0;
        stopped = next < lights.length - 1 ? wait : 0.01;
      }
    }
    t += dt;
    fuel += burning * dt;
    if (++step % 3 === 0 || stopped > 0 || v === 0) samples.push([t, x, v * 3.6, (fuel / FUEL.energy) * 1000, phase]);
  }
  return {
    samples, audit, time: t,
    mL: (fuel / FUEL.energy) * 1000,
    brakeMl: (audit.brakes / (ENGINE.indicated * CAR.driveline) / FUEL.energy) * 1000, // fuel that became brake heat
  };
}

export const DRIVERS = [
  { name: 'Your way', you: true, driver: { pedal: 0.5, shiftRpm: 3000, cruise: 60, liftOff: 75, brake: 2.5, coast: 'gear' } },
  { name: 'Eco driver', about: ({ distance }) => `80% pedal, shifts at 2,000 rpm, lifts off ${distance(300)} early`,
    driver: { pedal: 0.8, shiftRpm: 2000, cruise: 60, liftOff: 300, brake: 1.5, coast: 'gear' } },
  { name: 'Pulse and glide', about: ({ speed }) => `Up to ${speed(60)}, engine off, then glides as far as it can`,
    driver: { pedal: 0.8, shiftRpm: 2000, cruise: 60, glideTo: 40, liftOff: 400, brake: 1.5, coast: 'off' } },
  { name: 'Lead foot', about: () => 'Pedal to the floor, stretches every gear, brakes late',
    driver: { pedal: 1, shiftRpm: 5500, cruise: 60, liftOff: 0, brake: 4.5, coast: 'gear' } },
  { name: 'Feather foot', about: () => '25% pedal, shifts at 3,000 rpm, never lifts off early',
    driver: { pedal: 0.25, shiftRpm: 3000, cruise: 60, liftOff: 0, brake: 2, coast: 'gear' } },
];
