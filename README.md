# BDL indicators, reimagined

An interactive, animated page for the 21 Banque du Liban (BDL) indicators published on the
[Gherbal open data portal](https://elgherbal.org/en/bdl-indicators). It's built with React and Vite and has no backend: every figure lives in JSON files in [`src/data/`](src/data/) and is bundled into the page at build time.

- [Run it](#run-it)
- [How the page works](#how-the-page-works)
- [Code structure](#code-structure)
- [The JSON data files](#the-json-data-files)
- [Common tasks](#common-tasks)
- [Conventions](#conventions)

## Run it

You need [Node.js](https://nodejs.org) 18 or newer.

```bash
npm install
npm run dev
```

Then open the address Vite prints (usually http://localhost:5173).

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serves the production build locally |
| `npm run check-data` | Checks every JSON file in `src/data/` for mistakes (no `npm install` needed) |

**Deploying (Vercel).** Import the repository in Vercel; it detects Vite (build command `npm run build`, output folder `dist`). No environment variables are needed. Each push rebuilds the site, so data edits go live when they are pushed. `vercel.json` sends every path (`/en/banks`, `/ar/fuel` …) to `index.html`, so pages opened directly or reloaded still work; another host needs the same "single-page app" rewrite.

## How the page works

The page is one React app. One piece of shared state drives everything: **the chosen year**.

The site has one main page and three sub pages, in English and Arabic. The URL path names both: `/en/` is the main page in English, `/ar/banks` the bank-deposits page in Arabic. `/` and old `#banks` links redirect to the `/en/` version. Every page starts with a navy strip holding the link to the same page in the other language.

```
Main page: Real economy (/en/, /ar/; opens first)
  Hero             title + a card for each sub page; the cards link to the pages
  SectionLinks     "Indicators" title + round icon; click scrolls down to the tiles
  Snapshot         city scene + reading cards for the chosen year
  YearBar          sticky year slider + play button          ← changes the year
  Real economy     ten pictogram tiles

Sub page: Fuel prices (/en/fuel, /ar/fuel)
  Breadcrumbs      "← Back" + "Lebanon's economy, as BDL counts it › Fuel prices" (no banner)
  At the pump      rolling price display, weekly-notice slider, year-end bars
                   (no year bar: the card has its own weekly slider)

Sub page: Bank deposits (/en/banks, /ar/banks)
  Breadcrumbs      "← Back" + main page › Bank deposits
  YearBar
  Bank deposits    100-coin waffle of deposits

Sub page: BDL balance sheet (/en/balance-sheet, /ar/balance-sheet)
  Breadcrumbs      "← Back" + main page › BDL balance sheet
  YearBar
  Section links    Balance Sheet · Gold · BDL Loans · Deposits At BDL (scroll to each part)
  BDL balance sheet  balance scale, cash race, gold bars, loans and deposits cards

ChartModal         chart pop-up on every page, opened from almost anything clickable
```

`src/context/PageContext.jsx` holds that shared state: the year, the year player, the current page and language (read from the URL path, e.g. `/ar/banks`), and the chart pop-up. Components read it through three hooks:

| Hook | Gives | Use it for |
| --- | --- | --- |
| `useYear()` | `{ year, setYear, isPlaying, togglePlay }` | Anything drawn for the chosen year |
| `useSliderYear()` | the year exactly as the slider shows it | Only the slider and its label |
| `usePage()` | `{ page, language, navigate }` | Choosing what to render; links (`<Link>`) |
| `useChart()` | `{ chart, closeChart }` | Only the chart pop-up itself |
| `useOpenChart()` | `openChart(id, origin, delayMs)` (never changes) | Anything that opens a chart |

The state is split this way so that a change only re-renders what depends on it: dragging the year doesn't touch the hero cards, and opening or closing a chart re-renders nothing but the pop-up. `useYear()`'s `year` is *deferred*: while you drag, the slider moves at once and the charts catch up when the browser has time, so dragging stays smooth. Any card opens a chart with `useChartOpener()`, which makes the pop-up grow out of the point that was clicked.

Pages are switched by links (`<Link href={pageHref(id, language)}>`: `/en/` for the main page, `/en/fuel`, `/en/banks` or `/en/balance-sheet` for a sub page). `<Link>` changes the page without reloading, and the browser's back button, bookmarks and "open in new tab" work. Only the current page is rendered, so leaving a page (or switching language) resets its local state, such as the fuel picked in the fuel pump. The chosen year is shared and carries over between pages and languages.

### Languages (English and Arabic)

All text goes through `src/i18n/index.js`; nothing on the page is written directly in a component.

| What | Where the English is | Where the Arabic is |
| --- | --- | --- |
| Interface text (titles, buttons, notes) | `src/i18n/en.js` | `src/i18n/ar.js` (same keys) |
| Indicator titles, series names, units, section labels | the data files | `src/data/i18n/ar.json` |
| Card, tile and snapshot labels | `src/data/config/*.json` | `src/data/i18n/ar.json` |

Components call `t('key', { name: value })` for interface text, and `indicatorTitle()`, `seriesName()`, `unitName()`, `configText()` for data labels. `npm run check-data` fails if any key or label has no Arabic version.

Arabic pages are right to left (`<html dir="rtl">`), with Western digits as used in Lebanon. Charts, sliders and year axes keep time running left to right in both languages. Numbers with a sign or "%" are wrapped by `formatPercent()` so right-to-left text can't reorder them; use it rather than writing `` `${n}%` `` by hand.

Data flows one way:

```
src/data/*.json ──► src/data/indicators.js (loader + lookups) ──► components
                    src/lib/selectors.js   (reads numbers from rows as the config says)
                    src/lib/currency.js    (lira → dollars, using exchange-rates.json)
```

## Code structure

```
index.html                    HTML shell; loads the Cairo font and src/main.jsx
scripts/validate-data.mjs     The `npm run check-data` checker
src/
  main.jsx                    Entry point: mounts <App /> and loads the styles
  App.jsx                     Main page and sub pages, top to bottom
  context/PageContext.jsx     Shared state (year, player, current page and language, chart pop-up) and
                              the URL routing (/en/…, /ar/…)
  i18n/
    index.js                  Languages, t(), data-label lookups, isolate() for numbers in Arabic
    en.js, ar.js              Interface text in each language

  components/
    LanguageStrip.jsx         Navy strip on every page with the English / العربية switch
    Link.jsx                  Link to a page of the site (no reload)
    Hero.jsx                  Main page banner: title on the left, a card per sub page on the
                              right (figures computed from JSON, "Open page" button).
    SectionLinks.jsx          Row of links (title + round icon) that scroll to parts of a page:
                              "Indicators" on the main page; four links on the balance-sheet page
    Breadcrumbs.jsx           Sub pages' top bar instead of the banner: "← Back" to the main page and
                              "<main page title> › <page>". The main page is named in full, not "Home"
                              (on the host website "Home" is another page).
    snapshot/
      Snapshot.jsx            "Snapshot for <year>": city scene + reading cards
      CityScene.jsx           City drawing: lit windows, planes, ships and cranes follow the data.
                              The skyline is static SVG; each moving piece is its own small element
                              animated with CSS transforms (GPU-run), paused while off screen.
    YearBar.jsx               Sticky year slider and play button
    ChapterSection.jsx        Wrapper around a page's chapter; animates it in
    economy/
      EconomyChapter.jsx      The pictogram tiles and "rank by distance from peak"
      IndicatorTile.jsx       One tile: ten icons, value, "vs 2018" badge, click ripple
    fuel/
      FuelChapter.jsx         The "Fuel prices" sub page
      FuelPump.jsx            Rolling price display, weekly-notice slider, year-end bars
    banks/
      BanksChapter.jsx        100-coin waffle, totals and the category legend
    balance-sheet/
      BalanceSheetChapter.jsx Chapter layout
      BalanceLineCard.jsx     Loans / deposits card: total, a bar per category, full-chart button
      BalanceScale.jsx        Assets vs liabilities scale that tips with the data
      CashRace.jsx            Lira cash vs BDL's foreign currency bars
      GoldBars.jsx            BDL's gold in dollars, one bar per year
    chart/
      ChartModal.jsx          Chart pop-up: yearly/monthly/weekly, year menu, dollars, legend, stats
      LineChart.jsx           SVG line chart with tooltip (mouse hover, or tap/drag on touch)
      ChartTable.jsx          The same data as a table (the pop-up's Chart / Table switch);
                              monthly and weekly data one year at a time
    Icon.jsx                  One pictogram icon
    GrowBar.jsx               Bar fill that grows from 0 when it appears

  data/                       All figures and settings, as JSON (see below)
    i18n/ar.json              Arabic names for indicators, series, units, sections and cards
    indicators.js             Loads the JSON and exposes lookup helpers

  lib/
    selectors.js              selectValue / formatValue: read config "value" selectors
    currency.js               Official lira/dollar rates, conversion, rate sentences
    format.js                 Number formatting in the current language (amounts, $96.9bn, percentages)
    headlines.js              The headline card (and name) of each page
    cityLayout.js             Fixed (seeded) layout of the city scene drawing
    scroll.js                 id of the year bar

  constants/
    settings.js               Values from settings.json, plus the computed year-slider range
    icons.js                  SVG paths of the pictogram icons

  styles/                     One CSS file per part of the page, imported by styles/index.css
```

### Data helpers (`src/data/indicators.js`)

| Export | Returns |
| --- | --- |
| `INDICATORS` | Every indicator, in `sections.json` order |
| `INDICATORS_BY_ID[id]` | One indicator |
| `SECTIONS` | `[{ id, label }]` from `sections.json` |
| `getYearlyVariant(id)` | The indicator's yearly `{ granularity, unit, series, rows }` |
| `getDetailedVariant(id)` | Its monthly or weekly variant (undefined if it has none) |
| `getYearlySeries(id, selector)` | `{ byYear: Map(year → value), peak }`, with values read by a selector |
| `yearlyRange(id)` | `{ first, last }` year of its yearly rows |

## The JSON data files

Everything the page shows is in [`src/data/`](src/data/):

```
src/data/
  indicators/<id>.json            one file per indicator: metadata + all its figures
  sections.json                   sections, and the order of indicators in each
  exchange-rates.json             BDL official lira/dollar rate history
  settings.json                   page settings (years, colours, chapters)
  config/
    headline-figures.json         the hero cards (one per page)
    snapshot-readings.json        the cards under the city scene
    economy-tiles.json            the pictogram tiles of "Real economy"
    deposit-categories.json       the coin categories of "Bank deposits"
    fuel-pump.json                the "At the pump" card
    cash-race.json                the "Lira cash vs. BDL's foreign currency" card
```

Run `npm run check-data` after any edit. It names the file and row of any mistake: a wrong number of values, a badly written date, dates out of order, an unknown indicator id, a series number that doesn't exist, and so on.

### `indicators/<id>.json`: one indicator

```json
{
  "id": "gold",
  "title": "Gold",
  "section": "balance-sheet",
  "usdConvertible": true,
  "variants": [
    {
      "granularity": "year",
      "unit": "billion LBP",
      "series": ["Gold"],
      "rows": [
        ["2024", 2157140.5],
        ["2025", 3147801.6]
      ]
    },
    {
      "granularity": "month",
      "unit": "billion LBP",
      "series": ["Gold"],
      "rows": [
        ["2025-08", 2816832.9],
        ["2025-09", 3147801.6]
      ]
    }
  ]
}
```

| Field | Meaning |
| --- | --- |
| `id` | Slug of the indicator. **Must equal the file name** (without `.json`). Used in URLs and config files. |
| `title` | Name shown on the page. |
| `section` | A section `id` from `sections.json`. |
| `usdConvertible` | `true` shows an "In US dollars" button on its chart (only for amounts in **billions of lira**). |
| `variants` | One entry per view of the data. A `year` variant is required; one `month` or `week` variant is optional. |
| `granularity` | `"year"`, `"month"` or `"week"`. Decides the chart's Yearly / Monthly / Weekly button. |
| `unit` | Unit of the numbers in `rows`, e.g. `"billion LBP"`, `"million kWh"`, `"tons"`. Write it as the source states it. Values are always shown in this unit, in full: 8,674,397.9 in `"billion LBP"` shows as "8,674,397.9 billion LBP" (never rescaled, never shortened to "8.7M"). It is also written above the chart's y-axis. |
| `series` | Names of the data columns, in order. Most indicators have one; some have several (deposits have five). |
| `rows` | The figures: each row is `[period, value of series 0, value of series 1, ...]`. |

Rules for `rows`:

- The period is written `"2025"` for years, `"2025-09"` for months and `"2025-09-14"` for weekly notices.
- Each row has exactly one number per series, in the order of `series`.
- Rows are in date order, oldest first. Weekly dates may repeat, because a price notice can be reissued the same day.
- Values are kept exactly as BDL published them. Some months read `0` where the source left the figure blank.

Throughout the code, **series `i` is `row[i + 1]`**, because `row[0]` is the period.

### `sections.json`: sections and their order

```json
[
  { "id": "main", "label": "Main indicators", "indicators": ["settled-cheques-in-foreign-currencies", "..."] },
  { "id": "banks", "label": "Commercial banks", "indicators": ["deposits-in-lebanese-commercial-banks"] },
  { "id": "balance-sheet", "label": "BDL balance sheets", "indicators": ["gold", "..."] }
]
```

A section's `label` is shown as the subtitle of its indicators' chart pop-ups. Every indicator file must be listed in exactly one section, the same one as its `section` field.

### `exchange-rates.json`: official lira/dollar rates

```json
[
  { "from": "1997-01", "rate": 1507.5 },
  { "from": "2023-02", "rate": 15000 },
  { "from": "2024-01", "rate": 89500 }
]
```

Each rate applies from its `from` month until the next entry. Every dollar figure on the page is lira ÷ the rate in force at that period (a yearly figure uses December's rate). The page's sentences about rates ("1,507.5 LBP/$ until January 2023, …") are generated from this file.

### `settings.json`: page settings

```json
{
  "startYear": "latest",
  "baselineYear": 2018,
  "firstYear": "auto",
  "lastYear": "auto",
  "seriesColors": ["#0c9fc1", "#9a89cf", "#f59e0b", "#57b384", "#1e3a5f", "#df8080"],
  "chapters": [
    { "id": "economy" },
    { "id": "fuel" },
    { "id": "banks" },
    { "id": "balance-sheet" }
  ]
}
```

| Field | Meaning |
| --- | --- |
| `startYear` | Year the page opens on. `"latest"` = the last year of the slider, so the page always opens on the newest data. A number fixes it. |
| `baselineYear` | Year the "+12% vs 2018" badges compare with. |
| `firstYear`, `lastYear` | Range of the year slider. `"auto"` = the years covered by the snapshot readings' yearly data, so adding a year there extends the slider. A number fixes it. |
| `seriesColors` | Line colours in charts, in series order. |
| `chapters` | The pages, in order. The first is the main page that opens first; the others are sub pages. `id` is also the page's URL (`/en/banks`) and matches a chapter component, so don't change it. A chapter's name on the page is the `label` of its card in `config/headline-figures.json`. |

### Value selectors (used by the config files)

The config files say which number to read from an indicator's rows with a `value` selector. Series are numbered from 0, in `series` order.

| Selector | Reads |
| --- | --- |
| `{ "series": 0 }` | Series 0 (also used when `value` is left out) |
| `{ "sum": [0, 1, 2] }` | The sum of series 0, 1 and 2 |
| `{ "ratio": [0, 1] }` | Series 0 ÷ series 1 |
| `..., "toUsd": true` | The result converted from billions of lira to billions of dollars |

The code that applies them is `selectValue()` in `src/lib/selectors.js`.

### `config/headline-figures.json`: the hero cards

```json
{
  "chapter": "banks",
  "label": "Bank deposits",
  "indicator": "deposits-in-lebanese-commercial-banks",
  "kind": "change",
  "value": { "series": 4, "toUsd": true },
  "from": "first",
  "to": "latest",
  "caption": "deposits in dollars, {from} → {to}"
}
```

- `chapter`: the page the card links to. The cards are the links between pages, so every chapter in `settings.json` needs exactly one card (`npm run check-data` checks this).
- `label`: the card's title, which is also the page's name (on the main page's banner card and as the last step of a sub page's breadcrumbs).
- `kind: "change"`: shows the % change of `value` between years `from` and `to`.
- `kind: "gap"`: shows `value` minus `minus` (another selector) for `year`, in dollars.
- Years can be a number (`2018`), `"first"` or `"latest"`. With `"latest"`, the figure updates by itself when a year is added.
- `caption` can use `{from}`, `{to}` and `{year}`; they are replaced by the actual years.

### `config/snapshot-readings.json`: cards under the city

```json
{
  "key": "electricity",
  "label": "Lights · electricity",
  "indicator": "electricity-production",
  "value": { "series": 0 },
  "format": "compact",
  "unit": "million kWh",
  "drives": "lights"
}
```

- `key`: unique name of the card.
- `format`: `"compact"` (the number in full, e.g. "15,245 million kWh"), `"usd"` ($96.9bn) or `"percent"` (a ratio shown as 85%).
- `unit` (for `"compact"`): the indicator's unit as in its data file (`"million kWh"`, `"tons"`), written after the number.
- `drives` (optional): the city element this reading moves: `"lights"`, `"planes"`, `"ships"` or `"cranes"`. Each element shows the reading's share of its all-time peak.
- `"bar": "value"` (optional): the card's bar shows the value itself (capped at 100%) instead of its share of the peak. It's used for assets ÷ liabilities.

These readings also decide the year slider's range when `settings.json` says `"auto"`.

### `config/economy-tiles.json`: pictogram tiles

```json
{
  "indicator": "customs",
  "label": "Customs: imports",
  "icon": "box",
  "unit": "million LBP",
  "value": { "series": 0 },
  "note": "nominal lira, inflated after 2022"
}
```

- `unit`: the indicator's unit as in its data file (`"million LBP"`, `"million kWh"`), or a word for what is counted (`"people"`, `"tons"`). The value is shown in full in that unit: "15,245" + "million kWh".

- `icon`: a key of `src/constants/icons.js` (`bulb`, `plane`, `ship`, `bag`, `crane`, `barrel`, `cheque`, `search`, `box`).
- `value` (optional): selector; defaults to series 0.
- `note` (optional): extra text after "Peak … in …".

The chapter title ("Ten gauges…") follows the number of tiles.

### `config/deposit-categories.json`: the 100-coin waffle

```json
{
  "indicator": "deposits-in-lebanese-commercial-banks",
  "totalSeries": 4,
  "categories": [
    { "series": 3, "color": "#0c9fc1", "foreignCurrency": true },
    { "series": 1, "color": "#1e3a5f", "foreignCurrency": true },
    { "series": 2, "color": "#f59e0b", "foreignCurrency": false },
    { "series": 0, "color": "#9a89cf", "foreignCurrency": false }
  ]
}
```

Coins are split between `categories` by their share of `totalSeries`, filled in the order listed. `foreignCurrency` categories add up to the "% held in foreign currency" figure.

### `config/fuel-pump.json` and `config/cash-race.json`

```json
{ "indicator": "octane-gas-diesel-prices", "defaultSeries": 1 }
```

The fuel card uses the indicator's weekly variant for the slider and its yearly variant for the year-end bars. `defaultSeries` is the fuel selected when the page opens.

```json
{ "indicator": "foreign-currencies-in-bdl-vs-lbp-in-circulation-outside-bdl", "cashSeries": 0, "reservesSeries": 1 }
```

The cash-race card compares the two series. The "In 2020 … overtook" sentence is computed: it names the first year cash exceeds reserves.

## Common tasks

**Add a new month or weekly notice.** In `src/data/indicators/<id>.json`, append a row to the `month` or `week` variant's `rows`, with one number per series. Run `npm run check-data`.

**Add a new year.** Append a row to the `year` variant's `rows`. The slider, the `"latest"` headline figures and every year range in the text update by themselves.

**Add a new indicator.**
1. Copy a file in `src/data/indicators/`, rename it to the new id, set `id` to the same id, and fill in the rest.
2. Add the id to its section's `indicators` list in `sections.json`.
3. Add its Arabic title, and the Arabic of any new series name or unit, to `src/data/i18n/ar.json`.
4. Run `npm run check-data`: it lists anything still missing, Arabic included.

The page doesn't list indicators by itself, so a new one only appears once something links to it: add an entry to `economy-tiles.json` (a tile) or `snapshot-readings.json` (a snapshot card), or give it a card in a chapter component.

**Change the official exchange rate.** Append `{ "from": "YYYY-MM", "rate": 123456 }` to `exchange-rates.json`.

**Change colours or fonts.** The page uses the Monaqasa theme (monaqasa.org's palette). Its colours are CSS variables at the top of `src/styles/base.css`; chart line colours are in `settings.json`, deposit category colours in `config/deposit-categories.json`, and the city's container colours in `src/lib/cityLayout.js`.

## Conventions

- **Styles.** One CSS file per part of the page (`src/styles/`), with descriptive class names (`.reading-card`, `.year-end-row`). State is shown with `is-` classes: `is-active`, `is-current`, `is-off`, `is-visible`, `is-popped`. The breakpoints are 900px (tablet) and 600–640px (phone); hover effects sit inside `@media (hover: hover)`, so they don't stick on touch screens.
- **No hard-coded figures.** Years, counts and values shown in text are computed from the JSON; prose stays in the components.
- **Rows.** Series `i` is `row[i + 1]`; `row[0]` is the period.
- **Not data.** The city-scene geometry (`src/lib/cityLayout.js`) and the icon shapes (`src/constants/icons.js`) are drawings, so they stay in code. A few components are built around one specific indicator (gold bars: `gold`; balance scale: `assets-vs-liabilities`).
