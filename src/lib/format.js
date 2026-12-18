/**
 * Compact number: 15.2K, 8.8M, 1.5B, 2.2T.
 * Values under 10,000 are written in full with thousands separators.
 */
export function formatCompact(value, decimals = 1) {
  if (value == null || Number.isNaN(value)) return '—';
  const size = Math.abs(value);
  if (size >= 1e12) return `${(value / 1e12).toFixed(decimals)}T`;
  if (size >= 1e9) return `${(value / 1e9).toFixed(decimals)}B`;
  if (size >= 1e6) return `${(value / 1e6).toFixed(decimals)}M`;
  if (size >= 1e4) return `${(value / 1e3).toFixed(size >= 1e5 ? 0 : 1)}K`;
  return Math.round(value).toLocaleString('en');
}

/** A value in billions of dollars: "$96.9bn", or "$450m" below one billion. */
export function formatUsdBillions(billions) {
  return billions >= 1 ? `$${billions.toFixed(1)}bn` : `$${(billions * 1000).toFixed(0)}m`;
}

/** Billions of lira, whole and grouped: "6,034" (pass `withUnit` for "LBP 6,034bn"). */
export function formatLbpBillions(billions, { withUnit = false } = {}) {
  const text = Math.round(billions).toLocaleString('en');
  return withUnit ? `LBP ${text}bn` : text;
}

/** Whole-number % change from `base` to `value`; null when there is no base. */
export function percentChange(value, base) {
  return base ? Math.round((value / base - 1) * 100) : null;
}

const NUMBER_WORDS = [
  'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty',
];

/** "six" for 6 ("Six" with `capitalize`); digits above twenty. */
export function numberWord(number, { capitalize = false } = {}) {
  const word = NUMBER_WORDS[number] ?? String(number);
  return capitalize ? word[0].toUpperCase() + word.slice(1) : word;
}

/**
 * "+12" / "-40": a number with an explicit plus sign.
 * `grouped: true` adds thousands separators ("+2,142").
 */
export function signed(number, { grouped = false } = {}) {
  const text = grouped ? number.toLocaleString('en') : String(number);
  return `${number > 0 ? '+' : ''}${text}`;
}
