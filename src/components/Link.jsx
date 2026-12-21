import { usePage } from '../context/PageContext.jsx';

/**
 * A link to a page of the site. A plain click navigates without reloading;
 * Ctrl/Cmd/Shift-click and middle-click keep the browser's own behaviour
 * (new tab, new window).
 */
export default function Link({ href, children, ...rest }) {
  const { navigate } = usePage();

  const onClick = (event) => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(href);
  };

  return (
    <a href={href} onClick={onClick} {...rest}>
      {children}
    </a>
  );
}
