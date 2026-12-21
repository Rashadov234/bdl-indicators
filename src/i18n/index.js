/**
 * Languages of the site and everything that depends on the language.
 *
 * The language comes from the URL (/en/..., /ar/...) and is set once per render
 * by PageProvider with setLanguage(). Everything here then reads it, so
 * components and formatting helpers can simply call t() and friends. Switching
 * language remounts the page (see App.jsx), so nothing keeps stale text.
 *
 *   t(key, vars)          interface text from en.js / ar.js, "{name}" filled from vars
 *   indicatorTitle(ind)   an indicator's title in the current language
 *   seriesName(name)      a series name (data files hold the English one)
 *   unitName(unit)        a unit ("billion LBP" -> "مليار ل.ل.")
 *   sectionLabel(id, en)  a section label
 *   configText(group, key, field, en)  a label from a config file (cards, tiles, readings)
 *   countWord(n)          "six" / "Six" in English, the digit in Arabic
 *   isolate(text)         keeps a number like "−81%" in one piece inside right-to-left text
 *   locale()              locale for dates and month names
 *
 * Arabic data labels live in src/data/i18n/ar.json; English ones are the data files themselves.
 */
import DATA_AR from '../data/i18n/ar.json';
import ar from './ar.js';
import en from './en.js';

export const LANGUAGES = {
  en: { name: 'English', dir: 'ltr', locale: 'en-GB' },
  // Arabic text, Western digits (as used in Lebanon); "-u-nu-latn" keeps dates in Western digits too.
  ar: { name: 'العربية', dir: 'rtl', locale: 'ar-LB-u-nu-latn' },
};
export const DEFAULT_LANGUAGE = 'en';

const STRINGS = { en, ar };
const DATA = { ar: DATA_AR };

let current = DEFAULT_LANGUAGE;

/** Sets the language every helper below uses. */
export function setLanguage(language) {
  current = LANGUAGES[language] ? language : DEFAULT_LANGUAGE;
}

export const currentLanguage = () => current;
export const locale = () => LANGUAGES[current].locale;

/** Fills "{name}" placeholders from `vars`. */
const fill = (text, vars) => text.replace(/\{(\w+)\}/g, (match, name) => (name in vars ? vars[name] : match));

/** Interface text for `key` in the current language (English if a key is missing). */
export function t(key, vars = {}) {
  return fill(STRINGS[current][key] ?? en[key] ?? key, vars);
}

/** Wraps text in a left-to-right isolate in Arabic, so "−81%" or "$17.0bn" isn't reordered. */
export function isolate(text) {
  return current === 'ar' ? `\u2066${text}\u2069` : String(text);
}

/** Looks a label up in the current language's data translations, falling back to English. */
const dataText = (path, english) => {
  let value = DATA[current];
  for (const step of path) value = value?.[step];
  return value ?? english;
};

export const indicatorTitle = (indicator) => dataText(['indicators', indicator.id], indicator.title);
export const seriesName = (name) => dataText(['series', name], name);
export const unitName = (unit) => (unit ? dataText(['units', unit], unit) : unit);
export const sectionLabel = (id, english) => dataText(['sections', id], english);
export const configText = (group, key, field, english) =>
  english == null ? english : dataText(field ? [group, key, field] : [group, key], english);

const NUMBER_WORDS = [
  'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty',
];

/** "six" ("Six" with `capitalize`) in English, digits above twenty; the digit in Arabic. */
export function countWord(number, { capitalize = false } = {}) {
  if (current !== 'en') return String(number);
  const word = NUMBER_WORDS[number] ?? String(number);
  return capitalize ? word[0].toUpperCase() + word.slice(1) : word;
}

/** Joins a list: "a, b and c" / "أ، ب وج". */
export function joinList(items) {
  if (items.length <= 1) return items.join('');
  return items.slice(0, -1).join(t('common.listSeparator')) + t('common.and') + items[items.length - 1];
}
