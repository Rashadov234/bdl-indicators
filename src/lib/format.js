/**
 * Number formatting, in the current language (see src/i18n/index.js). Both
 * languages use Western digits; in Arabic, numbers with a sign, "%" or "$" are
 * wrapped with isolate() so right-to-left text doesn't reorder them.
 */
import { isolate, t, unitName } from '../i18n/index.js';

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
 * never rescaled to trillions or shortened to "8.7M". The unit is translated.
 *   formatAmountParts(8674397.9, "billion LBP") -> { number: "8,674,397.9", unit: "billion LBP" }
 */
export function formatAmountParts(value, unit = '') {
  return { number: formatNumber(value), unit: unitName(unit) };
}

/** formatAmountParts() as one string: "8,674,397.9 billion LBP". */
export function formatAmount(value, unit = '') {
  const { number, unit: name } = formatAmountParts(value, unit);
  return name ? `${number} ${name}` : number;
}

/** A value in billions of dollars: "$96.9bn", or "$450m" below one billion ("96.9 مليار دولار" in Arabic). */
export function formatUsdBillions(billions) {
  return billions >= 1
    ? t('amount.usdBillions', { value: billions.toFixed(1) })
    : t('amount.usdMillions', { value: (billions * 1000).toFixed(0) });
}

/** Whole-number % change from `base` to `value`; null when there is no base. */
export function percentChange(value, base) {
  return base ? Math.round((value / base - 1) * 100) : null;
}

/**
 * A percentage: "+12%", "−40%", "41.2%".
 *   signed   – explicit "+" for gains (and a true minus sign for losses)
 *   decimals – decimals to show (default 0)
 *   grouped  – thousands separators ("+2,142%")
 */
export function formatPercent(number, { signed = false, decimals = 0, grouped = false } = {}) {
  if (number == null || Number.isNaN(number)) return '—';
  let text = grouped
    ? Math.abs(number).toLocaleString('en', { maximumFractionDigits: decimals })
    : Math.abs(number).toFixed(decimals);
  if (number < 0) text = `−${text}`;
  else if (signed && number > 0) text = `+${text}`;
  return isolate(`${text}%`);
}
