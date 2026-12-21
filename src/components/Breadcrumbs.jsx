import { MAIN_PAGE, pageHref, usePage } from '../context/PageContext.jsx';
import { t } from '../i18n/index.js';
import { pageLabel } from '../lib/headlines.js';
import Link from './Link.jsx';

/**
 * Bar at the top of a sub page: a "← Back" button to the main page and the
 * trail "<main page title> › <this page>". The main page goes by its full
 * title, not "Home": on the host website, "Home" is a different page.
 */
export default function Breadcrumbs() {
  const { page, language } = usePage();
  const mainHref = pageHref(MAIN_PAGE, language);

  return (
    <nav className="breadcrumbs" aria-label={t('nav.breadcrumb')}>
      <div className="container">
        <Link className="back-button" href={mainHref}>
          <span aria-hidden="true">{t('nav.backArrow')}</span> {t('nav.back')}
        </Link>
        <ol>
          <li>
            <Link href={mainHref}>{t('hero.title')}</Link>
          </li>
          <li aria-current="page">{pageLabel(page)}</li>
        </ol>
      </div>
    </nav>
  );
}
