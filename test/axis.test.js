// The speed axis of the chart: no two labels touching, in any world, unit or screen width.
import test from 'node:test';
import assert from 'node:assert/strict';
import { axisLabels } from '../js/axis.js';
import { WORLDS } from '../js/worlds.js';

const LEFT = 58, RIGHT = 16, MILE = 1.609344; // margins of js/chart.js
const measure = (text) => text.length * 7.9; // a little wider than Overpass at 13 px
const labels = (most, unit, w) => axisLabels(most, (value) => LEFT + ((w - LEFT - RIGHT) * value) / most, w, measure,
  (value, last) => value + (last ? ` ${unit}` : ''));

test('the labels never touch, never leave the drawing and always carry the unit', () => {
  for (const { max } of Object.values(WORLDS)) for (const [most, unit] of [[max, 'km/h'], [max / MILE, 'mph']]) {
    for (let w = 280; w <= 1240; w += 2) {
      const row = labels(most, unit, w), where = `${unit} up to ${most.toFixed(0)}, ${w} px`;
      assert.ok(row.length >= 2, `${where}: only ${row.length} label`);
      assert.ok(row[0].left >= 0 && row.at(-1).right <= w, `${where}: a label leaves the drawing`);
      assert.ok(row.at(-1).text.endsWith(` ${unit}`), `${where}: the unit is missing`);
      row.forEach((label, i) => i && assert.ok(label.left - row[i - 1].right >= 8, `${where}: "${row[i - 1].text}" touches "${label.text}"`));
    }
  }
});

test('the road goes in steps of 50 on a computer and of 100 on a phone', () => {
  assert.deepEqual(labels(250, 'km/h', 760).map((l) => l.text), ['0', '50', '100', '150', '200', '250 km/h']);
  assert.deepEqual(labels(250, 'km/h', 358).map((l) => l.text), ['0', '100', '200 km/h']);
});
