// Everyday choices against published tests. Sources: docs/everyday-numbers.md
import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULTS, aquaplaneSpeed, economy, effects, evaluate, forces, sprint, thinAir, topSpeed } from '../js/physics.js';

const car = (changes = {}) => ({ ...DEFAULTS, ...changes });
const between = (value, low, high, label) => assert.ok(value >= low && value <= high, `${label}: got ${value}, expected ${low} to ${high}`);
/** How much fuel economy (km/L) a change costs, in percent. */
const loss = (kmh, changes) => 100 * (1 - economy(kmh, car(changes)) / economy(kmh, car()));

test('open windows cost what Oak Ridge measured on a Corolla (4 to 8.5%)', () => {
  for (const kmh of [80, 97, 113, 129]) between(loss(kmh, { windows: true }), 4, 8.5, `${kmh} km/h`);
});

test('air conditioning adds about as much fuel as on a Kia Ceed', () => {
  const extra = (kmh) => 100 / economy(kmh, car({ airCon: true })) - 100 / economy(kmh, car());
  for (const [kmh, measured] of [[50, 1.13], [90, 0.5], [130, 0.2]]) between(extra(kmh), measured - 0.4, measured + 0.4, `${kmh} km/h`);
});

test('open windows become more expensive than the air conditioning between 97 and 121 km/h', () => {
  const windows = (kmh) => economy(kmh, car({ windows: true })), airCon = (kmh) => economy(kmh, car({ airCon: true }));
  assert.ok(windows(97) > airCon(97));
  assert.ok(windows(121) < airCon(121));
});

test('roof loads fall between the sedans and the SUVs that were tested', () => {
  between(loss(105, { roof: 'rack' }), 2, 11, 'empty rack');
  between(loss(97, { roof: 'box' }), 9, 22, 'cargo box, Oak Ridge');
  between(loss(105, { roof: 'box' }), 13, 19, 'cargo box, Consumer Reports');
  between(loss(105, { roof: 'bikes' }), 19, 28, 'two bikes');
  between(loss(105, { roof: 'tree' }), 25, 35, 'Christmas tree');
});

test('Formula 1 wings push down with more than 12,000 N at 50 m/s', () => {
  between(forces(50, car({ wing: 'f1' })).downforce, 12000, 13000, 'downforce');
});

test('a truck ahead saves more the closer you get', () => {
  const saved = [100, 30, 15, 6].map((truck) => -loss(90, { truck }));
  assert.ok(saved.every((value, i) => i === 0 || value > saved[i - 1]));
  between(saved[1], 4, 11, '30 m'); // the TV test that measured it found 11%
});

test('tires aquaplane at the speed NASA found', () => {
  between(aquaplaneSpeed(32) * 3.6, 94, 94.5, '32 psi');
  assert.ok(forces(30, car({ ground: 'rain' })).brakeGrip < 0.2 * forces(10, car({ ground: 'rain' })).brakeGrip);
});

test('thin air helps on the highway and hurts when speeding up', () => {
  between(thinAir(3640), 0.68, 0.71, 'La Paz');
  assert.ok(economy(100, car({ altitude: 3640 })) > economy(100, car()));
  assert.ok(sprint(100, car({ altitude: 3640 })) > 1.3 * sprint(100, car()));
});

test('on sand soft tires win, on the road hard ones do', () => {
  assert.ok(topSpeed(car({ ground: 'sand', tirePsi: 18 })).kmh > 60);
  assert.ok(topSpeed(car({ ground: 'sand' })).kmh < 60);
  assert.ok(economy(80, car({ tirePsi: 18 })) < economy(80, car()));
});

test('on the Moon the roof can carry a Christmas tree for free', () => {
  const { now, standard, changes } = effects(80, car({ world: 'moon', roof: 'tree', windows: true }));
  assert.equal(now, standard);
  assert.deepEqual(changes.map(({ key, share }) => [key, share]), [['windows', 0], ['roof', 0]]);
});

test('the receipt leaves out what this world does not have', () => {
  const { changes } = effects(20, car({ world: 'venus', ground: 'ice', truck: 5, altitude: 3000, sealed: true, mass: 1500 }));
  assert.deepEqual(changes.map(({ key }) => key), ['mass']);
});

test('racing wings make the flooded car faster, and F1 wings could hold it to the ceiling on Venus', () => {
  assert.ok(topSpeed(car({ world: 'water', wing: 'gt' })).kmh > topSpeed(car({ world: 'water' })).kmh);
  const now = evaluate({ mode: 'hold', v: 26 / 3.6, pedal: 0, braking: false }, car({ world: 'venus', wing: 'f1' }));
  assert.ok(now.possible && now.f.downforce > now.f.weight);
});
