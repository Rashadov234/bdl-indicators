/**
 * Loads every indicator from src/data/indicators/*.json and orders them by
 * src/data/sections.json. See src/data/README.md for the file format and for
 * how to add data.
 */
import SECTION_LIST from './sections.json';
import { selectValue } from '../lib/selectors.js';

const files = import.meta.glob('./indicators/*.json', { eager: true, import: 'default' });
const byId = Object.fromEntries(Object.values(files).map((indicator) => [indicator.id, indicator]));

/** The sections, in the order the "All indicators" list shows them. */
export const SECTIONS = SECTION_LIST.map(({ id, label }) => ({ id, label }));

/** Every indicator listed in sections.json, section by section. */
export const INDICATORS = SECTION_LIST.flatMap((section) =>
  section.indicators.map((id) => {
    if (!byId[id]) throw new Error(`sections.json lists "${id}" but src/data/indicators/${id}.json is missing`);
    return byId[id];
  }),
);

export const INDICATORS_BY_ID = Object.fromEntries(INDICATORS.map((indicator) => [indicator.id, indicator]));

/** The yearly variant (chart metadata + rows) of one indicator. */
export function getYearlyVariant(id) {
  return INDICATORS_BY_ID[id].variants.find((variant) => variant.granularity === 'year');
}

/** The monthly or weekly variant of one indicator (undefined if it only has yearly data). */
export function getDetailedVariant(id) {
  return INDICATORS_BY_ID[id].variants.find((variant) => variant.granularity !== 'year');
}

/**
 * A yearly series as a Map of year -> value, plus its all-time peak.
 * `selector` chooses the number(s) of a row to use (see src/lib/selectors.js).
 */
export function getYearlySeries(id, selector) {
  const byYear = new Map(getYearlyVariant(id).rows.map((row) => [Number(row[0]), selectValue(row, selector)]));
  return { byYear, peak: Math.max(...byYear.values()) };
}

/** First and last year of an indicator's yearly rows. */
export function yearlyRange(id) {
  const rows = getYearlyVariant(id).rows;
  return { first: Number(rows[0][0]), last: Number(rows[rows.length - 1][0]) };
}

/** First and last year that appear anywhere in the data (all indicators, all variants). */
export function yearSpan() {
  const years = INDICATORS.flatMap((indicator) =>
    indicator.variants.flatMap((variant) => [variant.rows[0][0], variant.rows[variant.rows.length - 1][0]]),
  ).map((period) => Number(period.slice(0, 4)));
  return { first: Math.min(...years), last: Math.max(...years) };
}

/** Indicators of one section (section id from sections.json). */
export function indicatorsInSection(sectionId) {
  return INDICATORS.filter((indicator) => indicator.section === sectionId);
}
