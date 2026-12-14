import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { ICON_PATHS } from '../../constants/icons.js';
import { useChart } from '../../context/PageContext.jsx';
import { buildCityLayout, CONTAINER_COLORS } from '../../lib/cityLayout.js';

// The scene is drawn in a 1200 × 300 coordinate space (see src/lib/cityLayout.js).
const SCENE_WIDTH = 1200;
const SCENE_HEIGHT = 300;
const VIEW_BOX = `0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`;
const LIT_WINDOW = '#ffc83d';
const DARK_WINDOW = '#8fa6be';
const CRANE_COLOR = '#e0a400';

/**
 * CSS position of a box given in scene coordinates, as percentages of the scene,
 * so it lines up with the SVG layers at any size.
 */
const placeAt = (x, y, width, height) => ({
  left: `${(x / SCENE_WIDTH) * 100}%`,
  top: `${(y / SCENE_HEIGHT) * 100}%`,
  width: `${(width / SCENE_WIDTH) * 100}%`,
  height: `${(height / SCENE_HEIGHT) * 100}%`,
});

/**
 * Daytime city whose details follow the data for the chosen year.
 *
 * Each prop is a share of a reading's all-time peak (0–1); which reading
 * drives which element is set in src/data/config/snapshot-readings.json:
 *   lightsShare – lights up that share of windows (×0.85)
 *   planesShare – up to 6 planes
 *   shipsShare  – up to 5 ships
 *   cranesShare – up to 5 cranes
 *
 * Performance: the static drawing (sun, cranes, buildings, ~700 windows, sea)
 * is plain SVG and never animates. Everything that moves (planes, ships, crane
 * loads) is its own small element animated with CSS transforms, which the
 * browser runs on the GPU without repainting the drawing. Animations pause
 * while the scene is off screen or covered by a chart pop-up.
 */
export default function CityScene({ lightsShare, planesShare, shipsShare, cranesShare }) {
  const layout = useMemo(buildCityLayout, []);
  const sceneRef = useRef(null);
  const isOnScreen = useIsOnScreen(sceneRef);
  const isCovered = useChart().chart != null; // a chart pop-up hides the city
  const isPaused = !isOnScreen || isCovered;

  const visiblePlanes = Math.round(planesShare * layout.planes.length);
  const visibleShips = Math.round(shipsShare * layout.ships.length);
  const visibleCranes = Math.round(cranesShare * layout.cranes.length);

  // Back to front: sun and cranes, planes, crane loads, skyline, ships.
  return (
    <div
      ref={sceneRef}
      className={`city-scene${isPaused ? ' is-paused' : ''}`}
      role="img"
      aria-label="City scene: lit windows, planes, ships and cranes follow the readings for the chosen year"
    >
      <svg className="city-layer" viewBox={VIEW_BOX} aria-hidden="true">
        <circle cx="1080" cy="44" r="40" fill="#ffd76a" opacity=".25" />
        <circle cx="1080" cy="44" r="22" fill="#ffc83d" />
        {layout.cranes.map((building, i) => (
          <Crane key={i} building={building} visible={i < visibleCranes} />
        ))}
      </svg>

      {layout.planes.map((plane, i) => (
        <Plane key={i} plane={plane} visible={i < visiblePlanes} />
      ))}

      {layout.cranes.map((building, i) => (
        <CraneLoad key={i} building={building} index={i} visible={i < visibleCranes} />
      ))}

      <Skyline layout={layout} litShare={lightsShare * 0.85} />

      {layout.ships.map((ship, i) => (
        <Ship key={i} ship={ship} index={i} visible={i < visibleShips} />
      ))}
    </div>
  );
}

/** True while the element is on screen. */
function useIsOnScreen(ref) {
  const [isOnScreen, setIsOnScreen] = useState(true);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setIsOnScreen(entry.isIntersecting));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);
  return isOnScreen;
}

/**
 * Buildings with their windows, the quay and the sea. A window is lit while its
 * `threshold` is below `litShare`. Memoised: it only re-renders when the share
 * of lit windows changes.
 */
const Skyline = memo(function Skyline({ layout, litShare }) {
  return (
    <svg className="city-layer" viewBox={VIEW_BOX} aria-hidden="true">
      <defs>
        <linearGradient id="sea" x2="0" y2="1">
          {/* Sea: the brand blues, light at the quay to deep at the bottom */}
          <stop offset="0" stopColor="#5bb2c6" />
          <stop offset="1" stopColor="#0a7f9c" />
        </linearGradient>
      </defs>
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
          fill={win.threshold < litShare ? LIT_WINDOW : DARK_WINDOW}
          style={{ transitionDelay: `${(win.threshold * 0.6).toFixed(2)}s` }}
        />
      ))}
      <rect y="238" width="1200" height="7" fill="#6f86a0" />
      <rect y="245" width="1200" height="55" fill="url(#sea)" />
      {layout.ripples.map((ripple, i) => (
        <rect key={i} x={ripple.x} y={ripple.y} width={ripple.width} height="1.5" rx="1" fill="#ffffff" opacity=".35" />
      ))}
    </svg>
  );
});

/**
 * A plane crossing the sky. Its wrapper spans the whole scene and slides from
 * just off the left edge to just off the right edge (see `fly` in snapshot.css).
 */
function Plane({ plane, visible }) {
  return (
    <div
      className="city-item plane-flight"
      style={{
        opacity: visible ? 1 : 0,
        animationDuration: `${plane.durationSeconds}s`,
        animationDelay: `${plane.delaySeconds}s`,
      }}
    >
      <svg viewBox="0 0 24 24" style={placeAt(0, plane.y, 24, 24)} aria-hidden="true">
        <path transform="rotate(90 12 12) scale(.9)" fill="#1e3a5f" d={ICON_PATHS.plane} />
      </svg>
    </div>
  );
}

/** Where a crane stands on its building: the mast's x and the top of the tower. */
const craneMast = (building) => ({ mastX: building.x + building.width * 0.35, top: building.y - 52 });

/** Tower crane standing on a building roof (static part; the moving load is CraneLoad). */
function Crane({ building, visible }) {
  const { mastX, top } = craneMast(building);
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
    </g>
  );
}

/** The crane's hook cable and orange load, sliding back and forth along the arm. */
function CraneLoad({ building, index, visible }) {
  const { mastX, top } = craneMast(building);
  return (
    <div
      className="city-item crane-load"
      style={{ ...placeAt(mastX + 18, top + 3, 8, 25), opacity: visible ? 1 : 0, animationDelay: `-${index * 1.7}s` }}
    >
      <svg viewBox="0 0 8 25" aria-hidden="true">
        <line x1="4" y1="0" x2="4" y2="19" stroke="#cfd8e3" strokeWidth=".8" />
        <rect x="0" y="19" width="8" height="6" fill="#f59e0b" />
      </svg>
    </div>
  );
}

/** Container ship, gently bobbing. Drawn in its own coordinates: hull top at y = 0. */
function Ship({ ship, index, visible }) {
  const containers = [];
  for (let row = 0; row < 2; row += 1) {
    const perRow = row ? 4 : 6;
    for (let k = 0; k < perRow; k += 1) {
      containers.push({ x: 8 + k * 13, y: -10 - row * 10, color: CONTAINER_COLORS[(k + row * 2 + index) % 5] });
    }
  }

  // The drawing spans x 0–116 and y −34 (funnel top) to 20 (wake line).
  return (
    <div
      className="city-item ship-bob"
      style={{
        ...placeAt(ship.x, ship.y - 34 * ship.scale, 116 * ship.scale, 54 * ship.scale),
        opacity: visible ? 1 : 0,
        animationDelay: `-${index * 0.7}s`,
      }}
    >
      <svg viewBox="0 -34 116 54" aria-hidden="true">
        {containers.map((c, i) => (
          <rect key={i} x={c.x} y={c.y} width="12" height="9" fill={c.color} />
        ))}
        {/* Bridge, windows and funnel */}
        <rect x="88" y="-26" width="14" height="26" fill="#e8eef5" />
        <rect x="90" y="-22" width="10" height="4" fill="#0b2a44" />
        <rect x="94" y="-34" width="5" height="8" fill="#df8080" />
        {/* Hull, waterline stripe and wake */}
        <path d="M0 0h116l-14 16H10z" fill="#dfe8f1" />
        <path d="M4 6h108l-4 5H8z" fill="#df8080" />
        <rect x="6" y="18" width="100" height="2" rx="1" fill="#fff" opacity=".12" />
      </svg>
    </div>
  );
}
