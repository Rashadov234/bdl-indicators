import { MAIN_PAGE, pageHref, usePage } from '../context/PageContext.jsx';
import HEADLINE_FIGURES from '../data/config/headline-figures.json';
import { getYearlyVariant } from '../data/indicators.js';
import { formatUsdBillions, percentChange, signed } from '../lib/format.js';
import { selectValue } from '../lib/selectors.js';

/** Turns "first" / "latest" / 2018 into a yearly row of the indicator. */
function rowForYear(rows, year) {
  if (year === 'first') return rows[0];
  if (year === 'latest') return rows[rows.length - 1];
  return rows.find((row) => Number(row[0]) === year);
}

/** Fills "{from}", "{to}", "{year}" in a caption. */
const fillCaption = (caption, values) => caption.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? '');

/**
 * Computes one headline card from src/data/config/headline-figures.json.
 *   kind "change" – % change of `value` from year `from` to year `to`
 *   kind "gap"    – `value` minus `minus` in year `year`, in dollars
 */
function computeFigure(figure) {
  const rows = getYearlyVariant(figure.indicator).rows;
  if (figure.kind === 'gap') {
    const row = rowForYear(rows, figure.year);
    const gap = selectValue(row, figure.value) - selectValue(row, figure.minus);
    return { value: formatUsdBillions(gap), caption: fillCaption(figure.caption, { year: row[0] }) };
  }
  const fromRow = rowForYear(rows, figure.from);
  const toRow = rowForYear(rows, figure.to);
  const change = percentChange(selectValue(toRow, figure.value), selectValue(fromRow, figure.value));
  return {
    value: `${signed(change).replace('-', '−')}%`,
    caption: fillCaption(figure.caption, { from: fromRow[0], to: toRow[0] }),
  };
}

const headlines = HEADLINE_FIGURES.map((figure) => ({ ...figure, ...computeFigure(figure) }));

/** Title of the main page's banner. A sub page's title is its card label. */
const MAIN_TITLE = "Lebanon's economy, as BDL counts it";

/**
 * Page banner: the title on the left, and on the right one card per page that
 * links to it (headline figure, caption and an "Open page" button). The card
 * of the page being shown says "You are here" instead.
 */
export default function Hero() {
  const { page } = usePage();
  const isMain = page === MAIN_PAGE;
  const current = headlines.find((figure) => figure.chapter === page);

  return (
    <header className="hero">
      <div className="container">
        <h1>{isMain ? MAIN_TITLE : current.label}</h1>
        <nav className="hero-cards" aria-label="Pages">
          {headlines.map((figure) => {
            const isCurrent = figure.chapter === page;
            return (
              <a
                key={figure.chapter}
                href={pageHref(figure.chapter)}
                className={`hero-card${isCurrent ? ' is-active' : ''}`}
                aria-current={isCurrent ? 'page' : undefined}
              >
                <span className="hero-card-text">
                  <b className="hero-card-title">{figure.label}</b>
                  <small className="hero-card-caption">
                    <b>{figure.value}</b> · {figure.caption}
                  </small>
                </span>
                <span className="hero-card-button">{isCurrent ? 'You are here' : 'Open page'}</span>
              </a>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
