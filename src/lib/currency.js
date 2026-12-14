/**
 * Lira → dollar conversion at Banque du Liban's official rate, using the rate
 * history in src/data/exchange-rates.json (each entry applies from its
 * "YYYY-MM" month on, until the next entry).
 */
import EXCHANGE_RATES from '../data/exchange-rates.json';

/**
 * The official rate (LBP per $) in force for a period.
 * `period` is "YYYY" (read as December of that year), "YYYY-MM" or "YYYY-MM-DD".
 */
function officialRate(period) {
  const month = period.length === 4 ? `${period}-12` : period.slice(0, 7);
  let rate = EXCHANGE_RATES[0].rate;
  for (const entry of EXCHANGE_RATES) {
    if (entry.from <= month) rate = entry.rate;
  }
  return rate;
}

/** Billions of lira -> billions of dollars, at the official rate of the period. */
export function lbpBillionsToUsdBillions(lbpBillions, period) {
  return lbpBillions / officialRate(period);
}

/** "February 2023" from "2023-02"; `monthsBack: 1` gives the month before ("January 2023"). */
function monthLabel(month, { monthsBack = 0 } = {}) {
  const [year, monthNumber] = month.split('-').map(Number);
  const date = new Date(Date.UTC(year, monthNumber - 1 - monthsBack, 15));
  return date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

/**
 * The rate history as a phrase, e.g.
 * "1,507.5 LBP/$ until January 2023, 15,000 from February 2023 and 89,500 from January 2024".
 */
export function describeRates() {
  const parts = EXCHANGE_RATES.map((entry, i) => {
    const rate = entry.rate.toLocaleString('en');
    if (i > 0) return `${rate} from ${monthLabel(entry.from)}`;
    const next = EXCHANGE_RATES[1];
    return next ? `${rate} LBP/$ until ${monthLabel(next.from, { monthsBack: 1 })}` : `${rate} LBP/$`;
  });
  if (parts.length === 1) return parts[0];
  return `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;
}

/** The months in which the official rate changed: ["February 2023", "January 2024"]. */
export function rateChangeMonths() {
  return EXCHANGE_RATES.slice(1).map((entry) => monthLabel(entry.from));
}
