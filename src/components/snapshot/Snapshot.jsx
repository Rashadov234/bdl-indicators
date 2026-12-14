import { useMemo } from 'react';
import { useChartOpener, useYear } from '../../context/PageContext.jsx';
import READINGS from '../../data/config/snapshot-readings.json';
import { getYearlySeries } from '../../data/indicators.js';
import { numberWord } from '../../lib/format.js';
import { formatValue } from '../../lib/selectors.js';
import CityScene from './CityScene.jsx';

/**
 * Bar colour by how full the bar is, like a loading bar:
 * red below 45%, orange from 45% to below 65%, green from 65% to 100%.
 */
function barLevel(percent) {
  if (percent < 45) return 'is-low';
  if (percent < 65) return 'is-mid';
  return 'is-high';
}

/**
 * "Snapshot for <year>": the city scene and one card per reading in
 * src/data/config/snapshot-readings.json.
 *
 * A reading's `drives` field links it to a city element (lights, planes, ships,
 * cranes). Its bar shows the share of the reading's all-time peak, or, with
 * `"bar": "value"`, the value itself capped at 100% (BDL assets ÷ liabilities).
 */
export default function Snapshot() {
  const { year } = useYear();
  const openChartOnClick = useChartOpener();

  const seriesByKey = useMemo(
    () => Object.fromEntries(READINGS.map((r) => [r.key, getYearlySeries(r.indicator, r.value)])),
    [],
  );

  /** Share of the all-time peak for the chosen year (0 when there is no data). */
  const shareOfPeak = (key) => {
    const value = seriesByKey[key].byYear.get(year);
    return value == null ? 0 : value / seriesByKey[key].peak;
  };

  /** Share of peak of the reading that drives a city element (0 if none does). */
  const shareDriving = (element) => {
    const reading = READINGS.find((r) => r.drives === element);
    return reading ? shareOfPeak(reading.key) : 0;
  };

  return (
    <section className="snapshot">
      <div className="container">
        <div className="snapshot-header">
          <h2>
            Snapshot for <span>{year}</span>
          </h2>
          <p className="note">
            {numberWord(READINGS.length, { capitalize: true })} headline readings for the chosen year. Bars compare each
            reading with its all-time high; the BDL bar shows assets as a share of liabilities. Click a card for its
            full chart.
          </p>
        </div>

        <div className="city-frame">
          <CityScene
            lightsShare={shareDriving('lights')}
            planesShare={shareDriving('planes')}
            shipsShare={shareDriving('ships')}
            cranesShare={shareDriving('cranes')}
          />
        </div>

        <div className="reading-grid">
          {READINGS.map((reading) => {
            const value = seriesByKey[reading.key].byYear.get(year);
            let barPercent = 0;
            if (value != null) {
              barPercent = reading.bar === 'value' ? Math.min(value, 1) * 100 : shareOfPeak(reading.key) * 100;
            }
            return (
              <button key={reading.key} className="reading-card" onClick={openChartOnClick(reading.indicator)}>
                <small className="reading-label">{reading.label}</small>
                <b className="reading-value">{value == null ? 'no data' : formatValue(value, reading)}</b>
                <span className="reading-bar">
                  <i className={barLevel(barPercent)} style={{ width: `${barPercent}%` }} />
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
