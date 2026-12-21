import { BASELINE_YEAR } from '../../constants/settings.js';
import { useChartOpener, useYear } from '../../context/PageContext.jsx';
import { getYearlyVariant } from '../../data/indicators.js';
import { lbpBillionsToUsdBillions } from '../../lib/currency.js';
import { formatUsdBillions, percentChange, signed } from '../../lib/format.js';

const GOLD_INDICATOR = 'gold';

/** BDL's gold in dollars at the official rate, one entry per year. */
const goldByYear = getYearlyVariant(GOLD_INDICATOR).rows.map(([year, lbp]) => ({
  year: Number(year),
  usd: lbpBillionsToUsdBillions(lbp, year),
}));
const highestValue = Math.max(...goldByYear.map((g) => g.usd));
const baselineValue = goldByYear.find((g) => g.year === BASELINE_YEAR)?.usd;
const firstYear = goldByYear[0].year;
const lastYear = goldByYear[goldByYear.length - 1].year;

/** Gold ingot, the value for the chosen year and a clickable bar per year. */
export default function GoldBars({ id }) {
  const { year, setYear } = useYear();
  const openChartOnClick = useChartOpener();
  const current = goldByYear.find((g) => g.year === year);

  return (
    <div className="card gold-card" id={id}>
      <div>
        <svg className="gold-ingot" viewBox="0 0 120 70" aria-hidden="true">
          <path d="M20 20h80l18 44H2z" fill="var(--gold)" />
          <path d="M28 24h64l12 34H16z" fill="var(--gold-light)" />
          <path d="M34 28h30l-4 8H30z" fill="#fff6" />
        </svg>
        <h3>BDL's gold</h3>
        <div className="big-number">{current ? formatUsdBillions(current.usd) : '—'}</div>
        {current && (
          <div className="note">
            {year} · {signed(percentChange(current.usd, baselineValue))}% vs {BASELINE_YEAR}. Tap or click a bar to
            jump to that year.
          </div>
        )}
        <button className="pill gold-chart-button" onClick={openChartOnClick(GOLD_INDICATOR)}>
          Open full chart →
        </button>
      </div>

      <div>
        <div className="gold-bars">
          {goldByYear.map((g) => (
            <button
              key={g.year}
              className={g.year === year ? 'is-current' : ''}
              style={{ height: `${(g.usd / highestValue) * 100}%` }}
              aria-label={`${g.year}: ${formatUsdBillions(g.usd)}`}
              onClick={() => setYear(g.year)}
            />
          ))}
        </div>
        <div className="note gold-axis">
          <span>{firstYear}</span>
          <span>Value in $ at the official rate</span>
          <span>{lastYear}</span>
        </div>
      </div>
    </div>
  );
}
