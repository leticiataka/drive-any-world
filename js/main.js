// The lab: settings, controls, gauges and the animation loop.
import { WORLDS } from './worlds.js';
import { CAR, DEFAULTS, ENGINE, EVERYDAY, FUEL, effects, evaluate, speedAt } from './physics.js';
import { createScene } from './scene.js';
import { createChart } from './chart.js';
import { createRace, swatch } from './race.js';
import { createMissions } from './missions.js';
import { showReceipt } from './receipt.js';
import { lookOf, placeOf } from './landscape.js';
import { byId, isDark } from './theme.js';
import { num } from './num.js';
import { formula, gearName, goals, newtons, notes, situation } from './text.js';
import { consumption, distance, economy, isUS, mass, perHour, speed, useUS } from './units.js';

const HORSEPOWER = 745.7; // W
const REDLINE = speedAt(ENGINE.maxRpm, CAR.gears.length - 1); // m/s at top revs in the last gear
const NO_TRUCK = 101; // the right end of the truck slider

const s = { ...DEFAULTS }; // the car and the world
const drive = { mode: 'hold', target: 100, pedal: 40, v: 100 / 3.6, braking: false, pace: 5 };
const measured = { sprint: 0, sprintWorld: '', sprintPlace: '', stop: 0, stopFrom: 0, stopPlace: '' };
let sprintClock = null, stopping = null; // running stopwatch and tape measure
let chosen = 'drag', now = null;

const missions = createMissions({ onReset: () => (measured.sprint = 0) });
const scene = createScene(byId('scene'));
const chart = createChart(byId('chart'), (kmh) => {
  if (drive.mode !== 'hold') return;
  drive.target = kmh;
  syncSliders();
  refresh();
});
const race = createRace({ world: () => s.world, onBeatEco: () => missions.complete('race') });

/* ---------- time ---------- */
function advance(dt) {
  if (drive.mode === 'hold') {
    const goal = drive.target / 3.6;
    drive.v += (goal - drive.v) * Math.min(1, dt * 9);
    if (Math.abs(drive.v - goal) < 0.02) drive.v = goal;
    now = evaluate(drive, s);
    return;
  }
  const steps = Math.max(1, Math.ceil((dt * drive.pace) / 0.01));
  const h = (dt * drive.pace) / steps;
  for (let i = 0; i < steps; i++) {
    now = evaluate(drive, s);
    const before = drive.v;
    drive.v = Math.max(0, before + now.accel * h);
    if (drive.v > REDLINE && drive.v > before) drive.v = Math.max(before, REDLINE); // rev limiter
    stopwatch(h);
  }
  now = evaluate(drive, s);
}

function stopwatch(h) {
  if (drive.v < 0.05 && !drive.braking) sprintClock = 0;
  else if (sprintClock !== null) {
    sprintClock += h;
    if (drive.braking) sprintClock = null;
    else if (drive.v * 3.6 >= 100) {
      measured.sprint = sprintClock;
      measured.sprintWorld = s.world;
      measured.sprintPlace = placeOf(s);
      sprintClock = null;
    }
  }
  if (drive.braking && !stopping && drive.v > 2) stopping = { from: drive.v, distance: 0 };
  if (!stopping) return;
  stopping.distance += drive.v * h;
  if (drive.v < 0.05) {
    measured.stop = stopping.distance;
    measured.stopFrom = stopping.from * 3.6;
    measured.stopPlace = placeOf(s);
    stopping = null;
  } else if (!drive.braking) stopping = null;
}

/* ---------- gauges ---------- */
const set = (id, text) => { // touch the page only when something changed
  const el = byId(id);
  if (el.textContent !== text) el.textContent = text;
};

function gauges() {
  const { f, engine } = now;
  const world = WORLDS[s.world];
  const kmh = drive.v * 3.6;
  set('status', situation(now, drive.pedal));
  set('speed', speed(kmh, world.max < 100 ? 1 : 0));
  set('speed-note', engine ? `${gearName(engine.gear)}, ${num(Math.round(engine.rpm / 50) * 50)} rpm` : `${num(drive.v, 1)} m/s`);
  const against = f.drag + f.rolling + Math.max(0, f.slope);
  set('against', newtons(f.total));
  set('against-note', f.total < -0.5 ? 'pushing you along' : f.drag > 0.5 ? `${world.fluid.toLowerCase()}: ${num((100 * f.drag) / against)}% of it` : 'none of it from air');
  const watts = Math.max(0, now.possible ? now.push : f.total) * drive.v;
  set('power', `${num(watts / HORSEPOWER, watts < 100 * HORSEPOWER ? 1 : 0)} hp`);
  set('power-note', `${num(watts / 1000, 1)} kW${now.possible ? '' : ' needed'}`);
  const kmPerL = engine && kmh >= 3 && now.possible ? (drive.v * FUEL.energy) / now.fuel / 1000 : null;
  set('economy', !now.possible ? 'impossible' : kmPerL ? economy(kmPerL) : now.fuelCut ? 'zero' : '–');
  set('economy-note', !now.possible ? 'for this car' : kmPerL ? consumption(100 / kmPerL, kmPerL < 5 ? 0 : 1)
    : now.fuelCut ? 'fuel cut off' : engine ? perHour((now.fuel / FUEL.energy) * 3600) : 'stopped');

  const labels = {
    traction: `Traction ${newtons(now.push)}`, drag: `${world.fluid} ${newtons(f.drag)}`, rolling: `Tires ${newtons(f.rolling)}`,
    slope: `Slope ${newtons(f.slope)}`, grip: `Grip ${newtons(f.grip)}`, accel: `Acceleration ${num(now.accel, 1)} m/s²`, fuel: 'Fuel',
  };
  for (const button of byId('forces').children) {
    button.setAttribute('aria-pressed', button.dataset.value === chosen);
    button.lastElementChild.textContent = labels[button.dataset.value];
  }
  const pieces = formula(chosen, now, s, drive)
    .map(([sign, value, meaning]) => `<div>${sign ? `<i>${sign}</i>` : ''}<p><b>${value}</b><small>${meaning}</small></p></div>`)
    .join('');
  if (byId('formula').innerHTML !== pieces) byId('formula').innerHTML = pieces;

  energy(world);
  set('measured',
    [
      measured.sprint && `0 to ${speed(100)}: ${num(measured.sprint, 1)} s ${measured.sprintPlace}.`,
      measured.stop && `Braked from ${speed(measured.stopFrom)} to a stop in ${distance(measured.stop)} ${measured.stopPlace}.`,
    ].filter(Boolean).join(' ') || `Use the pedal: the page times 0 to ${speed(100)} and measures how far you take to stop.`);
  set('readout', !now.possible ? 'Impossible' : kmPerL ? economy(kmPerL) : speed(kmh));
  for (const id in notes) set(`note-${id}`, notes[id](s, drive.v, f));
  const costs = effects(kmh, s);
  showReceipt(costs, now, kmh, s);
  checkMissions(kmh, kmPerL, costs);
}

function energy(world) {
  const { f, engine, fuel } = now;
  let parts = [];
  if (engine && fuel > 0 && now.possible) {
    const wheels = now.push * drive.v;
    const share = (force) => Math.min(Math.max(0, force) * drive.v, wheels);
    parts = [
      ['Engine heat', fuel - engine.power - engine.losses, 'heat'],
      ['Engine friction', engine.losses - (s.airCon ? EVERYDAY.airCon : 0), 'friction'],
      ['Air conditioning', s.airCon ? EVERYDAY.airCon : 0, 'cooling'],
      ['Gearbox', Math.max(0, engine.power - wheels), 'gearbox'],
      [world.fluid, share(f.drag), 'drag'],
      ['Tires', share(f.rolling), 'rolling'],
      ['Slope', share(f.slope), 'slope'],
      ['Gaining speed', Math.max(0, now.accel * f.inertia * drive.v), 'car'],
    ].filter(([, watts]) => watts / fuel > 0.004);
    const total = parts.reduce((sum, [, watts]) => sum + watts, 0);
    parts = parts.map(([name, watts, color]) => [name, watts / total, color]);
  }
  byId('energy-bar').innerHTML = parts.length
    ? parts.map(([, share, color]) => `<span style="flex:${share.toFixed(4)} 1 0;background:var(--${color})"></span>`).join('')
    : '<span style="flex:1;background:var(--line)"></span>';
  byId('energy-legend').innerHTML = parts.length
    ? parts.map(([name, share, color]) => `<span><i class="dot" style="background:var(--${color})"></i>${name} ${num(share * 100, share < 0.0995 ? 1 : 0)}%</span>`).join('')
    : `<span>${now.possible ? 'No fuel is burning right now.' : 'The car can’t reach this speed.'}</span>`;
}

function checkMissions(kmh, kmPerL, { changes }) {
  const { f } = now;
  const holding = drive.mode === 'hold' && Math.abs(kmh - drive.target) < 0.05;
  const there = now.possible && (holding || drive.mode === 'pedal');
  const plain = s.world === 'road' && s.slope === 0 && s.headwind === 0 && now.possible;
  const price = (key) => changes.find((change) => change.key === key)?.share;
  if (s.world === 'water' && there && kmh >= goals.water) missions.complete('water');
  if (plain && holding && f.rolling > 0 && Math.abs(f.drag / f.rolling - 1) < 0.03) missions.complete('tie');
  if (measured.sprintWorld === 'moon' && measured.sprint > 0 && measured.sprint < 25) missions.complete('moon');
  if (plain && holding && kmh >= goals.saverSpeed - 0.1 && kmPerL >= goals.saver() - 0.05) missions.complete('saver');
  if (holding && price('windows') > 0.001 && Math.abs(price('windows') - price('airCon')) < 0.0025) missions.complete('window');
  if (there && f.netWeight > 0 && f.downforce > f.netWeight) missions.complete('ceiling');
  if (s.world === 'road' && s.ground === 'sand' && s.slope >= 0 && there && kmh >= goals.sand) missions.complete('sand');
}

/* ---------- controls ---------- */
const press = (group, value) => {
  for (const b of byId(group).querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.value === String(value));
};
const choose = (group, change) =>
  byId(group).addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (!button) return;
    press(group, button.dataset.value);
    change(button.dataset.value);
    refresh();
  });

function syncSliders() {
  const world = WORLDS[s.world];
  const hold = drive.mode === 'hold';
  const main = byId('in-main');
  main.step = hold && world.max < 50 ? 0.5 : 1;
  main.max = hold ? world.max : 100;
  main.value = hold ? drive.target : drive.pedal;
  const wind = byId('in-headwind');
  [wind.min, wind.max, wind.step] = world.liquid ? [-10, 10, 1] : [-80, 120, 5];
  wind.value = s.headwind;
  for (const key of ['slope', 'mass', 'tirePsi', 'altitude', 'depth']) byId(`in-${key}`).value = s[key];
  byId('in-truck').value = s.truck || NO_TRUCK;
}

/** Redo everything that depends on a setting: labels, colors and the chart's curves. */
function refresh() {
  const world = WORLDS[s.world];
  const hold = drive.mode === 'hold';
  byId('main-label').textContent = hold ? 'Speed' : 'Pedal';
  byId('out-main').textContent = hold ? speed(drive.target, (isUS() ? world.max < 100 : drive.target % 1) ? 1 : 0) : `${drive.pedal}%`;
  byId('out-slope').textContent = s.slope ? `${s.slope}%` : 'flat';
  byId('wind-label').textContent = world.liquid ? 'Current against you' : 'Headwind';
  byId('out-headwind').textContent = s.headwind ? `${speed(s.headwind)}${s.headwind < 0 ? ' (behind you)' : ''}` : 'none';
  byId('out-mass').textContent = mass(s.mass);
  byId('out-tirePsi').textContent = `${s.tirePsi} psi`;
  byId('out-truck').textContent = s.truck ? distance(s.truck) : 'none';
  byId('out-altitude').textContent = s.altitude ? distance(s.altitude) : 'sea level';
  byId('out-depth').textContent = distance(s.depth);
  byId('pedal-only').hidden = hold;
  for (const el of document.querySelectorAll('[data-only]')) el.hidden = el.dataset.only === 'road' ? s.world !== 'road' : !world.liquid;
  byId('chart-legend').innerHTML =
    swatch('ink', '', 'Everything against the car') + swatch('drag', '', world.fluid) +
    swatch('rolling', '10 4', 'Tires and slope') + swatch('traction', '2 3', 'Most the car can push');
  const page = document.documentElement.style;
  page.setProperty('--band-light', world.band[0]);
  page.setProperty('--band-dark', world.band[1]);
  byId('title').style.color = lookOf(s).title;
  chart.update(s);
}

choose('worlds', (id) => {
  const from = WORLDS[s.world], to = WORLDS[id];
  s.world = id;
  if (!!to.liquid !== !!from.liquid) s.headwind = 0;
  if (to.max < 100) drive.target = Math.min(drive.target, to.cruise);
  else if (from.max < 100) drive.target = to.cruise;
  if (drive.mode === 'hold') drive.v = to.max < 100 ? Math.min(drive.v, drive.target / 3.6) : from.max < 100 ? drive.target / 3.6 : drive.v;
  else drive.v = 0;
  sprintClock = drive.mode === 'pedal' ? 0 : null;
  stopping = null;
  syncSliders();
});
/** Fixed text in index.html that has a US version. */
function swapUnits() {
  for (const el of document.querySelectorAll('[data-us]')) {
    el.dataset.metric ??= el.textContent;
    el.textContent = isUS() ? el.dataset.us : el.dataset.metric;
  }
}
choose('units', (value) => {
  useUS(value === 'us');
  swapUnits();
  missions.render();
  race.changed();
});
choose('mode', (mode) => {
  drive.mode = mode;
  drive.v = mode === 'pedal' ? 0 : drive.target / 3.6;
  sprintClock = mode === 'pedal' ? 0 : null;
  stopping = null;
  syncSliders();
});
for (const key of ['shape', 'roof', 'wing', 'ground']) choose(key, (value) => (s[key] = value));
for (const key of ['allWheel', 'sealed', 'windows', 'airCon']) choose(key, (value) => (s[key] = value === 'true'));
choose('gear', (value) => (s.gear = +value));
byId('in-main').addEventListener('input', (e) => {
  drive[drive.mode === 'hold' ? 'target' : 'pedal'] = +e.target.value;
  refresh();
});
for (const key of ['slope', 'headwind', 'mass', 'tirePsi', 'truck', 'altitude', 'depth'])
  byId(`in-${key}`).addEventListener('input', (e) => {
    s[key] = key === 'truck' && +e.target.value === NO_TRUCK ? 0 : +e.target.value;
    refresh();
  });
byId('standard').addEventListener('click', () => {
  Object.assign(s, DEFAULTS, { world: s.world });
  for (const key of ['shape', 'allWheel', 'gear', 'sealed', 'windows', 'airCon', 'roof', 'wing', 'ground']) press(key, s[key]);
  syncSliders();
  refresh();
});
byId('time').addEventListener('click', () => {
  drive.pace = drive.pace === 1 ? 5 : drive.pace === 5 ? 20 : 1;
  byId('time').textContent = `Time ${drive.pace}×`;
});
const brake = byId('brake');
const hold = (on) => () => (drive.braking = on);
brake.addEventListener('pointerdown', hold(true));
for (const type of ['pointerup', 'pointerleave', 'pointercancel', 'blur', 'keyup']) brake.addEventListener(type, hold(false));
brake.addEventListener('contextmenu', (e) => e.preventDefault());
brake.addEventListener('keydown', (e) => {
  if (e.key !== ' ' && e.key !== 'Enter') return;
  drive.braking = true;
  e.preventDefault();
});
byId('forces').innerHTML = ['traction', 'drag', 'rolling', 'slope', 'grip', 'accel', 'fuel']
  .map((id, i) => `<button type="button" data-value="${id}" aria-pressed="false">${i < 4 ? `<i class="dot" style="background:var(--${id})"></i>` : ''}<span></span></button>`)
  .join('');
byId('forces').addEventListener('click', (e) => {
  const button = e.target.closest('button');
  if (!button) return;
  chosen = button.dataset.value;
  gauges();
});

/* ---------- loop ---------- */
const onScreen = {};
const watcher = new IntersectionObserver((entries) => {
  for (const entry of entries) onScreen[entry.target.id] = entry.isIntersecting;
});
watcher.observe(byId('scene'));
watcher.observe(byId('chart'));
let last = 0, sinceGauges = 1, look = '';

function frame(time) {
  const dt = Math.min(0.05, (time - (last || time)) / 1000);
  last = time;
  advance(dt);
  if (onScreen.scene !== false) scene.draw(dt, { s, v: drive.v, mode: drive.mode, now });
  if (onScreen.chart) chart.draw({ s, v: drive.v, now });
  sinceGauges += dt;
  if (sinceGauges > 0.08) {
    sinceGauges = 0;
    gauges();
    const current = `${isDark()} ${s.world}`;
    if (current !== look) { // new world or new theme: repaint what doesn't animate
      look = current;
      refresh();
      chart.draw({ s, v: drive.v, now });
      race.draw();
    }
  }
  race.tick(dt);
  requestAnimationFrame(frame);
}
press('units', isUS() ? 'us' : 'metric');
swapUnits();
syncSliders();
refresh();
advance(0);
gauges();
requestAnimationFrame(frame);
