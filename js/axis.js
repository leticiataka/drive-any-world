// Labels of a speed axis: round steps, the unit on the last one, and no two labels touching.

const STEPS = [5, 10, 20, 25, 50, 100], GAP = 8;

/**
 * The labels, from left to right, with the finest step that fits.
 * @param {number} most end of the axis, in the unit on screen
 * @param {(value: number) => number} place pixel where a value sits
 * @param {number} edge right edge of the drawing
 * @param {(text: string) => number} measure width of a text, in pixels
 * @param {(value: number, last: boolean) => string} write the text of a value; the last one carries the unit
 */
export function axisLabels(most, place, edge, measure, write) {
  const row = (step) => Array.from({ length: Math.floor(most / step) + 1 }, (_, i, last = (i + 1) * step > most) => {
    const text = write(i * step, last), width = measure(text);
    const right = last ? Math.min(place(i * step) + 44, edge - 2) : place(i * step) + width / 2;
    return { text, left: right - width, right };
  });
  const fits = (labels) => labels.every((label, i) => !i || label.left - labels[i - 1].right >= GAP);
  const rows = STEPS.filter((step) => most / step <= 5).map(row);
  return rows.find(fits) ?? rows.at(-1);
}
