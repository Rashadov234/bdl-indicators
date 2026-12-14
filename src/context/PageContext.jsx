import { createContext, useCallback, useContext, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { CHAPTERS, FIRST_YEAR, LAST_YEAR, START_YEAR } from '../constants/settings.js';

/*
 * Page-wide state, split into three contexts so that a change only re-renders
 * the components that use it:
 *
 *   useYear()          – { year, setYear, isPlaying, togglePlay }
 *       year        the chosen year that every visual follows. It is a
 *                   *deferred* copy of the slider: while the user drags,
 *                   React may skip intermediate years to keep the slider smooth.
 *       setYear     jump to a year (the player keeps going)
 *       isPlaying   whether the play button is stepping through the years
 *       togglePlay  start / stop stepping one year every 900 ms
 *
 *   useSliderYear()    – the year the slider shows, updated instantly
 *
 *   usePage()          – { chapter, previousChapter, chapterVisit, goToChapter,
 *                          chart, openChart, closeChart }
 *       chapter         active chapter id (from settings.json "chapters")
 *       previousChapter chapter before the last switch (sets the slide direction)
 *       chapterVisit    increases on every switch, replays the entrance animation
 *       goToChapter     switch chapter (and mirror it in the URL hash)
 *       chart           the chart pop-up request, or null when closed
 *       openChart       open an indicator's chart, zooming out from the click point
 *       closeChart      close the pop-up
 */
const YearContext = createContext(null);
const SliderYearContext = createContext(null);
const PageContext = createContext(null);

const PLAY_STEP_MS = 900;
const chapterIds = CHAPTERS.map((chapter) => chapter.id);
const FIRST_CHAPTER = chapterIds[0];

/** The chapter named in the URL hash (#banks), or the first chapter. */
function chapterFromHash() {
  const id = window.location.hash.slice(1);
  return chapterIds.includes(id) ? id : FIRST_CHAPTER;
}

export function PageProvider({ children }) {
  // ---- Year and year player ------------------------------------------------
  const [sliderYear, setYear] = useState(START_YEAR);
  const year = useDeferredValue(sliderYear);
  const [isPlaying, setIsPlaying] = useState(false);
  const timerRef = useRef(null);

  const stopPlaying = useCallback(() => {
    clearInterval(timerRef.current);
    timerRef.current = null;
    setIsPlaying(false);
  }, []);

  const togglePlay = useCallback(() => {
    if (timerRef.current) {
      stopPlaying();
      return;
    }
    setIsPlaying(true);
    setYear((current) => (current >= LAST_YEAR ? FIRST_YEAR : current));
    timerRef.current = setInterval(() => {
      setYear((current) => {
        if (current >= LAST_YEAR) {
          stopPlaying();
          return current;
        }
        return current + 1;
      });
    }, PLAY_STEP_MS);
  }, [stopPlaying]);

  useEffect(() => () => clearInterval(timerRef.current), []);

  // ---- Chapters ------------------------------------------------------------
  const [chapter, setChapter] = useState(chapterFromHash);
  const [previousChapter, setPreviousChapter] = useState(null);
  // Counts every chapter switch, so re-selecting the same tab replays its entrance.
  const [chapterVisit, setChapterVisit] = useState(0);
  const chapterRef = useRef(chapter);

  const goToChapter = useCallback((id, { updateHash = true } = {}) => {
    const next = chapterIds.includes(id) ? id : FIRST_CHAPTER;
    setPreviousChapter(chapterRef.current);
    chapterRef.current = next;
    setChapter(next);
    setChapterVisit((count) => count + 1);
    if (updateHash && window.location.hash !== `#${next}`) {
      window.history.replaceState(null, '', `#${next}`);
    }
  }, []);

  useEffect(() => {
    const onHashChange = () => goToChapter(chapterFromHash(), { updateHash: false });
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [goToChapter]);

  // ---- Chart pop-up ------------------------------------------------------
  const [chart, setChart] = useState(null);

  /**
   * @param id        indicator id
   * @param origin    {x, y} viewport point the pop-up grows out of
   * @param delayMs   wait before opening (tiles wait for their ripple)
   */
  const openChart = useCallback((id, origin, delayMs = 0) => {
    setTimeout(() => setChart({ id, origin }), delayMs);
  }, []);

  const closeChart = useCallback(() => setChart(null), []);

  // ---- Context values (stable unless their own state changes) --------------
  const yearValue = useMemo(
    () => ({ year, setYear, isPlaying, togglePlay }),
    [year, isPlaying, togglePlay],
  );
  const pageValue = useMemo(
    () => ({ chapter, previousChapter, chapterVisit, goToChapter, chart, openChart, closeChart }),
    [chapter, previousChapter, chapterVisit, goToChapter, chart, openChart, closeChart],
  );

  return (
    <PageContext.Provider value={pageValue}>
      <YearContext.Provider value={yearValue}>
        <SliderYearContext.Provider value={sliderYear}>{children}</SliderYearContext.Provider>
      </YearContext.Provider>
    </PageContext.Provider>
  );
}

function useRequiredContext(context, hookName) {
  const value = useContext(context);
  if (value == null) throw new Error(`${hookName} must be used inside <PageProvider>`);
  return value;
}

export const useYear = () => useRequiredContext(YearContext, 'useYear');
export const useSliderYear = () => useRequiredContext(SliderYearContext, 'useSliderYear');
export const usePage = () => useRequiredContext(PageContext, 'usePage');

/** Click handler helper: opens a chart from the clicked element's pointer position. */
export function useChartOpener() {
  const { openChart } = usePage();
  return useCallback(
    (id, delayMs = 0) =>
      (event) =>
        openChart(id, { x: event.clientX, y: event.clientY }, delayMs),
    [openChart],
  );
}
