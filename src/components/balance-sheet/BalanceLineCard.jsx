import { BASELINE_YEAR } from '../../constants/settings.js';
import { useChartOpener, useYear } from '../../context/PageContext.jsx';
import { getYearlyVariant, yearlyRange } from '../../data/indicators.js';
import { lbpBillionsToUsdBillions } from '../../lib/currency.js';
import { seriesName, t } from '../../i18n/index.js';
import { formatPercent, formatUsdBillions, percentChange } from '../../lib/format.js';
import GrowBar from '../GrowBar.jsx';

/** Smallest bar width in %, so a category worth almost nothing still shows a sliver. */
const MIN_BAR_PERCENT = 0.6;

/**
 * One balance-sheet line (e.g. loans or deposits) for the chosen year: its
 * total in dollars at the official rate, one bar per category, and a button
 * that opens the indicator's full chart.
 *
 * Bars share one scale, the largest category in any year, so they grow and
 * shrink as the year changes. Rows are [year, category 0, category 1, ...].
 * `colors` gives each category's bar colour, in series order; `id` lets links scroll to the card.
 */
export default function BalanceLineCard({ id, indicator, title, description, colors }) {
  const { year } = useYear();
  const openChartOnClick = useChartOpener();

  const variant = getYearlyVariant(indicator);
  const { first, last } = yearlyRange(indicator);
  const toUsd = (row) => row.slice(1).map((lbp) => lbpBillionsToUsdBillions(lbp, row[0]));
  const largest = Math.max(...variant.rows.flatMap(toUsd));
  const totalFor = (row) => toUsd(row).reduce((sum, value) => sum + value, 0);

  // The chosen year, kept inside the years that have data.
  const shownYear = Math.min(Math.max(year, first), last);
  const row = variant.rows.find((r) => Number(r[0]) === shownYear);
  const values = toUsd(row);
  const baselineRow = variant.rows.find((r) => Number(r[0]) === BASELINE_YEAR);
  const change = baselineRow ? percentChange(totalFor(row), totalFor(baselineRow)) : null;

  return (
    <div className="card balance-line-card" id={id}>
      <b className="card-title">{title}</b>
      <div className="note">{description}</div>

      <div>
        <div className="big-number balance-line-total">{formatUsdBillions(totalFor(row))}</div>
        <div className="note">
          {shownYear}
          {year !== shownYear ? t('common.nearestYear') : ''}
          {change != null &&
            ` · ${t('common.vsYear', { change: formatPercent(change, { signed: true }), year: BASELINE_YEAR })}`}
        </div>
      </div>

      <div>
        {variant.series.map((name, i) => (
          <div key={name} className="race-row">
            <div className="race-label">
              <span>{seriesName(name)}</span>
              <b>{formatUsdBillions(values[i])}</b>
            </div>
            <div className="race-track">
              {/* keyed by year: the bars regrow from zero on every year change */}
              <GrowBar
                key={shownYear}
                percent={Math.max((values[i] / largest) * 100, MIN_BAR_PERCENT)}
                color={colors[i]}
              />
            </div>
          </div>
        ))}
      </div>

      <button className="pill align-start" onClick={openChartOnClick(indicator)}>
        {t('common.openFullChart')}
      </button>
    </div>
  );
}
