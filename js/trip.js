// The avenue: the same 2.4 km driven by different people. Pure simulation, no page.
import { FUEL_CUT, forceFrom, spinningMass, torqueFor } from './powertrain.js';
import { CAR, DEFAULTS, bestGear, forces, heldBack, mostTorque, richer, rpmAt, runAt, underHood } from './physics.js';

export const AVENUE = { length: 2400, lights: [700, 1500, 2400], wait: 4 }; // m, m, s
const HOOD = underHood(DEFAULTS), { engine: ENGINE, box: BOX, ratios: RATIOS } = HOOD; // everyone drives the standard car
const { inertia: INERTIA, grip: GRIP } = forces(0, DEFAULTS);
const WHEEL = CAR.wheelRadius, SLOWEST = CAR.slowestRpm;
const IDLE = runAt(ENGINE.idle, 0, HOOD).fuel;
const KEPT = runAt(2000, 60, HOOD).efficiency * (1 - BOX.share); // of one more joule of fuel, what reaches the wheels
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
  const top = RATIOS.length - 1;
  const samples = [[0, 0, 0, 0, 'a']];
  const audit = { traction: 0, resistance: 0, brakes: 0, engineBraking: 0 };
  let x = 0, v = 0, t = 0, fuel = 0, gear = 0, next = 0, stopped = 0, gliding = false, phase = 'a', step = 0;
  let gap = 0, lifted = 0; // seconds of the shift still to go, seconds with the foot off
  let steady = { v: -1 }; // holding a speed burns the same at every instant, so it is worked out once
  const injected = (rpm) => (lifted >= FUEL_CUT.after && rpm > FUEL_CUT.manual ? 0 : IDLE);

  while (next < lights.length && t < 900) {
    const distance = lights[next] - x;
    let accel = 0, burning = 0, pressing = false;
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
        while (gear > 0 && rpmAt(v, gear) < SLOWEST) gear--;
        burning = off ? 0 : injected(rpmAt(v, gear));
      } else if ((nearLight || gliding) && v > (nearLight ? CREEP : glideTo)) {
        phase = 'c';
        while (gear < top && rpmAt(v, gear + 1) >= SLOWEST) gear++;
        while (gear > 0 && rpmAt(v, gear) < SLOWEST) gear--;
        const rpm = rpmAt(v, gear), inGear = driver.coast === 'gear';
        const held = inGear ? (heldBack(rpm, HOOD) * RATIOS[gear]) / WHEEL : 0;
        const spin = inGear ? spinningMass(ENGINE, RATIOS[gear], WHEEL) : 0;
        accel = -(resistance(v) + held) / (INERTIA + spin);
        audit.engineBraking += (-accel * INERTIA - resistance(v)) * v * dt; // what is left after the engine gives its spin back
        burning = off ? 0 : inGear ? injected(rpm) : IDLE;
      } else {
        gliding = false;
        pressing = true;
        const target = nearLight ? CREEP : cruise;
        if (gap <= 0 && v < target - 0.02) {
          const before = gear;
          while (gear < top && rpmAt(v, gear) > driver.shiftRpm && rpmAt(v, gear + 1) >= SLOWEST) gear++;
          if (gear > before && v > 1) gap = BOX.gap;
        }
        if (gap > 0) { // changing gear: the car rolls and nothing pushes it
          phase = 'a';
          gap -= dt;
          accel = -resistance(v) / INERTIA;
          burning = IDLE;
        } else if (v < target - 0.02) {
          phase = 'a';
          const turning = rpmAt(v, gear), rpm = Math.min(Math.max(turning, SLOWEST), ENGINE.redline);
          const force = driver.pedal * forceFrom(BOX, RATIOS[gear], rpm, mostTorque(rpm, HOOD), WHEEL);
          const spin = turning >= SLOWEST ? spinningMass(ENGINE, RATIOS[gear], WHEEL) : 0; // the engine speeds up too
          accel = Math.min((force - resistance(v)) / (INERTIA + spin), (GRIP - resistance(v)) / INERTIA);
          if (v + accel * dt > target) accel = (target - v) / dt;
          burning = runAt(rpm, torqueFor(BOX, RATIOS[gear], rpm, force, WHEEL), HOOD).fuel * richer(accel);
          if (glideTo && !nearLight && v + accel * dt >= target - 0.02) gliding = true;
        } else {
          phase = 'h';
          if (Math.abs(v - steady.v) > 1e-3) steady = { v, ...bestGear(v, resistance(v), DEFAULTS) };
          burning = steady.fuel;
          gear = steady.gear;
        }
        audit.traction += (accel * INERTIA + resistance(v)) * v * dt;
      }
      audit.resistance += resistance(v) * v * dt;
      v = Math.max(0, v + accel * dt);
      x += v * dt;
      if (lights[next] - x < 0.4 || (phase === 'b' && v < 0.15)) {
        x = lights[next];
        v = gap = 0;
        stopped = next < lights.length - 1 ? wait : 0.01;
      }
    }
    lifted = pressing ? 0 : lifted + dt;
    t += dt;
    fuel += burning * dt;
    if (++step % 3 === 0 || stopped > 0 || v === 0) samples.push([t, x, v * 3.6, (fuel / HOOD.joules) * 1000, phase]);
  }
  return {
    samples, audit, time: t,
    mL: (fuel / HOOD.joules) * 1000,
    brakeMl: (audit.brakes / KEPT / HOOD.joules) * 1000, // fuel that became brake heat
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
