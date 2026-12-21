import { MAIN_PAGE, pageHref } from '../context/PageContext.jsx';
import HEADLINE_FIGURES from '../data/config/headline-figures.json';
import { MAIN_TITLE } from './Hero.jsx';

/** Page names, by page id: the label of each page's card in headline-figures.json. */
const PAGE_LABELS = Object.fromEntries(HEADLINE_FIGURES.map((figure) => [figure.chapter, figure.label]));

/**
 * Bar at the top of a sub page: a "← Back" button to the main page and the
 * trail "<main page title> › <this page>". The main page goes by its full
 * title, not "Home": on the host website, "Home" is a different page.
 */
export default function Breadcrumbs({ page }) {
  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      <div className="container">
        <a className="back-button" href={pageHref(MAIN_PAGE)}>
          <span aria-hidden="true">←</span> Back
        </a>
        <ol>
          <li>
            <a href={pageHref(MAIN_PAGE)}>{MAIN_TITLE}</a>
          </li>
          <li aria-current="page">{PAGE_LABELS[page]}</li>
        </ol>
      </div>
    </nav>
  );
}
