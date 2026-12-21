import { forwardRef, useState } from 'react';
import { BASELINE_YEAR } from '../../constants/settings.js';
import { useOpenChart, useYear } from '../../context/PageContext.jsx';
import { configText, t } from '../../i18n/index.js';
import { formatAmount, formatAmountParts, formatPercent, percentChange } from '../../lib/format.js';
import Icon from '../Icon.jsx';

const ICON_COUNT = 10; // ten lit icons = the indicator's all-time peak
const RIPPLE_MS = 600;
const OPEN_DELAY_MS = 180; // let the ripple start before the chart pops up

/** "−40% vs 2018" badge text and its colour class, for the chosen year. */
function baselineBadge(value, year, baselineValue) {
  if (year === BASELINE_YEAR) return { text: t('tile.baseline'), className: '' };
  if (value == null) return { text: '', className: '' };
  const change = percentChange(value, baselineValue);
  if (change == null) return { text: '', className: '' };
  return {
    text: t('common.vsYear', { change: formatPercent(change, { signed: true }), year: BASELINE_YEAR }),
    className: change < 0 ? 'is-down' : 'is-up',
  };
}

/**
 * One pictogram tile: ten icons, of which the share of the all-time peak is lit,
 * the value for the chosen year and a badge comparing it with BASELINE_YEAR.
 *
 * `tile` is an entry of src/data/config/economy-tiles.json plus { id, byYear, peak, peakYear }.
 */
const IndicatorTile = forwardRef(function IndicatorTile({ tile }, ref) {
  const { year } = useYear();
  const openChart = useOpenChart();
  const [ripples, setRipples] = useState([]);

  const value = tile.byYear.get(year);
  const litIcons = value == null ? 0 : Math.round((value / tile.peak) * ICON_COUNT);
  const badge = baselineBadge(value, year, tile.byYear.get(BASELINE_YEAR));

  const handleClick = (event) => {
    const box = event.currentTarget.getBoundingClientRect();
    const size = Math.max(box.width, box.height);
    const ripple = {
      id: Date.now(),
      size,
      left: event.clientX - box.left - size / 2,
      top: event.clientY - box.top - size / 2,
    };
    setRipples((list) => [...list, ripple]);
    setTimeout(() => setRipples((list) => list.filter((r) => r.id !== ripple.id)), RIPPLE_MS);
    openChart(tile.id, { x: event.clientX, y: event.clientY }, OPEN_DELAY_MS);
  };

  return (
    <button ref={ref} className="tile" onClick={handleClick}>
      <h3>{configText('economyTiles', tile.id, 'label', tile.label)}</h3>

      <div className="tile-icons">
        {Array.from({ length: ICON_COUNT }, (_, i) => (
          <Icon
            key={i}
            name={tile.icon}
            className={i >= litIcons ? 'is-off' : ''}
            style={{ transitionDelay: `${i * 40}ms` }}
          />
        ))}
      </div>

      <div className="tile-value">
        {value == null ? (
          <span className="no-data">{t('common.noDataFor', { year })}</span>
        ) : (
          <>
            {formatAmountParts(value, tile.unit).number}
            <small>{formatAmountParts(value, tile.unit).unit}</small>
          </>
        )}
      </div>

      <span className={`change-badge ${badge.className}`}>{badge.text}</span>
      <span className="note">
        {t('tile.peak', { value: formatAmount(tile.peak, tile.unit), year: tile.peakYear })}
        {tile.note ? ` · ${configText('economyTiles', tile.id, 'note', tile.note)}` : ''}
      </span>
      <span className="tile-link">{t('tile.open')}</span>

      {ripples.map((r) => (
        <i key={r.id} className="tile-ripple" style={{ width: r.size, height: r.size, left: r.left, top: r.top }} />
      ))}
    </button>
  );
});

export default IndicatorTile;
