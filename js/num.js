const formats = {}; // one for each number of digits: making a new one every time is slow

/** A number the way Americans write it: 12,753 or 0.5. */
export const num = (x, digits = 0) => {
  formats[digits] ??= new Intl.NumberFormat('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  return formats[digits].format(Math.abs(x) < 0.5 / 10 ** digits ? 0 : x);
};
