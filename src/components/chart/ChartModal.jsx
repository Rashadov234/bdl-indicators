import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { seriesColor } from '../../constants/settings.js';
import { useChart } from '../../context/PageContext.jsx';
import { INDICATORS_BY_ID, SECTIONS } from '../../data/indicators.js';
import { describeRates, lbpBillionsToUsdBillions, rateChangeMonths } from '../../lib/currency.js';
import { indicatorTitle, joinList, locale, sectionLabel, seriesName, t } from '../../i18n/index.js';
import { formatAmount, formatPercent, formatUsdBillions, percentChange } from '../../lib/format.js';
import ChartTable from './ChartTable.jsx';
import LineChart from './LineChart.jsx';

const CLOSE_ANIMATION_MS = 300;
const ALL_YEARS = 'all';
const GRANULARITY_KEYS = { year: 'chart.yearly', month: 'chart.monthly', week: 'chart.weekly' };

/** Short month name in the current language: "Jan" / "كانون الثاني" (month 1–12). */
const monthName = (month) =>
  new Date(Date.UTC(2000, month - 1, 15)).toLocaleDateString(locale(), { month: 'short', timeZone: 'UTC' });

/** Fresh view settings for an indicator: first variant, all years, lira, every series on. */
function defaultView(indicator) {
  return {
    variantIndex: 0,
    year: ALL_YEARS,
    inUsd: false,
    showTable: false, // "Chart" / "Table" switch
    visible: indicator.variants[0].series.map(() => true),
  };
}

/**
 * Chart pop-up for one indicator. It zooms out from the point that was
 * clicked, and offers: Yearly / Monthly / Weekly, a year menu for monthly and
 * weekly data, "In US dollars" for indicators marked usdConvertible, and a
 * legend that toggles series.
 *
 * This component only runs the open / close animation; the panel's content is
 * ChartContent, which is memoised so that starting or ending the animation
 * doesn't redraw the chart.
 */
export default function ChartModal() {
  const { chart, closeChart } = useChart();
  const [indicator, setIndicator] = useState(null); // kept while the close animation runs
  const [openCount, setOpenCount] = useState(0); // a fresh ChartContent (default view) per opening
  const [isVisible, setIsVisible] = useState(false);
  const panelRef = useRef(null);
  const closeButtonRef = useRef(null);

  // ---- Open / close ----------------------------------------------------------
  useEffect(() => {
    if (chart) {
      setIndicator(INDICATORS_BY_ID[chart.id]);
      setOpenCount((count) => count + 1);
      return undefined;
    }
    setIsVisible(false);
    const timer = setTimeout(() => setIndicator(null), CLOSE_ANIMATION_MS);
    return () => clearTimeout(timer);
  }, [chart]);

  // Grow out of the clicked point: set the transform origin, then reveal next frame.
  useLayoutEffect(() => {
    if (!chart || !indicator || isVisible) return undefined;
    const panel = panelRef.current;
    const box = panel.getBoundingClientRect(); // still scaled down, centred on the same point
    const left = box.left + box.width / 2 - panel.offsetWidth / 2;
    const top = box.top + box.height / 2 - panel.offsetHeight / 2;
    panel.style.transformOrigin = `${chart.origin.x - left}px ${chart.origin.y - top}px`;
    const frame = requestAnimationFrame(() => setIsVisible(true));
    closeButtonRef.current.focus();
    return () => cancelAnimationFrame(frame);
  }, [chart, indicator, isVisible]);

  // Lock page scrolling and listen for Escape while open.
  useEffect(() => {
    if (!indicator) return undefined;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event) => event.key === 'Escape' && closeChart();
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [indicator, closeChart]);

  if (!indicator) return null;

  return (
    <div
      className={`chart-overlay${isVisible && chart ? ' is-visible' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="chart-title"
      onClick={(event) => event.target === event.currentTarget && closeChart()}
    >
      <div className="chart-panel" ref={panelRef}>
        <ChartContent key={openCount} indicator={indicator} onClose={closeChart} closeButtonRef={closeButtonRef} />
      </div>
    </div>
  );
}

/** Everything inside the pop-up: header, controls, legend, chart, stats and note. */
const ChartContent = memo(function ChartContent({ indicator, onClose, closeButtonRef }) {
  const [view, setView] = useState(() => defaultView(indicator));
  const [animationKey, setAnimationKey] = useState(0);

  // ---- View changes (each one replays the chart's draw-in animation) ---------
  const updateView = (changes) => {
    setView((current) => ({ ...current, ...changes }));
    setAnimationKey((k) => k + 1);
  };

  const selectVariant = (index) =>
    updateView({ variantIndex: index, year: ALL_YEARS, visible: indicator.variants[index].series.map(() => true) });

  const toggleSeries = (index) => {
    const isLastVisible = view.visible.filter(Boolean).length === 1 && view.visible[index];
    if (isLastVisible) return; // always keep one line on screen
    updateView({ visible: view.visible.map((on, i) => (i === index ? !on : on)) });
  };

  // ---- Data for the chart ------------------------------------------------------
  const variant = indicator.variants[view.variantIndex];
  const isDetailed = variant.granularity !== 'year'; // monthly or weekly
  const canShowUsd = Boolean(indicator.usdConvertible);
  const inUsd = view.inUsd;
  const section = SECTIONS.find((s) => s.id === indicator.section);
  const sectionName = section ? sectionLabel(section.id, section.label) : '';
  const seriesNames = variant.series.map(seriesName);

  const years = isDetailed ? [...new Set(variant.rows.map((row) => row[0].slice(0, 4)))] : [];
  // The table shows monthly / weekly data one year at a time: the latest year until one is picked.
  const tableYearOnly = view.showTable && isDetailed;
  const year = tableYearOnly && view.year === ALL_YEARS ? years[years.length - 1] : view.year;
  const showsOneYear = isDetailed && year !== ALL_YEARS;
  const rows = showsOneYear ? variant.rows.filter((row) => row[0].startsWith(year)) : variant.rows;
  const visibleSeries = variant.series.map((_, i) => i).filter((i) => view.visible[i]);

  const valueOf = (row, seriesIndex) => {
    const value = row[seriesIndex + 1];
    return inUsd ? lbpBillionsToUsdBillions(value, row[0]) : value;
  };

  /** "Jan" (or "17 Jul" for weekly) inside one year; "YYYY-MM" across all years. */
  const labelOf = (period) => {
    if (showsOneYear) {
      const month = monthName(Number(period.slice(5, 7)));
      return period.length > 7 ? `${Number(period.slice(8))} ${month}` : month;
    }
    return period.length > 7 ? period.slice(0, 7) : period;
  };

  /** Full period for the table: "2018", "Jan 2023", "14 Jul 2023". */
  const periodLabel = (period) => {
    if (period.length < 7) return period;
    const month = `${monthName(Number(period.slice(5, 7)))} ${period.slice(0, 4)}`;
    return period.length > 7 ? `${Number(period.slice(8))} ${month}` : month;
  };

  return (
    <>
      <div className="chart-header">
        <div>
          <div className="note">{sectionName}</div>
          <h2 id="chart-title">{indicatorTitle(indicator)}</h2>
        </div>
        <button ref={closeButtonRef} className="close-button" aria-label={t('chart.close')} onClick={onClose}>
          ×
        </button>
      </div>

      <div className="chart-controls">
        {indicator.variants.map((v, i) => (
          <button
            key={v.granularity}
            className={`pill${i === view.variantIndex ? ' is-active' : ''}`}
            onClick={() => selectVariant(i)}
          >
            {t(GRANULARITY_KEYS[v.granularity])}
          </button>
        ))}
        {canShowUsd && (
          <>
            <span className="chart-controls-divider" />
            <button className={`pill${inUsd ? ' is-active' : ''}`} onClick={() => updateView({ inUsd: !inUsd })}>
              {t('chart.inUsd')}
            </button>
          </>
        )}
        <div className="view-switch" role="group" aria-label={t('chart.viewAs')}>
          {[false, true].map((table) => (
            <button
              key={String(table)}
              className={view.showTable === table ? 'is-active' : ''}
              aria-pressed={view.showTable === table}
              onClick={() => updateView({ showTable: table })}
            >
              <ViewIcon table={table} />
              {t(table ? 'chart.showTable' : 'chart.showChart')}
            </button>
          ))}
        </div>
      </div>

      {isDetailed && (
        <div className="year-picker">
          <label htmlFor="chart-year">{t('chart.year')}</label>
          <select id="chart-year" value={year} onChange={(event) => updateView({ year: event.target.value })}>
            {!tableYearOnly && <option value={ALL_YEARS}>{t('chart.allYears')}</option>}
            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Legend (only for multi-series charts; the empty row keeps the spacing) */}
      <div className="chart-legend">
        {variant.series.length > 1 &&
          seriesNames.map((name, i) => (
            <button key={name} className={view.visible[i] ? '' : 'is-off'} onClick={() => toggleSeries(i)}>
              <span className="legend-dot" style={{ background: seriesColor(i) }} />
              {name}
            </button>
          ))}
      </div>

      {view.showTable ? (
        <ChartTable
          key={`table-${animationKey}`} /* not the bare number: ChartStats below is keyed by it */
          rows={rows}
          seriesNames={seriesNames}
          visibleSeries={visibleSeries}
          valueOf={valueOf}
          inUsd={inUsd}
          unit={variant.unit}
          granularity={variant.granularity}
          periodLabel={periodLabel}
        />
      ) : (
        <LineChart
          rows={rows}
          seriesNames={seriesNames}
          visibleSeries={visibleSeries}
          valueOf={valueOf}
          inUsd={inUsd}
          unit={variant.unit}
          labelOf={labelOf}
          animationKey={animationKey}
        />
      )}

      <ChartStats
        key={animationKey}
        rows={rows}
        variant={variant}
        seriesIndex={visibleSeries[0]}
        seriesNames={seriesNames}
        valueOf={valueOf}
        inUsd={inUsd}
      />

      {canShowUsd && (
        <p className="note">
          {inUsd
            ? t('chart.usdNote', { rates: describeRates() })
            : t('chart.liraNote', { months: joinList(rateChangeMonths()) })}
        </p>
      )}
    </>
  );
});

/** Small icon for the Chart / Table switch: a line, or a grid. */
function ViewIcon({ table }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      {table ? (
        <>
          <rect x="1.5" y="2.5" width="13" height="11" rx="1.5" />
          <path d="M1.5 6.5h13M1.5 10h13M6 6.5v7" />
        </>
      ) : (
        <path d="M1.5 13.5l4-5 3 3 6-8" strokeLinecap="round" strokeLinejoin="round" />
      )}
    </svg>
  );
}

/** Peak, low, latest and total change for the first visible series. */
function ChartStats({ rows, variant, seriesIndex, seriesNames, valueOf, inUsd }) {
  const values = rows.map((row) => valueOf(row, seriesIndex));
  const peak = Math.max(...values);
  const low = Math.min(...values);
  const latest = values[values.length - 1];
  const format = (value) => (inUsd ? formatUsdBillions(value) : formatAmount(value, variant.unit));
  const change = values[0]
    ? formatPercent(percentChange(latest, values[0]), { signed: true, grouped: true })
    : '—';
  const seriesSuffix = seriesNames.length > 1 ? ` · ${seriesNames[seriesIndex]}` : '';

  const stats = [
    [t('chart.peak', { period: rows[values.indexOf(peak)][0] }), format(peak)],
    [t('chart.low', { period: rows[values.indexOf(low)][0] }), format(low)],
    [t('chart.latest', { period: rows[rows.length - 1][0] }), format(latest)],
    [t('chart.changeSince', { period: rows[0][0] }), change],
  ];

  return (
    <div className="chart-stats">
      {stats.map(([label, value]) => (
        <div key={label} className="chart-stat">
          <small>
            {label}
            {seriesSuffix}
          </small>
          <b>{value}</b>
        </div>
      ))}
    </div>
  );
}
