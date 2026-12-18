import ChapterSection from '../ChapterSection.jsx';
import FuelPump from './FuelPump.jsx';

/** "Fuel prices" sub page: the "At the pump" card. It has its own weekly slider, so no year bar. */
export default function FuelChapter() {
  return (
    <ChapterSection id="fuel">
      <FuelPump />
    </ChapterSection>
  );
}
