/** A number the way Americans write it: 12,753 or 0.5. */
export const num = (x, digits = 0) =>
  (Math.abs(x) < 0.5 / 10 ** digits ? 0 : x).toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
