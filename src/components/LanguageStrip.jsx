import { pageHref, usePage } from '../context/PageContext.jsx';
import { LANGUAGES, t } from '../i18n/index.js';
import Link from './Link.jsx';

/** Navy strip at the top of every page, with a link to the same page in the other language. */
export default function LanguageStrip() {
  const { page, language } = usePage();
  const other = language === 'en' ? 'ar' : 'en';

  return (
    <div className="strip">
      <div className="container strip-inner">
        <Link className="language-switch" href={pageHref(page, other)} lang={other} hrefLang={other} title={t('language.switch')}>
          {LANGUAGES[other].name}
        </Link>
      </div>
    </div>
  );
}
