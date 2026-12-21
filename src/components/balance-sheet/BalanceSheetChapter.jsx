import ChapterSection from '../ChapterSection.jsx';
import SectionLinks from '../SectionLinks.jsx';
import BalanceLineCard from './BalanceLineCard.jsx';
import BalanceScale from './BalanceScale.jsx';
import CashRace from './CashRace.jsx';
import GoldBars from './GoldBars.jsx';

/** Links at the top of the page, each scrolling to one part of it. */
const LINKS = [
  { title: 'Balance Sheet', target: 'bdl-balance-sheet', icon: 'scale' },
  { title: 'Gold', target: 'bdl-gold', icon: 'gold' },
  { title: 'BDL Loans', target: 'bdl-loans', icon: 'coins' },
  { title: 'Deposits At BDL', target: 'bdl-deposits', icon: 'bank' },
];

/**
 * "The hole in the balance sheet": links to its parts, then the scale and cash
 * race, gold, loans and deposits.
 */
export default function BalanceSheetChapter() {
  return (
    <ChapterSection id="balance-sheet">
      <SectionLinks links={LINKS} />

      <div className="chapter-header" id="bdl-balance-sheet">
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

      <GoldBars id="bdl-gold" />

      <div className="balance-lines">
        <BalanceLineCard
          id="bdl-loans"
          indicator="loans"
          title="BDL's loans"
          description="What BDL has lent, by borrower, in dollars at the official rate."
          colors={['var(--accent-bar)', 'var(--purple)', 'var(--orange)']}
        />
        <BalanceLineCard
          id="bdl-deposits"
          indicator="deposits"
          title="Deposits at BDL"
          description="Money others keep at BDL, by depositor, in dollars at the official rate."
          colors={['var(--accent-bar)', 'var(--purple)', 'var(--orange)', 'var(--green)']}
        />
      </div>
    </ChapterSection>
  );
}
