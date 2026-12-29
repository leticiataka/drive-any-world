// What the buttons of "Under the hood" change on the same car. Sources: docs/pesquisa/fisica-dos-motores.md
import test from 'node:test';
import assert from 'node:assert/strict';
import { ENGINES, FUELS, GEARBOXES, perLiter } from '../js/powertrain.js';
import {
  DEFAULTS, atRest, bestGear, changed, economy, effects, evaluate, forces, maxPush, mostTorque, rpmAt, runAt, shiftGears, sprint, topSpeed, underHood,
} from '../js/physics.js';

const car = (changes = {}) => ({ ...DEFAULTS, ...changes });
const near = (value, expected, tolerance, label) =>
  assert.ok(Math.abs(value - expected) <= tolerance, `${label}: got ${value}, expected ${expected} ± ${tolerance}`);
const SITE = ['1.0', '1.6', '2.0', '1.0 turbo', 'diesel 1.6'], BOXES = ['manual', 'automatic 6', 'dual clutch', 'cvt'];
const holding = (kmh, s) => evaluate({ mode: 'hold', v: kmh / 3.6, pedal: 0, braking: false }, s);
/** Drives with the foot still for some seconds. `look` sees every step. */
function press(s, pedal, seconds, look = () => {}, start = {}) {
  const drive = { mode: 'pedal', v: 0, pedal, braking: false, ...atRest(), ...start }, dt = 0.02;
  for (let t = 0; t < seconds; t += dt) {
    shiftGears(drive, s, dt);
    const now = evaluate(drive, s, { fuel: false });
    look(drive, now, t);
    drive.v = Math.max(0, drive.v + now.accel * dt);
  }
  return drive;
}

/* ---------- engines and fuels ---------- */
test('at 100 km/h each engine turns and drinks as the research report says', () => {
  const report = { '1.0': [3112, 21.4], '1.6': [2829, 19.3], '2.0': [2603, 18.7], '1.0 turbo': [2546, 22.2], 'diesel 1.6': [1981, 24.8] };
  for (const [engine, [rpm, kmPerL]] of Object.entries(report)) {
    near(holding(100, car({ engine })).rpm, rpm, 2, `${engine}, rpm`);
    near(economy(100, car({ engine })), kmPerL, 0.1, `${engine}, km/L`);
  }
});

test('ethanol takes the car two thirds as far, and gives a little more push', () => {
  near(economy(100, car({ fuel: 'e100' })) / economy(100, car()), 0.66, 0.01, 'distance on one liter');
  assert.ok(maxPush(20, car({ fuel: 'e100' })) > 1.03 * maxPush(20, car()));
  assert.ok(economy(100, car({ fuel: 'e30' })) < economy(100, car()));
});

test('the diesel engine ignores the gasoline pumps', () => {
  assert.equal(economy(100, car({ engine: 'diesel 1.6', fuel: 'e100' })), economy(100, car({ engine: 'diesel 1.6' })));
  assert.equal(underHood(car({ engine: 'diesel 1.6' })).joules, perLiter(FUELS.diesel));
});

test('a turbo engine suffers less in thin air', () => {
  const slower = (engine) => sprint(100, car({ engine, altitude: 2600 })) / sprint(100, car({ engine }));
  near(slower('1.6'), 1.33, 0.03, '1.6'); // the report says 34% and 24%
  near(slower('1.0 turbo'), 1.23, 0.03, '1.0 turbo');
});

test('what the page says about longer gears is true at any speed of the road', () => {
  const extra = (kmh, changes) => economy(kmh, car()) / economy(kmh, car(changes)) - 1; // fuel against the standard car
  const long = { 'automatic 6': 2.25, 'dual clutch': 2.48, cvt: 2.28 }; // the longest gear. The manual has 3.2
  for (const kmh of [60, 80, 100, 120]) {
    for (const [gearbox, ratio] of Object.entries(long)) // with the gears of the manual, no other gearbox saves anything
      assert.ok(extra(kmh, { gearbox, gearing: 3.2 / ratio }) > 0, `${gearbox} at ${kmh} km/h`);
    for (const [engine, back] of [['1.0 turbo', 1 / 0.9], ['diesel 1.6', 1 / 0.7]]) { // these two save less, but still do
      const own = extra(kmh, { engine }), same = extra(kmh, { engine, gearing: back });
      assert.ok(own < same && same < 0, `${engine} at ${kmh} km/h: ${own.toFixed(3)} and ${same.toFixed(3)}`);
    }
  }
});

/* ---------- gearboxes ---------- */
test('longer gears save fuel at a steady speed, shorter ones cost it', () => {
  const at = [0.75, 0.85, 1, 1.1, 1.2].map((gearing) => economy(100, car({ gearing })));
  assert.ok(at.every((value, i) => i === 0 || value < at[i - 1]), at.join(' '));
  near(holding(100, car({ gearing: 0.75 })).rpm, 0.75 * 2829, 2, 'rpm');
});

test('a CVT finds the revs that burn least', () => {
  for (const engine of ['1.6', '1.0 turbo', 'diesel 1.6']) for (const [kmh, slope] of [[60, 0], [100, 0], [60, 5], [40, 10], [100, 5]]) {
    const s = car({ engine, gearbox: 'cvt', slope }), v = kmh / 3.6, force = forces(v, s).total, hood = underHood(s);
    let least = Infinity;
    for (let rpm = 1200; rpm <= hood.engine.redline; rpm += 10) {
      const ratio = (rpm * Math.PI * 0.3) / 30 / v, drag = GEARBOXES.cvt.drag * (0.5 + rpm / 4000);
      const torque = drag + (force * 0.3) / ratio / (1 - GEARBOXES.cvt.share);
      if (ratio >= hood.range[1] && ratio <= hood.range[0] && torque <= mostTorque(rpm, hood)) least = Math.min(least, runAt(rpm, torque, hood).fuel);
    }
    assert.ok(bestGear(v, force, s).fuel < 1.005 * least, `${engine} at ${kmh} km/h, slope ${slope}%`);
  }
});

test('looking for the best ratio of a CVT once per frame, as the page does, is as good as at every step', () => {
  const toSpeed = (s, pedal, every) => { // seconds from 0 to 80 km/h. `every`: steps of 0.01 s between two looks at the whole engine
    const drive = { mode: 'pedal', v: 0, pedal, braking: false, ...atRest() };
    for (let i = 0; i < 9000; i++) {
      if (i % every === 0) drive.ratio = evaluate(drive, s).engine?.ratio ?? null;
      if (drive.v * 3.6 >= 80) return i / 100;
      shiftGears(drive, s, 0.01);
      drive.v = Math.max(0, drive.v + evaluate(drive, s, { fuel: false }).accel * 0.01);
    }
    return Infinity;
  };
  for (const engine of ['1.6', '1.0 turbo', 'diesel 1.6']) for (const pedal of [40, 100]) {
    const s = car({ engine, gearbox: 'cvt' }), exact = toSpeed(s, pedal, 1);
    for (const every of [8, 33]) near(toSpeed(s, pedal, every) / exact, 1, 0.02, `${engine}, pedal ${pedal}%, every ${every} steps`);
  }
});

test('the manual loses 1.2 s of push at every shift', () => {
  const pauses = [];
  let since = null;
  press(car(), 100, 14, (drive, now, t) => {
    if (now.state === 'shifting' && since === null) since = t;
    if (now.state !== 'shifting' && since !== null) {
      pauses.push(t - since);
      since = null;
    }
    if (now.state === 'shifting') assert.equal(now.push, 0);
  });
  assert.equal(pauses.length, 2); // 1st to 2nd to 3rd before 100 km/h
  for (const pause of pauses) near(pause, 1.2, 0.03, 'pause');
  assert.ok(sprint(100, car({ gearbox: 'dual clutch' })) < sprint(100, car()) - 2.4);
});

test('the gearbox makes up its mind', () => {
  for (const engine of SITE) for (const gearbox of ['manual', 'automatic 6', 'dual clutch']) for (const slope of [0, 5, 12]) for (const pedal of [15, 25, 40, 80]) {
    let down = 0, before = 0;
    press(car({ engine, gearbox, slope }), pedal, 90, (drive, now, t) => {
      if (t > 30 && drive.gear < before) down++;
      before = drive.gear;
    });
    assert.ok(down < 2, `${engine}, ${gearbox}, slope ${slope}%, pedal ${pedal}%: ${down} shifts down with the foot still`);
  }
});

test('a light foot shifts early and a heavy one near the redline', () => {
  const first = (pedal) => {
    let rpm = 0;
    press(car({ gearbox: 'automatic 6' }), pedal, 30, (drive) => {
      if (drive.gear === 1 && !rpm) rpm = rpmAt(drive.v, 0, car({ gearbox: 'automatic 6' }));
    });
    return rpm;
  };
  assert.ok(first(30) < 2600, `light: ${first(30)}`);
  near(first(100), 5900, 60, 'floored');
});

/* ---------- pedal ---------- */
test('the turbo makes you wait, a plain engine does not', () => {
  const after = (engine, seconds) => evaluate({ mode: 'pedal', v: 25 / 3.6, pedal: 100, braking: false, ...atRest(), ...press2(engine, seconds) }, car({ engine }));
  function press2(engine, seconds) { // the pressure builds while the speed stays
    const drive = { mode: 'pedal', v: 25 / 3.6, pedal: 100, braking: false, ...atRest(), gear: 1 }, s = car({ engine, gear: 2 });
    for (let t = 0; t < seconds; t += 0.01) shiftGears(drive, s, 0.01);
    return { gear: drive.gear, boost: drive.boost };
  }
  assert.ok(after('1.0 turbo', 0.1).asked < 0.75 * after('1.0 turbo', 6).asked);
  assert.equal(after('1.0 turbo', 0.1).state, 'spooling');
  near(after('1.6', 0.1).asked / after('1.6', 6).asked, 1, 1e-9, '1.6');
});

test('the injectors close one second after the foot lifts, and open again near idle', () => {
  const lifted = (seconds, v, gear) => evaluate({ mode: 'pedal', v, pedal: 0, braking: false, ...atRest(), gear, lifted: seconds }, car());
  assert.ok(!lifted(0.5, 20, 3).fuelCut && lifted(0.5, 20, 3).fuel > 0);
  assert.ok(lifted(1.1, 20, 3).fuelCut && lifted(1.1, 20, 3).fuel === 0);
  assert.ok(!lifted(5, (1390 * Math.PI * 0.3) / 30 / 4, 3).fuelCut, 'below 1,400 rpm');
  assert.ok(lifted(5, 20, 3).push < -250, 'the engine holds the car back');
});

test('speeding up burns 6% more than the same power held steady', () => {
  const now = evaluate({ mode: 'pedal', v: 20, pedal: 60, braking: false, ...atRest(), gear: 3 }, car());
  const steady = runAt(now.engine.rpm, now.engine.power / ((now.engine.rpm * Math.PI) / 30), underHood(car()));
  assert.ok(now.accel > 0.15);
  near(now.fuel / steady.fuel, 1.06, 1e-6, 'extra fuel');
});

test('the traction formula of the page adds up: pedal × best − what spins the engine', () => {
  const now = evaluate({ mode: 'pedal', v: 12, pedal: 40, braking: false, ...atRest(), gear: 1 }, car());
  near(0.4 * now.limit - now.spin * now.accel, now.push, 1e-6, 'traction');
  near(now.accel * now.f.inertia, now.push - now.f.total, 1e-6, 'Newton');
  assert.ok(now.spin > 80, 'in 2nd gear the engine weighs like 90 kg more');
});

test('no engine spins past its redline', () => {
  for (const engine of SITE) for (const gearbox of BOXES) {
    let most = 0;
    press(car({ engine, gearbox, world: 'moon', allWheel: true }), 100, 250, (drive, now) => (most = Math.max(most, now.rpm ?? 0)));
    const s = car({ engine, gearbox, world: 'moon', allWheel: true }), last = press(s, 100, 250), now = evaluate(last, s);
    assert.ok(now.rpm <= ENGINES[engine].redline * 1.005, `${engine}, ${gearbox}: ${now.rpm}`);
  }
});

/* ---------- the receipt ---------- */
test('every choice under the hood goes on the receipt, and only what this car has', () => {
  const keys = (changes) => effects(90, car(changes)).changes.map(({ key }) => key);
  assert.deepEqual(keys({ engine: '2.0', fuel: 'e100', gearbox: 'automatic 6', gearing: 0.9 }), ['engine', 'fuel', 'gearbox', 'gearing']);
  assert.deepEqual(keys({ engine: 'diesel 1.6', fuel: 'e100' }), ['engine']);
  assert.deepEqual(keys({ gearbox: 'cvt', gear: 3 }), ['gearbox']);
  assert.deepEqual(changed(car()), []);
});

test('the receipt is ready in less than 5 ms, even with everything changed', () => {
  const all = car({
    shape: 'suv', mass: 1800, slope: 1, headwind: 10, tirePsi: 28, allWheel: true, windows: true, airCon: true, roof: 'box', wing: 'gt',
    ground: 'rain', truck: 30, engine: '2.0', fuel: 'e100', gearbox: 'cvt', gearing: 0.9,
  });
  const times = [];
  for (let i = 0; i < 60; i++) {
    const s = { ...all, altitude: 50 + 50 * i }, start = performance.now(); // a new altitude each time: nothing remembered
    effects(90, s);
    times.push(performance.now() - start);
  }
  times.sort((a, b) => a - b);
  assert.ok(times[30] < 5, `typical ${times[30].toFixed(2)} ms`);
});

test('no gap and no absurd number in any combination', () => {
  for (const engine of SITE) for (const gearbox of BOXES) for (const gearing of [0.75, 1, 1.2]) for (const world of ['road', 'water', 'moon', 'venus']) {
    const s = car({ engine, gearbox, gearing, world }), top = topSpeed(s).kmh;
    for (let i = 1; i <= 10; i++) {
      const kmh = Math.max(2, (top * i) / 10), now = holding(kmh, s), where = `${engine}, ${gearbox}, ×${gearing}, ${world}, ${kmh.toFixed(0)} km/h`;
      assert.ok(now.possible && now.engine, where);
      assert.ok(now.load >= 0 && now.load <= 1 && now.engine.efficiency > 0.1 && now.engine.efficiency < 0.46, where);
      assert.ok(now.fuel > now.engine.power, where);
    }
  }
});
