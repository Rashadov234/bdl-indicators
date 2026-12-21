/** id of a chapter's element, for scrolling to it ("economy" -> "economy-chapter"). */
export const chapterElementId = (id) => `${id}-chapter`;

/** Wrapper for one chapter, the body of a page. It fades in when its page opens. */
export default function ChapterSection({ id, children }) {
  return (
    <section className="chapter" id={chapterElementId(id)} data-chapter={id}>
      {children}
    </section>
  );
}
