import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { CHAPTERS, FIRST_YEAR, LAST_YEAR } from '../constants/settings.js';
import { usePage, useSliderYear, useYear } from '../context/PageContext.jsx';
import { CHAPTER_BAR_ID, scrollToChapterBar } from '../lib/scroll.js';

const PLAY_ICON = 'M7 4l13 8-13 8z';
const PAUSE_ICON = 'M6 4h4v16H6zm8 0h4v16h-4z';

/** Sticky bar: chapter tabs (with a sliding navy highlight) and the year slider. */
export default function ChapterBar() {
  const { chapter, goToChapter } = usePage();
  const { setYear, isPlaying, togglePlay } = useYear();
  const year = useSliderYear(); // follows the slider instantly, ahead of the visuals
  const tabListRef = useRef(null);
  const tabRefs = useRef({});
  const [highlight, setHighlight] = useState({});

  // Move the navy highlight under the active tab; re-measure when the layout changes.
  useLayoutEffect(() => {
    const measure = () => {
      const tab = tabRefs.current[chapter];
      if (!tab) return;
      setHighlight({ left: tab.offsetLeft, top: tab.offsetTop, width: tab.offsetWidth, height: tab.offsetHeight });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    return () => observer.disconnect();
  }, [chapter]);

  // On phones the tab row scrolls sideways: centre the active tab in it (never scrolls the page).
  useEffect(() => {
    const list = tabListRef.current;
    const tab = tabRefs.current[chapter];
    if (!list || !tab || list.scrollWidth <= list.clientWidth) return;
    list.scrollTo({ left: tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2, behavior: 'smooth' });
  }, [chapter]);

  const selectChapter = (id) => {
    goToChapter(id);
    scrollToChapterBar({ onlyIfPastIt: true });
  };

  return (
    <nav className="chapter-bar" id={CHAPTER_BAR_ID}>
      <div className="container">
        <div className="chapter-tabs" role="tablist" ref={tabListRef}>
          <i className="chapter-tab-highlight" style={highlight} />
          {CHAPTERS.map(({ id, label }) => (
            <button
              key={id}
              ref={(element) => (tabRefs.current[id] = element)}
              className={`chapter-tab${id === chapter ? ' is-active' : ''}`}
              role="tab"
              aria-selected={id === chapter}
              onClick={() => selectChapter(id)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="year-control">
          <button className="play-button" onClick={togglePlay} aria-label={isPlaying ? 'Pause' : 'Play years'}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d={isPlaying ? PAUSE_ICON : PLAY_ICON} />
            </svg>
          </button>
          {/* `key` remounts the number on every change, replaying its bump animation. */}
          <output key={year} className="bump">
            {year}
          </output>
          <input
            type="range"
            min={FIRST_YEAR}
            max={LAST_YEAR}
            value={year}
            aria-label="Year"
            onChange={(event) => setYear(Number(event.target.value))}
          />
        </div>
      </div>
    </nav>
  );
}
