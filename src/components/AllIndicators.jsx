import { useChartOpener } from '../context/PageContext.jsx';
import { INDICATORS, indicatorsInSection, SECTIONS, yearlyRange } from '../data/indicators.js';

/** Index of every indicator, grouped by section; each opens its chart. */
export default function AllIndicators() {
  const openChartOnClick = useChartOpener();

  return (
    <section className="all-indicators">
      <h2>All {INDICATORS.length} indicators</h2>
      <div className="section-grid">
        {SECTIONS.map((section) => {
          const indicators = indicatorsInSection(section.id);
          return (
            <div key={section.id} className="card section-card">
              <h3>
                {section.label}
                <span className="section-count">{indicators.length}</span>
              </h3>
              <ul>
                {indicators.map((indicator) => {
                  const years = yearlyRange(indicator.id);
                  return (
                    <li key={indicator.id}>
                      <button onClick={openChartOnClick(indicator.id)}>
                        {indicator.title}
                        <span className="indicator-years">
                          {years.first}–{years.last} →
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
