// The big picture on top: landscape, car and force arrows.
import { WORLDS } from './worlds.js';
import { SHAPES, trace } from './shapes.js';
import { FONT, LIGHT, fit, isDark, noise, still, wrap } from './theme.js';
import { newtons, num } from './text.js';

const CASING = 'rgba(255,255,255,.95)'; // light outline so arrows read on any sky
const INK = '#17191c';
const OUTLINE = '#26215c';
const FULL = 7; // a bit more than 2π: a full circle for arc() and ellipse()

/* ---------- small drawing helpers ---------- */
function dot(c, x, y, r) {
  c.beginPath();
  c.arc(x, y, r, 0, FULL);
  c.fill();
}

function arrow(c, x, y, length, angle, color, width = 6) {
  if (length < 1) return;
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  const head = Math.min(width * 1.7, length);
  for (const [fill, o] of [[CASING, 1.7], [color, 0]]) {
    c.fillStyle = fill;
    c.beginPath();
    if (length > head) c.rect(-o, -width / 2 - o, length - head + o + 0.5, width + 2 * o);
    c.moveTo(length + o * 1.6, 0);
    c.lineTo(length - head - o, -width * 1.15 - o * 1.3);
    c.lineTo(length - head - o, width * 1.15 + o * 1.3);
    c.closePath();
    c.fill();
  }
  c.restore();
}

/** Text on a white pill. dir: 1 starts at x, -1 ends at x. Always kept inside the picture. */
function tag(c, x, y, text, dir, w) {
  c.font = `600 13px ${FONT}`;
  c.textBaseline = 'middle';
  c.textAlign = 'left';
  const width = c.measureText(text).width + 14;
  const left = Math.max(4, Math.min(w - width - 4, dir > 0 ? x : x - width));
  c.fillStyle = CASING;
  c.beginPath();
  c.roundRect(left, y - 11, width, 22, 6);
  c.fill();
  c.fillStyle = INK;
  c.fillText(text, left + 7, y + 1.5);
}

/* ---------- landscape ---------- */
function backdrop(c, w, h, horizon, id, look, road, clock) {
  const sky = c.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, look.sky[0]);
  sky.addColorStop(1, look.sky[1]);
  c.fillStyle = sky;
  c.fillRect(0, 0, w, h);

  if (id === 'moon') stars(c, w, horizon);
  if (id === 'mars') {
    c.fillStyle = '#fff3df';
    dot(c, w * 0.86, 64, 13);
  }
  if (id === 'road') clouds(c, w, horizon, road);
  if (id === 'venus') haze(c, w, road);
  if (id === 'water') sunbeams(c, w, horizon, clock);
  if (id === 'honey') honeycomb(c, w, road);

  const hill = (z, wave, height) =>
    id === 'mars' // flat-topped mesas
      ? height * Math.max(-0.5, Math.min(0.7, 1.9 * Math.sin(z / wave) + 0.5 * Math.sin(z / (wave * 0.37))))
      : height * (0.6 * Math.sin(z / wave) + 0.4 * Math.sin(z / (wave * 0.41) + 1.3));
  const ridge = (base, wave, height, parallax, color) => {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(0, h);
    for (let x = 0; x <= w + 8; x += 8) c.lineTo(x, base - hill(x + road * parallax, wave, height));
    c.lineTo(w + 8, h);
    c.fill();
  };
  ridge(horizon - 52, 150, 26, 0.07, look.far);
  if (id === 'water') fish(c, w, horizon, road, clock);
  ridge(horizon - 16, 95, 14, 0.22, look.near);
  if (id === 'road') trees(c, w, horizon, road, hill);
  if (id === 'water') seaweed(c, w, horizon, road, clock);
}

function stars(c, w, horizon) {
  c.fillStyle = '#fff';
  for (let i = 0; i < 90; i++) {
    c.globalAlpha = 0.35 + 0.65 * noise(i + 200);
    c.fillRect(noise(i) * w, noise(i + 90) * horizon * 0.85, 1.6, 1.6);
  }
  c.globalAlpha = 1;
  const x = w * 0.86, y = 70; // Earth, half in shadow
  c.fillStyle = '#3f8fd0';
  dot(c, x, y, 26);
  c.fillStyle = '#7bbf6a';
  c.beginPath();
  c.ellipse(x - 8, y - 6, 10, 7, 0.5, 0, FULL);
  c.ellipse(x + 9, y + 9, 8, 5, -0.4, 0, FULL);
  c.fill();
  c.fillStyle = 'rgba(7,8,11,.55)';
  c.beginPath();
  c.arc(x, y, 26, -0.9, 2.2);
  c.arc(x - 12, y - 8, 27, 1.75, -0.45, true);
  c.fill();
}

function clouds(c, w, horizon, road) {
  c.fillStyle = isDark() ? 'rgba(190,215,235,.12)' : 'rgba(255,255,255,.6)';
  for (let i = 0; i < 5; i++) {
    const x = wrap(i * 290 - road * 0.04, w + 320) - 160;
    const y = horizon - 176 - 46 * noise(i + 4);
    c.beginPath();
    c.ellipse(x, y, 52, 11, 0, 0, FULL);
    c.ellipse(x - 16, y - 9, 24, 13, 0, 0, FULL);
    c.ellipse(x + 14, y - 12, 28, 16, 0, 0, FULL);
    c.fill();
  }
}

function haze(c, w, road) {
  c.strokeStyle = 'rgba(120,70,15,.16)';
  c.lineWidth = 20;
  for (let band = 0; band < 4; band++) {
    c.beginPath();
    for (let x = -20; x <= w + 20; x += 24) c.lineTo(x, 34 + band * 42 + 9 * Math.sin((x + road * 0.05 + band * 200) / 120));
    c.stroke();
  }
}

function sunbeams(c, w, horizon, clock) {
  c.fillStyle = 'rgba(255,255,255,.07)';
  for (let i = 0; i < 5; i++) {
    const x = w * (0.1 + i * 0.22) + 14 * Math.sin(clock * 0.4 + i);
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x + 46, 0);
    c.lineTo(x - 30, horizon);
    c.lineTo(x - 130, horizon);
    c.fill();
  }
}

function honeycomb(c, w, road) {
  c.strokeStyle = 'rgba(120,65,5,.2)';
  c.lineWidth = 3;
  const r = 30, step = r * Math.sqrt(3), shift = road * 0.03;
  for (let row = 0; row < 7; row++)
    for (let i = -1; i < w / step + 2; i++) {
      if (noise(row * 31 + Math.floor(i + shift / step)) > 0.62) continue;
      const x = i * step - wrap(shift, step) + ((row % 2) * step) / 2;
      const y = row * r * 1.5 + 6;
      c.beginPath();
      for (let q = 0; q < 6; q++) c.lineTo(x + r * Math.sin((q * Math.PI) / 3), y + r * Math.cos((q * Math.PI) / 3));
      c.closePath();
      c.stroke();
    }
}

function fish(c, w, horizon, road, clock) {
  c.fillStyle = 'rgba(8,50,76,.8)';
  for (let i = 0; i < 4; i++) {
    const dir = i % 2 ? 1 : -1;
    const x = wrap(i * 330 + clock * 14 * dir - road * 0.15, w + 200) - 100;
    const y = horizon - 92 - 58 * noise(i + 11) + 5 * Math.sin(clock + i);
    c.beginPath();
    c.ellipse(x, y, 13, 6, 0, 0, FULL);
    c.moveTo(x - dir * 11, y);
    c.lineTo(x - dir * 21, y - 7);
    c.lineTo(x - dir * 21, y + 7);
    c.fill();
  }
}

function trees(c, w, horizon, road, hill) {
  const dark = isDark();
  for (let i = 0; i < 7; i++) {
    const x = wrap(i * 210 + 60 * noise(i) - road * 0.22, w + 260) - 130;
    const y = horizon - 12 - hill(x + road * 0.22, 95, 14);
    c.fillStyle = dark ? '#3b2e22' : '#6d4f35';
    c.fillRect(x - 2.5, y - 20, 5, 24);
    c.fillStyle = dark ? '#1c3524' : '#4f8a48';
    dot(c, x, y - 30, 15);
    dot(c, x - 10, y - 21, 11);
    dot(c, x + 10, y - 21, 11);
  }
}

function seaweed(c, w, horizon, road, clock) {
  c.lineWidth = 5;
  c.lineCap = 'round';
  c.strokeStyle = '#1c7a5a';
  for (let i = 0; i < 8; i++) {
    const x = wrap(i * 170 + 70 * noise(i + 3) - road * 0.5, w + 200) - 100;
    c.beginPath();
    for (let k = 0; k <= 6; k++) c.lineTo(x + 6 * Math.sin(k * 0.9 + clock * 1.3 + i), horizon + 4 - k * (7 + 5 * noise(i)));
    c.stroke();
  }
}

/* ---------- the car ---------- */
function drawCar(c, s, shape, { id, liquid, spin, rearSpin }) {
  c.lineJoin = 'round';
  c.lineWidth = 2;
  c.strokeStyle = OUTLINE;
  c.fillStyle = '#7f77dd';
  trace(c, shape.body, s);
  c.fill();
  c.save(); // darker sill
  c.clip();
  c.fillStyle = '#675fc9';
  c.fillRect(-110 * s, -26 * s, 220 * s, 26 * s);
  c.restore();
  trace(c, shape.body, s);
  c.stroke();
  for (const glass of shape.windows) {
    c.fillStyle = '#d9ecf7';
    trace(c, glass, s);
    c.fill();
  }

  const [hx, hy] = shape.driver;
  c.save();
  trace(c, shape.windows[1], s);
  c.clip();
  c.fillStyle = '#f0997b';
  dot(c, hx * s, -hy * s, 6.5 * s);
  c.fillStyle = OUTLINE;
  c.beginPath();
  c.arc(hx * s - s, -(hy + 2) * s, 6.5 * s, Math.PI, 0);
  c.fill();
  c.fillRect((hx - 9) * s, -(hy - 6) * s, 18 * s, 20 * s);
  if (id === 'moon' || id === 'mars' || id === 'venus') { // helmet
    c.strokeStyle = '#fff';
    c.lineWidth = 2.5;
    c.beginPath();
    c.arc(hx * s, -hy * s, 9 * s, 0, FULL);
    c.stroke();
  }
  c.restore();

  c.strokeStyle = OUTLINE;
  c.lineWidth = 2;
  for (const glass of shape.windows) {
    trace(c, glass, s);
    c.stroke();
  }
  if (liquid) { // snorkel
    const top = shape.height;
    c.strokeStyle = '#f2a600';
    c.lineWidth = 4 * s;
    c.beginPath();
    c.moveTo((hx + 9) * s, -(hy - 2) * s);
    c.lineTo((hx + 9) * s, -(top + 14) * s);
    c.quadraticCurveTo((hx + 9) * s, -(top + 23) * s, (hx - 1) * s, -(top + 22) * s);
    c.stroke();
  }
  c.fillStyle = '#ffe08a';
  c.fillRect(70 * s, -shape.headlight * s, 5 * s, 7 * s);
  c.fillStyle = '#e24b4a';
  c.fillRect(shape.taillight[0] * s, -shape.taillight[1] * s, 5 * s, 7 * s);

  for (const [x, angle] of [[-46, rearSpin], [46, spin]]) {
    const r = shape.wheel * s;
    c.save();
    c.translate(x * s, -r);
    c.fillStyle = '#1d1f22';
    dot(c, 0, 0, r + 1.5 * s);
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
}

/* ---------- the scene ---------- */
export function createScene(canvas) {
  let road = 0, flow = 0, spin = 0, clock = 0, lift = 0; // things that keep moving between frames
  let range = 1400; // newtons that fill the longest arrow

  function draw(dt, { s, v, mode, now }) {
    const [c, w, h] = fit(canvas);
    const id = s.world;
    const world = WORLDS[id];
    const look = world.night && isDark() ? { ...world, ...world.night } : world;
    const { f } = now;
    const shape = SHAPES[s.shape];
    const k = Math.max(0.68, Math.min(1.35, w / 600)); // drawing scale
    const cx = w / 2, ground = h - 86, tilt = f.angle;
    const pace = v * 14 * k; // road speed on screen, px/s

    if (!still) {
      road += pace * dt;
      flow += f.airspeed * 14 * k * dt;
      spin += ((now.slipping ? Math.max(pace * 3, 500) : pace) / (shape.wheel * k)) * dt;
      clock += dt;
    }
    backdrop(c, w, h, ground, id, look, road, clock);
    lift += ((f.normal <= 0 ? 52 : 0) - lift) * Math.min(1, dt * 3);
    const up = lift + (lift > 2 ? 5 * Math.sin(clock * 2) : 0);

    // Road, flow lines, car and arrows live in a frame tilted with the slope.
    c.save();
    c.translate(cx, ground);
    c.rotate(-tilt);
    c.fillStyle = look.ground;
    c.fillRect(-w, 0, 2 * w, h);
    c.fillStyle = look.lane;
    c.fillRect(-w, 0, 2 * w, 30);
    c.fillStyle = look.dash;
    for (let x = -w - wrap(road, 84); x < w; x += 84) c.fillRect(x, 13, 40, 4);
    c.fillStyle = id === 'moon' ? 'rgba(0,0,0,.16)' : 'rgba(0,0,0,.12)'; // craters or pebbles
    for (let i = 0; i < 14; i++) {
      const r = id === 'moon' ? 10 + 16 * noise(i + 40) : 3 + 5 * noise(i + 40);
      c.beginPath();
      c.ellipse(wrap(i * 150 + 90 * noise(i + 20) - road, 2 * w) - w, 44 + 30 * noise(i + 60), r, r * 0.32, 0, 0, FULL);
      c.fill();
    }
    streamlines(c, w, k, shape, world, look, flow, up);
    if (world.liquid) bubbles(c, k, shape, id, clock, pace, up);
    c.fillStyle = 'rgba(0,0,0,.28)'; // shadow
    c.beginPath();
    c.ellipse(-4 * k, 3, (84 - up * 0.5) * k, 5, 0, 0, FULL);
    c.fill();
    c.save();
    c.translate(0, -up);
    const rolling = road / (shape.wheel * k);
    drawCar(c, k, shape, { id, liquid: world.liquid, spin, rearSpin: s.allWheel || !now.slipping ? spin : rolling });
    if (now.slipping && !still) wheelspin(c, k, shape, id, clock);
    c.restore();

    const list = [
      ['traction', now.push >= 0 ? 'Traction' : 'Engine braking', now.push, 14],
      ['drag', world.fluid, -f.drag, 37],
      ['rolling', 'Tires', v > 0.02 || now.push > 0 ? -f.rolling : 0, 14],
      ['slope', 'Slope', -f.slope, 60],
      ['brake', 'Brakes', -now.brake, -9],
    ];
    const largest = Math.max(...list.map(([, , force]) => Math.abs(force)));
    let goal = 1400;
    while (goal < largest * 0.98) goal *= 2;
    range += (goal - range) * Math.min(1, dt * 8);
    const room = w / 2 - Math.max(shape.tail, 80) * k;
    const longest = Math.max(40, Math.min(250, room - (w < 600 ? 16 : 130)));
    const tags = [];
    for (const [key, name, force, height] of list) {
      if (Math.abs(force) < 0.5) continue;
      const dir = Math.sign(force);
      const length = Math.max(6, Math.min(1.02, Math.abs(force) / range) * longest);
      const x = dir > 0 ? 80 * k + 6 : -shape.tail * k - 6;
      const y = height * k + up;
      arrow(c, x, -y, length, dir > 0 ? 0 : Math.PI, key === 'brake' ? '#a32d2d' : LIGHT[key], 7);
      const tip = x + dir * (length + 10);
      tags.push({
        x: cx + tip * Math.cos(tilt) - y * Math.sin(tilt),
        y: ground - tip * Math.sin(tilt) - y * Math.cos(tilt),
        text: `${name} ${newtons(Math.abs(force))}`, dir,
      });
    }
    c.restore();

    // Vertical arrows use their own ruler: weight is far larger than the rest.
    const vertical = 64 / 30000; // px per newton
    arrow(c, cx, ground + 4 - up, f.weight * vertical, Math.PI / 2, INK, 6);
    tag(c, cx + 15, ground + Math.max(16, Math.min(62, f.weight * vertical)) - up, `Weight ${newtons(f.weight)}`, 1, w);
    const roof = ground - (shape.height + 4) * k - up;
    if (world.liquid) {
      const length = Math.min(f.buoyancy * vertical * 1.3, roof - 120);
      arrow(c, cx - 20 * k, roof, Math.max(6, length), -Math.PI / 2, '#d4537e', 6);
      tag(c, cx - 20 * k - 14, roof - Math.max(14, length / 2), `Buoyancy ${newtons(f.buoyancy)}`, -1, w);
    }
    const net = now.push - f.total - now.brake;
    if (mode === 'pedal' && Math.abs(now.accel) > 0.025) {
      const dir = Math.sign(net);
      const length = Math.max(8, Math.min(1.02, Math.abs(net) / range) * longest);
      const x = cx + dir * 14 * k;
      arrow(c, x, roof - 16, length, dir > 0 ? 0 : Math.PI, '#534ab7', 7);
      tag(c, x + dir * (length + 10), roof - 16, `Net force ${newtons(Math.abs(net))}`, dir, w);
    }
    if (w >= 600)
      for (const dir of [-1, 1]) { // labels never touch each other
        let below = Infinity;
        for (const t of tags.filter((t) => t.dir === dir).sort((a, b) => b.y - a.y)) {
          below = Math.min(t.y, below - 25);
          tag(c, t.x, below, t.text, dir, w);
        }
      }
    rulers(c, h, range, longest, vertical);
  }

  return { draw };
}

function streamlines(c, w, k, shape, world, look, flow, up) {
  c.strokeStyle = look.streak;
  c.lineWidth = world.streakWidth;
  c.lineCap = 'round';
  const period = w + 320;
  const wake = shape.tail + shape.wake;
  for (let i = 0; i < world.streaks; i++) {
    const height = 4 + noise(i) * 170;
    const length = (world.streakWidth > 4 ? 64 : 70 + noise(i + 9) * 80) * k;
    const start = wrap(noise(i + 30) * period - flow * (0.85 + 0.3 * noise(i + 5)), period) - period / 2;
    c.beginPath();
    for (let j = 0; j <= 12; j++) {
      const x = start + (length * j) / 12;
      const t = x / k;
      const bump = Math.exp(-((Math.abs(t) / (t > 0 ? 90 : wake)) ** 2.3)); // rises over the car, sinks behind it
      c.lineTo(x, -(height * k + bump * (shape.height + 9) * k * Math.max(0, 1 - height / 200) + up * bump));
    }
    c.stroke();
  }
}

function bubbles(c, k, shape, id, clock, pace, up) {
  c.fillStyle = 'rgba(255,255,255,.6)';
  for (let i = 0; i < 10; i++) {
    const t = (clock * (id === 'honey' ? 0.12 : 0.5) + i / 10) % 1;
    dot(c, -shape.tail * k - 8 - t * (22 + pace * 0.8) + 6 * Math.sin(t * 9 + i), -(14 * k + up + t * 150), 2 + 3.4 * noise(i));
  }
}

function wheelspin(c, k, shape, id, clock) {
  const moon = id === 'moon'; // with no air, dust flies in arcs instead of billowing
  c.fillStyle = 'rgba(255,255,255,.55)';
  for (let i = 0; i < (moon ? 16 : 5); i++) {
    const t = (clock * (moon ? 1.1 : 2.2) + noise(i)) % 1;
    const x = (46 - shape.wheel) * k;
    if (moon) dot(c, x - t * (50 + 40 * noise(i + 7)) * k, -(3 + (1 + noise(i + 3)) * 34 * t * (1 - t) * 2) * k, 1.7);
    else dot(c, x - t * 42 * k, -(4 + t * 16) * k, (3 + t * 7) * k);
  }
}

function rulers(c, h, range, longest, vertical) {
  let value = 1;
  for (const n of [1, 2, 5, 10, 20, 50, 100, 200, 500, 1e3, 2e3, 5e3, 1e4, 2e4, 5e4, 1e5]) if ((n / range) * longest <= 80) value = n;
  const bar = (value / range) * longest;
  const across = newtons(value), down = `${num(1e4)} N, vertical`;
  c.font = `600 12px ${FONT}`;
  const a = c.measureText(across).width, d = c.measureText(down).width, tall = 1e4 * vertical;
  c.fillStyle = 'rgba(255,255,255,.93)';
  c.beginPath();
  c.roundRect(10, h - 38, bar + a + d + 54, 28, 7);
  c.fill();
  c.fillStyle = INK;
  c.fillRect(20, h - 25, bar, 3);
  c.fillText(across, bar + 27, h - 22.5);
  c.fillRect(bar + a + 41, h - 24 - tall / 2, 3, tall);
  c.fillText(down, bar + a + 50, h - 22.5);
}
