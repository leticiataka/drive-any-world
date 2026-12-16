// Does the engine match a real car? docs/calibration.md tells the story.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CAR, ENGINE, FUEL, burn, torqueAt } from '../js/physics.js';

const RPM = Math.PI / 30, MPH = 0.44704, LBF = 4.44822;
// US highway fuel economy test (EPA HWFET): speed in m/s, one sample per second.
const cycle = JSON.parse(readFileSync(new URL('./highway-cycle.json', import.meta.url)));
// 2022 Nissan Versa 1.6, 5-speed manual. EPA coast-down: force (lbf) = A + B·mph + C·mph².
const versa = { A: 20.58, B: 0.1414, C: 0.01798, mass: 1304, rpmAt100: 3007, measured: 22.2 };
const E0 = 32.05e6; // J per liter of the test gasoline, which has no ethanol

/** Fuel economy (km/L) of this engine in a real car over the official test, always in the best gear. */
function highwayTest(car) {
  const top = CAR.gears.at(-1);
  const stretch = car.rpmAt100 / (100 / 3.6 / CAR.wheelRadius * top / RPM);
  let fuel = 0, distance = 0;
  for (let i = 1; i < cycle.length; i++) {
    const v = (cycle[i] + cycle[i - 1]) / 2, accel = cycle[i] - cycle[i - 1], mph = v / MPH;
    distance += v;
    const force = (car.A + car.B * mph + car.C * mph ** 2) * LBF + car.mass * 1.04 * accel;
    const rpmIn = (gear) => ((v / CAR.wheelRadius) * gear * stretch) / RPM;
    if (v < 0.3 || (force <= 0 && rpmIn(top) < 1100)) {
      fuel += burn(0, ENGINE.idleRpm).fuel;
      continue;
    }
    if (force <= 0) continue; // coasting in gear: the injectors are closed
    const power = (force * v) / CAR.driveline;
    const options = CAR.gears
      .map((gear, i) => (i === 0 ? Math.max(rpmIn(gear), ENGINE.minRpm) : rpmIn(gear)))
      .filter((rpm) => rpm >= ENGINE.minRpm && rpm <= ENGINE.maxRpm && power <= torqueAt(rpm) * rpm * RPM)
      .map((rpm) => burn(power, rpm).fuel);
    fuel += Math.min(...options);
  }
  return distance / 1000 / (fuel / E0);
}

test('a real 1.6 gets its measured economy on the US highway test', () => {
  const simulated = highwayTest(versa);
  assert.ok(Math.abs(simulated / versa.measured - 1) < 0.02, `simulated ${simulated.toFixed(2)}, measured ${versa.measured} km/L`);
});

test('idle fuel use is close to what was measured on a 2.0, scaled to 1.6 liters', () => {
  const simulated = (burn(0, ENGINE.idleRpm).fuel / FUEL.energy) * 3600; // L/h
  const measured = 0.16 * 3.785 * (1.6 / 2); // 0.16 US gallons per hour
  assert.ok(Math.abs(simulated / measured - 1) < 0.15, `simulated ${simulated.toFixed(2)}, expected ${measured.toFixed(2)} L/h`);
});

test('peak efficiency is the one of an ordinary gasoline engine', () => {
  let peak = 0;
  for (let rpm = 1200; rpm <= 6000; rpm += 100)
    for (let torque = 10; torque <= ENGINE.torque; torque += 5) {
      const power = torque * rpm * RPM;
      peak = Math.max(peak, power / burn(power, rpm).fuel);
    }
  assert.ok(peak > 0.35 && peak < 0.38, `peak ${peak.toFixed(3)}`);
});
