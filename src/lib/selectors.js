import { lbpBillionsToUsdBillions } from './currency.js';
import { formatCompact, formatUsdBillions } from './format.js';

/**
 * Reads one number from a data row using a selector from the JSON config.
 * Series indexes are 0-based, in the order of the indicator's `series` list
 * (row[0] is the period, so series i is row[i + 1]).
 *
 *   { "series": 0 }                  one series
 *   { "sum": [0, 1, 2] }             sum of several series
 *   { "ratio": [0, 1] }              series 0 ÷ series 1
 *   add "toUsd": true                billions of lira -> billions of dollars at the official rate
 *
 * A missing selector means { "series": 0 }.
 */
export function selectValue(row, selector = { series: 0 }) {
  const seriesValue = (index) => row[index + 1];
  let value;
  if (selector.sum) value = selector.sum.reduce((total, index) => total + seriesValue(index), 0);
  else if (selector.ratio) value = seriesValue(selector.ratio[0]) / seriesValue(selector.ratio[1]);
  else value = seriesValue(selector.series ?? 0);
  return selector.toUsd ? lbpBillionsToUsdBillions(value, row[0]) : value;
}

/**
 * Formats a value as the JSON config asks:
 *   "compact" – 15.2K, 8.8M ...   "usd" – $96.9bn   "percent" – a ratio as 85%
 * plus an optional `suffix` (" m kWh").
 */
export function formatValue(value, { format = 'compact', suffix = '' } = {}) {
  let text;
  if (format === 'usd') text = formatUsdBillions(value);
  else if (format === 'percent') text = `${Math.round(value * 100)}%`;
  else text = formatCompact(value);
  return text + suffix;
}
