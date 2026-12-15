/** id of the sticky bar holding the year slider. */
export const YEAR_BAR_ID = 'year-bar';

/** Smoothly scrolls the page so the year bar sits at the top, with the chapter right below it. */
export function scrollToYearBar() {
  const bar = document.getElementById(YEAR_BAR_ID);
  if (!bar) return;
  window.scrollTo({ top: bar.offsetTop, behavior: 'smooth' });
}
