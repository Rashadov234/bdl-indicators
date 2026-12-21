import { chapterElementId } from './ChapterSection.jsx';

/** Links under the main page banner: a title and a round icon that scroll down to a part of the page. */
const LINKS = [
  {
    title: 'Indicators',
    target: chapterElementId('economy'),
    icon: (
      // bar chart, drawn with strokes like the reference site's icons
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round">
        <path d="M5 20v-6M10 20V8M15 20v-9M20 20V5" strokeWidth="2.4" />
        <path d="M3 21h19" strokeWidth="1.6" opacity=".45" />
      </svg>
    ),
  },
];

/**
 * Row of section links under the banner (one for now). A link is a button, not
 * an <a href="#...">: the URL hash names the page, so changing it would switch pages.
 */
export default function SectionLinks() {
  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <nav className="section-links" aria-label="On this page">
      <div className="container">
        {LINKS.map((link) => (
          <button key={link.title} className="section-link" onClick={() => scrollTo(link.target)}>
            <span className="section-link-title">{link.title}</span>
            <span className="section-link-icon" aria-hidden="true">
              {link.icon}
            </span>
          </button>
        ))}
      </div>
    </nav>
  );
}
