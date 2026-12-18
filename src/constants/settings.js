/**
 * Page-wide settings, read from src/data/settings.json. The year range of the
 * slider is worked out from the data when settings.json says "auto".
 */
import SETTINGS from '../data/settings.json';
import SNAPSHOT_READINGS from '../data/config/snapshot-readings.json';
import { yearlyRange } from '../data/indicators.js';

/** Line colour of chart series number `index` (colours repeat after the last one). */
export const seriesColor = (index) => SETTINGS.seriesColors[index % SETTINGS.seriesColors.length];

/**
 * First and last year of the year slider. "auto" = the years covered by the
 * yearly data of the snapshot readings, so adding a year of data to them
 * extends the slider without any code change.
 */
const snapshotRanges = SNAPSHOT_READINGS.map((reading) => yearlyRange(reading.indicator));
export const FIRST_YEAR =
  SETTINGS.firstYear === 'auto' ? Math.min(...snapshotRanges.map((range) => range.first)) : SETTINGS.firstYear;
export const LAST_YEAR =
  SETTINGS.lastYear === 'auto' ? Math.max(...snapshotRanges.map((range) => range.last)) : SETTINGS.lastYear;

/** Year the page opens on: "latest" = the slider's last year; a number is kept inside the range. */
export const START_YEAR =
  SETTINGS.startYear === 'latest' ? LAST_YEAR : Math.min(Math.max(SETTINGS.startYear, FIRST_YEAR), LAST_YEAR);

/** Year the "vs 2018" badges compare with: the last year before the crisis. */
export const BASELINE_YEAR = SETTINGS.baselineYear;

/** Chapters, in order: { id }. The id is also the URL hash (#banks); each one is opened by a hero card. */
export const CHAPTERS = SETTINGS.chapters;
