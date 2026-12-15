// Colors, canvas helpers and small math shared by every drawing.
export const FONT = 'Overpass, "Helvetica Neue", Arial, sans-serif';
export const LIGHT = {
  traction: '#257de0', drag: '#f47230', rolling: '#00b894', slope: '#f2a600', ink: '#17191c', soft: '#50565d',
  car: '#5a4fcf', page: '#ffffff', grid: 'rgba(0,0,0,.12)', axis: 'rgba(0,0,0,.35)', ghost: '#b9bec4',
};
export const DARK = {
  traction: '#338ced', drag: '#e76624', rolling: '#00a888', slope: '#d28e05', ink: '#f0f1f2', soft: '#a9afb6',
  car: '#a79ff5', page: '#15171a', grid: 'rgba(255,255,255,.14)', axis: 'rgba(255,255,255,.4)', ghost: '#565c63',
};
const darkQuery = matchMedia('(prefers-color-scheme: dark)');
export const isDark = () => darkQuery.matches;
export const colors = () => (isDark() ? DARK : LIGHT);
/** True when the visitor asked the system for less motion. */
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Match a canvas to its parent's size and screen density. Returns [context, width, height]. */
export function fit(canvas) {
  const box = canvas.parentElement.getBoundingClientRect();
  const ratio = Math.min(2, devicePixelRatio || 1);
  const w = Math.round(box.width), h = Math.round(box.height);
  if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
  }
  const c = canvas.getContext('2d');
  c.setTransform(ratio, 0, 0, ratio, 0, 0);
  return [c, w, h];
}

/** Repeatable "random" number from 0 to 1 for item i. */
export const noise = (i) => {
  const s = Math.sin(i * 127.1 + 3.7) * 43758.5;
  return s - Math.floor(s);
};
export const wrap = (a, m) => ((a % m) + m) % m;
export const byId = (id) => document.getElementById(id);
