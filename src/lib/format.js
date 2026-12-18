/**
 * A number in full with thousands separators and at most `decimals` decimals:
 * 8674397.9 -> "8,674,397.9", 15245 -> "15,245".
 */
export function formatNumber(value, decimals = 1) {
  if (value == null || Number.isNaN(value)) return '—';
  return value.toLocaleString('en', { maximumFractionDigits: decimals });
}

/**
 * A value written in its own data unit, exactly as the source gives it: a
 * figure in "billion LBP" stays in billions ("8,674,397.9 billion LBP"); it is
 * never rescaled to trillions or shortened to "8.7M".
 *   formatAmountParts(8674397.9, "billion LBP") -> { number: "8,674,397.9", unit: "billion LBP" }
 */
export function formatAmountParts(value, unit = '') {
  return { number: formatNumber(value), unit };
}

/** formatAmountParts() as one string: "8,674,397.9 billion LBP". */
export function formatAmount(value, unit = '') {
  const number = formatNumber(value);
  return unit ? `${number} ${unit}` : number;
}

/** A value in billions of dollars: "$96.9bn", or "$450m" below one billion. */
export function formatUsdBillions(billions) {
  return billions >= 1 ? `$${billions.toFixed(1)}bn` : `$${(billions * 1000).toFixed(0)}m`;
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
