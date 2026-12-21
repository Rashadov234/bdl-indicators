import { t } from '../i18n/index.js';

/**
 * Icons of the section links: 24x24 stroke paths, drawn like the reference
 * site's icons (round line ends, no fill).
 */
const ICONS = {
  chart: 'M5 20v-6M10 20V8M15 20v-9M20 20V5M3 21.5h18',
  scale: 'M12 4v16M8 20h8M5 7h14M5 7l-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0z',
  gold: 'M7.5 8h9l4 10h-17zM9 12h6',
  coins:
    'M5 6c0 1.4 3.1 2.5 7 2.5S19 7.4 19 6s-3.1-2.5-7-2.5S5 4.6 5 6zm0 0v4c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6M5 10v4c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-4M5 14v4c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-4',
  bank: 'M3 10l9-6 9 6zM5.5 10v8M10 10v8M14 10v8M18.5 10v8M3 20.5h18',
};

/**
 * A row of links, each a title with an accent bar and a round icon below it.
 * Clicking one smoothly scrolls the page to the element with id `target`.
 *
 *   links – [{ titleKey, target, icon }]: titleKey a key of src/i18n/en.js, icon a key of ICONS
 *
 * They are buttons that scroll, so the URL stays the page's own. The row has
 * at least three columns, so a single link sits in the middle.
 */
export default function SectionLinks({ links }) {
  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <nav
      className="section-links"
      aria-label={t('nav.onThisPage')}
      style={{ '--columns': Math.max(links.length, 3) }}
    >
      {links.map((link) => (
        <button key={link.target} className="section-link" onClick={() => scrollTo(link.target)}>
          <span className="section-link-title">{t(link.titleKey)}</span>
          <span className="section-link-icon" aria-hidden="true">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d={ICONS[link.icon]} />
            </svg>
          </span>
        </button>
      ))}
    </nav>
  );
}
