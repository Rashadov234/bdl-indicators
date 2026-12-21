import { chapterElementId } from './ChapterSection.jsx';

/** Links under the main page banner: a title and a round icon that scroll down to a part of the page. */
const LINKS = [
  {
    title: 'Indicators',
    target: chapterElementId('economy'),
    // bar chart
    icon: 'M5 20V12h2.5v8zm5.25 0V6h2.5v14zm5.25 0v-9H18v9zM3 21.5h18V20H3z',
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
            <span className="section-link-icon">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path fill="currentColor" d={link.icon} />
              </svg>
            </span>
          </button>
        ))}
      </div>
    </nav>
  );
}
