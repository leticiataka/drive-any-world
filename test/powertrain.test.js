// Do the engines, gearboxes and motors match measured ones? docs/pesquisa/fisica-dos-motores.md tells the story.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  RPM, ENGINES, FUELS, GEARBOXES, HYBRIDS, LEAF_MOTOR, BATTERY, WARM, OILS,
  between, tune, perLiter, runEngine, fullTorque, engineBrake, torqueFor, spool, runElectric, hybridStep,
} from '../js/powertrain.js';
import { CITY, HIGHWAY, cityTest, highwayTest } from './drive-cycle.js';

const bench = JSON.parse(readFileSync(new URL('./bench.json', import.meta.url)));
const MPH = 0.44704, LBF = 4.44822, MPG = 0.425144; // MPG: km/L in one mile per US gallon
const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;
const near = (simulated, measured, share, what) =>
  assert.ok(Math.abs(simulated / measured - 1) <= share, `${what}: simulated ${simulated.toFixed(3)}, measured ${measured}, allowed ${share * 100}%`);

/* ---------- engines on the dynamometer ---------- */
// Geometry from the data sheets. `efficiency` is the only number tuned to each engine's own points.
const MEASURED = {
  ford16t: tune(ENGINES['1.0 turbo'], { cylinders: 4, bore: 79, stroke: 81.4, compression: 10.1, throttling: 0.76, torque: 0, efficiency: 0.38, fill: [[1000, 1.3], [1500, 1.8], [4500, 1.8]] }),
  honda15t: tune(ENGINES['1.0 turbo'], { cylinders: 4, bore: 73, stroke: 89.4, compression: 10.6, torque: 0, efficiency: 0.404, fill: [[1000, 1.3], [1500, 1.75], [5000, 1.75]] }),
  gm25: tune(ENGINES['2.0'], { bore: 88, stroke: 101, compression: 11.3, throttling: 0.5, rubbing: 0.9, efficiency: 0.403, fill: [[1000, 0.48], [1500, 0.57], [2000, 0.74], [2500, 0.88], [3000, 0.93], [4000, 0.98], [6000, 1.02]] }),
  mazda20: tune(ENGINES['2.0'], { bore: 83.5, stroke: 91.2, compression: 13, throttling: 0.45, rubbing: 0.8, efficiency: 0.401, fill: [[1000, 0.75], [1500, 0.85], [2000, 0.95], [4500, 1]] }),
  toyota25: tune(ENGINES['2.0'], { bore: 87.5, stroke: 103.4, compression: 13, throttling: 0.48, rubbing: 0.72, efficiency: 0.415, fill: [[1000, 0.72], [1500, 0.8], [2000, 0.92], [6000, 1]] }),
  bmw30d: tune(ENGINES['diesel 1.6'], { cylinders: 6, bore: 84, stroke: 90, compression: 16.5, torque: 560, power: 190e3, efficiency: 0.452 }),
};
const day = { celsius: 25, kPa: 98.5 }; // the test cell

for (const [key, engine] of Object.entries(MEASURED)) {
  const { name, lhv, points } = bench.engines[key];
  test(`${name}: fuel and exhaust heat follow the dynamometer`, () => {
    const fuel = { ...(engine.diesel ? FUELS.diesel : FUELS.e0), lhv: lhv * 1e6 };
    const fuelErrors = [], exhaustErrors = [];
    for (const [rpm, torque, grams, oil, exhaust] of points) {
      const run = runEngine(engine, rpm, torque * rpm * RPM, { fuel, day, heat: { ...WARM, oil } });
      fuelErrors.push(run.fuel / (grams * lhv * 1e3) - 1);
      if (exhaust !== null) exhaustErrors.push(run.flows.exhaust / run.fuel - exhaust);
    }
    const typical = mean(fuelErrors.map(Math.abs)), exhaust = mean(exhaustErrors.map(Math.abs));
    assert.ok(typical < 0.06, `typical fuel error ${(typical * 100).toFixed(1)}%`);
    assert.ok(exhaust < 0.04, `typical exhaust error ${(exhaust * 100).toFixed(1)} points`);
  });
}

test('an engine turned without fuel brakes as hard as the measured ones up to 4,000 rpm', () => {
  for (const key of ['honda15t', 'toyota25']) {
    for (const [rpm, bar] of bench.motored[key].filter(([rpm]) => rpm <= 4100)) {
      const simulated = (engineBrake(MEASURED[key], rpm, { day }) * 4 * Math.PI) / MEASURED[key].swept / 1e5;
      near(simulated, bar, 0.08, `${key} at ${rpm} rpm`);
    }
  }
});

/* ---------- the engines of the site ---------- */
test('every joule of fuel ends up somewhere, and no loss is negative', () => {
  for (const engine of Object.values(ENGINES)) {
    const fuel = engine.diesel ? FUELS.diesel : FUELS.e10;
    for (let rpm = engine.idle; rpm <= engine.redline; rpm += 250) {
      for (const load of [0, 0.1, 0.3, 0.6, 0.9, 0.999]) {
        const run = runEngine(engine, rpm, load * fullTorque(engine, rpm, { fuel }) * rpm * RPM, { fuel, extra: 400 });
        const total = Object.values(run.flows).reduce((a, b) => a + b, 0);
        assert.ok(Math.abs(total / run.fuel - 1) < 1e-9);
        for (const [flow, watts] of Object.entries(run.flows)) assert.ok(watts >= 0, `${engine.name} at ${rpm} rpm, load ${load}: ${flow} ${watts}`);
      }
    }
  }
});

test('torque and power match the catalog of engines like these', () => {
  const peak = (engine, fuel) => {
    let torque = 0, kW = 0;
    for (let rpm = 1000; rpm <= engine.redline; rpm += 50) {
      const t = fullTorque(engine, rpm, { fuel });
      torque = Math.max(torque, t);
      kW = Math.max(kW, (t * rpm * RPM) / 1000);
    }
    return { torque, kW };
  };
  const catalog = { '1.0': [94, 57], '1.6': [149, 85], '2.0': [184, 110], '1.0 turbo': [165, 80], 'diesel 1.6': [270, 85] };
  for (const [name, [torque, kW]] of Object.entries(catalog)) {
    const simulated = peak(ENGINES[name]);
    near(simulated.torque, torque, 0.03, `${name} torque`);
    near(simulated.kW, kW, 0.05, `${name} power`);
  }
  const gasoline = peak(ENGINES['1.6'], FUELS.e10), ethanol = peak(ENGINES['1.6'], FUELS.e100);
  assert.ok(ethanol.torque / gasoline.torque > 1.03 && ethanol.torque / gasoline.torque < 1.1, 'ethanol gives 3 to 10% more torque');
});

test('the best efficiency of each engine is one that has been measured in its class', () => {
  const limits = { '1.0': [0.36, 0.4], '1.6': [0.355, 0.39], '2.0': [0.355, 0.39], '1.0 turbo': [0.36, 0.395], atkinson: [0.39, 0.415], 'diesel 1.6': [0.37, 0.4] };
  for (const [name, [low, high]] of Object.entries(limits)) {
    const engine = ENGINES[name], fuel = engine.diesel ? FUELS.diesel : FUELS.e10;
    let best = 0;
    for (let rpm = 1250; rpm <= 4500; rpm += 125) {
      const full = fullTorque(engine, rpm, { fuel });
      for (let share = 0.2; share < 1; share += 0.04) best = Math.max(best, runEngine(engine, rpm, share * full * rpm * RPM, { fuel }).brake);
    }
    assert.ok(best > low && best < high, `${name}: ${(best * 100).toFixed(1)}%`);
  }
});

test('idling burns what the US Department of Energy measured on a 2.0: 0.61 L/h', () => {
  const run = runEngine(ENGINES['2.0'], ENGINES['2.0'].idle, 0, { extra: 230 / 0.55 });
  near(run.liters, 0.61, 0.1, 'idle');
});

test('a small turbo engine feels thin air less', () => {
  const high = { celsius: 10, kPa: 78 }; // about 2,200 m
  const kept = (name) => fullTorque(ENGINES[name], 3000, { day: high }) / fullTorque(ENGINES[name], 3000);
  assert.ok(kept('1.0 turbo') > kept('1.6') + 0.05);
  assert.ok(kept('1.6') > 0.75 && kept('1.6') < 0.85);
});

test('a turbo at 1,500 rpm needs about 1.5 s to reach 90% of its pressure', () => {
  let boost = 0, seconds = 0;
  while (boost < 0.9) {
    boost = spool(ENGINES['1.0 turbo'], boost, 1, 1500, 0.01);
    seconds += 0.01;
  }
  near(seconds, 1.5, 0.05, 'seconds');
});

/* ---------- real cars on the official US tests ---------- */
// EPA test car list, 2022: coast-down in pounds and mph, test mass in pounds, rpm at 100 km/h, km/L in the city and on the highway.
const car = (A, B, C, pounds, rpmAt100) => ({ A, B, C, mass: pounds * 0.4536, rpmAt100 });
const sixSpeeds = { ...GEARBOXES.manual, ratios: [13.36, 7.23, 4.68, 3.38, 2.68, 2.21] };
const civic20 = tune(ENGINES['2.0'], { bore: 81, stroke: 96.9, compression: 10.8 });
const civicTurbo = tune(MEASURED.honda15t, { efficiency: 0.408 });
const jettaTurbo = tune(MEASURED.honda15t, { bore: 74.5, stroke: 85.9, compression: 10.5, throttling: 0.6, efficiency: 0.408 });
const CARS = [
  ['Nissan Versa 1.6, manual', ENGINES['1.6'], GEARBOXES.manual, car(20.58, 0.1414, 0.01798, 2875, 3007), 15.4, 22.2, 3000],
  ['Nissan Versa 1.6, CVT', ENGINES['1.6'], GEARBOXES.cvt, car(22.86, 0.1943, 0.01573, 3000, 1560), 17.9, 24.9],
  ['Mitsubishi Mirage 1.2, manual', tune(ENGINES['1.0'], { bore: 75, stroke: 90, compression: 11 }), GEARBOXES.manual, car(15.716, 0.20026, 0.015038, 2375, 3144), 44.9 * MPG, 60.8 * MPG, 3000],
  ['Chevrolet Spark 1.4, manual', tune(ENGINES['1.6'], { bore: 74, stroke: 81.2, compression: 10.6 }), GEARBOXES.manual, car(17.11, 0.2972, 0.01646, 2500, 2784), 38.6 * MPG, 55.4 * MPG, 3000],
  ['Honda Civic 2.0, manual', civic20, sixSpeeds, car(23.56, 0.1214, 0.01777, 3250, 2386), 33.9 * MPG, 52.5 * MPG, 3000],
  ['Honda Civic 2.0, CVT', civic20, GEARBOXES.cvt, car(28.02, -0.1456, 0.01845, 3125, 1640), 41.5 * MPG, 59.5 * MPG],
  ['Honda Civic 1.5 turbo, manual', civicTurbo, sixSpeeds, car(25.28, 0.1298, 0.01746, 3250, 2529), 35.8 * MPG, 56.3 * MPG, 3000],
  ['Honda Civic 1.5 turbo, CVT', civicTurbo, GEARBOXES.cvt, car(35, -0.3559, 0.02137, 3250, 1640), 44.1 * MPG, 62.1 * MPG],
  ['Volkswagen Jetta 1.5 turbo, manual', jettaTurbo, sixSpeeds, car(16.28, 0.3039, 0.01577, 3250, 1721), 37.9 * MPG, 62.8 * MPG, 3000],
  ['Volkswagen Jetta 1.5 turbo, automatic', jettaTurbo, GEARBOXES['automatic 8'], car(20.65, 0.1358, 0.01644, 3250, 1765), 40.7 * MPG, 61.9 * MPG, 2000],
];
const results = CARS.map(([name, engine, box, body, city, highway, shift]) => {
  const top = (body.rpmAt100 * RPM * 0.3) / (100 / 3.6); // the tallest ratio of this car's CVT
  const gearbox = box.ratios ? box : { ...box, range: [14, top] };
  return { name, city, highway, cityRun: cityTest(engine, gearbox, body, { shift }), highwayRun: highwayTest(engine, gearbox, body) };
});

test('ten real cars get their measured economy', () => {
  for (const { name, city, highway, cityRun, highwayRun } of results) {
    near(highwayRun, highway, 0.085, `${name}, highway`);
    near(cityRun.kmPerLiter, city, 0.1, `${name}, city`);
  }
  const error = (get) => mean(results.map((r) => Math.abs(get(r))));
  assert.ok(error((r) => r.highwayRun / r.highway - 1) < 0.035, 'highway, typical error');
  assert.ok(error((r) => r.cityRun.kmPerLiter / r.city - 1) < 0.04, 'city, typical error');
});

test('the car this site is calibrated with stays within 2%', () => near(results[0].highwayRun, 22.2, 0.02, 'Versa, highway'));

test('a cold start costs as much extra fuel as in 592 EPA tests', () => {
  for (const { name, cityRun } of results) assert.ok(cityRun.cold > 0.08 && cityRun.cold < 0.17, `${name}: +${(cityRun.cold * 100).toFixed(1)}%`);
  near(results[0].cityRun.cold, 0.134, 0.15, 'Versa');
});

test('a flex car goes 66.5 to 70.5% as far on ethanol as on the gasoline of the Brazilian test', () => {
  const { 3: body } = CARS[0], distance = (fuel) => highwayTest(ENGINES['1.6'], GEARBOXES.manual, body, { fuel });
  const gasoline = distance(FUELS.e10) * (30e6 / perLiter(FUELS.e10)); // 22% ethanol, 30 MJ/L
  const ratio = distance(FUELS.e100) / gasoline;
  assert.ok(ratio > 0.665 && ratio < 0.705, ratio.toFixed(3));
});

/* ---------- electric and hybrid ---------- */
test('a Nissan Leaf takes from the wall what the Idaho laboratory measured', () => {
  const body = { mass: 1648, road: (v) => 141.9 + 1.153 * v + 0.395 * v * v };
  const motor = { ...LEAF_MOTOR, drag: 0, share: 0.02 }; // the coast-down already holds the drag of the rotor
  const battery = { ...BATTERY, kWh: 24 };
  const wall = (joules, meters) => joules / 3.6 / meters / BATTERY.charger; // Wh/km
  const drive = (speeds) => {
    let joules = 0, meters = 0;
    for (let t = 1; t < speeds.length; t++) {
      const v = (speeds[t] + speeds[t - 1]) / 2, accel = speeds[t] - speeds[t - 1];
      meters += v;
      joules += runElectric(motor, battery, v, v > 0.05 ? body.road(v) + body.mass * 1.04 * accel : 0).battery;
    }
    return wall(joules, meters);
  };
  near(drive(CITY), 125, 0.05, 'city');
  near(drive(HIGHWAY), 150, 0.05, 'highway');
  const steady = [[16, 83], [32, 91], [48, 104], [64, 123], [80, 147], [97, 177], [113, 214], [129, 247]];
  const errors = steady.map(([kmh, measured]) => wall(runElectric(motor, battery, kmh / 3.6, body.road(kmh / 3.6)).battery, kmh / 3.6) / measured - 1);
  assert.ok(mean(errors.map(Math.abs)) < 0.06);
});

test('a Corolla Hybrid gets its measured economy with a warm engine', () => {
  const body = { A: 15.891, B: 0.36102, C: 0.012344, mass: 1531 };
  for (const [speeds, measured] of [[CITY, 34.5], [HIGHWAY, 32.4]]) {
    const state = { wh: 0, on: false, since: 0 };
    let joules, meters, before;
    for (let lap = 0; lap < 2; lap++) { // the first lap settles the battery
      joules = meters = 0;
      before = state.wh;
      for (let t = 1; t < speeds.length; t++) {
        const v = (speeds[t] + speeds[t - 1]) / 2, accel = speeds[t] - speeds[t - 1], mph = v / MPH;
        meters += v;
        const kW = v > 0.05 ? (((body.A + body.B * mph + body.C * mph ** 2) * LBF + body.mass * 1.03 * accel) * v) / 1000 : 0;
        joules += hybridStep(state, HYBRIDS.split, kW, v, 1, { fuel: FUELS.e0 }).run?.fuel ?? 0;
      }
    }
    joules -= ((state.wh - before) * 3600) / (0.38 * 0.9 * 0.97); // fuel that went into, or came out of, the battery
    near(meters / 1000 / (joules / perLiter(FUELS.e0)), measured, 0.06, speeds === CITY ? 'city' : 'highway');
  }
});

/* ---------- gearboxes ---------- */
test('a gearbox keeps a fixed drag and a share of the load', () => {
  const box = GEARBOXES['automatic 6'];
  near(torqueFor(box, 5.38, 2000, 0), 7.3, 1e-9, 'no load');
  const force = (30 * 5.38 * (1 - box.share)) / 0.3;
  near(torqueFor(box, 5.38, 2000, force), 37.3, 1e-9, '30 N·m delivered');
});

test('between() reads tables and stops at their ends', () => {
  const table = [[1000, 1], [2000, 3]];
  assert.deepEqual([500, 1000, 1500, 2000, 9000].map((x) => between(table, x)), [1, 1, 2, 3, 3]);
  assert.ok(OILS['5W-30']);
});
