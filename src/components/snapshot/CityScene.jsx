import { useMemo } from 'react';
import { ICON_PATHS } from '../../constants/icons.js';
import { buildCityLayout, CONTAINER_COLORS } from '../../lib/cityLayout.js';

const LIT_WINDOW = '#ffc83d';
const DARK_WINDOW = '#8fa6be';
const CRANE_COLOR = '#e0a400';

/**
 * Daytime city whose details follow the data for the chosen year.
 *
 * Each prop is a share of a reading's all-time peak (0–1); which reading
 * drives which element is set in src/data/config/snapshot-readings.json:
 *   lightsShare – lights up that share of windows (×0.85)
 *   planesShare – up to 6 planes
 *   shipsShare  – up to 5 ships
 *   cranesShare – up to 5 cranes
 */
export default function CityScene({ lightsShare, planesShare, shipsShare, cranesShare }) {
  const layout = useMemo(buildCityLayout, []);

  const visiblePlanes = Math.round(planesShare * layout.planes.length);
  const visibleShips = Math.round(shipsShare * layout.ships.length);
  const visibleCranes = Math.round(cranesShare * layout.cranes.length);

  return (
    <svg
      className="city-scene"
      viewBox="0 0 1200 300"
      preserveAspectRatio="xMidYMax slice"
      role="img"
      aria-label="City scene: lit windows, planes, ships and cranes follow the readings for the chosen year"
    >
      <defs>
        <linearGradient id="sea" x2="0" y2="1">
          <stop offset="0" stopColor="#6fc0db" />
          <stop offset="1" stopColor="#2f8fb3" />
        </linearGradient>
      </defs>

      {/* Sun */}
      <circle cx="1080" cy="44" r="40" fill="#ffd76a" opacity=".25" />
      <circle cx="1080" cy="44" r="22" fill="#ffc83d" />

      {/* Planes */}
      <g>
        {layout.planes.map((plane, i) => (
          <g key={i} className="city-item" opacity={i < visiblePlanes ? 1 : 0}>
            <g
              className="plane-flight"
              style={{
                '--flight-duration': `${plane.durationSeconds}s`,
                '--animation-delay': `${plane.delaySeconds}s`,
                '--flight-y': `${plane.y}px`,
              }}
            >
              <path transform="rotate(90 12 12) scale(.9)" fill="#1e3a5f" d={ICON_PATHS.plane} />
            </g>
          </g>
        ))}
      </g>

      {/* Rooftop cranes */}
      <g>
        {layout.cranes.map((building, i) => (
          <Crane key={i} building={building} index={i} visible={i < visibleCranes} />
        ))}
      </g>

      {/* Buildings with their windows */}
      {layout.buildings.map((building, i) => (
        <rect
          key={`b${i}`}
          x={building.x}
          y={building.y}
          width={building.width}
          height={building.height}
          fill={building.color}
        />
      ))}
      {layout.windows.map((win, i) => (
        <rect
          key={`w${i}`}
          className="city-window"
          x={win.x}
          y={win.y}
          width="6"
          height="8"
          rx="1"
          fill={win.threshold < lightsShare * 0.85 ? LIT_WINDOW : DARK_WINDOW}
          style={{ transitionDelay: `${(win.threshold * 0.6).toFixed(2)}s` }}
        />
      ))}

      {/* Quay and sea */}
      <rect y="238" width="1200" height="7" fill="#6f86a0" />
      <rect y="245" width="1200" height="55" fill="url(#sea)" />
      {layout.ripples.map((ripple, i) => (
        <rect key={i} x={ripple.x} y={ripple.y} width={ripple.width} height="1.5" rx="1" fill="#ffffff" opacity=".35" />
      ))}

      {/* Container ships */}
      {layout.ships.map((ship, i) => (
        <Ship key={i} ship={ship} index={i} visible={i < visibleShips} />
      ))}
    </svg>
  );
}

/** Tower crane standing on a building roof; its orange load slides along the arm. */
function Crane({ building, index, visible }) {
  const mastX = building.x + building.width * 0.35;
  const top = building.y - 52;

  const latticeLines = [];
  for (let y = top + 6; y < building.y; y += 8) latticeLines.push(y);

  return (
    <g className="city-item" opacity={visible ? 1 : 0}>
      <rect x={mastX - 2} y={top} width="4" height="52" fill={CRANE_COLOR} />
      {latticeLines.map((y) => (
        <line key={y} x1={mastX - 2} y1={y} x2={mastX + 2} y2={y + 8} stroke="#b98316" strokeWidth=".8" />
      ))}
      {/* Arm, counterweight and cab */}
      <rect x={mastX - 20} y={top} width="70" height="3" fill={CRANE_COLOR} />
      <rect x={mastX - 22} y={top + 3} width="9" height="6" fill="#8a96a6" />
      <rect x={mastX - 4} y={top + 3} width="8" height="6" fill={CRANE_COLOR} />
      {/* Support cables and tower peak */}
      <line x1={mastX} y1={top - 8} x2={mastX - 20} y2={top} stroke={CRANE_COLOR} />
      <line x1={mastX} y1={top - 8} x2={mastX + 50} y2={top} stroke={CRANE_COLOR} />
      <rect x={mastX - 1} y={top - 8} width="2" height="8" fill={CRANE_COLOR} />
      {/* Trolley: hook cable + load */}
      <g className="crane-trolley" style={{ animationDelay: `-${index * 1.7}s` }}>
        <line x1={mastX + 22} y1={top + 3} x2={mastX + 22} y2={top + 22} stroke="#cfd8e3" strokeWidth=".8" />
        <rect x={mastX + 18} y={top + 22} width="8" height="6" fill="#e65100" />
      </g>
    </g>
  );
}

/** Container ship drawn at the origin, then moved and scaled into place. */
function Ship({ ship, index, visible }) {
  const containers = [];
  for (let row = 0; row < 2; row += 1) {
    const perRow = row ? 4 : 6;
    for (let k = 0; k < perRow; k += 1) {
      containers.push({ x: 8 + k * 13, y: -10 - row * 10, color: CONTAINER_COLORS[(k + row * 2 + index) % 5] });
    }
  }

  return (
    <g className="city-item" opacity={visible ? 1 : 0}>
      <g transform={`translate(${ship.x} ${ship.y}) scale(${ship.scale})`}>
        <g
          className="ship-bob"
          style={{ '--animation-delay': `-${index * 0.7}s`, transformBox: 'fill-box', transformOrigin: 'center' }}
        >
          {containers.map((c, i) => (
            <rect key={i} x={c.x} y={c.y} width="12" height="9" fill={c.color} />
          ))}
          {/* Bridge, windows and funnel */}
          <rect x="88" y="-26" width="14" height="26" fill="#e8eef5" />
          <rect x="90" y="-22" width="10" height="4" fill="#0b2a44" />
          <rect x="94" y="-34" width="5" height="8" fill="#c62828" />
          {/* Hull and waterline stripe */}
          <path d="M0 0h116l-14 16H10z" fill="#dfe8f1" />
          <path d="M4 6h108l-4 5H8z" fill="#c62828" />
        </g>
        <rect x="6" y="18" width="100" height="2" rx="1" fill="#fff" opacity=".12" />
      </g>
    </g>
  );
}
