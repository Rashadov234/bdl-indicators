import { useEffect, useRef, useState } from 'react';
import { usePage, useChartOpener } from '../../context/PageContext.jsx';
import DEPOSIT_CONFIG from '../../data/config/deposit-categories.json';
import { getYearlyVariant, yearlyRange } from '../../data/indicators.js';
import { describeRates, lbpBillionsToUsdBillions } from '../../lib/currency.js';
import { formatUsdBillions, percentChange, signed } from '../../lib/format.js';
import ChapterSection from '../ChapterSection.jsx';

// Rows are [year, value of series 0, value of series 1, ...]; series i is row[i + 1].
const DEPOSITS_ID = DEPOSIT_CONFIG.indicator;
const deposits = getYearlyVariant(DEPOSITS_ID);
const TOTAL_COLUMN = DEPOSIT_CONFIG.totalSeries + 1;
const { first: FIRST_DATA_YEAR, last: LAST_DATA_YEAR } = yearlyRange(DEPOSITS_ID);

/** Coin categories, in the order the coins are filled. `column` is the row index. */
const CATEGORIES = DEPOSIT_CONFIG.categories.map((category) => ({
  column: category.series + 1,
  name: deposits.series[category.series],
  color: category.color,
  foreignCurrency: category.foreignCurrency,
}));

const COIN_COUNT = 100;
const DIMMED_OPACITY = 0.15;
const POP_MS = 300;

/**
 * Splits 100 coins between categories by their share of the total, using the
 * largest-remainder method so the counts always add up to exactly 100.
 */
function coinsPerCategory(shares) {
  const counts = shares.map(Math.floor);
  const missing = COIN_COUNT - counts.reduce((a, b) => a + b, 0);
  shares
    .map((share, i) => ({ remainder: share - Math.floor(share), i }))
    .sort((a, b) => b.remainder - a.remainder)
    .slice(0, missing)
    .forEach(({ i }) => (counts[i] += 1));
  return counts;
}

/** "Where the deposits went": a 100-coin waffle of commercial bank deposits. */
export default function BanksChapter() {
  const { year, setYear } = usePage();
  const openChartOnClick = useChartOpener();
  const [highlighted, setHighlighted] = useState(-1); // highlighted category index, -1 for none
  const [popped, setPopped] = useState(-1); // category whose coins just "popped"
  const [staggered, setStaggered] = useState(true); // coin colour changes ripple through the grid
  const lastPointerType = useRef(''); // "mouse", "touch" or "pen" of the last press on the legend

  // Year changes recolour the coins one after another; highlighting is instant.
  useEffect(() => setStaggered(true), [year]);

  // The chosen year, kept inside the years that have deposit data.
  const shownYear = Math.min(Math.max(year, FIRST_DATA_YEAR), LAST_DATA_YEAR);
  const row = deposits.rows.find((r) => Number(r[0]) === shownYear);
  const total = row[TOTAL_COLUMN];
  const shares = CATEGORIES.map((c) => (row[c.column] / total) * 100);
  const coins = coinsPerCategory(shares).flatMap((count, categoryIndex) => Array(count).fill(categoryIndex));

  const totalUsd = lbpBillionsToUsdBillions(total, String(shownYear));
  const firstYearUsd = lbpBillionsToUsdBillions(deposits.rows[0][TOTAL_COLUMN], String(FIRST_DATA_YEAR));
  const foreignCurrencyShare = CATEGORIES.reduce((sum, c, i) => (c.foreignCurrency ? sum + shares[i] : sum), 0);

  const highlight = (categoryIndex) => {
    setStaggered(false);
    setHighlighted(categoryIndex);
  };

  const pop = (categoryIndex) => {
    setPopped(categoryIndex);
    setTimeout(() => setPopped(-1), POP_MS);
  };

  // Mouse: the highlight follows hover. Touch, pen and keyboard: a tap toggles it and it stays.
  const onLegendPointerOver = (event, categoryIndex) => event.pointerType === 'mouse' && highlight(categoryIndex);
  const onLegendPointerLeave = (event) => event.pointerType === 'mouse' && setHighlighted(-1);
  const onLegendClick = (categoryIndex) => {
    const byMouse = lastPointerType.current === 'mouse';
    lastPointerType.current = '';
    pop(categoryIndex);
    if (!byMouse) highlight(highlighted === categoryIndex ? -1 : categoryIndex);
  };

  return (
    <ChapterSection id="banks">
      <div className="chapter-header">
        <div>
          <h2>Where the deposits went</h2>
          <p>
            Every coin is 1% of all deposits in Lebanese commercial banks. Pick a year to reshuffle; hover or tap a
            category to light up its coins.
          </p>
        </div>
      </div>

      <div className="banks-layout">
        <div className="card">
          <div className="coin-waffle">
            {coins.map((categoryIndex, i) => (
              <i
                key={i}
                className={`coin${popped === categoryIndex ? ' is-popped' : ''}`}
                style={{
                  background: CATEGORIES[categoryIndex].color,
                  transitionDelay: staggered ? `${i * 6}ms` : '0ms',
                  opacity: highlighted < 0 || highlighted === categoryIndex ? 1 : DIMMED_OPACITY,
                }}
              />
            ))}
          </div>
          <div className="pill-row year-pills">
            {deposits.rows.map(([rowYear]) => (
              <button
                key={rowYear}
                className={`pill${Number(rowYear) === shownYear ? ' is-active' : ''}`}
                onClick={() => setYear(Number(rowYear))}
              >
                {rowYear}
              </button>
            ))}
          </div>
        </div>

        <div className="card banks-summary">
          <div className="note">Total deposits, at BDL's official rate of the time</div>
          <div className="big-number">{formatUsdBillions(totalUsd)}</div>
          <div>
            <b>{shownYear}</b>
            {year !== shownYear ? ' (nearest year with data)' : ''} ·{' '}
            {signed(percentChange(totalUsd, firstYearUsd))}% vs {FIRST_DATA_YEAR} in dollars ·{' '}
            <b>{foreignCurrencyShare.toFixed(1)}%</b> held in foreign currency
          </div>

          <div className="deposit-legend" onPointerLeave={onLegendPointerLeave}>
            {CATEGORIES.map((category, i) => (
              <button
                key={category.column}
                className={highlighted === i ? 'is-active' : ''}
                aria-pressed={highlighted === i}
                onPointerDown={(event) => (lastPointerType.current = event.pointerType)}
                onPointerOver={(event) => onLegendPointerOver(event, i)}
                onClick={() => onLegendClick(i)}
              >
                <span className="legend-dot" style={{ background: category.color }} />
                {category.name}
                <b>{shares[i].toFixed(1)}%</b>
              </button>
            ))}
          </div>

          <button className="pill is-active align-start" onClick={openChartOnClick(DEPOSITS_ID)}>
            Open full chart →
          </button>
          <div className="note">
            Dollar values divide lira figures by the official rate in force: {describeRates()}. The jumps in the lira
            series at those dates are revaluations, not new money.
          </div>
        </div>
      </div>
    </ChapterSection>
  );
}
