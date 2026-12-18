/**
 * Compact number: 15.2K, 8.8M, 1.5B, 2.2T (8,674T past a hundred trillion).
 * Values under 10,000 are written in full with thousands separators.
 * Pass a real amount, not one already counted in millions or billions:
 * use formatAmount() for values that carry a unit like "billion LBP".
 */
export function formatCompact(value, decimals = 1) {
  if (value == null || Number.isNaN(value)) return '—';
  const size = Math.abs(value);
  if (size >= 1e14) return `${Math.round(value / 1e12).toLocaleString('en')}T`;
  if (size >= 1e12) return `${(value / 1e12).toFixed(decimals)}T`;
  if (size >= 1e9) return `${(value / 1e9).toFixed(decimals)}B`;
  if (size >= 1e6) return `${(value / 1e6).toFixed(decimals)}M`;
  if (size >= 1e4) return `${(value / 1e3).toFixed(size >= 1e5 ? 0 : 1)}K`;
  return Math.round(value).toLocaleString('en');
}

const UNIT_SCALES = { thousand: 1e3, million: 1e6, billion: 1e9 };

/**
 * Splits a data unit into its scale and its base unit:
 *   "billion LBP" -> { multiplier: 1e9, base: "LBP" }
 *   "tons"        -> { multiplier: 1,   base: "tons" }
 */
export function splitUnit(unit = '') {
  const [first, ...rest] = unit.split(' ');
  const multiplier = UNIT_SCALES[first.toLowerCase()];
  return multiplier ? { multiplier, base: rest.join(' ') } : { multiplier: 1, base: unit };
}

const AMOUNT_SCALES = [
  [1e12, 'trillion'],
  [1e9, 'billion'],
  [1e6, 'million'],
];

/**
 * A value in its data unit, written as one real amount with a single scale word,
 * so scale words never stack ("8.7M billion LBP" is never written):
 *   formatAmountParts(8674397.9, "billion LBP") -> { number: "8,674 trillion", unit: "LBP" }
 *   formatAmountParts(15245, "million kWh")     -> { number: "15.2 billion", unit: "kWh" }
 *   formatAmountParts(426128, "requests")       -> { number: "426,128", unit: "requests" }
 */
export function formatAmountParts(value, unit = '') {
  const { multiplier, base } = splitUnit(unit);
  if (value == null || Number.isNaN(value)) return { number: '—', unit: base };
  const amount = value * multiplier;
  const scale = AMOUNT_SCALES.find(([size]) => Math.abs(amount) >= size);
  if (!scale) {
    const decimals = Math.abs(amount) < 100 ? 2 : 0;
    return { number: amount.toLocaleString('en', { maximumFractionDigits: decimals }), unit: base };
  }
  const scaled = amount / scale[0];
  const decimals = Math.abs(scaled) >= 100 ? 0 : 1;
  const number = scaled.toLocaleString('en', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  return { number: `${number} ${scale[1]}`, unit: base };
}

/** formatAmountParts() as one string: "8,674 trillion LBP". */
export function formatAmount(value, unit = '') {
  const { number, unit: base } = formatAmountParts(value, unit);
  return base ? `${number} ${base}` : number;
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
