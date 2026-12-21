// Checks every JSON file in src/data for mistakes before they reach the page.
// Run with: npm run check-data
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const DATA = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'data');
const errors = [];
const fail = (where, message) => errors.push(`${where}: ${message}`);

function readJson(relativePath) {
  try {
    return JSON.parse(readFileSync(join(DATA, relativePath), 'utf8'));
  } catch (error) {
    fail(relativePath, `cannot be read as JSON (${error.message})`);
    return null;
  }
}

const PERIOD_FORMATS = {
  year: /^\d{4}$/,
  month: /^\d{4}-(0[1-9]|1[0-2])$/,
  week: /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/,
};

// ---- Sections --------------------------------------------------------------
const sections = readJson('sections.json') ?? [];
const sectionIds = new Set(sections.map((s) => s.id));
const listed = new Map(); // indicator id -> section id
for (const section of sections) {
  if (!section.id || !section.label) fail('sections.json', `every section needs an "id" and a "label"`);
  for (const id of section.indicators ?? []) {
    if (listed.has(id)) fail('sections.json', `"${id}" is listed twice`);
    listed.set(id, section.id);
  }
}

// ---- Indicators ------------------------------------------------------------
const indicators = new Map();
for (const fileName of readdirSync(join(DATA, 'indicators')).filter((f) => f.endsWith('.json'))) {
  const where = `indicators/${fileName}`;
  const indicator = readJson(where);
  if (!indicator) continue;
  const expectedId = fileName.replace(/\.json$/, '');
  if (indicator.id !== expectedId) fail(where, `"id" is "${indicator.id}" but the file name says "${expectedId}"`);
  indicators.set(indicator.id, indicator);

  if (!indicator.title) fail(where, 'missing "title"');
  if (!sectionIds.has(indicator.section)) fail(where, `section "${indicator.section}" is not in sections.json`);
  else if (listed.get(indicator.id) !== indicator.section)
    fail(where, `add "${indicator.id}" to the "${indicator.section}" section's list in sections.json`);
  if (typeof indicator.usdConvertible !== 'boolean') fail(where, '"usdConvertible" must be true or false');

  const variants = indicator.variants ?? [];
  if (!variants.some((v) => v.granularity === 'year')) fail(where, 'needs a variant with "granularity": "year"');
  variants.forEach((variant, v) => {
    const at = `${where} variant ${v} (${variant.granularity})`;
    const format = PERIOD_FORMATS[variant.granularity];
    if (!format) return fail(at, `"granularity" must be "year", "month" or "week"`);
    if (!Array.isArray(variant.series) || variant.series.length === 0) return fail(at, '"series" must list at least one name');
    if (!Array.isArray(variant.rows) || variant.rows.length === 0) return fail(at, '"rows" must not be empty');
    let previous = '';
    variant.rows.forEach((row, r) => {
      const rowAt = `${at} row ${r + 1} ${JSON.stringify(row?.[0])}`;
      if (!Array.isArray(row)) return fail(rowAt, 'each row must be an array');
      if (row.length !== variant.series.length + 1)
        fail(rowAt, `has ${row.length - 1} values but there are ${variant.series.length} series`);
      if (typeof row[0] !== 'string' || !format.test(row[0]))
        fail(rowAt, `period must look like ${variant.granularity === 'year' ? '"2025"' : variant.granularity === 'month' ? '"2025-08"' : '"2025-08-14"'}`);
      // Price notices can be reissued the same day, so weekly dates may repeat; years and months may not.
      else if (variant.granularity === 'week' ? row[0] < previous : row[0] <= previous)
        fail(rowAt, `periods must be in increasing order (comes after "${previous}")`);
      previous = row[0];
      row.slice(1).forEach((value, c) => {
        if (typeof value !== 'number' || !Number.isFinite(value)) fail(rowAt, `value ${c + 1} is not a number`);
      });
    });
  });
}
for (const [id, sectionId] of listed) {
  if (!indicators.has(id)) fail('sections.json', `"${id}" (section "${sectionId}") has no file indicators/${id}.json`);
}

// ---- Config files ----------------------------------------------------------
const seriesCount = (id) => indicators.get(id)?.variants.find((v) => v.granularity === 'year')?.series.length ?? 0;

function checkIndicator(where, id) {
  if (!indicators.has(id)) {
    fail(where, `indicator "${id}" does not exist`);
    return false;
  }
  return true;
}
function checkSeries(where, id, index) {
  if (!Number.isInteger(index) || index < 0 || index >= seriesCount(id))
    fail(where, `series ${index} does not exist in "${id}" (it has ${seriesCount(id)}, numbered from 0)`);
}
function checkSelector(where, id, selector) {
  if (selector == null) return;
  const indexes = selector.sum ?? selector.ratio ?? [selector.series ?? 0];
  indexes.forEach((index) => checkSeries(where, id, index));
}
function checkYear(where, id, year) {
  if (year === 'first' || year === 'latest') return;
  const rows = indicators.get(id)?.variants.find((v) => v.granularity === 'year')?.rows ?? [];
  if (!rows.some((row) => Number(row[0]) === year)) fail(where, `"${id}" has no yearly row for ${year}`);
}

const settings = readJson('settings.json');
if (settings) {
  for (const key of ['firstYear', 'lastYear'])
    if (settings[key] !== 'auto' && !Number.isInteger(settings[key])) fail('settings.json', `"${key}" must be "auto" or a year`);
  if (!Array.isArray(settings.chapters) || settings.chapters.length === 0) fail('settings.json', '"chapters" must not be empty');
}
const chapterIds = new Set((settings?.chapters ?? []).map((c) => c.id));

const headlineFigures = readJson('config/headline-figures.json') ?? [];
// The hero cards are the links between pages (one page per chapter), so each chapter needs exactly one.
for (const id of chapterIds) {
  const count = headlineFigures.filter((figure) => figure.chapter === id).length;
  if (count !== 1) fail('config/headline-figures.json', `chapter "${id}" needs exactly one figure (found ${count})`);
}

headlineFigures.forEach((figure, i) => {
  const where = `config/headline-figures.json item ${i + 1}`;
  if (!chapterIds.has(figure.chapter)) fail(where, `chapter "${figure.chapter}" is not in settings.json`);
  if (!checkIndicator(where, figure.indicator)) return;
  checkSelector(where, figure.indicator, figure.value);
  if (figure.kind === 'gap') {
    checkSelector(where, figure.indicator, figure.minus);
    checkYear(where, figure.indicator, figure.year);
  } else if (figure.kind === 'change') {
    checkYear(where, figure.indicator, figure.from);
    checkYear(where, figure.indicator, figure.to);
  } else fail(where, '"kind" must be "change" or "gap"');
});

const DRIVES = new Set(['lights', 'planes', 'ships', 'cranes']);
(readJson('config/snapshot-readings.json') ?? []).forEach((reading, i) => {
  const where = `config/snapshot-readings.json item ${i + 1}`;
  if (reading.drives && !DRIVES.has(reading.drives)) fail(where, `"drives" must be one of ${[...DRIVES].join(', ')}`);
  if (checkIndicator(where, reading.indicator)) checkSelector(where, reading.indicator, reading.value);
});

(readJson('config/economy-tiles.json') ?? []).forEach((tile, i) => {
  const where = `config/economy-tiles.json item ${i + 1}`;
  if (checkIndicator(where, tile.indicator)) checkSelector(where, tile.indicator, tile.value);
});

const deposits = readJson('config/deposit-categories.json');
if (deposits && checkIndicator('config/deposit-categories.json', deposits.indicator)) {
  checkSeries('config/deposit-categories.json totalSeries', deposits.indicator, deposits.totalSeries);
  deposits.categories.forEach((c, i) =>
    checkSeries(`config/deposit-categories.json category ${i + 1}`, deposits.indicator, c.series),
  );
}

const fuel = readJson('config/fuel-pump.json');
if (fuel && checkIndicator('config/fuel-pump.json', fuel.indicator)) {
  checkSeries('config/fuel-pump.json defaultSeries', fuel.indicator, fuel.defaultSeries);
  if (!indicators.get(fuel.indicator).variants.some((v) => v.granularity !== 'year'))
    fail('config/fuel-pump.json', `"${fuel.indicator}" needs a weekly or monthly variant`);
}

const race = readJson('config/cash-race.json');
if (race && checkIndicator('config/cash-race.json', race.indicator)) {
  checkSeries('config/cash-race.json cashSeries', race.indicator, race.cashSeries);
  checkSeries('config/cash-race.json reservesSeries', race.indicator, race.reservesSeries);
}

const rates = readJson('exchange-rates.json') ?? [];
rates.forEach((entry, i) => {
  const where = `exchange-rates.json item ${i + 1}`;
  if (!PERIOD_FORMATS.month.test(entry.from)) fail(where, '"from" must look like "2024-01"');
  if (!(entry.rate > 0)) fail(where, '"rate" must be a positive number');
  if (i > 0 && entry.from <= rates[i - 1].from) fail(where, 'rates must be in increasing date order');
});

// ---- Arabic --------------------------------------------------------------------
// Every label the page shows must have an Arabic version, or /ar/ pages would
// show English. Interface text: src/i18n/en.js vs ar.js. Data labels: src/data/i18n/ar.json.
const i18nDir = join(DATA, '..', 'i18n');
const { default: uiEn } = await import(pathToFileURL(join(i18nDir, 'en.js')));
const { default: uiAr } = await import(pathToFileURL(join(i18nDir, 'ar.js')));
for (const key of Object.keys(uiEn)) if (!(key in uiAr)) fail('src/i18n/ar.js', `missing "${key}"`);
for (const key of Object.keys(uiAr)) if (!(key in uiEn)) fail('src/i18n/ar.js', `"${key}" is not in en.js`);

const ar = readJson('i18n/ar.json');
if (ar) {
  const where = 'i18n/ar.json';
  const need = (group, key, what) => {
    if (typeof ar[group]?.[key] !== 'string' || !ar[group][key]) fail(where, `"${group}" is missing ${what ?? `"${key}"`}`);
  };
  sections.forEach((s) => need('sections', s.id));
  const units = new Set();
  for (const [id, indicator] of indicators) {
    need('indicators', id);
    for (const variant of indicator.variants ?? []) {
      (variant.series ?? []).forEach((name) => need('series', name, `the series "${name}" (${id})`));
      if (variant.unit) units.add(variant.unit);
    }
  }
  for (const tile of readJson('config/economy-tiles.json') ?? []) {
    if (tile.unit) units.add(tile.unit);
    if (!ar.economyTiles?.[tile.indicator]?.label) fail(where, `"economyTiles" is missing a label for "${tile.indicator}"`);
    if (tile.note && !ar.economyTiles?.[tile.indicator]?.note) fail(where, `"economyTiles" is missing a note for "${tile.indicator}"`);
  }
  for (const reading of readJson('config/snapshot-readings.json') ?? []) {
    if (reading.unit) units.add(reading.unit);
    need('snapshotReadings', reading.key);
  }
  units.forEach((unit) => need('units', unit, `the unit "${unit}"`));
  for (const figure of headlineFigures) {
    const text = ar.headlineFigures?.[figure.chapter];
    if (!text?.label || !text?.caption) fail(where, `"headlineFigures" needs a label and caption for "${figure.chapter}"`);
  }
}

// ---- Report ----------------------------------------------------------------
if (errors.length) {
  console.error(`Found ${errors.length} problem(s) in src/data:\n`);
  errors.forEach((e) => console.error(`  - ${e}`));
  process.exit(1);
}
console.log(`src/data is valid: ${indicators.size} indicators, ${sections.length} sections, all config files OK.`);
