import AllIndicators from './components/AllIndicators.jsx';
import BalanceSheetChapter from './components/balance-sheet/BalanceSheetChapter.jsx';
import BanksChapter from './components/banks/BanksChapter.jsx';
import ChartModal from './components/chart/ChartModal.jsx';
import EconomyChapter from './components/economy/EconomyChapter.jsx';
import Hero from './components/Hero.jsx';
import Snapshot from './components/snapshot/Snapshot.jsx';
import YearBar from './components/YearBar.jsx';
import { PageProvider } from './context/PageContext.jsx';

/**
 * Page layout, top to bottom:
 *   Hero          – title and one headline card per chapter (also the chapter switcher)
 *   Snapshot      – city scene + reading cards for the chosen year
 *   YearBar       – sticky year slider that drives everything
 *   3 chapters    – real economy, bank deposits, BDL balance sheet (one shown at a time)
 *   AllIndicators – index of every indicator
 *   ChartModal    – chart pop-up opened from any card, chip or list item
 */
export default function App() {
  return (
    <PageProvider>
      <Hero />
      <Snapshot />
      <YearBar />
      <main className="container">
        <EconomyChapter />
        <BanksChapter />
        <BalanceSheetChapter />
        <AllIndicators />
      </main>
      <ChartModal />
    </PageProvider>
  );
}
