import {
  createContext,
  useCallback,
  useContext,
  useDeferredValue,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { CHAPTERS, FIRST_YEAR, LAST_YEAR, START_YEAR } from '../constants/settings.js';
import { DEFAULT_LANGUAGE, LANGUAGES, setLanguage, t } from '../i18n/index.js';

/*
 * Page-wide state, split into several contexts so that a change only re-renders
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
 *   usePage()          – { page, language, navigate }
 *       page            the page shown: the main page (the first chapter in
 *                       settings.json, the real economy) or a sub page
 *       language        "en" or "ar"
 *       navigate        go to a URL inside the site without reloading
 *                       Both come from the URL path: /en/ is the main page in
 *                       English, /ar/banks the bank-deposits page in Arabic (see
 *                       pageHref). Links use <Link> (components/Link.jsx), so
 *                       the browser's back button and "open in new tab" work.
 *
 *   useChart()         – { chart, closeChart }, for the pop-up itself
 *       chart           the chart pop-up request { id, origin }, or null when closed
 *       closeChart      close the pop-up
 *
 *   useOpenChart()     – openChart(id, origin, delayMs): open an indicator's
 *                        chart, zooming out from the `origin` point. It never
 *                        changes, so opening a chart re-renders nothing but the pop-up.
 *   useChartOpener()   – builds click handlers that call openChart
 */
const YearContext = createContext(null);
const SliderYearContext = createContext(null);
const PageContext = createContext(null);
const ChartContext = createContext(null);
const OpenChartContext = createContext(null);

const PLAY_STEP_MS = 900;
const pageIds = CHAPTERS.map((chapter) => chapter.id);

/** The main page, opened first: the first chapter in settings.json. */
export const MAIN_PAGE = pageIds[0];

/** URL of a page in a language: "/en/" for the main page, "/ar/banks" for a sub page. */
export const pageHref = (id, language) => `/${language}/${id === MAIN_PAGE ? '' : id}`;

/**
 * Page and language named in the URL path ("/ar/banks"). Anything unknown falls
 * back to the main page and English; an old "#banks" link still opens its page.
 */
function readLocation() {
  const [first = '', second = ''] = window.location.pathname.split('/').filter(Boolean);
  const language = LANGUAGES[first] ? first : DEFAULT_LANGUAGE;
  const name = LANGUAGES[first] ? second : first || window.location.hash.slice(1);
  const page = pageIds.includes(name) ? name : MAIN_PAGE;
  return { language, page };
}

/** Rewrites the address bar to the canonical URL of what is shown (e.g. "/" -> "/en/"). */
function tidyUrl({ language, page }) {
  const canonical = pageHref(page, language);
  if (window.location.pathname !== canonical || window.location.hash) {
    window.history.replaceState(null, '', canonical + window.location.search);
  }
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

  // ---- Pages and language (from the URL) -----------------------------------
  const [location, setLocation] = useState(readLocation);
  const { page, language } = location;
  // Set during render, before any child reads text or formats a number.
  setLanguage(language);

  // ---- Chart pop-up ------------------------------------------------------
  const [chart, setChart] = useState(null);

  /** Show what the current URL names; a page change closes any open chart and starts at the top. */
  const syncWithUrl = useCallback(() => {
    const next = readLocation();
    tidyUrl(next);
    setLocation((current) =>
      current.page === next.page && current.language === next.language ? current : next,
    );
    setChart(null);
    window.scrollTo(0, 0);
  }, []);

  /** Goes to a URL inside the site (a new history entry, no reload). */
  const navigate = useCallback(
    (href) => {
      if (href !== window.location.pathname) window.history.pushState(null, '', href);
      syncWithUrl();
    },
    [syncWithUrl],
  );

  useEffect(() => {
    tidyUrl(readLocation());
    window.addEventListener('popstate', syncWithUrl);
    return () => window.removeEventListener('popstate', syncWithUrl);
  }, [syncWithUrl]);

  // The document follows the language: <html lang dir> and the tab title.
  useLayoutEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = LANGUAGES[language].dir;
    document.title = t('meta.title');
  }, [language]);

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
  const pageValue = useMemo(() => ({ page, language, navigate }), [page, language, navigate]);
  const chartValue = useMemo(() => ({ chart, closeChart }), [chart, closeChart]);

  return (
    <PageContext.Provider value={pageValue}>
      <YearContext.Provider value={yearValue}>
        <SliderYearContext.Provider value={sliderYear}>
          <OpenChartContext.Provider value={openChart}>
            <ChartContext.Provider value={chartValue}>{children}</ChartContext.Provider>
          </OpenChartContext.Provider>
        </SliderYearContext.Provider>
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
export const useChart = () => useRequiredContext(ChartContext, 'useChart');
export const useOpenChart = () => useRequiredContext(OpenChartContext, 'useOpenChart');

/** Click handler helper: opens a chart from the clicked element's pointer position. */
export function useChartOpener() {
  const openChart = useOpenChart();
  return useCallback(
    (id, delayMs = 0) =>
      (event) =>
        openChart(id, { x: event.clientX, y: event.clientY }, delayMs),
    [openChart],
  );
}
