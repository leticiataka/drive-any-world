import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULTS, economy, evaluate, forces, sprint, topSpeed } from '../js/physics.js';
import { driveAvenue, DRIVERS } from '../js/trip.js';

const car = (changes = {}) => ({ ...DEFAULTS, ...changes });
const near = (value, expected, tolerance, label) =>
  assert.ok(Math.abs(value - expected) <= tolerance, `${label}: got ${value}, expected ${expected} ± ${tolerance}`);

test('steady-speed economy on the road stays where it was calibrated', () => {
  for (const [kmh, kmPerL] of [[43, 23.4], [60, 20.7], [80, 17.2], [90, 15.6], [100, 14.2], [120, 11.6]])
    near(economy(kmh, car()), kmPerL, 0.06, `${kmh} km/h`);
});

test('doubling the speed multiplies air drag by four', () => {
  near(forces(40, car()).drag / forces(20, car()).drag, 4, 1e-9, 'ratio');
});

test('at a steady speed traction equals everything against the car', () => {
  const now = evaluate({ mode: 'hold', v: 25, pedal: 0, braking: false }, car({ slope: 5, headwind: 30 }));
  assert.equal(now.state, 'steady');
  near(now.push, now.f.drag + now.f.rolling + now.f.slope, 1e-9, 'push');
});

test('top speeds', () => {
  near(topSpeed(car()).kmh, 189, 1, 'road');
  near(topSpeed(car({ world: 'moon' })).kmh, 212, 1, 'moon, limited by revs');
  near(topSpeed(car({ world: 'water' })).kmh, 10.7, 0.1, 'underwater');
});

test('underwater a heavier car is faster, because the tires need weight', () => {
  near(topSpeed(car({ world: 'water', mass: 3000 })).kmh, 14.9, 0.1, '3,000 kg');
});

test('a sealed car floats and loses all grip', () => {
  const f = forces(0, car({ world: 'water', sealed: true }));
  assert.ok(f.buoyancy > f.weight);
  assert.equal(f.normal, 0);
  assert.equal(f.grip, 0);
});

test('0 to 100 km/h: the Moon is slower than the road, and four driven wheels help', () => {
  near(sprint(100, car()), 11, 0.1, 'road');
  near(sprint(100, car({ world: 'moon' })), 34, 0.2, 'moon, front-wheel drive');
  near(sprint(100, car({ world: 'moon', allWheel: true })), 20.2, 0.2, 'moon, all-wheel drive');
});

test('the five drivers use the expected fuel', () => {
  const mL = DRIVERS.map((d) => driveAvenue(d.driver).mL);
  [175, 132, 77, 189, 195].forEach((expected, i) => near(mL[i], expected, 1, DRIVERS[i].name));
});

test('energy is conserved on the avenue', () => {
  for (const { name, driver } of DRIVERS) {
    const { traction, resistance, brakes, engineBraking } = driveAvenue(driver, 0.01).audit;
    near(traction / (resistance + brakes + engineBraking), 1, 0.01, name);
  }
});
