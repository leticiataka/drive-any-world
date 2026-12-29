// Same street, five drivers: one strip per driver, speed against position.
import { AVENUE, DRIVERS, driveAvenue } from './trip.js';
import { SHAPES, trace } from './shapes.js';
import { WORLDS } from './worlds.js';
import { FONT, byId, colors, fit, isDark, still } from './theme.js';
import { num } from './num.js';
import { minutes, raceSummary } from './text.js';
import { distance, economy, speed, volume } from './units.js';

// phase: [dash, width, name, color]
const PHASES = {
  a: [[], 4, 'Speeding up', 'traction'],
  h: [[], 2.5, 'Holding speed', 'slope'],
  c: [[9, 5], 3.5, 'Foot off the pedal', 'rolling'],
  b: [[2.5, 3.5], 4, 'Braking', 'drag'],
};
const RED = '#dc3c3d';

export const swatch = (color, dash, name, width = 3) =>
  `<span><svg width="28" height="8" aria-hidden="true"><line x1="1" y1="4" x2="27" y2="4" stroke="var(--${color})" stroke-width="${width}" stroke-dasharray="${dash}"/></svg>${name}</span>`;

/** `world()` says which world is on screen: the strips sit on its color. `onBeatEco` fires when you win in gear. */
export function createRace({ world, onBeatEco }) {
  const you = DRIVERS[0].driver;
  const lanes = byId('lanes');
  const others = DRIVERS.slice(1).map((d) => driveAvenue(d.driver)); // only your driver changes
  let results = [], clock = 0, longest = 1, pace = 12, playing = false, visible = false;

  lanes.innerHTML = DRIVERS.map(
    (d, i) => `<div class="lane"><div><b>${d.name}</b><small id="about-${i}"></small></div>
      <div class="strip"><canvas id="strip-${i}" role="img" aria-label="${d.name}: speed along the avenue">${d.name}</canvas></div>
      <div class="result"><b id="fuel-${i}"></b><div class="bar" id="bar-${i}"></div><small id="detail-${i}"></small></div></div>`,
  ).join('');
  byId('race-legend').innerHTML =
    '<span>Line height: speed</span><span><i class="dot" style="background:#dc3c3d;border-radius:50%"></i>Red light</span>' +
    Object.values(PHASES).map(([dash, width, name, color]) => swatch(color, dash.join(' '), name, width)).join('') +
    '<span><i class="dot" style="background:var(--drag)"></i>On the bar: fuel turned into brake heat</span>';

  function compute() {
    results = [driveAvenue(you), ...others];
    longest = Math.max(...results.map((r) => r.time));
    const most = Math.max(...results.map((r) => r.mL));
    results.forEach((r, i) => {
      byId(`fuel-${i}`).textContent = volume(r.mL);
      byId(`detail-${i}`).textContent = `${economy(AVENUE.length / r.mL)}, ${minutes(r.time)}`;
      const part = (mL) => `${((mL / most) * 100).toFixed(1)}%`;
      byId(`bar-${i}`).innerHTML =
        `<span style="width:${part(r.brakeMl)};background:var(--drag)"></span><span style="width:${part(r.mL - r.brakeMl)};background:var(--${DRIVERS[i].you ? 'car' : 'heat'})"></span>`;
    });
    DRIVERS.forEach((d, i) => d.about && (byId(`about-${i}`).textContent = d.about({ distance, speed })));
    byId('about-0').textContent =
      `${Math.round(you.pedal * 100)}% pedal, shifts at ${num(you.shiftRpm)} rpm, ${you.liftOff ? `lifts off ${distance(you.liftOff)} early` : 'never lifts off early'}`;
    byId('race-message').textContent = raceSummary(results[0], results[1]);
    byId('out-pedal').textContent = `${Math.round(you.pedal * 100)}%`;
    byId('out-shiftRpm').textContent = `${num(you.shiftRpm)} rpm`;
    byId('out-cruise').textContent = speed(you.cruise);
    byId('out-liftOff').textContent = you.liftOff ? distance(you.liftOff) : 'not at all';
    if (results[0].mL < results[1].mL * 0.99 && you.coast === 'gear') onBeatEco();
  }

  function drawStrip(i) {
    const [c, w, h] = fit(byId(`strip-${i}`));
    const color = colors();
    const paper = WORLDS[world()].band[isDark() ? 1 : 0];
    const { samples } = results[i];
    const fastest = Math.max(66, you.cruise * 1.08);
    const X = (m) => 12 + ((w - 26) * m) / AVENUE.length;
    const Y = (kmh) => h - 11 - ((h - 48) * kmh) / fastest;
    c.clearRect(0, 0, w, h);
    c.font = `600 13px ${FONT}`;
    c.textBaseline = 'middle';
    c.lineJoin = 'round';

    c.strokeStyle = color.grid;
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(X(0), Y(0));
    c.lineTo(X(AVENUE.length), Y(0));
    for (const m of AVENUE.lights) {
      c.moveTo(X(m), Y(0));
      c.lineTo(X(m), 12);
    }
    c.stroke();
    c.fillStyle = RED;
    for (const m of AVENUE.lights) {
      c.beginPath();
      c.arc(X(m), 9, 4.5, 0, 7);
      c.fill();
    }
    c.strokeStyle = color.ghost; // the whole trip, faint
    c.lineWidth = 2;
    c.beginPath();
    for (const [, m, kmh] of samples) c.lineTo(X(m), Y(kmh));
    c.stroke();

    let end = samples.findIndex(([t]) => t > clock);
    if (end < 0) end = samples.length;
    for (let from = 1; from < end; ) { // the part already driven, colored by what the driver is doing
      const phase = samples[from][4];
      let to = from;
      while (to < end && samples[to][4] === phase) to++;
      if (PHASES[phase]) {
        const [dash, width, , key] = PHASES[phase];
        c.strokeStyle = color[key];
        c.lineWidth = width;
        c.setLineDash(dash);
        c.beginPath();
        for (let j = from - 1; j < to; j++) c.lineTo(X(samples[j][1]), Y(samples[j][2]));
        c.stroke();
      }
      from = to;
    }
    c.setLineDash([]);

    const [, m, kmh, mL] = samples[Math.max(0, end - 1)];
    const x = X(m), y = Y(kmh) - 6;
    c.fillStyle = paper;
    c.beginPath();
    c.roundRect(x - 15, y - 10, 30, 18, 5);
    c.fill();
    c.fillStyle = DRIVERS[i].you ? color.car : color.ink;
    c.save();
    c.translate(x, y + 6);
    c.scale(0.16, 0.16);
    trace(c, SHAPES.hatch.body, 1);
    c.fill();
    c.beginPath();
    c.arc(-46, -12, 15, 0, 7);
    c.arc(46, -12, 15, 0, 7);
    c.fill();
    c.restore();
    const text = volume(mL);
    const width = c.measureText(text).width;
    const left = Math.max(2, Math.min(w - width - 2, x - width / 2));
    c.fillStyle = paper;
    c.fillRect(left - 3, y - 27, width + 6, 16);
    c.fillStyle = color.ink;
    c.textAlign = 'left';
    c.fillText(text, left, y - 18);
  }

  function draw() {
    DRIVERS.forEach((_, i) => drawStrip(i));
    byId('out-clock').textContent = minutes(clock);
    byId('clock').value = (clock / longest) * 1000;
  }
  function toggle() {
    if (playing) {
      playing = false;
      byId('play').textContent = 'Continue';
      return;
    }
    if (clock >= longest) clock = 0;
    playing = true;
    byId('play').textContent = 'Pause';
  }
  /** Advance the race by dt real seconds. */
  function tick(dt) {
    if (!playing) return;
    clock = Math.min(longest, clock + dt * pace);
    if (clock >= longest) {
      playing = false;
      byId('play').textContent = 'Go again';
    }
    if (visible) draw();
  }
  function changed() {
    compute();
    clock = Math.min(clock, longest);
    draw();
  }

  byId('play').addEventListener('click', toggle);
  byId('pace').addEventListener('click', () => {
    pace = pace === 12 ? 30 : pace === 30 ? 4 : 12;
    byId('pace').textContent = `Time ${pace}×`;
  });
  byId('clock').addEventListener('input', (e) => {
    playing = false;
    byId('play').textContent = 'Continue';
    clock = (+e.target.value / 1000) * longest;
    draw();
  });
  for (const key of ['pedal', 'shiftRpm', 'cruise', 'liftOff'])
    byId(`in-${key}`).addEventListener('input', (e) => {
      you[key] = key === 'pedal' ? +e.target.value / 100 : +e.target.value;
      changed();
    });
  byId('coast').addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (!button) return;
    for (const b of byId('coast').querySelectorAll('button')) b.setAttribute('aria-pressed', b === button);
    you.coast = button.dataset.value;
    changed();
  });

  compute();
  if (still) {
    clock = longest;
    byId('play').textContent = 'Go again';
  }
  new ResizeObserver(draw).observe(lanes);
  new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (visible && clock === 0 && !playing && !still) toggle(); // starts by itself the first time you see it
    },
    { threshold: 0.2 },
  ).observe(lanes);
  return { tick, draw, changed };
}
