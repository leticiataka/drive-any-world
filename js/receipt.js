// The receipt: what each change from the standard car costs, or saves, in fuel.
import { num } from './num.js';
import { changeName } from './text.js';
import { byId } from './theme.js';
import { consumption, speed } from './units.js';

const percent = (share) => {
  const value = share * 100;
  if (Math.abs(value) < 0.05) return 'no change';
  if (share >= 1) return `×${num(1 + share, 1)}`;
  return `${value > 0 ? '+' : '−'}${num(Math.abs(value), 1)}%`;
};
const swap = (id, html) => {
  if (byId(id).innerHTML !== html) byId(id).innerHTML = html;
};

/** `result` comes from effects() in physics.js and `now` from evaluate(). */
export function showReceipt({ now: liters, standard, changes }, now, kmh, s) {
  byId('receipt-speed').textContent = `at ${speed(kmh)}`;
  let total;
  if (kmh < 3) total = 'Get moving and the bill shows up here.';
  else if (!now.possible) total = 'The car can’t hold this speed, so there is nothing to compare.';
  else if (!liters) total = 'Rolling for free: no fuel to compare.';
  else if (!changes.length) total = 'This is the standard car. Change something and its price shows up here.';
  else if (!standard) total = `${consumption(liters)}. The standard car can’t go this fast.`;
  else {
    const ratio = liters / standard, extra = (ratio - 1) * 100;
    const verdict = Math.abs(extra) < 0.05 ? 'the same fuel'
      : ratio >= 2 ? `${num(ratio, 1)} times the fuel`
      : `${num(Math.abs(extra), 1)}% ${extra > 0 ? 'more' : 'less'} fuel`;
    total = `${consumption(liters)} instead of ${consumption(standard).split(' ')[0]}: ${verdict}.`;
  }
  byId('receipt-total').textContent = total;

  const rows = liters && kmh >= 3 ? changes : [];
  const longest = Math.max(0.1, ...rows.map(({ share }) => Math.abs(share || 0)));
  swap('receipt', rows.map(({ key, share }) => {
    const width = ((100 * Math.abs(share || 0)) / longest).toFixed(1);
    const value = share === null ? 'makes it possible' : percent(share);
    return `<li><span>${changeName(key, s)}</span><i><u class="${share > 0 ? 'more' : 'less'}" style="width:${width}%"></u></i><b>${value}</b></li>`;
  }).join(''));
  byId('receipt-note').hidden = rows.length < 2;
}
