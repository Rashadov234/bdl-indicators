import { useChartOpener, useYear } from '../../context/PageContext.jsx';
import { getYearlyVariant } from '../../data/indicators.js';
import { lbpBillionsToUsdBillions } from '../../lib/currency.js';
import { t } from '../../i18n/index.js';
import { formatUsdBillions } from '../../lib/format.js';

const SCALE_INDICATOR = 'assets-vs-liabilities';
const assetsVsLiabilities = getYearlyVariant(SCALE_INDICATOR); // [year, assets, liabilities]

const PIVOT = { x: 300, y: 90 };
const PAN_DISTANCE = 210; // from the pivot to each pan's hook
const MAX_TILT_DEG = 16;

/**
 * A balance scale: assets (green) on the left, liabilities (red) on the right,
 * both in dollars at the official rate. The heavier side drops.
 */
export default function BalanceScale() {
  const { year } = useYear();
  const openChartOnClick = useChartOpener();
  const row = assetsVsLiabilities.rows.find((r) => Number(r[0]) === year);

  const assets = row ? lbpBillionsToUsdBillions(row[1], row[0]) : 0;
  const liabilities = row ? lbpBillionsToUsdBillions(row[2], row[0]) : 0;
  const tilt = row
    ? Math.max(-MAX_TILT_DEG, Math.min(MAX_TILT_DEG, ((liabilities - assets) / (liabilities + assets)) * 70))
    : 0;
  const tiltRad = (tilt * Math.PI) / 180;

  // Pans hang from the beam ends, so they follow the tilt but stay upright.
  const panPosition = (side) =>
    `translate(${PIVOT.x + side * PAN_DISTANCE * Math.cos(tiltRad)}px,${PIVOT.y + side * PAN_DISTANCE * Math.sin(tiltRad)}px)`;

  const gap = liabilities - assets;

  return (
    <div className="card">
      <svg
        className="balance-scale"
        viewBox="0 0 600 330"
        role="img"
        aria-label={t('scale.label')}
      >
        <polygon points="285,300 315,300 300,90" fill="var(--navy)" />
        <rect x="230" y="300" width="140" height="12" rx="6" fill="var(--navy)" />
        <g className="scale-beam" style={{ transform: `rotate(${tilt}deg)` }}>
          <rect x="80" y="84" width="440" height="12" rx="6" fill="var(--accent)" />
          <circle cx="300" cy="90" r="10" fill="var(--navy)" />
        </g>
        <Pan transform={panPosition(-1)} color="var(--green)" value={formatUsdBillions(assets)} label={t('scale.assets')} />
        <Pan transform={panPosition(1)} color="var(--red)" value={formatUsdBillions(liabilities)} label={t('scale.liabilities')} />
      </svg>

      <div className="scale-caption">
        {row ? (
          <>
            {t(gap > 0 ? 'scale.liabilitiesExceed' : 'scale.assetsExceed', { year })}{' '}
            <span style={{ color: gap > 0 ? 'var(--red-ink)' : 'var(--green)' }}>{formatUsdBillions(Math.abs(gap))}</span>
          </>
        ) : (
          t('common.noDataFor', { year })
        )}
      </div>

      <button className="pill scale-chart-button" onClick={openChartOnClick(SCALE_INDICATOR)}>
        {t('common.openFullChart')}
      </button>
    </div>
  );
}

/** One pan of the scale: two strings, the dish, its value and its label. */
function Pan({ transform, color, value, label }) {
  return (
    <g className="scale-pan" style={{ transform }}>
      <line x1="0" y1="0" x2="-50" y2="110" stroke="var(--muted)" />
      <line x1="0" y1="0" x2="50" y2="110" stroke="var(--muted)" />
      <path d="M-70 110h140l-18 26h-104z" fill={color} />
      <text y="160" textAnchor="middle" fontWeight="900" fontSize="22" fill="var(--ink)">
        {value}
      </text>
      <text y="180" textAnchor="middle" fontSize="14" fill="var(--muted)">
        {label}
      </text>
    </g>
  );
}
