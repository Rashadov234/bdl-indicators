import ChapterSection from '../ChapterSection.jsx';
import BalanceLineCard from './BalanceLineCard.jsx';
import BalanceScale from './BalanceScale.jsx';
import CashRace from './CashRace.jsx';
import GoldBars from './GoldBars.jsx';

/** "The hole in the balance sheet": scale, cash race, gold, then loans and deposits. */
export default function BalanceSheetChapter() {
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

      <div className="balance-lines">
        <BalanceLineCard
          indicator="loans"
          title="BDL's loans"
          description="What BDL has lent, by borrower, in dollars at the official rate."
          colors={['var(--accent-bar)', 'var(--purple)', 'var(--orange)']}
        />
        <BalanceLineCard
          indicator="deposits"
          title="Deposits at BDL"
          description="Money others keep at BDL, by depositor, in dollars at the official rate."
          colors={['var(--accent-bar)', 'var(--purple)', 'var(--orange)', 'var(--green)']}
        />
      </div>
    </ChapterSection>
  );
}
