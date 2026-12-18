import { useYear } from '../../context/PageContext.jsx';
import { getYearlyVariant } from '../../data/indicators.js';
import { formatLbpBillions } from '../../lib/format.js';

// [year, total assets, total liabilities], in billions of lira, as in the "Assets Vs. Liabilities" chart
const assetsVsLiabilities = getYearlyVariant('assets-vs-liabilities');

const PIVOT = { x: 300, y: 90 };
const PAN_DISTANCE = 210; // from the pivot to each pan's hook
const MAX_TILT_DEG = 16;

/**
 * A balance scale: assets (green) on the left, liabilities (red) on the right,
 * in billions of lira exactly as the "Assets Vs. Liabilities" data gives them
 * (no dollar conversion). The heavier side drops.
 */
export default function BalanceScale() {
  const { year } = useYear();
  const row = assetsVsLiabilities.rows.find((r) => Number(r[0]) === year);

  const assets = row ? row[1] : 0;
  const liabilities = row ? row[2] : 0;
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
        aria-label="Balance scale comparing assets and liabilities"
      >
        <polygon points="285,300 315,300 300,90" fill="var(--navy)" />
        <rect x="230" y="300" width="140" height="12" rx="6" fill="var(--navy)" />
        <g className="scale-beam" style={{ transform: `rotate(${tilt}deg)` }}>
          <rect x="80" y="84" width="440" height="12" rx="6" fill="var(--accent)" />
          <circle cx="300" cy="90" r="10" fill="var(--navy)" />
        </g>
        <Pan transform={panPosition(-1)} color="var(--green)" value={formatLbpBillions(assets)} label="Assets · LBP bn" />
        <Pan transform={panPosition(1)} color="var(--red)" value={formatLbpBillions(liabilities)} label="Liabilities · LBP bn" />
      </svg>

      <div className="scale-caption">
        {row ? (
          <>
            {year}: {gap > 0 ? 'liabilities exceed assets by' : 'assets exceed liabilities by'}{' '}
            <span style={{ color: gap > 0 ? 'var(--red-ink)' : 'var(--green)' }}>{formatLbpBillions(Math.abs(gap), { withUnit: true })}</span>
          </>
        ) : (
          `No data for ${year}`
        )}
      </div>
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
