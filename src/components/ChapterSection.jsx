/** Wrapper for one chapter, the body of a page. It fades in when its page opens. */
export default function ChapterSection({ id, children }) {
  return (
    <section className="chapter" data-chapter={id}>
      {children}
    </section>
  );
}
