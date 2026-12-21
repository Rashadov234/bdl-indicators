import { useChartOpener, useYear } from '../../context/PageContext.jsx';
import CASH_RACE from '../../data/config/cash-race.json';
import { getYearlyVariant } from '../../data/indicators.js';
import { seriesName, t } from '../../i18n/index.js';
import { formatAmount, formatPercent } from '../../lib/format.js';
import GrowBar from '../GrowBar.jsx';

const RACE_ID = CASH_RACE.indicator;
const race = getYearlyVariant(RACE_ID);
const CASH = CASH_RACE.cashSeries + 1; // row index of lira cash outside BDL
const RESERVES = CASH_RACE.reservesSeries + 1; // row index of BDL's foreign currencies
const largestValue = Math.max(...race.rows.flatMap((row) => [row[CASH], row[RESERVES]]));
const lastRow = race.rows[race.rows.length - 1];
/** First year the cash outside BDL was larger than BDL's foreign-currency holdings. */
const crossoverRow = race.rows.find((row) => row[CASH] > row[RESERVES]);

/** Two bars: BDL's foreign-currency holdings vs. lira cash outside BDL. */
export default function CashRace() {
  const { year } = useYear();
  const openChartOnClick = useChartOpener();

  // Years after the series ends show the last available reading.
  const row = race.rows.find((r) => Number(r[0]) === year) || lastRow;
  const bars = [
    { label: seriesName(race.series[CASH_RACE.reservesSeries]), value: row[RESERVES], color: 'var(--accent-bar)' },
    { label: seriesName(race.series[CASH_RACE.cashSeries]), value: row[CASH], color: 'var(--orange)' },
  ];
  const cashToReserves = row[CASH] / row[RESERVES];
  const yearLabel = Number(row[0]) !== year ? t('cash.seriesEnds', { year: row[0] }) : year;

  return (
    <div className="card cash-race">
      <b className="card-title">{t('cash.title')}</b>
      <div className="note">
        {t('cash.note')}
        {crossoverRow && t('cash.crossover', { year: crossoverRow[0] })}
      </div>

      <div>
        {bars.map((bar) => (
          <div key={bar.label} className="race-row">
            <div className="race-label">
              <span>{bar.label}</span>
              <b>{formatAmount(bar.value, race.unit)}</b>
            </div>
            <div className="race-track">
              {/* keyed by year: both bars regrow from zero on every year change */}
              <GrowBar key={year} percent={Math.max((bar.value / largestValue) * 100, 0.6)} color={bar.color} />
            </div>
          </div>
        ))}
      </div>

      <div className="note">
        {t('cash.ratio', { year: yearLabel, percent: formatPercent(cashToReserves * 100) })}
      </div>

      <button className="pill align-start" onClick={openChartOnClick(RACE_ID)}>
        {t('common.openFullChart')}
      </button>
    </div>
  );
}
