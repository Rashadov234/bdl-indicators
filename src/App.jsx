import BalanceSheetChapter from './components/balance-sheet/BalanceSheetChapter.jsx';
import BanksChapter from './components/banks/BanksChapter.jsx';
import ChartModal from './components/chart/ChartModal.jsx';
import EconomyChapter from './components/economy/EconomyChapter.jsx';
import FuelChapter from './components/fuel/FuelChapter.jsx';
import Breadcrumbs from './components/Breadcrumbs.jsx';
import { chapterElementId } from './components/ChapterSection.jsx';
import Hero from './components/Hero.jsx';
import SectionLinks from './components/SectionLinks.jsx';
import Snapshot from './components/snapshot/Snapshot.jsx';
import YearBar from './components/YearBar.jsx';
import { MAIN_PAGE, PageProvider, usePage } from './context/PageContext.jsx';

/**
 * Each sub page, by page id (the URL hash): its content, and whether it shows
 * the year bar (the fuel page has its own weekly slider instead).
 */
const SUB_PAGES = {
  fuel: { Content: FuelChapter, yearBar: false },
  banks: { Content: BanksChapter, yearBar: true },
  'balance-sheet': { Content: BalanceSheetChapter, yearBar: true },
};

/** Links under the main page banner. */
const MAIN_PAGE_LINKS = [{ title: 'Indicators', target: chapterElementId('economy'), icon: 'chart' }];

/**
 * Main page (opens first, no hash):
 *   Hero – SectionLinks ("Indicators" scrolls to the tiles) – Snapshot – YearBar – real economy
 * Sub pages (#fuel, #banks, #balance-sheet), no banner:
 *   Breadcrumbs ("← Back" + main page › this page) – YearBar (not on #fuel) – the page's chapter
 * The chosen year is shared, so it carries over between pages.
 */
function CurrentPage() {
  const { page } = usePage();
  const isMain = page === MAIN_PAGE;
  const subPage = SUB_PAGES[page];

  // `key` remounts the page on every switch, which replays its entrance animation.
  return (
    <div key={page} className="page">
      {isMain ? <Hero /> : <Breadcrumbs page={page} />}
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
