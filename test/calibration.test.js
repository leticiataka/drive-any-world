// Does the car of the page match a real one? docs/calibration.md tells the story.
// The engines and gearboxes by themselves are checked in powertrain.test.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FUELS, RPM, fullTorque, perLiter, runEngine, spinningMass, torqueFor } from '../js/powertrain.js';
import { CAR, DEFAULTS, mostTorque, runAt, underHood } from '../js/physics.js';

const MPH = 0.44704, LBF = 4.44822, WHEEL = CAR.wheelRadius;
// US highway fuel economy test (EPA HWFET): speed in m/s, one sample per second.
const cycle = JSON.parse(readFileSync(new URL('./highway-cycle.json', import.meta.url)));
// 2022 Nissan Versa 1.6, 5-speed manual. EPA coast-down: force (lbf) = A + B·mph + C·mph².
const versa = { A: 20.58, B: 0.1414, C: 0.01798, mass: 1304, rpmAt100: 3007, measured: 22.2 };

/** Fuel economy (km/L) of the standard engine and gearbox of the page in a real car over the official test, always in the best gear. */
function highwayTest(car) {
  const hood = { ...underHood(DEFAULTS), fuel: FUELS.e0 }; // the test gasoline has no ethanol
  const stretch = car.rpmAt100 / (((100 / 3.6 / WHEEL) * hood.ratios.at(-1)) / RPM); // same gears, scaled to the rpm of this car
  let joules = 0, distance = 0, coasting = 0;
  for (let i = 1; i < cycle.length; i++) {
    const v = (cycle[i] + cycle[i - 1]) / 2, accel = cycle[i] - cycle[i - 1], mph = v / MPH;
    distance += v;
    const force = (car.A + car.B * mph + car.C * mph ** 2) * LBF + car.mass * CAR.rotating * accel;
    let least = Infinity;
    hood.ratios.forEach((gear, g) => {
      const ratio = gear * stretch, turning = ((v / WHEEL) * ratio) / RPM, rpm = g ? turning : Math.max(turning, CAR.slowestRpm);
      if (rpm < CAR.slowestRpm || rpm > hood.engine.redline) return;
      const push = force + (turning >= CAR.slowestRpm ? spinningMass(hood.engine, ratio, WHEEL) * accel : 0); // the engine speeds up too
      const torque = torqueFor(hood.box, ratio, rpm, push, WHEEL);
      if (push > 0 && torque <= mostTorque(rpm, hood)) least = Math.min(least, runAt(rpm, torque, hood).fuel);
    });
    const pushing = v >= 0.3 && force > 0 && least < Infinity;
    coasting = pushing || v < 0.3 ? 0 : coasting + 1;
    if (pushing) joules += least;
    else if (coasting <= 1) joules += runAt(hood.engine.idle, 0, hood).fuel; // the injectors close after a second
  }
  return distance / 1000 / (joules / perLiter(FUELS.e0));
}

test('a real 1.6 gets its measured economy on the US highway test', () => {
  const simulated = highwayTest(versa);
  assert.ok(Math.abs(simulated / versa.measured - 1) < 0.02, `simulated ${simulated.toFixed(2)}, measured ${versa.measured} km/L`);
});

test('idling burns what measured engines burn, scaled to 1.6 liters: 0.39 to 0.58 L/h', () => {
  const hood = underHood(DEFAULTS), liters = (runAt(hood.engine.idle, 0, hood).fuel / hood.joules) * 3600;
  assert.ok(liters > 0.39 && liters < 0.58, `${liters.toFixed(2)} L/h`);
});

test('peak efficiency is the one of an ordinary gasoline engine', () => {
  const { engine } = underHood(DEFAULTS);
  let peak = 0;
  for (let rpm = 1200; rpm <= engine.redline; rpm += 100)
    for (let share = 0.2; share < 1; share += 0.05) peak = Math.max(peak, runEngine(engine, rpm, share * fullTorque(engine, rpm) * rpm * RPM).brake);
  assert.ok(peak > 0.355 && peak < 0.39, `peak ${peak.toFixed(3)}`);
});
