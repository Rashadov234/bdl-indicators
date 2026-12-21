import { t } from '../../i18n/index.js';
import ChapterSection from '../ChapterSection.jsx';
import SectionLinks from '../SectionLinks.jsx';
import BalanceLineCard from './BalanceLineCard.jsx';
import BalanceScale from './BalanceScale.jsx';
import CashRace from './CashRace.jsx';
import GoldBars from './GoldBars.jsx';

/** Links at the top of the page, each scrolling to one part of it. */
const LINKS = [
  { titleKey: 'links.balanceSheet', target: 'bdl-balance-sheet', icon: 'scale' },
  { titleKey: 'links.gold', target: 'bdl-gold', icon: 'gold' },
  { titleKey: 'links.loans', target: 'bdl-loans', icon: 'coins' },
  { titleKey: 'links.deposits', target: 'bdl-deposits', icon: 'bank' },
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
          <h2>{t('balance.title')}</h2>
          <p>{t('balance.intro')}</p>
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
          title={t('loans.title')}
          description={t('loans.description')}
          colors={['var(--accent-bar)', 'var(--purple)', 'var(--orange)']}
        />
        <BalanceLineCard
          id="bdl-deposits"
          indicator="deposits"
          title={t('depositsAtBdl.title')}
          description={t('depositsAtBdl.description')}
          colors={['var(--accent-bar)', 'var(--purple)', 'var(--orange)', 'var(--green)']}
        />
      </div>
    </ChapterSection>
  );
}
