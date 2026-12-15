import type { Language } from '../../i18n'
import { modelSeasonsMapText } from '../map/modelSeasonsMapText'
import type { ModelSeasonsScenario } from '../map/modelSeasonsMapData'
import { scenarioDescriptions } from './scenarioDescriptions'
import '../../styles/scenario-description.css'

export default function ScenarioDescriptionPage({ language, scenarioId }: { language: Language; scenarioId: ModelSeasonsScenario }) {
  const copy = scenarioDescriptions[scenarioId][language]
  const title = modelSeasonsMapText.scenario(scenarioId, language)
  const scenarioNumber = scenarioId.slice(-1)
  const labels = language === 'vi'
    ? {
        eyebrow: 'Mô tả kịch bản',
        context: 'Bối cảnh và phương án cơ sở',
        approach: 'Can thiệp được mô phỏng',
        design: 'Thiết kế mô phỏng',
        comparisons: 'Các yếu tố được đối chiếu',
        locations: 'Địa bàn mô phỏng',
        results: 'Kết quả chính',
        considerations: 'Cách diễn giải và giới hạn',
        data: 'Bảng thông tin',
        comparison: 'Bảng so sánh',
        map: 'Bản đồ mô hình',
      }
    : {
        eyebrow: 'Scenario description',
        context: 'Context and baseline',
        approach: 'Modeled intervention',
        design: 'Simulation design',
        comparisons: 'What is compared',
        locations: 'Model locations',
        results: 'Key results',
        considerations: 'Interpretation and limits',
        data: 'Information table',
        comparison: 'Comparison table',
        map: 'Model map',
      }

  return <article className="scenario-description-page page-shell" id={`${scenarioId}-description`}>
    <header className="scenario-description-header">
      <p className="eyebrow">{labels.eyebrow} · {language === 'vi' ? `Kịch bản ${scenarioNumber}` : `Scenario ${scenarioNumber}`}</p>
      <h1>{title}</h1>
      <p className="scenario-description-lead">{copy.question}</p>
    </header>
    <div className="scenario-description-content">
      <section aria-labelledby="scenario-description-context-title">
        <h2 id="scenario-description-context-title">{labels.context}</h2>
        <p>{copy.context}</p>
      </section>
      <section aria-labelledby="scenario-description-approach-title">
        <h2 id="scenario-description-approach-title">{labels.approach}</h2>
        <p>{copy.approach}</p>
      </section>
      <section aria-labelledby="scenario-description-design-title">
        <h2 id="scenario-description-design-title">{labels.design}</h2>
        <p>{copy.design}</p>
      </section>
      <section aria-labelledby="scenario-description-comparisons-title">
        <h2 id="scenario-description-comparisons-title">{labels.comparisons}</h2>
        <ul>{copy.comparisons.map((item) => <li key={item}>{item}</li>)}</ul>
      </section>
      <section aria-labelledby="scenario-description-locations-title">
        <h2 id="scenario-description-locations-title">{labels.locations}</h2>
        <p>{copy.locations}</p>
      </section>
      <section aria-labelledby="scenario-description-results-title">
        <h2 id="scenario-description-results-title">{labels.results}</h2>
        <ul>{copy.results.map((item) => <li key={item}>{item}</li>)}</ul>
      </section>
      <section aria-labelledby="scenario-description-considerations-title">
        <h2 id="scenario-description-considerations-title">{labels.considerations}</h2>
        <ul>{copy.considerations.map((item) => <li key={item}>{item}</li>)}</ul>
      </section>
      <nav className="scenario-description-links" aria-label={title}>
        <a href={`#scenario-${scenarioNumber}-data-overview`}>{labels.data}</a>
        <a href={`#scenario-${scenarioNumber}-data-comparison`}>{labels.comparison}</a>
        <a href={`#map-${scenarioId}`}>{labels.map}</a>
      </nav>
    </div>
  </article>
}
