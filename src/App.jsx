import AllIndicators from './components/AllIndicators.jsx';
import BalanceSheetChapter from './components/balance-sheet/BalanceSheetChapter.jsx';
import BanksChapter from './components/banks/BanksChapter.jsx';
import ChartModal from './components/chart/ChartModal.jsx';
import EconomyChapter from './components/economy/EconomyChapter.jsx';
import Hero from './components/Hero.jsx';
import Snapshot from './components/snapshot/Snapshot.jsx';
import YearBar from './components/YearBar.jsx';
import { MAIN_PAGE, PageProvider, usePage } from './context/PageContext.jsx';

/** Content of each sub page, by page id (the URL hash). */
const SUB_PAGES = {
  banks: BanksChapter,
  'balance-sheet': BalanceSheetChapter,
};

/**
 * Main page (opens first, no hash):
 *   Hero – Snapshot – YearBar – real economy – AllIndicators
 * Sub pages (#banks, #balance-sheet):
 *   Hero (with a link back) – YearBar – the page's chapter
 * The chosen year is shared, so it carries over between pages.
 */
function CurrentPage() {
  const { page } = usePage();
  const isMain = page === MAIN_PAGE;
  const SubPage = SUB_PAGES[page];

  // `key` remounts the page on every switch, which replays its entrance animation.
  return (
    <div key={page} className="page">
      <Hero />
      {isMain && <Snapshot />}
      <YearBar />
      <main className="container">
        {isMain ? (
          <>
            <EconomyChapter />
            <AllIndicators />
          </>
        ) : (
          <SubPage />
        )}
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
