// The big picture on top: landscape, car and force arrows put together.
import { WORLDS } from './worlds.js';
import { SHAPES } from './shapes.js';
import { LOAD_HEIGHT, OVERHANG, drawCar, drawTruck, truckAt } from './car.js';
import { FULL, dot, lookOf, paintBackdrop, paintRoad, paintWeather, surfaceOf } from './landscape.js';
import { FONT, LIGHT, fit, noise, still, wrap } from './theme.js';
import { num } from './num.js';
import { newtons } from './text.js';
import { distance } from './units.js';

const CASING = 'rgba(255,255,255,.95)'; // light outline so arrows read on any sky
const INK = '#17191c';

/* ---------- arrows and labels ---------- */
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

/* ---------- the scene ---------- */
export function createScene(canvas) {
  let road = 0, flow = 0, spin = 0, clock = 0, lift = 0; // things that keep moving between frames
  let range = 1400; // newtons that fill the longest arrow
  let gap = 0; // the truck glides to its new distance

  function draw(dt, { s, v, mode, now }) {
    const [c, w, h] = fit(canvas);
    const world = WORLDS[s.world];
    const look = lookOf(s);
    const { f } = now;
    const shape = SHAPES[s.shape];
    const k = Math.max(0.68, Math.min(1.35, w / 600)); // drawing scale
    const cx = w / 2, ground = h - 86, tilt = f.angle;
    const pace = v * 14 * k; // road speed on screen, px/s
    const truck = s.world === 'road' && s.truck;
    const [behind, ahead] = OVERHANG[s.wing];

    if (!still) {
      road += pace * dt;
      flow += f.airspeed * 14 * k * dt;
      spin += ((now.slipping ? Math.max(pace * 3, 500) : pace) / (shape.wheel * k)) * dt;
      clock += dt;
    }
    gap += ((truck || 160) - gap) * (still ? 1 : Math.min(1, dt * 5));
    lift += ((f.normal <= 0 ? 52 : 0) - lift) * Math.min(1, dt * 3);
    const up = lift + (lift > 2 ? 5 * Math.sin(clock * 2) : 0);
    const onSlope = (paint) => { // the road, the car and the arrows tilt with the slope
      c.save();
      c.translate(cx, ground);
      c.rotate(-tilt);
      paint();
      c.restore();
    };

    paintBackdrop(c, { w, horizon: ground, h, s, look, road, clock });
    onSlope(() => {
      paintRoad(c, { w, h, s, look, road });
      streamlines(c, { w, k, shape, world, look, flow, clock, up, extra: LOAD_HEIGHT[s.roof], gap: truck ? gap : Infinity });
      if (truck || gap < 150) {
        drawTruck(c, k, gap, road);
        if (f.rho > 0 && Math.abs(f.airspeed) > 1) eddies(c, k, look, gap, clock);
      }
      if (world.liquid) bubbles(c, k, shape, s.world, clock, pace, up);
      c.fillStyle = 'rgba(0,0,0,.28)'; // shadow
      c.beginPath();
      c.ellipse(-4 * k, 3, (84 - up * 0.5) * k, 5, 0, 0, FULL);
      c.fill();
      c.save();
      c.translate(0, -up);
      const rolling = road / (shape.wheel * k);
      const blow = Math.max(-1, Math.min(1, (f.rho * f.airspeed * Math.abs(f.airspeed)) / 220 || 0));
      drawCar(c, k, shape, {
        s, liquid: world.liquid, helmet: ['moon', 'mars', 'venus'].includes(s.world),
        spin, rearSpin: s.allWheel || !now.slipping ? spin : rolling, blow, clock,
      });
      if (!still && now.slipping) wheelspin(c, k, shape, s, clock);
      if (!still && surfaceOf(s) !== 'dry' && surfaceOf(s) !== 'ice' && v > 5) spray(c, k, shape, s, v, clock);
      c.restore();
    });
    paintWeather(c, { w, h, s, clock, airspeed: f.airspeed });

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
    const tail = shape.tail + behind, nose = 80 + ahead;
    const room = w / 2 - Math.max(tail, nose) * k;
    const longest = Math.max(40, Math.min(250, room - (w < 600 ? 16 : 130)));
    const tags = [];
    onSlope(() => {
      for (const [key, name, force, height] of list) {
        if (Math.abs(force) < 0.5) continue;
        const dir = Math.sign(force);
        const length = Math.max(6, Math.min(1.02, Math.abs(force) / range) * longest);
        const x = dir > 0 ? nose * k + 6 : -tail * k - 6;
        const y = height * k + up;
        arrow(c, x, -y, length, dir > 0 ? 0 : Math.PI, key === 'brake' ? '#a32d2d' : LIGHT[key], 7);
        const tip = x + dir * (length + 10);
        tags.push({
          x: cx + tip * Math.cos(tilt) - y * Math.sin(tilt),
          y: ground - tip * Math.sin(tilt) - y * Math.cos(tilt),
          text: `${name} ${newtons(Math.abs(force))}`, dir,
        });
      }
    });

    // Vertical arrows use their own ruler: weight is far larger than the rest.
    const vertical = 64 / 30000; // px per newton
    arrow(c, cx, ground + 4 - up, f.weight * vertical, Math.PI / 2, INK, 6);
    tag(c, cx + 15, ground + Math.max(16, Math.min(62, f.weight * vertical)) - up, `Weight ${newtons(f.weight)}`, 1, w);
    const roof = ground - (shape.height + LOAD_HEIGHT[s.roof] + 4) * k - up;
    if (world.liquid) {
      const length = Math.min(f.buoyancy * vertical * 1.3, roof - 120);
      arrow(c, cx - 20 * k, roof, Math.max(6, length), -Math.PI / 2, '#d4537e', 6);
      tag(c, cx - 20 * k - 14, roof - Math.max(14, length / 2), `Buoyancy ${newtons(f.buoyancy)}`, -1, w);
    }
    if (f.downforce > 20) {
      const length = Math.max(12, Math.min(90, f.downforce * vertical));
      const f1 = s.wing === 'f1';
      const x = cx - (shape.tail + (f1 ? 4 : -14)) * k;
      const y = ground - (Math.max(shape.wing[2], f1 ? 80 : 0) + 14) * k - up - (world.liquid ? 30 : 0); // clear of the buoyancy label
      arrow(c, x, y - length, length, Math.PI / 2, '#8a3ffc', 6);
      tag(c, x - 12, y - length / 2, `Downforce ${newtons(f.downforce)}`, -1, w);
    }
    const net = now.push - f.total - now.brake;
    if (mode === 'pedal' && Math.abs(now.accel) > 0.025) {
      const dir = Math.sign(net);
      const length = Math.max(8, Math.min(1.02, Math.abs(net) / range) * longest);
      const x = cx + dir * 14 * k;
      arrow(c, x, roof - 16, length, dir > 0 ? 0 : Math.PI, '#534ab7', 7);
      tag(c, x + dir * (length + 10), roof - 16, `Net force ${newtons(Math.abs(net))}`, dir, w);
    }
    if (truck) {
      const x = cx + truckAt(gap) * k;
      tag(c, Math.min(x + 12, w - 130), ground - 108 * k, `Truck ${distance(s.truck)} ahead`, 1, w);
    }
    if (w >= 600)
      for (const dir of [-1, 1]) { // labels never touch each other
        let below = Infinity;
        for (const t of tags.filter((t) => t.dir === dir).sort((a, b) => b.y - a.y)) {
          below = Math.min(t.y, below - 25);
          tag(c, t.x, below, t.text, dir, w);
        }
      }
    rulers(c, w, h, range, longest, vertical);
  }

  return { draw };
}

/* ---------- air, water and whatever the wheels throw ---------- */
function streamlines(c, { w, k, shape, world, look, flow, clock, up, extra, gap }) {
  c.strokeStyle = look.streak;
  c.lineWidth = world.streakWidth;
  c.lineCap = 'round';
  const period = w + 320;
  const wake = shape.tail + shape.wake + extra;
  const shade = Math.exp(-gap / 25); // how much of the wind the truck takes away
  for (let i = 0; i < world.streaks; i++) {
    const height = 4 + noise(i) * 170;
    const length = (world.streakWidth > 4 ? 64 : 70 + noise(i + 9) * 80) * k;
    const start = wrap(noise(i + 30) * period - flow * (0.85 + 0.3 * noise(i + 5)), period) - period / 2;
    c.globalAlpha = 1 - 0.7 * shade;
    c.beginPath();
    for (let j = 0; j <= 12; j++) {
      const x = start + (length * j) / 12;
      const t = x / k;
      const bump = Math.exp(-((Math.abs(t) / (t > 0 ? 90 : wake)) ** 2.3)); // rises over the car, sinks behind it
      const churn = 9 * shade * Math.sin(t * 0.07 + clock * 6 + i * 2); // broken air behind the truck
      c.lineTo(x, -(height * k + bump * (shape.height + extra + 9) * k * Math.max(0, 1 - height / (200 + extra)) + up * bump + churn * k));
    }
    c.stroke();
  }
  c.globalAlpha = 1;
}

/** Swirls that fill the hole the truck leaves in the air. */
function eddies(c, k, look, gap, clock) {
  const from = truckAt(gap) - 10, to = 78;
  c.strokeStyle = look.streak;
  c.lineWidth = 2;
  c.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const t = (clock * 0.4 + i / 7) % 1;
    const x = from + (to - from) * t, y = 34 + 104 * noise(i + 70), r = (7 + 9 * noise(i + 80)) * (1 - 0.35 * t);
    c.globalAlpha = 0.95 * (1 - t) * Math.exp(-gap / 40);
    c.beginPath();
    c.arc(x * k, -y * k, r * k, clock * 4 + i * 2, clock * 4 + i * 2 + 4.6);
    c.stroke();
  }
  c.globalAlpha = 1;
}

function bubbles(c, k, shape, id, clock, pace, up) {
  c.fillStyle = 'rgba(255,255,255,.6)';
  for (let i = 0; i < 10; i++) {
    const t = (clock * (id === 'honey' ? 0.12 : 0.5) + i / 10) % 1;
    dot(c, -shape.tail * k - 8 - t * (22 + pace * 0.8) + 6 * Math.sin(t * 9 + i), -(14 * k + up + t * 150), 2 + 3.4 * noise(i));
  }
}

const DUST = { sand: 'rgba(205,160,90,.6)', gravel: 'rgba(150,130,104,.55)', snow: 'rgba(255,255,255,.85)', rain: 'rgba(220,232,240,.5)' };

function wheelspin(c, k, shape, s, clock) {
  const moon = s.world === 'moon'; // with no air, dust flies in arcs instead of billowing
  c.fillStyle = DUST[surfaceOf(s)] || 'rgba(255,255,255,.55)';
  for (let i = 0; i < (moon ? 16 : 5); i++) {
    const t = (clock * (moon ? 1.1 : 2.2) + noise(i)) % 1;
    const x = (46 - shape.wheel) * k;
    if (moon) dot(c, x - t * (50 + 40 * noise(i + 7)) * k, -(3 + (1 + noise(i + 3)) * 34 * t * (1 - t) * 2) * k, 1.7);
    else dot(c, x - t * 42 * k, -(4 + t * 16) * k, (3 + t * 7) * k);
  }
}

/** Water, snow or dust lifted by the rear wheels. */
function spray(c, k, shape, s, v, clock) {
  const strength = Math.min(1, v / 32);
  c.fillStyle = DUST[surfaceOf(s)];
  for (let i = 0; i < 9; i++) {
    const t = (clock * 1.9 + noise(i + 15)) % 1;
    c.globalAlpha = (1 - t) * strength;
    dot(c, (-46 - shape.wheel - t * 74 * strength) * k, -(3 + t * (12 + 22 * noise(i + 33)) * strength) * k, (2.5 + t * 8) * k);
  }
  c.globalAlpha = 1;
}

function rulers(c, w, h, range, longest, vertical) {
  const small = w < 600; // leave room for the fuel economy in the other corner
  let value = 1;
  for (const n of [1, 2, 5, 10, 20, 50, 100, 200, 500, 1e3, 2e3, 5e3, 1e4, 2e4, 5e4, 1e5]) if ((n / range) * longest <= (small ? 50 : 80)) value = n;
  const bar = (value / range) * longest;
  const across = newtons(value), down = `${num(1e4)} N${small ? '' : ', vertical'}`;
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
