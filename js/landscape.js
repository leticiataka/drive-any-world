// Everything around the car: sky, hills, plants, weather and the ground itself.
import { WORLDS, SURFACES } from './worlds.js';
import { isDark, noise, still, wrap } from './theme.js';

export const FULL = 7; // a bit more than 2π: a full circle for arc() and ellipse()

export function dot(c, x, y, r) {
  c.beginPath();
  c.arc(x, y, r, 0, FULL);
  c.fill();
}

/* ---------- colors ---------- */
const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const dusk = (color) => { // two thirds of the way to a night blue
  if (Array.isArray(color)) return color.map(dusk);
  if (!color.startsWith('#')) return color;
  const night = [11, 24, 34];
  return `rgb(${channels(color).map((value, i) => Math.round(value * 0.34 + night[i] * 0.66))})`;
};

/** What covers the ground right now. Only the road world has weather. */
export const surfaceOf = (s) => (s.world === 'road' ? s.ground : 'dry');

/** Where the car is, in words. */
export const placeOf = (s) => (SURFACES[surfaceOf(s)] || WORLDS[s.world]).place;

/** Colors of the scene for this world, this ground and this time of day. */
export function lookOf(s) {
  const world = WORLDS[s.world];
  const night = world.night && isDark();
  const look = night ? { ...world, ...world.night } : world;
  const { place, streak, ...cover } = SURFACES[surfaceOf(s)] || {};
  if (night) for (const key in cover) cover[key] = dusk(cover[key]);
  return { ...look, ...cover, streak: !night && streak ? streak : look.streak };
}

/* ---------- behind the road ---------- */
export function paintBackdrop(c, { w, horizon, h, s, look, road, clock }) {
  const id = s.world, surface = surfaceOf(s);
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
  // Altitude raises the mountains: from soft hills at sea level to Andean peaks.
  const climb = id === 'road' ? s.altitude / 5400 : 0;
  ridge(horizon - 52 - 34 * climb, 150 - 50 * climb, 26 + 44 * climb, 0.07, look.far);
  if (id === 'water') fish(c, w, horizon, road, clock);
  ridge(horizon - 16, 95, 14, 0.22, look.near);
  if (id === 'road') plants(c, w, horizon, road, hill, surface);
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

function plants(c, w, horizon, road, hill, surface) {
  for (let i = 0; i < 7; i++) {
    const x = wrap(i * 210 + 60 * noise(i) - road * 0.22, w + 260) - 130;
    const y = horizon - 12 - hill(x + road * 0.22, 95, 14);
    if (surface === 'sand') cactus(c, x, y, 0.7 + 0.5 * noise(i + 50));
    else tree(c, x, y, surface === 'snow');
  }
}

function tree(c, x, y, snowy) {
  const dark = isDark();
  c.fillStyle = dark ? '#3b2e22' : '#6d4f35';
  c.fillRect(x - 2.5, y - 20, 5, 24);
  c.fillStyle = dark ? '#1c3524' : '#4f8a48';
  dot(c, x, y - 30, 15);
  dot(c, x - 10, y - 21, 11);
  dot(c, x + 10, y - 21, 11);
  if (!snowy) return;
  c.fillStyle = dark ? '#8fa3b1' : '#fff';
  c.beginPath();
  c.ellipse(x, y - 39, 12, 6, 0, 0, FULL);
  c.ellipse(x - 13, y - 27, 7, 4, -0.4, 0, FULL);
  c.ellipse(x + 13, y - 27, 7, 4, 0.4, 0, FULL);
  c.fill();
}

function cactus(c, x, y, size) {
  c.strokeStyle = isDark() ? '#1c3a2b' : '#4d8f63';
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.lineWidth = 8 * size;
  c.beginPath();
  c.moveTo(x, y + 4);
  c.lineTo(x, y - 38 * size);
  c.stroke();
  c.lineWidth = 5.5 * size;
  c.beginPath();
  c.moveTo(x, y - 14 * size);
  c.lineTo(x - 12 * size, y - 14 * size);
  c.lineTo(x - 12 * size, y - 26 * size);
  c.moveTo(x, y - 20 * size);
  c.lineTo(x + 12 * size, y - 20 * size);
  c.lineTo(x + 12 * size, y - 33 * size);
  c.stroke();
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

/* ---------- the road, in the frame that tilts with the slope: y = 0 is where the tires touch ---------- */
export function paintRoad(c, { w, h, s, look, road }) {
  const id = s.world, surface = surfaceOf(s);
  c.fillStyle = look.ground;
  c.fillRect(-w, 0, 2 * w, h);
  c.fillStyle = look.lane;
  c.fillRect(-w, 0, 2 * w, 30);
  c.fillStyle = look.dash;
  for (let x = -w - wrap(road, 84); x < w; x += 84) c.fillRect(x, 13, 40, 4);

  const scatter = (count, top, depth, size, flat, seed) => { // specks that stay put while the car goes by
    for (let i = 0; i < count; i++) {
      const r = size * (0.5 + noise(i + seed));
      c.beginPath();
      c.ellipse(wrap(noise(i + seed + 20) * 2 * w - road, 2 * w) - w, top + depth * noise(i + seed + 60), r, r * flat, 0, 0, FULL);
      c.fill();
    }
  };
  if (id === 'moon') { // craters
    c.fillStyle = 'rgba(0,0,0,.16)';
    scatter(14, 44, 30, 18, 0.32, 40);
  } else if (surface === 'gravel') {
    c.fillStyle = 'rgba(50,38,24,.4)';
    scatter(Math.round(w / 9), 3, 76, 2.6, 0.7, 400);
    c.fillStyle = 'rgba(255,246,228,.5)';
    scatter(Math.round(w / 12), 3, 76, 2.2, 0.7, 900);
  } else if (surface === 'rain' || surface === 'ice') { // shine
    c.fillStyle = surface === 'rain' ? 'rgba(205,225,240,.28)' : 'rgba(255,255,255,.6)';
    scatter(Math.round(w / 26), 4, 24, 24, 0.05, 500);
  } else if (surface === 'snow') { // tire tracks and drifts
    c.fillStyle = 'rgba(110,140,160,.3)';
    c.fillRect(-w, 5, 2 * w, 3);
    c.fillRect(-w, 22, 2 * w, 3);
    scatter(14, 42, 34, 26, 0.16, 40);
  } else if (surface === 'sand') { // ripples
    c.fillStyle = 'rgba(140,95,35,.22)';
    scatter(Math.round(w / 14), 5, 72, 22, 0.07, 40);
  } else { // pebbles
    c.fillStyle = 'rgba(0,0,0,.12)';
    scatter(14, 44, 30, 5.5, 0.32, 40);
  }
}

/* ---------- in front of everything ---------- */
export function paintWeather(c, { w, h, s, clock, airspeed }) {
  const surface = surfaceOf(s);
  if (surface !== 'rain' && surface !== 'snow') return;
  const rain = surface === 'rain';
  // Drops fall at about 9 m/s and flakes at 1.5 m/s, so the faster the car, the flatter they fly at it.
  const lean = Math.max(-5, Math.min(5, airspeed / (rain ? 9 : 4)));
  const tall = h + 60;
  c.strokeStyle = 'rgba(222,236,247,.6)';
  c.fillStyle = 'rgba(255,255,255,.92)';
  c.lineWidth = 1.3;
  c.lineCap = 'round';
  const size = Math.hypot(1, lean);
  for (let i = 0; i < (rain ? 150 : 90) * Math.min(1.4, w / 900 + 0.25); i++) {
    const fall = wrap(noise(i) * tall + (still ? 0 : clock * (rain ? 560 : 70 + 30 * noise(i + 5))), tall) - 30;
    const x = wrap(noise(i + 300) * (w + 240) - fall * lean, w + 240) - 120;
    if (rain) {
      c.beginPath();
      c.moveTo(x, fall);
      c.lineTo(x - (lean * 17) / size, fall + 17 / size);
      c.stroke();
    } else dot(c, x, fall, 1.2 + 1.6 * noise(i + 8));
  }
}
