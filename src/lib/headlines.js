/**
 * The headline card of each page, from src/data/config/headline-figures.json,
 * in the current language. A card's `label` is also its page's name.
 */
import HEADLINE_FIGURES from '../data/config/headline-figures.json';
import { getYearlyVariant } from '../data/indicators.js';
import { configText } from '../i18n/index.js';
import { formatPercent, formatUsdBillions, percentChange } from './format.js';
import { selectValue } from './selectors.js';

/** Turns "first" / "latest" / 2018 into a yearly row of the indicator. */
function rowForYear(rows, year) {
  if (year === 'first') return rows[0];
  if (year === 'latest') return rows[rows.length - 1];
  return rows.find((row) => Number(row[0]) === year);
}

/** Fills "{from}", "{to}", "{year}" in a caption. */
const fillCaption = (caption, values) => caption.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? '');

/**
 * Computes one headline card.
 *   kind "change" – % change of `value` from year `from` to year `to`
 *   kind "gap"    – `value` minus `minus` in year `year`, in dollars
 */
function computeFigure(figure) {
  const rows = getYearlyVariant(figure.indicator).rows;
  const label = configText('headlineFigures', figure.chapter, 'label', figure.label);
  const caption = configText('headlineFigures', figure.chapter, 'caption', figure.caption);
  if (figure.kind === 'gap') {
    const row = rowForYear(rows, figure.year);
    const gap = selectValue(row, figure.value) - selectValue(row, figure.minus);
    return { ...figure, label, value: formatUsdBillions(gap), caption: fillCaption(caption, { year: row[0] }) };
  }
  const fromRow = rowForYear(rows, figure.from);
  const toRow = rowForYear(rows, figure.to);
  const change = percentChange(selectValue(toRow, figure.value), selectValue(fromRow, figure.value));
  return {
    ...figure,
    label,
    value: formatPercent(change, { signed: true }),
    caption: fillCaption(caption, { from: fromRow[0], to: toRow[0] }),
  };
}

/** Every page's headline card, in page order, in the current language. */
export const headlineFigures = () => HEADLINE_FIGURES.map(computeFigure);

/** A page's name in the current language: the label of its headline card. */
export function pageLabel(page) {
  const figure = HEADLINE_FIGURES.find((f) => f.chapter === page);
  return configText('headlineFigures', page, 'label', figure.label);
}
