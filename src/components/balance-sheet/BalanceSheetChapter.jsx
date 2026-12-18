import { useChartOpener } from '../../context/PageContext.jsx';
import { indicatorsInSection } from '../../data/indicators.js';
import ChapterSection from '../ChapterSection.jsx';
import BalanceScale, { SCALE_INDICATOR } from './BalanceScale.jsx';
import CashRace from './CashRace.jsx';
import GoldBars from './GoldBars.jsx';

// Left out of the list: the scale's own chart (it has an "Open full chart" button) and
// total assets and total liabilities on their own, which that chart already shows.
const HIDDEN_LINES = new Set([SCALE_INDICATOR, 'assets', 'liabilities']);
const balanceSheetLines = indicatorsInSection('balance-sheet').filter((indicator) => !HIDDEN_LINES.has(indicator.id));

/** "The hole in the balance sheet": scale, cash race, gold and every balance-sheet line. */
export default function BalanceSheetChapter() {
  const openChartOnClick = useChartOpener();

  return (
    <ChapterSection id="balance-sheet">
      <div className="chapter-header">
        <div>
          <h2>The hole in the balance sheet</h2>
          <p>
            BDL's total assets and liabilities, converted to dollars at the official rate of each year. Move the year
            and watch the scale tip.
          </p>
        </div>
      </div>

      <div className="balance-layout">
        <BalanceScale />
        <CashRace />
      </div>

      <GoldBars />

      <div className="card balance-lines">
        <b className="card-title">Every balance-sheet line</b>
        <div className="note">Open any of them for its full yearly and monthly chart.</div>
        <div className="pill-row">
          {balanceSheetLines.map((indicator) => (
            <button key={indicator.id} className="pill" onClick={openChartOnClick(indicator.id)}>
              {indicator.title}
            </button>
          ))}
        </div>
      </div>
    </ChapterSection>
  );
}
