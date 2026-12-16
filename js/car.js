// The car seen from the side, everything you can bolt on to it, and the truck ahead.
// Sizes are in the pixels of shapes.js and k is the drawing scale.
import { trace } from './shapes.js';
import { FULL, dot } from './landscape.js';

const OUTLINE = '#26215c';
const CARBON = '#2c3138';
const RED = '#e24b4a';

/** Height each load adds on top of the roof. */
export const LOAD_HEIGHT = { none: 0, rack: 7, box: 21, bikes: 40, tree: 32 };
/** How far each wing sticks out: [behind the car, ahead of it]. */
export const OVERHANG = { none: [0, 0], gt: [8, 0], f1: [24, 30] };

function shapeOf(c, points, k, fill, stroke, width = 1.6) {
  trace(c, points, k);
  c.fillStyle = fill;
  c.fill();
  if (!stroke) return;
  c.strokeStyle = stroke;
  c.lineWidth = width;
  c.stroke();
}
function rod(c, points, k, color, width) {
  trace(c, points, k, true);
  c.strokeStyle = color;
  c.lineWidth = width * k;
  c.stroke();
}
const shift = (points, dx, dy) => points.map(([x, y]) => [x + dx, y + dy]);

function wheel(c, x, y, r, angle, k) {
  c.save();
  c.translate(x, y);
  c.fillStyle = '#1d1f22';
  dot(c, 0, 0, r + 1.5 * k);
  c.rotate(angle);
  c.fillStyle = '#d4d6d9';
  dot(c, 0, 0, r * 0.56);
  c.strokeStyle = '#1d1f22';
  c.lineWidth = 2.2;
  for (let q = 0; q < 3; q++) {
    c.rotate(Math.PI / 3);
    c.beginPath();
    c.moveTo(-r * 0.56, 0);
    c.lineTo(r * 0.56, 0);
    c.stroke();
  }
  c.restore();
}

/* ---------- on the roof ---------- */
function drawLoad(c, k, shape, load) {
  if (load === 'none') return;
  const [x, y, half] = shape.roof;
  const at = (points) => shift(points, x, y);
  rod(c, at([[-half * 0.7, -2], [-half * 0.7, 6]]), k, CARBON, 3);
  rod(c, at([[half * 0.7, -2], [half * 0.7, 6]]), k, CARBON, 3);
  rod(c, at([[-half, 6], [half, 6]]), k, CARBON, 2.6);
  if (load === 'box') {
    shapeOf(c, at([[-half - 4, 8], [-half, 18], [-half + 8, 21], [half * 0.4, 21], [half + 5, 14], [half + 9, 8]]), k, '#4a515a', '#191c20');
    rod(c, at([[-half - 2, 12], [half + 6, 12]]), k, '#191c20', 1);
  }
  if (load === 'bikes') {
    bike(c, k, x + 5, y + 8, '#f2a600');
    bike(c, k, x - 4, y + 7, RED);
  }
  if (load === 'tree') {
    const front = half + 2, tip = -half - 20, steps = 6, top = [], bottom = [];
    for (let i = 0; i < steps; i++) { // jagged needles, thinner toward the tip, which points backward
      const t = i / steps, along = front + (tip - front) * t, next = front + (tip - front) * ((i + 0.62) / steps);
      top.push([along, 31 - 13 * t], [next, 23 - 8 * t]);
      bottom.push([along, 7 + 4 * t], [next, 11 + 3 * t]);
    }
    shapeOf(c, at([[front - 2, 15], [front + 11, 15], [front + 11, 20], [front - 2, 20]]), k, '#7a5638', '#3d2a1a', 1.2);
    shapeOf(c, at([...top, [tip, 15], ...bottom.reverse()]), k, '#2f8052', '#17452d');
    for (const strap of [-half * 0.45, half * 0.45]) rod(c, at([[strap, 6], [strap - 1, 25]]), k, '#f4d35e', 1.4);
  }
}

function bike(c, k, x, y, color) {
  const at = (points) => shift(points, x, y);
  c.strokeStyle = '#1d1f22';
  c.lineWidth = 1.8 * k;
  for (const hub of [-14, 14]) {
    c.beginPath();
    c.arc((x + hub) * k, -(y + 9) * k, 9 * k, 0, FULL);
    c.stroke();
  }
  rod(c, at([[-14, 9], [-2, 9], [9, 23], [-7, 23], [-14, 9]]), k, color, 2);
  rod(c, at([[-2, 9], [-8, 27]]), k, color, 2);
  rod(c, at([[14, 9], [8, 29], [13, 31]]), k, color, 2);
  rod(c, at([[-12, 27.5], [-4, 27.5]]), k, '#1d1f22', 2.6);
}

/* ---------- wings ---------- */
function drawWing(c, k, shape, wing) {
  const [x, bottom, top] = shape.wing;
  if (wing === 'gt') {
    rod(c, [[x - 4, bottom], [x - 4, top]], k, CARBON, 3);
    rod(c, [[x + 5, bottom + 4], [x + 5, top]], k, CARBON, 3);
    shapeOf(c, [[x - 20, top + 4], [x + 15, top], [x + 15, top - 3], [x - 20, top]], k, RED, CARBON);
    shapeOf(c, [[x - 23, top + 8], [x - 11, top + 7], [x - 11, top - 6], [x - 23, top - 5]], k, CARBON);
  }
  if (wing === 'f1') {
    const back = -shape.tail - 20, high = Math.max(top + 6, 78);
    rod(c, [[x - 6, bottom - 4], [back + 16, high - 22]], k, CARBON, 5);
    shapeOf(c, [[back, high + 4], [back + 34, high], [back + 34, high - 4], [back, high]], k, RED, CARBON);
    shapeOf(c, [[back - 2, high + 8], [back + 26, high + 6], [back + 26, high - 14], [back + 16, high - 30], [back + 2, high - 30]], k, CARBON, '#14171b');
    rod(c, [[back + 2, high - 6], [back + 24, high - 8]], k, RED, 3);
    shapeOf(c, [[58, 24], [80, 15], [98, 10], [98, 7], [60, 13]], k, CARBON, '#14171b'); // nose and front wing
    shapeOf(c, [[80, 9], [106, 7], [106, 4], [80, 5]], k, RED, CARBON);
    shapeOf(c, [[96, 17], [107, 14], [107, 3], [94, 3]], k, CARBON, '#14171b');
  }
}

/* ---------- inside and around the window ---------- */
/** Flies with the wind, hangs where there is none. blow: −1 to 1, how hard the fluid pushes backward. */
function drawScarf(c, k, shape, blow, clock) {
  const [hx, hy] = shape.driver;
  const angle = (blow * Math.PI) / 2, length = 21 + 19 * Math.abs(blow);
  const ripple = 1.6 + 2.6 * Math.min(1, Math.abs(blow) * 1.6);
  const points = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12, along = length * t, wave = ripple * t * Math.sin(7 * t - clock * 14 * Math.min(1, Math.abs(blow) * 4));
    points.push([hx - 3 - along * Math.sin(angle) + wave * Math.cos(angle), hy - 8 - along * Math.cos(angle) + wave * Math.sin(angle)]);
  }
  c.lineCap = 'round';
  rod(c, points, k, '#7d1f23', 6.4);
  rod(c, points, k, '#f0544f', 4.6);
}

function snowflake(c, k, x, y) {
  c.lineCap = 'round';
  for (let q = 0; q < 3; q++) {
    const a = (q * Math.PI) / 3;
    rod(c, [[x - 6 * Math.sin(a), y - 6 * Math.cos(a)], [x + 6 * Math.sin(a), y + 6 * Math.cos(a)]], k, '#dff3ff', 1.8);
  }
}

/* ---------- the car ---------- */
export function drawCar(c, k, shape, { s, liquid, helmet, spin, rearSpin, blow, clock }) {
  c.lineJoin = 'round';
  c.lineCap = 'butt';
  drawLoad(c, k, shape, s.roof);
  if (s.wing === 'f1') drawWing(c, k, shape, s.wing);
  c.lineWidth = 2;
  c.strokeStyle = OUTLINE;
  c.fillStyle = '#7f77dd';
  trace(c, shape.body, k);
  c.fill();
  c.save(); // darker sill
  c.clip();
  c.fillStyle = '#675fc9';
  c.fillRect(-110 * k, -26 * k, 220 * k, 26 * k);
  c.restore();
  trace(c, shape.body, k);
  c.stroke();

  for (const glass of shape.windows) {
    c.save();
    trace(c, glass, k);
    c.clip();
    c.fillStyle = s.windows ? '#3b3767' : '#d9ecf7';
    c.fillRect(-110 * k, -110 * k, 220 * k, 110 * k);
    if (s.windows) { // what is left of the glass, almost all the way down
      c.fillStyle = '#d9ecf7';
      c.fillRect(-110 * k, -(Math.min(...glass.map(([, y]) => y)) + 3) * k, 220 * k, 3 * k);
    }
    c.restore();
  }

  const [hx, hy] = shape.driver;
  c.save();
  trace(c, shape.windows[1], k);
  c.clip();
  c.fillStyle = '#f0997b';
  dot(c, hx * k, -hy * k, 6.5 * k);
  c.fillStyle = s.windows ? '#8f87e8' : OUTLINE; // cap and shirt, lighter against the dark cabin
  c.beginPath();
  c.arc(hx * k - k, -(hy + 2) * k, 6.5 * k, Math.PI, 0);
  c.fill();
  c.fillRect((hx - 9) * k, -(hy - 6) * k, 18 * k, 20 * k);
  if (helmet) {
    c.strokeStyle = '#fff';
    c.lineWidth = 2.5;
    c.beginPath();
    c.arc(hx * k, -hy * k, 9 * k, 0, FULL);
    c.stroke();
  }
  c.restore();

  c.strokeStyle = OUTLINE;
  c.lineWidth = 2;
  for (const glass of shape.windows) {
    trace(c, glass, k);
    c.stroke();
  }
  if (s.airCon) snowflake(c, k, hx + 4, 32);
  if (liquid) { // snorkel
    const top = shape.height;
    c.strokeStyle = '#f2a600';
    c.lineWidth = 4 * k;
    c.beginPath();
    c.moveTo((hx + 9) * k, -(hy - 2) * k);
    c.lineTo((hx + 9) * k, -(top + 14) * k);
    c.quadraticCurveTo((hx + 9) * k, -(top + 23) * k, (hx - 1) * k, -(top + 22) * k);
    c.stroke();
  }
  c.fillStyle = '#ffe08a';
  c.fillRect(70 * k, -shape.headlight * k, 5 * k, 7 * k);
  c.fillStyle = RED;
  c.fillRect(shape.taillight[0] * k, -shape.taillight[1] * k, 5 * k, 7 * k);
  if (s.wing === 'gt') drawWing(c, k, shape, s.wing);

  const r = shape.wheel * k;
  wheel(c, -46 * k, -r, r, rearSpin, k);
  wheel(c, 46 * k, -r, r, spin, k);
  if (s.windows) drawScarf(c, k, shape, blow, clock);
}

/* ---------- the truck ---------- */
/** Where the trailer's back doors are, in px from the middle of the car. Far distances are squeezed to fit. */
export const truckAt = (gap) => 96 + 330 * (1 - Math.exp(-gap / 26));

export function drawTruck(c, k, gap, road) {
  const x = truckAt(gap);
  c.lineJoin = 'round';
  shapeOf(c, [[x, 34], [x, 162], [x + 900, 162], [x + 900, 34]], k, '#e8ebee', '#2b3036', 2);
  c.fillStyle = 'rgba(40,48,56,.1)';
  for (let i = 1; i < 24; i++) c.fillRect((x + i * 36) * k, -160 * k, 2, 124 * k);
  for (let i = 0; i < 24; i++) { // reflective tape
    c.fillStyle = i % 2 ? '#f7f7f7' : RED;
    c.fillRect((x + 2 + i * 18) * k, -42 * k, 18 * k, 5 * k);
  }
  c.fillStyle = CARBON;
  c.fillRect((x + 3) * k, -34 * k, 900 * k, 8 * k);
  c.fillRect((x + 3) * k, -27 * k, 4 * k, 12 * k); // underrun bar
  c.fillRect((x + 1) * k, -19 * k, 10 * k, 5 * k);
  c.fillStyle = RED;
  c.fillRect((x - 1) * k, -56 * k, 5 * k, 11 * k);
  const r = 19 * k;
  for (const axle of [50, 96, 142]) wheel(c, (x + axle) * k, -r, r, road / r, k);
}
