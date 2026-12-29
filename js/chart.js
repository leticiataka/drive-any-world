// Force against speed: what holds the car back, what it can push, and where the two meet.
import { WORLDS } from './worlds.js';
import { forces, maxPush, topSpeed } from './physics.js';
import { FONT, colors, fit, isDark } from './theme.js';
import { num } from './num.js';
import { newtons } from './text.js';
import { speed, speedUnit, speedValue } from './units.js';
import { axisLabels } from './axis.js';

const LEFT = 58, RIGHT = 16, TOP = 14, BOTTOM = 32, POINTS = 160;

export function createChart(canvas, onPick) {
  let data = null, hover = null;

  /** Recompute the curves. Call it when a setting changes, not on every frame. */
  function update(s) {
    const { max } = WORLDS[s.world];
    const points = [];
    for (let i = 0; i <= POINTS; i++) {
      const kmh = (max * i) / POINTS;
      const f = forces(kmh / 3.6, s);
      points.push({
        kmh, drag: f.drag, ground: f.rolling + f.slope, total: f.total,
        able: f.normal > 0 ? Math.min(maxPush(kmh / 3.6, s), f.grip) : 0,
      });
    }
    const top = topSpeed(s);
    const wanted = Math.max(top && top.kmh > 0 ? top.force * 1.6 : points[64].total, points[93].able * 1.25, 200);
    const power = 10 ** Math.floor(Math.log10(wanted));
    const ceiling = [1, 1.2, 1.6, 2, 2.4, 3.2, 4, 6, 8, 10].map((n) => n * power).find((n) => n >= wanted * 0.98);
    const lowest = Math.min(0, ...points.map((p) => Math.min(p.ground, p.total)));
    data = { points, top, ceiling, floor: lowest < -1 ? -ceiling * 0.35 : 0, max, fluid: WORLDS[s.world].fluid };
  }

  function draw({ s, v, now }) {
    const [c, w, h] = fit(canvas);
    const color = colors();
    const paper = WORLDS[s.world].band[isDark() ? 1 : 0];
    const X = (kmh) => LEFT + ((w - LEFT - RIGHT) * kmh) / data.max;
    const Y = (force) => TOP + ((h - TOP - BOTTOM) * (data.ceiling - force)) / (data.ceiling - data.floor);
    const digits = data.max < 100 ? 1 : 0;
    c.clearRect(0, 0, w, h);
    c.font = `600 13px ${FONT}`;
    c.textBaseline = 'middle';
    c.lineWidth = 1;

    c.textAlign = 'right';
    for (let i = 0; i <= 4; i++) {
      const force = (data.ceiling * i) / 4;
      c.strokeStyle = i ? color.grid : color.axis;
      line(c, LEFT, Y(force), w - RIGHT, Y(force));
      c.fillStyle = color.soft;
      c.fillText(num(force) + (i === 4 ? ' N' : ''), LEFT - 8, Y(force) + 1);
    }
    const most = speedValue(data.max); // the axis has round numbers in the unit on screen
    const labels = axisLabels(most, (value) => X((value * data.max) / most), w, (text) => c.measureText(text).width,
      (value, last) => num(value) + (last ? ` ${speedUnit()}` : ''));
    c.textAlign = 'left';
    for (const { text, left } of labels) c.fillText(text, left, h - 12);

    c.save();
    c.beginPath();
    c.rect(LEFT, TOP - 4, w - LEFT - RIGHT + 6, h - TOP - BOTTOM + 8);
    c.clip();
    c.lineJoin = 'round';
    for (const [key, stroke, width, dash] of [
      ['able', color.traction, 2.5, [2, 5]],
      ['ground', color.rolling, 2.5, [13, 6]],
      ['drag', color.drag, 2.5, []],
      ['total', color.ink, 3, []],
    ]) {
      c.strokeStyle = stroke;
      c.lineWidth = width;
      c.setLineDash(dash);
      c.beginPath();
      for (const p of data.points) c.lineTo(X(p.kmh), Y(p[key]));
      c.stroke();
    }
    c.setLineDash([]);
    c.restore();

    const kmh = v * 3.6;
    if (kmh <= data.max * 1.001) {
      c.strokeStyle = color.axis;
      c.lineWidth = 1;
      line(c, X(kmh), TOP, X(kmh), h - BOTTOM);
      const { drag, total } = now.f;
      if (drag <= data.ceiling) marker(c, X(kmh), Y(Math.max(data.floor, drag)), color.drag, paper);
      if (total <= data.ceiling && total >= data.floor) marker(c, X(kmh), Y(total), color.ink, paper);
    }
    if (data.top && data.top.kmh > 0) {
      const x = X(data.top.kmh), y = Math.max(TOP + 4, Y(data.top.force));
      c.strokeStyle = color.ink;
      c.lineWidth = 2.5;
      c.beginPath();
      c.arc(x, y, 7, 0, 7);
      c.stroke();
      const beyond = data.top.kmh > data.max * 0.998; // faster than this chart goes
      const text = `top speed: ${beyond ? 'over ' : ''}${speed(data.top.kmh, digits)}`;
      const width = c.measureText(text).width;
      const left = x > w - 190 ? x - 14 - width : x + 16;
      const ty = Math.max(TOP + 10, y - 24);
      c.fillStyle = paper;
      c.beginPath();
      c.roundRect(left - 6, ty - 11, width + 12, 22, 6);
      c.fill();
      c.fillStyle = color.ink;
      c.textAlign = 'left';
      c.fillText(text, left, ty + 1);
    }
    if (hover !== null) {
      const p = data.points[Math.round((speedAtPixel(hover, w) / data.max) * POINTS)];
      const lines = [
        speed(p.kmh, digits), `${data.fluid}: ${newtons(p.drag)}`, `Tires and slope: ${newtons(p.ground)}`,
        `Total: ${newtons(p.total)}`, `Most the car can push: ${newtons(p.able)}`,
      ];
      const width = Math.max(...lines.map((l) => c.measureText(l).width)) + 20;
      const x = X(p.kmh);
      const left = x + 12 + width > w ? x - 12 - width : x + 12;
      c.strokeStyle = color.soft;
      c.lineWidth = 1;
      line(c, x, TOP, x, h - BOTTOM);
      c.fillStyle = color.ink;
      c.beginPath();
      c.roundRect(left, TOP, width, lines.length * 19 + 10, 8);
      c.fill();
      c.fillStyle = color.page;
      c.textAlign = 'left';
      lines.forEach((l, i) => c.fillText(l, left + 10, TOP + 16 + i * 19));
    }
  }

  const speedAtPixel = (x, w) => Math.max(0, Math.min(data.max, ((x - LEFT) / (w - LEFT - RIGHT)) * data.max));
  const pixel = (e) => e.clientX - canvas.getBoundingClientRect().left;
  const pick = (e) => {
    const step = data.max < 50 ? 2 : 1; // half km/h steps in the slow worlds
    onPick(Math.round(speedAtPixel(pixel(e), canvas.clientWidth) * step) / step);
  };
  canvas.style.touchAction = 'pan-y';
  canvas.style.cursor = 'crosshair';
  canvas.addEventListener('pointerdown', pick);
  canvas.addEventListener('pointermove', (e) => {
    hover = pixel(e);
    if (e.buttons) pick(e);
  });
  canvas.addEventListener('pointerleave', () => (hover = null));
  return { update, draw };
}

function line(c, x1, y1, x2, y2) {
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.stroke();
}

function marker(c, x, y, fill, ring) {
  for (const [color, r] of [[ring, 8], [fill, 5.5]]) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
  }
}
