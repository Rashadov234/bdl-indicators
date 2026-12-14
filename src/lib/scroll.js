/** id of the sticky bar holding the chapter tabs and the year slider. */
export const CHAPTER_BAR_ID = 'chapter-bar';

/** Smoothly scrolls the page so the chapter bar sits at the top. */
export function scrollToChapterBar({ onlyIfPastIt = false } = {}) {
  const bar = document.getElementById(CHAPTER_BAR_ID);
  if (!bar) return;
  const top = bar.offsetTop;
  if (onlyIfPastIt && window.scrollY <= top) return;
  window.scrollTo({ top, behavior: 'smooth' });
}
