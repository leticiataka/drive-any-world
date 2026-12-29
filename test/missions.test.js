// Every mission has a solution that the controls of the page can reach.
import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULTS, economy, effects, evaluate, sprint, topSpeed } from '../js/physics.js';
import { DRIVERS, driveAvenue } from '../js/trip.js';
import { goals } from '../js/text.js';
import { useUS } from '../js/units.js';

const car = (changes = {}) => ({ ...DEFAULTS, ...changes });
const holding = (kmh, s) => evaluate({ mode: 'hold', v: kmh / 3.6, pedal: 0, braking: false }, s);

test('water: more weight or a better shape beats 14 km/h', () => {
  assert.ok(topSpeed(car({ world: 'water' })).kmh < goals.water);
  assert.ok(topSpeed(car({ world: 'water', mass: 3000 })).kmh > goals.water);
  assert.ok(topSpeed(car({ world: 'water', shape: 'teardrop' })).kmh > goals.water);
});

test('tie: one step of the speed slider makes the air and the tires equal', () => {
  const steps = [...Array(200).keys()].filter((kmh) => {
    const { drag, rolling } = holding(kmh + 1, car()).f;
    return Math.abs(drag / rolling - 1) < 0.03;
  });
  assert.ok(steps.length > 0);
});

test('moon: only with all four wheels does 0 to 100 km/h take less than 25 s', () => {
  assert.ok(sprint(100, car({ world: 'moon' })) > 25);
  assert.ok(sprint(100, car({ world: 'moon', allWheel: true })) < 25);
});

test('saver: a teardrop on hard tires gets there in both units, and neither does it alone', () => {
  for (const us of [false, true]) {
    useUS(us);
    const reaches = (changes) => economy(goals.saverSpeed, car(changes)) >= goals.saver() - 0.05;
    assert.ok(reaches({ shape: 'teardrop', tirePsi: 45 }), us ? 'mpg' : 'km/L');
    assert.ok(!reaches({}) && !reaches({ shape: 'teardrop' }) && !reaches({ tirePsi: 45 }), us ? 'mpg' : 'km/L');
  }
  useUS(false);
});

test('window: at one step of the speed slider open windows cost the same as the air conditioning', () => {
  const equal = [...Array(100).keys()].map((i) => i + 50).filter((kmh) => {
    const price = (key) => effects(kmh, car({ windows: true, airCon: true })).changes.find((change) => change.key === key).share;
    return price('windows') > 0.001 && Math.abs(price('windows') - price('airCon')) < 0.0025;
  });
  assert.ok(equal.length > 0 && equal.every((kmh) => kmh > 97 && kmh < 121), equal.join(' '));
});

test('ceiling: Formula 1 wings on Venus', () => {
  const { possible, f } = holding(26, car({ world: 'venus', wing: 'f1' }));
  assert.ok(possible && f.downforce > f.netWeight);
});

test('sand: soft tires reach 60 km/h, standard ones do not', () => {
  assert.ok(topSpeed(car({ ground: 'sand' })).kmh < goals.sand);
  assert.ok(topSpeed(car({ ground: 'sand', tirePsi: 18 })).kmh > goals.sand);
});

test('race: low revs and an early lift beat the eco driver', () => {
  const eco = driveAvenue(DRIVERS[1].driver).mL;
  assert.ok(driveAvenue(DRIVERS[0].driver).mL > eco);
  assert.ok(driveAvenue({ ...DRIVERS[0].driver, pedal: 0.8, shiftRpm: 1500, liftOff: 400 }).mL < 0.99 * eco);
});
