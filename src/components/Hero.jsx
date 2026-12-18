import { MAIN_PAGE, pageHref, usePage } from '../context/PageContext.jsx';
import HEADLINE_FIGURES from '../data/config/headline-figures.json';
import { getYearlyVariant, INDICATORS, yearSpan } from '../data/indicators.js';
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
const span = yearSpan();

/** Intro under a sub page's title. The main page's intro is in the component below. */
const SUB_PAGE_INTROS = {
  fuel: 'Official pump prices of octane, diesel and gas, from every weekly price notice.',
  banks: 'Deposits in Lebanese commercial banks, split by currency and by who holds them, year by year.',
  'balance-sheet': "Banque du Liban's own assets and liabilities: the gap between them, its cash and its gold.",
};

/**
 * Page banner. On the main page (real economy) it carries the site title; on a
 * sub page, a link back to the main page and the sub page's name. Both show the
 * headline cards, which link to the pages (the current one is highlighted).
 */
export default function Hero() {
  const { page } = usePage();
  const isMain = page === MAIN_PAGE;
  const current = headlines.find((figure) => figure.chapter === page);
  const mainLabel = headlines.find((figure) => figure.chapter === MAIN_PAGE).label;

  return (
    <header className={`hero${isMain ? '' : ' is-sub'}`}>
      <div className="container">
        {isMain ? (
          <>
            <div className="hero-eyebrow">
              Banque du Liban · {INDICATORS.length} indicators · {span.first}–{span.last}
            </div>
            <h1>Lebanon's economy, as BDL counts it</h1>
            <p>
              Three decades of Banque du Liban figures, from power stations, the airport and the port to bank deposits
              and BDL's own balance sheet.
            </p>
          </>
        ) : (
          <>
            <a className="back-link" href={pageHref(MAIN_PAGE)}>
              ← {mainLabel}
            </a>
            <div className="hero-eyebrow">Banque du Liban</div>
            <h1>{current.label}</h1>
            <p>{SUB_PAGE_INTROS[page]}</p>
          </>
        )}
        <nav className="headline-figures" aria-label="Pages">
          {headlines.map((figure) => (
            <a
              key={figure.chapter}
              href={pageHref(figure.chapter)}
              className={`headline-figure${figure.chapter === page ? ' is-active' : ''}`}
              aria-current={figure.chapter === page ? 'page' : undefined}
            >
              <span className="headline-figure-label">{figure.label}</span>
              <b className="headline-figure-value">{figure.value}</b>
              <small className="headline-figure-caption">{figure.caption}</small>
              <span className="headline-figure-cta">
                {figure.chapter === page ? (
                  'You are here'
                ) : (
                  <>
                    Open page <span className="headline-figure-arrow">→</span>
                  </>
                )}
              </span>
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
