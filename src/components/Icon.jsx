import { ICON_PATHS } from '../constants/icons.js';

/** One pictogram icon from ICON_PATHS, filled with the text colour. */
export default function Icon({ name, className = '', style }) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden="true">
      <path fill="currentColor" fillRule="evenodd" d={ICON_PATHS[name]} />
    </svg>
  );
}
