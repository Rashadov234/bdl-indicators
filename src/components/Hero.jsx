import { MAIN_PAGE, pageHref, usePage } from '../context/PageContext.jsx';
import { t } from '../i18n/index.js';
import { headlineFigures } from '../lib/headlines.js';
import Link from './Link.jsx';

/** Strip colour of each page's card, in page order; a card keeps its colour whichever cards are shown. */
const STRIP_COLORS = ['var(--accent)', 'var(--green)', 'var(--purple)', 'var(--orange)'];

/**
 * Main page banner: the title ("hero.title", which is also the main page's full
 * name in the sub pages' breadcrumbs), and one card per sub page (headline
 * figure, caption and an "Open page" button). Sub pages have no banner, only
 * breadcrumbs (Breadcrumbs.jsx).
 */
export default function Hero() {
  const { language } = usePage();

  return (
    <header className="hero">
      <div className="container">
        <h1>{t('hero.title')}</h1>
        <nav className="hero-cards" aria-label={t('nav.pages')}>
          {headlineFigures().map((figure, i) =>
            figure.chapter === MAIN_PAGE ? null : (
              <Link
                key={figure.chapter}
                href={pageHref(figure.chapter, language)}
                className="hero-card"
                style={{ '--strip': STRIP_COLORS[i % STRIP_COLORS.length] }}
              >
                <span className="hero-card-text">
                  <b className="hero-card-title">{figure.label}</b>
                  <span className="hero-card-caption">
                    {figure.value} · {figure.caption}
                  </span>
                </span>
                <span className="hero-card-button">{t('hero.openPage')}</span>
              </Link>
            ),
          )}
        </nav>
      </div>
    </header>
  );
}
