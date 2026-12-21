import { seriesColor } from '../../constants/settings.js';
import { t, unitName } from '../../i18n/index.js';
import { formatNumber } from '../../lib/format.js';

const PERIOD_KEYS = { year: 'chart.tableYear', month: 'chart.tableMonth', week: 'chart.tableWeek' };

/**
 * The chart's data as a table: one row per period, one column per series that
 * is switched on in the legend. It shows exactly what the chart shows (same
 * rows, same series, lira or dollars), with the unit written once above it.
 * Monthly and weekly data come one year at a time (ChartModal picks the year).
 */
export default function ChartTable({ rows, seriesNames, visibleSeries, valueOf, inUsd, unit, granularity, periodLabel }) {
  const unitLabel = inUsd ? t('chart.usdAxis') : unitName(unit);
  const decimals = inUsd ? 2 : 1; // dollar values are in billions: keep two decimals for the small ones

  return (
    <div className="chart-table-area">
      {unitLabel && <div className="chart-axis-unit">{unitLabel}</div>}
      <div className="chart-table-scroll" tabIndex={0}>
        <table className="chart-table">
          <thead>
            <tr>
              <th scope="col">{t(PERIOD_KEYS[granularity])}</th>
              {visibleSeries.map((i) => (
                <th key={i} scope="col" className="is-number">
                  {seriesNames.length > 1 && <span className="legend-dot" style={{ background: seriesColor(i) }} />}
                  {seriesNames[i]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row[0]}>
                <th scope="row">{periodLabel(row[0])}</th>
                {visibleSeries.map((i) => (
                  <td key={i} className="is-number">
                    {row[i + 1] == null ? '—' : formatNumber(valueOf(row, i), decimals)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
