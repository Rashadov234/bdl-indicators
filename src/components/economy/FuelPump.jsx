import { useState } from 'react';
import { useChartOpener } from '../../context/PageContext.jsx';
import FUEL_PUMP from '../../data/config/fuel-pump.json';
import { getDetailedVariant, getYearlyVariant } from '../../data/indicators.js';
import { percentChange, signed } from '../../lib/format.js';
import GrowBar from '../GrowBar.jsx';

// Rows are [period, price of fuel 0, price of fuel 1, ...]; fuel i is row[i + 1].
const FUEL_ID = FUEL_PUMP.indicator;
const notices = getDetailedVariant(FUEL_ID).rows; // every weekly price notice
const fuelNames = getDetailedVariant(FUEL_ID).series;
const yearEndRows = getYearlyVariant(FUEL_ID).rows;
const lastNotice = notices.length - 1;
const yearSpanLabel = `${yearEndRows[0][0]}–${yearEndRows[yearEndRows.length - 1][0]}`;

/** "7 January 2021" from "2021-01-07". */
const longDate = (isoDate) =>
  new Date(`${isoDate}T12:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
const firstNoticeDate = longDate(notices[0][0]);

const highestYearEnd = (fuelIndex) => Math.max(...yearEndRows.map((row) => row[fuelIndex + 1]));

/** Where each year's first notice sits on the slider, in % of its width. */
const YEAR_TICKS = yearEndRows.map(([year]) => {
  const firstNotice = notices.findIndex((row) => row[0].startsWith(year));
  return { year, leftPercent: (firstNotice / lastNotice) * 100 };
});

/** "At the pump": a pump screen that rolls to each weekly price, plus year-end prices. */
export default function FuelPump() {
  const openChartOnClick = useChartOpener();
  const [fuelIndex, setFuelIndex] = useState(FUEL_PUMP.defaultSeries);
  const [noticeIndex, setNoticeIndex] = useState(lastNotice);

  const notice = notices[noticeIndex];
  const price = notice[fuelIndex + 1];
  const noticeYear = notice[0].slice(0, 4);
  const changeSinceFirst = percentChange(price, notices[0][fuelIndex + 1]);

  return (
    <div className="card fuel-pump">
      <div className="fuel-pump-display">
        <h3>At the pump</h3>

        <div className="pill-row">
          {fuelNames.map((name, i) => (
            <button key={name} className={`pill${i === fuelIndex ? ' is-active' : ''}`} onClick={() => setFuelIndex(i)}>
              {name}
            </button>
          ))}
        </div>

        <div className="pump-screen">
          <small>Price notice of {longDate(notice[0])}</small>
          <RollingDigits value={price} />
          <small>LBP · official price</small>
        </div>

        <button className="pill pump-chart-button" onClick={openChartOnClick(FUEL_ID)}>
          Open full chart →
        </button>
      </div>

      <div className="fuel-pump-history">
        <b>Scrub through every weekly price notice, {yearSpanLabel}</b>
        <input
          type="range"
          min="0"
          max={lastNotice}
          value={noticeIndex}
          aria-label="Weekly price notice"
          onChange={(event) => setNoticeIndex(Number(event.target.value))}
        />
        <div className="notice-year-ticks">
          {YEAR_TICKS.map((tick) => (
            <span key={tick.year} style={{ left: `${tick.leftPercent}%` }}>
              {tick.year}
            </span>
          ))}
        </div>
        <div className="note">
          {fuelNames[fuelIndex]}: {signed(changeSinceFirst, { grouped: true })}% since the first notice on{' '}
          {firstNoticeDate}
        </div>

        <b className="year-end-title">Year-end price, {yearSpanLabel}</b>
        <div>
          {yearEndRows.map((row) => {
            const yearPrice = row[fuelIndex + 1];
            return (
              <div key={row[0]} className={`year-end-row${row[0] === noticeYear ? ' is-current' : ''}`}>
                <span>{row[0]}</span>
                <div className="year-end-track">
                  {/* keyed by fuel: the bars regrow from zero when the fuel changes */}
                  <GrowBar key={fuelIndex} percent={(yearPrice / highestYearEnd(fuelIndex)) * 100} />
                </div>
                <b>{yearPrice.toLocaleString('en')}</b>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/**
 * Price digits that roll like a pump display. Each digit is a column 0–9
 * shifted up by (digit × line height). When the number of digits changes the
 * columns are rebuilt instead of rolled.
 */
function RollingDigits({ value }) {
  const text = value.toLocaleString('en');
  return (
    <div className="pump-digits">
      {[...text].map((char, i) =>
        char === ',' ? (
          <span key={`${text.length}-${i}`} className="pump-digit-separator">
            ,
          </span>
        ) : (
          <span
            key={`${text.length}-${i}`}
            className="pump-digit"
            style={{ transform: `translateY(-${Number(char) * 1.2}em)` }}
          >
            {'0123456789'.split('').map((digit) => (
              <span key={digit}>{digit}</span>
            ))}
          </span>
        ),
      )}
    </div>
  );
}
