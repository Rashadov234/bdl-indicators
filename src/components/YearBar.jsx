import { FIRST_YEAR, LAST_YEAR } from '../constants/settings.js';
import { useSliderYear, useYear } from '../context/PageContext.jsx';
import { t } from '../i18n/index.js';
import { YEAR_BAR_ID } from '../lib/scroll.js';

const PLAY_ICON = 'M7 4l13 8-13 8z';
const PAUSE_ICON = 'M6 4h4v16H6zm8 0h4v16h-4z';

/** Sticky bar with the play button and the year slider. Shown on every page; the year carries over between pages. */
export default function YearBar() {
  const { setYear, isPlaying, togglePlay } = useYear();
  const year = useSliderYear(); // follows the slider instantly, ahead of the visuals

  return (
    <nav className="year-bar" id={YEAR_BAR_ID}>
      <div className="container">
        <div className="year-control">
          <button className="play-button" onClick={togglePlay} aria-label={isPlaying ? t('year.pause') : t('year.play')}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d={isPlaying ? PAUSE_ICON : PLAY_ICON} />
            </svg>
          </button>
          {/* `key` remounts the number on every change, replaying its bump animation. */}
          <output key={year} className="bump">
            {year}
          </output>
          {/* Time runs left to right in both languages, like the charts */}
          <input
            dir="ltr"
            type="range"
            min={FIRST_YEAR}
            max={LAST_YEAR}
            value={year}
            aria-label={t('year.label')}
            onChange={(event) => setYear(Number(event.target.value))}
          />
        </div>
      </div>
    </nav>
  );
}
