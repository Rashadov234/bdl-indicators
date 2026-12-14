import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { usePage } from '../../context/PageContext.jsx';
import { BASELINE_YEAR } from '../../constants/settings.js';
import ECONOMY_TILES from '../../data/config/economy-tiles.json';
import { getYearlySeries } from '../../data/indicators.js';
import { numberWord } from '../../lib/format.js';
import ChapterSection from '../ChapterSection.jsx';
import FuelPump from './FuelPump.jsx';
import IndicatorTile from './IndicatorTile.jsx';

/** Tiles from src/data/config/economy-tiles.json, with yearly values, peak and peak year attached. */
function useTilesWithData() {
  return useMemo(
    () =>
      ECONOMY_TILES.map((tile) => {
        const { byYear, peak } = getYearlySeries(tile.indicator, tile.value);
        const peakYear = [...byYear].find(([, value]) => value === peak)[0];
        return { ...tile, id: tile.indicator, byYear, peak, peakYear };
      }),
    [],
  );
}

export default function EconomyChapter() {
  const { year } = usePage();
  const tiles = useTilesWithData();
  const [isRanked, setIsRanked] = useState(false);
  // The order is fixed at the moment the button is pressed, like a snapshot.
  const [order, setOrder] = useState(() => tiles.map((t) => t.id));

  // FLIP animation: remember positions before re-ordering, then slide from there.
  const tileRefs = useRef({});
  const positionsBeforeReorder = useRef(null);

  const toggleRanking = () => {
    positionsBeforeReorder.current = Object.fromEntries(
      tiles.map((t) => [t.id, tileRefs.current[t.id].getBoundingClientRect()]),
    );
    const nextIsRanked = !isRanked;
    const shareOfPeak = (t) => (t.byYear.get(year) ?? 0) / t.peak;
    setIsRanked(nextIsRanked);
    setOrder(
      nextIsRanked
        ? [...tiles].sort((a, b) => shareOfPeak(a) - shareOfPeak(b)).map((t) => t.id)
        : tiles.map((t) => t.id),
    );
  };

  useLayoutEffect(() => {
    const before = positionsBeforeReorder.current;
    if (!before) return;
    positionsBeforeReorder.current = null;
    for (const id of order) {
      const element = tileRefs.current[id];
      const after = element.getBoundingClientRect();
      element.animate(
        [
          { transform: `translate(${before[id].left - after.left}px,${before[id].top - after.top}px)` },
          { transform: 'none' },
        ],
        { duration: 600, easing: 'cubic-bezier(.2,.8,.2,1)' },
      );
    }
  }, [order]);

  const tilesById = Object.fromEntries(tiles.map((t) => [t.id, t]));

  return (
    <ChapterSection id="economy">
      <div className="chapter-header">
        <div>
          <h2>{numberWord(tiles.length, { capitalize: true })} gauges of daily life</h2>
          <p>
            Each row of icons is that indicator's own record: ten lit icons equal its all-time peak. Badges compare the
            chosen year with {BASELINE_YEAR}, the last year before the crisis.
          </p>
        </div>
        <button className={`pill${isRanked ? ' is-active' : ''}`} onClick={toggleRanking}>
          Rank by distance from peak
        </button>
      </div>

      <div className="tile-grid">
        {order.map((id) => (
          <IndicatorTile key={id} tile={tilesById[id]} ref={(el) => (tileRefs.current[id] = el)} />
        ))}
      </div>

      <FuelPump />
    </ChapterSection>
  );
}
