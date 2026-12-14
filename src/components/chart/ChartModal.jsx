import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { seriesColor } from '../../constants/settings.js';
import { useChart } from '../../context/PageContext.jsx';
import { INDICATORS_BY_ID, SECTIONS } from '../../data/indicators.js';
import { describeRates, lbpBillionsToUsdBillions, rateChangeMonths } from '../../lib/currency.js';
import { formatCompact, formatUsdBillions, percentChange, signed } from '../../lib/format.js';
import LineChart from './LineChart.jsx';

const CLOSE_ANIMATION_MS = 300;
const ALL_YEARS = 'all';
const GRANULARITY_LABELS = { year: 'Yearly', month: 'Monthly', week: 'Weekly' };
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Fresh view settings for an indicator: first variant, all years, lira, every series on. */
function defaultView(indicator) {
  return {
    variantIndex: 0,
    year: ALL_YEARS,
    inUsd: false,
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
  const sectionLabel = SECTIONS.find((section) => section.id === indicator.section)?.label ?? '';

  const years = isDetailed ? [...new Set(variant.rows.map((row) => row[0].slice(0, 4)))] : [];
  const showsOneYear = isDetailed && view.year !== ALL_YEARS;
  const rows = showsOneYear ? variant.rows.filter((row) => row[0].startsWith(view.year)) : variant.rows;
  const visibleSeries = variant.series.map((_, i) => i).filter((i) => view.visible[i]);

  const valueOf = (row, seriesIndex) => {
    const value = row[seriesIndex + 1];
    return inUsd ? lbpBillionsToUsdBillions(value, row[0]) : value;
  };

  /** "Jan" (or "17 Jul" for weekly) inside one year; "YYYY-MM" across all years. */
  const labelOf = (period) => {
    if (showsOneYear) {
      const monthName = MONTH_NAMES[Number(period.slice(5, 7)) - 1];
      return period.length > 7 ? `${Number(period.slice(8))} ${monthName}` : monthName;
    }
    return period.length > 7 ? period.slice(0, 7) : period;
  };

  return (
    <>
      <div className="chart-header">
        <div>
          <div className="note">{sectionLabel}</div>
          <h2 id="chart-title">{indicator.title}</h2>
        </div>
        <button ref={closeButtonRef} className="close-button" aria-label="Close" onClick={onClose}>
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
            {GRANULARITY_LABELS[v.granularity]}
          </button>
        ))}
        {canShowUsd && (
          <>
            <span className="chart-controls-divider" />
            <button className={`pill${inUsd ? ' is-active' : ''}`} onClick={() => updateView({ inUsd: !inUsd })}>
              In US dollars
            </button>
          </>
        )}
      </div>

      {isDetailed && (
        <div className="year-picker">
          <label htmlFor="chart-year">Year</label>
          <select id="chart-year" value={view.year} onChange={(event) => updateView({ year: event.target.value })}>
            <option value={ALL_YEARS}>All years</option>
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
          variant.series.map((name, i) => (
            <button key={name} className={view.visible[i] ? '' : 'is-off'} onClick={() => toggleSeries(i)}>
              <span className="legend-dot" style={{ background: seriesColor(i) }} />
              {name}
            </button>
          ))}
      </div>

      <LineChart
        rows={rows}
        seriesNames={variant.series}
        visibleSeries={visibleSeries}
        valueOf={valueOf}
        inUsd={inUsd}
        labelOf={labelOf}
        animationKey={animationKey}
      />

      <ChartStats
        key={animationKey}
        rows={rows}
        variant={variant}
        seriesIndex={visibleSeries[0]}
        valueOf={valueOf}
        inUsd={inUsd}
      />

      {canShowUsd && (
        <p className="note">
          {inUsd
            ? `Dollar values divide lira by the official rate in force (${describeRates()}).`
            : `Lira values jump in ${rateChangeMonths().join(' and ')} when BDL revalued at new official rates — try “In US dollars”.`}
        </p>
      )}
    </>
  );
});

/** Peak, low, latest and total change for the first visible series. */
function ChartStats({ rows, variant, seriesIndex, valueOf, inUsd }) {
  const values = rows.map((row) => valueOf(row, seriesIndex));
  const peak = Math.max(...values);
  const low = Math.min(...values);
  const latest = values[values.length - 1];
  const unit = inUsd ? '' : ` ${variant.unit}`;
  const format = (value) => (inUsd ? formatUsdBillions(value) : formatCompact(value));
  const change = values[0] ? `${signed(percentChange(latest, values[0]), { grouped: true })}%` : '—';
  const seriesSuffix = variant.series.length > 1 ? ` · ${variant.series[seriesIndex]}` : '';

  const stats = [
    [`Peak · ${rows[values.indexOf(peak)][0]}`, format(peak) + unit],
    [`Low · ${rows[values.indexOf(low)][0]}`, format(low) + unit],
    [`Latest · ${rows[rows.length - 1][0]}`, format(latest) + unit],
    [`Change since ${rows[0][0]}`, change],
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
