import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { seriesColor } from '../../constants/settings.js';
import { t, unitName } from '../../i18n/index.js';
import { formatAmount, formatNumber, formatUsdBillions } from '../../lib/format.js';

const DEFAULT_SIZE = { width: 800, height: 320 }; // until measured; the real height comes from CSS
// `left` is the smallest left margin; it widens to fit the longest y-axis label.
const PAD = { left: 58, right: 14, top: 14, bottom: 30 };
const AXIS_CHAR_WIDTH = 7; // px per character of a y-axis label (12px Cairo, generous)
const Y_TICKS = 4; // grid lines above zero
const SHOW_DOTS_UP_TO = 40; // points; denser charts get no markers

/**
 * Which rows get an x-axis label. Aims for one label every ~90px (~42px when
 * there are 12 points or fewer, e.g. one year of months). The last point is
 * always labelled; the label before it is dropped if the two would crowd.
 */
function xLabelIndexes(pointCount, width) {
  const spacing = pointCount <= 12 ? 42 : 90;
  const step = Math.max(1, Math.ceil(pointCount / Math.max(2, Math.floor(width / spacing))));
  const indexes = [];
  for (let i = 0; i < pointCount; i += step) indexes.push(i);
  const last = pointCount - 1;
  if (indexes[indexes.length - 1] !== last) {
    if (last - indexes[indexes.length - 1] < step * 0.75 && indexes.length > 1) indexes.pop();
    indexes.push(last);
  }
  return indexes;
}

/** A round step (1, 2, 2.5 or 5 times a power of ten) that splits `range` into about `parts`. */
function niceStep(range, parts) {
  const rough = range / parts;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].find((factor) => factor * power >= rough);
  return step * power;
}

/**
 * Pixel scales for the chart: x from row index, y from value. The y-axis runs
 * on round steps (0, 2,000,000, 4,000,000 ...) and `padLeft` leaves room for
 * the longest tick label, as written by `formatTick`.
 */
function buildScales(rows, visibleSeries, valueOf, { width, height }, formatTick) {
  const count = rows.length;
  const allValues = visibleSeries.flatMap((s) => rows.map((row) => valueOf(row, s)));
  const step = niceStep(Math.max(...allValues, 0) - Math.min(0, ...allValues) || 1, Y_TICKS);
  const low = Math.floor(Math.min(0, ...allValues) / step) * step;
  const high = Math.max(low + step, Math.ceil(Math.max(...allValues) / step) * step);
  const yTicks = [];
  for (let tick = low; tick <= high + step / 2; tick += step) yTicks.push(tick);
  const longestLabel = Math.max(...yTicks.map((tick) => formatTick(tick).length));
  const padLeft = Math.max(PAD.left, Math.ceil(longestLabel * AXIS_CHAR_WIDTH) + 12);
  return {
    padLeft,
    xOf: (i) => padLeft + (count === 1 ? 0 : i / (count - 1)) * (width - padLeft - PAD.right),
    yOf: (value) => PAD.top + (1 - (value - low) / (high - low)) * (height - PAD.top - PAD.bottom),
    yTicks,
  };
}

/**
 * Multi-series SVG line chart with grid, axis labels, point markers and a
 * hover tooltip. Lines draw themselves in when `animationKey` changes.
 *
 * The grid, labels and lines are built once per data or size change; moving
 * the pointer only redraws the small hover guide and the tooltip.
 *
 * Props:
 *   rows          – [period, value 0, value 1, ...]
 *   seriesNames   – names of all series
 *   visibleSeries – indexes of the series to draw
 *   valueOf       – (row, seriesIndex) => number (applies the dollar conversion)
 *   inUsd         – axis and tooltip show dollar amounts
 *   unit          – the data's unit ("billion LBP"), written above the y-axis and in the tooltip
 *   labelOf       – period => x-axis label
 *   animationKey  – change it to replay the draw-in animation
 */
export default function LineChart({ rows, seriesNames, visibleSeries, valueOf, inUsd, unit, labelOf, animationKey }) {
  const svgRef = useRef(null);
  const tipRef = useRef(null);
  const [size, setSize] = useState(null); // null until measured
  const [hoverIndex, setHoverIndex] = useState(null);
  const [tipLeft, setTipLeft] = useState(0);
  const lastHoveredRow = useRef(null);
  const pendingFrame = useRef(0);

  // Track the rendered size; the chart is drawn in real pixels.
  useLayoutEffect(() => {
    const svg = svgRef.current;
    const measure = () => {
      const width = svg.clientWidth || DEFAULT_SIZE.width;
      const height = svg.clientHeight || DEFAULT_SIZE.height;
      setSize((previous) => (previous?.width === width && previous?.height === height ? previous : { width, height }));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(svg);
    return () => observer.disconnect();
  }, []);

  useEffect(() => () => cancelAnimationFrame(pendingFrame.current), []);

  const { width: chartWidth, height: chartHeight } = size ?? DEFAULT_SIZE;
  const count = rows.length;

  // Y-axis labels: plain numbers; the unit (or "billion US dollars") is written above the axis.
  const formatTick = formatNumber;
  const scales = useMemo(
    () => buildScales(rows, visibleSeries, valueOf, { width: chartWidth, height: chartHeight }, formatTick),
    [rows, visibleSeries, valueOf, chartWidth, chartHeight, formatTick],
  );
  const { xOf, yOf, padLeft } = scales;

  // ---- Static drawing: grid, axis labels, lines, point markers ---------------
  const staticDrawing = useMemo(() => {
    return (
      <>
        {/* Grid and y-axis labels */}
        {scales.yTicks.map((tick) => (
          <g key={tick}>
            <line className="grid-line" x1={padLeft} x2={chartWidth - PAD.right} y1={yOf(tick)} y2={yOf(tick)} />
            <text x={padLeft - 6} y={yOf(tick) + 4} textAnchor="end">
              {formatTick(tick)}
            </text>
          </g>
        ))}

        {/* X-axis labels: first one left-aligned, last one right-aligned */}
        {xLabelIndexes(count, chartWidth).map((i) => (
          <text
            key={i}
            x={xOf(i)}
            y={chartHeight - 8}
            textAnchor={i === 0 ? 'start' : i === count - 1 ? 'end' : 'middle'}
          >
            {labelOf(rows[i][0])}
          </text>
        ))}

        {/* Lines */}
        {visibleSeries.map((s) => (
          <path
            key={`line-${s}`}
            className="series-line"
            stroke={seriesColor(s)}
            d={rows.map((row, j) => `${j ? 'L' : 'M'}${xOf(j).toFixed(1)} ${yOf(valueOf(row, s)).toFixed(1)}`).join('')}
          />
        ))}

        {/* Point markers on short charts */}
        {count <= SHOW_DOTS_UP_TO &&
          visibleSeries.flatMap((s) =>
            rows.map((row, j) => (
              <circle
                key={`dot-${s}-${j}`}
                cx={xOf(j).toFixed(1)}
                cy={yOf(valueOf(row, s)).toFixed(1)}
                r="3.5"
                fill="#fff"
                stroke={seriesColor(s)}
                strokeWidth="2"
              />
            )),
          )}
      </>
    );
  }, [scales, rows, visibleSeries, valueOf, labelOf, formatTick, chartWidth, chartHeight, count, xOf, yOf, padLeft]);

  // ---- Draw-in animation -----------------------------------------------------
  // On a new animationKey the lines are "drawn" with a dash offset; on a plain
  // resize they are shown whole straight away.
  const lastAnimationKey = useRef(null);
  useLayoutEffect(() => {
    if (size == null) return;
    const lines = svgRef.current.querySelectorAll('.series-line');
    const replay = lastAnimationKey.current !== animationKey;
    lastAnimationKey.current = animationKey;
    lines.forEach((line) => {
      if (!replay) {
        line.style.strokeDasharray = '';
        line.style.strokeDashoffset = '';
        return;
      }
      const length = line.getTotalLength();
      line.style.transition = 'none';
      line.style.strokeDasharray = length;
      line.style.strokeDashoffset = length;
      line.getBoundingClientRect(); // commit the start state before animating
      line.style.transition = '';
      line.style.strokeDashoffset = 0;
    });
  }, [animationKey, size]);

  // ---- Hover / touch ---------------------------------------------------------
  // Mouse: the tooltip follows the pointer and hides when it leaves.
  // Touch and pen: tap or drag sideways to pick a point; the tooltip stays after lifting.
  // Pointer events can arrive faster than the screen refreshes, so the hovered
  // point is updated at most once per frame.
  const handlePointerMove = (event) => {
    const { clientX } = event;
    cancelAnimationFrame(pendingFrame.current);
    pendingFrame.current = requestAnimationFrame(() => {
      const box = svgRef.current.getBoundingClientRect();
      const x = (clientX - box.left) * (chartWidth / box.width);
      const index = Math.round(((x - padLeft) / (chartWidth - padLeft - PAD.right)) * (count - 1));
      setHoverIndex(Math.max(0, Math.min(count - 1, index)));
    });
  };
  const handlePointerLeave = (event) => {
    if (event.pointerType !== 'mouse') return;
    cancelAnimationFrame(pendingFrame.current);
    setHoverIndex(null);
  };

  // Keep the tooltip inside the chart once its width is known.
  useLayoutEffect(() => {
    if (hoverIndex == null || !tipRef.current) return;
    const box = svgRef.current.getBoundingClientRect();
    const pointX = (xOf(hoverIndex) / chartWidth) * box.width;
    const left = Math.max(0, Math.min(pointX + 12, box.width - tipRef.current.offsetWidth));
    setTipLeft((previous) => (Math.abs(previous - left) < 0.5 ? previous : left));
  }, [hoverIndex, xOf, chartWidth]);

  // The tooltip keeps showing the last hovered row while it fades out.
  const hoveredRow = hoverIndex == null ? null : rows[Math.min(hoverIndex, count - 1)];
  if (hoveredRow) lastHoveredRow.current = hoveredRow;
  const tipRow = hoveredRow ?? lastHoveredRow.current;
  const formatTip = (value) => (inUsd ? formatUsdBillions(value) : formatAmount(value, unit));
  const axisUnit = inUsd ? t('chart.usdAxis') : unitName(unit);

  return (
    // Charts read left to right in both languages (time runs left to right).
    <div className="chart-area" dir="ltr">
      {axisUnit && <div className="chart-axis-unit">{axisUnit}</div>}
      <svg
        className="line-chart"
        ref={svgRef}
        viewBox={`0 0 ${chartWidth} ${chartHeight}`}
        onPointerDown={handlePointerMove}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        {staticDrawing}

        {/* Hover guide */}
        {hoveredRow && (
          <>
            <line
              x1={xOf(hoverIndex)}
              x2={xOf(hoverIndex)}
              y1={PAD.top}
              y2={chartHeight - PAD.bottom}
              stroke="var(--muted)"
              strokeDasharray="3 3"
            />
            {visibleSeries.map((s) => (
              <circle
                key={`hover-${s}`}
                cx={xOf(hoverIndex)}
                cy={yOf(valueOf(hoveredRow, s))}
                r="5"
                fill={seriesColor(s)}
                stroke="var(--surface)"
                strokeWidth="2"
              />
            ))}
          </>
        )}
        <rect x={padLeft} y="0" width={chartWidth - padLeft - PAD.right} height={chartHeight} fill="transparent" />
      </svg>

      <div ref={tipRef} className="chart-tooltip" style={{ left: tipLeft, opacity: hoveredRow ? 1 : 0 }}>
        {tipRow && (
          <>
            <b>{tipRow[0]}</b>
            {visibleSeries.map((s) => (
              <div key={s}>
                {seriesNames[s]}: {formatTip(valueOf(tipRow, s))}
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
