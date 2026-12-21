import BalanceSheetChapter from './components/balance-sheet/BalanceSheetChapter.jsx';
import BanksChapter from './components/banks/BanksChapter.jsx';
import ChartModal from './components/chart/ChartModal.jsx';
import EconomyChapter from './components/economy/EconomyChapter.jsx';
import FuelChapter from './components/fuel/FuelChapter.jsx';
import Breadcrumbs from './components/Breadcrumbs.jsx';
import { chapterElementId } from './components/ChapterSection.jsx';
import Hero from './components/Hero.jsx';
import LanguageStrip from './components/LanguageStrip.jsx';
import SectionLinks from './components/SectionLinks.jsx';
import Snapshot from './components/snapshot/Snapshot.jsx';
import YearBar from './components/YearBar.jsx';
import { MAIN_PAGE, PageProvider, usePage } from './context/PageContext.jsx';

/**
 * Each sub page, by page id (the last part of its URL, /en/banks): its content, and whether it shows
 * the year bar (the fuel page has its own weekly slider instead).
 */
const SUB_PAGES = {
  fuel: { Content: FuelChapter, yearBar: false },
  banks: { Content: BanksChapter, yearBar: true },
  'balance-sheet': { Content: BalanceSheetChapter, yearBar: true },
};

/** Links under the main page banner. */
const MAIN_PAGE_LINKS = [{ titleKey: 'links.indicators', target: chapterElementId('economy'), icon: 'chart' }];

/**
 * Every page starts with the navy LanguageStrip (link to the other language).
 * Main page (/en/, /ar/; opens first):
 *   Hero – SectionLinks ("Indicators" scrolls to the tiles) – Snapshot – YearBar – real economy
 * Sub pages (/en/fuel, /en/banks, /en/balance-sheet, and the same under /ar/), no banner:
 *   Breadcrumbs ("← Back" + main page › this page) – YearBar (not on fuel) – the page's chapter
 * The chosen year is shared, so it carries over between pages and languages.
 */
function CurrentPage() {
  const { page, language } = usePage();
  const isMain = page === MAIN_PAGE;
  const subPage = SUB_PAGES[page];

  // `key` remounts the page on every page or language switch, which replays its
  // entrance animation and rebuilds every text in the new language.
  return (
    <div key={`${language}/${page}`} className="page">
      <LanguageStrip />
      {isMain ? <Hero /> : <Breadcrumbs />}
      {isMain && (
        <div className="container">
          <SectionLinks links={MAIN_PAGE_LINKS} />
        </div>
      )}
      {isMain && <Snapshot />}
      {(isMain || subPage.yearBar) && <YearBar />}
      <main className="container">
        {isMain ? <EconomyChapter /> : <subPage.Content />}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <PageProvider>
      <CurrentPage />
      <ChartModal />
    </PageProvider>
  );
}
