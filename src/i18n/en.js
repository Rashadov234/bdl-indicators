/**
 * English interface text. Keys are grouped by the part of the page that uses
 * them; "{name}" is replaced by a value (see t() in src/i18n/index.js).
 * Every key here must also be in ar.js (`npm run check-data` checks this).
 */
export default {
  'meta.title': 'BDL indicators, reimagined',
  'language.switch': 'Switch language',

  // Main page banner and links between pages
  'hero.title': "Lebanon's economy, as BDL counts it",
  'hero.openPage': 'Open page',
  'nav.pages': 'Pages',
  'nav.onThisPage': 'On this page',
  'nav.breadcrumb': 'Breadcrumb',
  'nav.back': 'Back',
  'nav.backArrow': '←',

  // Section links
  'links.indicators': 'Indicators',
  'links.balanceSheet': 'Balance Sheet',
  'links.gold': 'Gold',
  'links.loans': 'BDL Loans',
  'links.deposits': 'Deposits At BDL',

  // Year bar
  'year.play': 'Play years',
  'year.pause': 'Pause',
  'year.label': 'Year',

  // Shared
  'common.openFullChart': 'Open full chart →',
  'common.vsYear': '{change} vs {year}',
  'common.nearestYear': ' (nearest year with data)',
  'common.noDataFor': 'No data for {year}',
  'common.and': ' and ',
  'common.listSeparator': ', ',

  // Snapshot
  'snapshot.title': 'Snapshot for',
  'snapshot.intro':
    '{count} headline readings for the chosen year. Bars compare each reading with its all-time high; the BDL bar shows assets as a share of liabilities. Click a card for its full chart.',
  'snapshot.noData': 'no data',
  'snapshot.cityLabel': 'City scene: lit windows, planes, ships and cranes follow the readings for the chosen year',

  // Real economy
  'economy.title': '{count} gauges of daily life',
  'economy.intro':
    "Each row of icons is that indicator's own record: ten lit icons equal its all-time peak. Badges compare the chosen year with {baseline}, the last year before the crisis.",
  'economy.rank': 'Rank by distance from peak',
  'tile.baseline': 'baseline year',
  'tile.peak': 'Peak {value} in {year}',
  'tile.open': 'Open chart →',

  // Fuel prices
  'fuel.title': 'At the pump',
  'fuel.notice': 'Price notice of {date}',
  'fuel.unit': 'LBP · official price',
  'fuel.scrub': 'Scrub through every weekly price notice, {span}',
  'fuel.sliderLabel': 'Weekly price notice',
  'fuel.sinceFirst': '{fuel}: {change} since the first notice on {date}',
  'fuel.yearEnd': 'Year-end price, {span}',

  // Bank deposits
  'banks.title': 'Where the deposits went',
  'banks.intro':
    'Every coin is 1% of all deposits in Lebanese commercial banks. Pick a year to reshuffle; hover or tap a category to light up its coins.',
  'banks.total': "Total deposits, at BDL's official rate of the time",
  'banks.vsFirst': '{change} vs {year} in dollars',
  'banks.heldInForeign': 'held in foreign currency',
  'banks.rateNote':
    'Dollar values divide lira figures by the official rate in force: {rates}. The jumps in the lira series at those dates are revaluations, not new money.',

  // BDL balance sheet
  'balance.title': 'The hole in the balance sheet',
  'balance.intro':
    "BDL's total assets and liabilities, converted to dollars at the official rate of each year. Move the year and watch the scale tip.",
  'scale.label': 'Balance scale comparing assets and liabilities',
  'scale.assets': 'Assets',
  'scale.liabilities': 'Liabilities',
  'scale.liabilitiesExceed': '{year}: liabilities exceed assets by',
  'scale.assetsExceed': '{year}: assets exceed liabilities by',
  'cash.title': "Lira cash vs. BDL's foreign currency",
  'cash.note': 'Both counted in lira at the official rate, as BDL books them.',
  'cash.crossover': ' In {year} the cash outside BDL overtook its foreign-currency holdings.',
  'cash.seriesEnds': 'Series ends in {year}',
  'cash.ratio': "{year} · lira cash equals {percent} of BDL's foreign-currency holdings",
  'gold.title': "BDL's gold",
  'gold.note': '{year} · {change} vs {baseline}. Tap or click a bar to jump to that year.',
  'gold.axis': 'Value in $ at the official rate',
  'loans.title': "BDL's loans",
  'loans.description': 'What BDL has lent, by borrower, in dollars at the official rate.',
  'depositsAtBdl.title': 'Deposits at BDL',
  'depositsAtBdl.description': 'Money others keep at BDL, by depositor, in dollars at the official rate.',

  // Chart pop-up
  'chart.close': 'Close',
  'chart.yearly': 'Yearly',
  'chart.monthly': 'Monthly',
  'chart.weekly': 'Weekly',
  'chart.inUsd': 'In US dollars',
  'chart.viewAs': 'View as',
  'chart.showChart': 'Chart',
  'chart.showTable': 'Table',
  'chart.tableYear': 'Year',
  'chart.tableMonth': 'Month',
  'chart.tableWeek': 'Week',
  'chart.year': 'Year',
  'chart.allYears': 'All years',
  'chart.peak': 'Peak · {period}',
  'chart.low': 'Low · {period}',
  'chart.latest': 'Latest · {period}',
  'chart.changeSince': 'Change since {period}',
  'chart.usdAxis': 'billion US dollars',
  'chart.usdNote': 'Dollar values divide lira by the official rate in force ({rates}).',
  'chart.liraNote': 'Lira values jump in {months} when BDL revalued at new official rates — try “In US dollars”.',

  // Exchange rates and amounts
  'rates.until': '{rate} LBP/$ until {month}',
  'rates.from': '{rate} from {month}',
  'rates.only': '{rate} LBP/$',
  'amount.usdBillions': '${value}bn',
  'amount.usdMillions': '${value}m',
};
