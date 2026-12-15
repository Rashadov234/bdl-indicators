import { useLayoutEffect, useRef } from 'react';
import { CHAPTERS } from '../constants/settings.js';
import { usePage } from '../context/PageContext.jsx';

const chapterOrder = CHAPTERS.map((chapter) => chapter.id);

/**
 * Wrapper for one chapter. Only the active chapter is shown; it slides in from
 * the right, or from the left when moving back to an earlier chapter. The content
 * of hidden chapters is not rendered at all, so year changes don't spend time
 * on chapters nobody can see.
 */
export default function ChapterSection({ id, children }) {
  const { chapter, previousChapter, chapterVisit } = usePage();
  const sectionRef = useRef(null);
  const isActive = chapter === id;
  const comesFromLeft =
    isActive && previousChapter != null && chapterOrder.indexOf(id) < chapterOrder.indexOf(previousChapter);

  // Replay the entrance animation on every visit, even to the same chapter.
  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!isActive || !section) return;
    section.classList.remove('is-active');
    void section.offsetWidth; // force a reflow so the animation restarts
    section.classList.add('is-active');
  }, [isActive, chapterVisit]);

  return (
    <section
      ref={sectionRef}
      className={`chapter${isActive ? ' is-active' : ''}${comesFromLeft ? ' from-left' : ''}`}
    >
      {isActive && children}
    </section>
  );
}
