import { useState } from 'react'
import type { Language } from '../../i18n'
import { useMapFile, useMapFiles } from '../map/useMapFile'
import type { MapCurrency } from '../map/mapTypes'
import { modelSeasonsMapText } from '../map/modelSeasonsMapText'
import type { ModelSeasonsAnalysisMetric, ModelSeasonsProvince, ModelSeasonsProvinceData, ModelSeasonsScenario } from '../map/modelSeasonsMapData'
import { modelSeasonsProvinceInfo } from '../map/modelSeasonsMapData'
import { analysisMeanByVariant } from '../map/scenario1Analysis'
import { scenarioMetricLabels, scenarioText } from '../../shared/scenarioText'
import { scenarioMetrics } from '../../shared/scenarioTypes'
import '../../styles/scenarios.css'
import '../../styles/province-kpis.css'

const provinces = Object.keys(modelSeasonsProvinceInfo) as ModelSeasonsProvince[]
const scenarios: ModelSeasonsScenario[] = ['scenario-1', 'scenario-2', 'scenario-3', 'scenario-4']
const sections: { id: 'economics' | 'resources' | 'environment'; metrics: ModelSeasonsAnalysisMetric[] }[] = [
  { id: 'economics', metrics: ['income', 'straw', 'cost', 'labor', 'yield', 'margin', 'roi'] },
  { id: 'resources', metrics: ['water', 'fertilizer', 'pesticides'] },
  { id: 'environment', metrics: ['methane', 'intensity', 'awd'] },
]
const metricKinds = Object.fromEntries(scenarioMetrics.map(({ id, kind }) => [id, kind])) as Record<(typeof scenarioMetrics)[number]['id'], (typeof scenarioMetrics)[number]['kind']>

export default function ProvinceKpiPage({ language }: { language: Language }) {
  const t = scenarioText[language]
  const [scenarioId, setScenarioId] = useState<ModelSeasonsScenario>('scenario-1')
  const [province, setProvince] = useState<ModelSeasonsProvince>('dong-thap')
  const [variantId, setVariantId] = useState('')
  const files = provinces.map((key) => modelSeasonsProvinceInfo[key].file)
  const provincesResult = useMapFiles<ModelSeasonsProvinceData>(files)
  const currency = useMapFile<MapCurrency>('currency.json')
  const availableProvinces = provincesResult.data
    ? provinces.filter((key) => provincesResult.data!.find((item) => item.province === key)?.variants.some((variant) => variant.scenarioId === scenarioId))
    : provinces
  const selectedProvince = availableProvinces.includes(province) ? province : availableProvinces[0] ?? province
  const selectedData = provincesResult.data?.find((item) => item.province === selectedProvince)
  const variants = selectedData?.variants.filter((variant) => variant.scenarioId === scenarioId) ?? []
  const selectedVariant = variants.find((variant) => variant.variantId === variantId) ?? variants[0]
  const loading = (!provincesResult.data && !provincesResult.error) || (!currency.data && !currency.error)
  const error = provincesResult.error || currency.error
  const retry = () => { provincesResult.retry(); currency.retry() }
  const number = new Intl.NumberFormat(language, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  const title = language === 'vi' ? 'KPI Kinh tế, Tài nguyên và Môi trường theo tỉnh' : 'Provincial Economic, Resource and Environment KPIs'
  const periodLabel = language === 'vi' ? 'Bình quân giai đoạn mô phỏng' : 'Simulation period average'

  const metricValue = (metric: ModelSeasonsAnalysisMetric) => selectedVariant ? analysisMeanByVariant(selectedVariant, metric, 'annual') : null
  const formatValue = (value: number | null, metric: ModelSeasonsAnalysisMetric) => {
    if (value === null) return '–'
    const kind = metric === 'awd' ? 'percentage' : metricKinds[metric]
    const isMoney = kind === 'money'
    const displayValue = isMoney && language === 'vi' ? value * (currency.data?.vndPerUsd ?? 1) : value
    return isMoney && language === 'vi'
      ? new Intl.NumberFormat(language, { maximumFractionDigits: 0 }).format(displayValue)
      : number.format(displayValue)
  }
  const unit = (metric: ModelSeasonsAnalysisMetric) => {
    if (metric === 'awd' || metricKinds[metric] === 'percentage') return '%'
    if (metricKinds[metric] === 'money') return language === 'vi' ? 'VND/ha' : 'USD/ha'
    const kind = metricKinds[metric]
    return t[`${kind}Unit`]
  }
  const metricLabel = (metric: ModelSeasonsAnalysisMetric) => metric === 'awd'
    ? language === 'vi' ? 'Tỷ lệ áp dụng AWD' : 'AWD adoption rate'
    : scenarioMetricLabels[language][metric]

  return (
    <div className="scenario-page province-kpi-page page-shell" id="province-kpis">
      <section className="intro" aria-labelledby="province-kpi-title">
        <h1 id="province-kpi-title">{title}</h1>
        <p className="province-kpi-description">{language === 'vi'
          ? 'Các chỉ số được tổng hợp theo tỉnh và cấu hình mô phỏng đang chọn.'
          : 'Indicators are summarized for the selected province and simulation setup.'}</p>
      </section>

      <section className="province-kpi-selector" aria-label={language === 'vi' ? 'Bộ lọc tỉnh và kịch bản' : 'Province and scenario filters'}>
        <div className="province-kpi-filter">
          <label htmlFor="province-kpi-scenario">{language === 'vi' ? 'Trường hợp kịch bản' : 'Scenario case'}</label>
          <select id="province-kpi-scenario" value={scenarioId} onChange={(event) => { setScenarioId(event.target.value as ModelSeasonsScenario); setVariantId('') }}>
            {scenarios.map((id) => <option value={id} key={id}>{modelSeasonsMapText.scenario(id, language)}</option>)}
          </select>
        </div>
        <div className="province-kpi-filter">
          <label htmlFor="province-kpi-province">{language === 'vi' ? 'Tỉnh' : 'Province'}</label>
          <select id="province-kpi-province" value={selectedProvince} onChange={(event) => { setProvince(event.target.value as ModelSeasonsProvince); setVariantId('') }}>
            {availableProvinces.map((key) => <option value={key} key={key}>{modelSeasonsMapText.province(key, language)}</option>)}
          </select>
        </div>
        <div className="province-kpi-filter province-kpi-filter--variant">
          <label htmlFor="province-kpi-variant">{language === 'vi' ? 'Cấu hình mô phỏng' : 'Simulation setup'}</label>
          <select id="province-kpi-variant" value={selectedVariant?.variantId ?? ''} onChange={(event) => setVariantId(event.target.value)} disabled={!variants.length}>
            {variants.map((variant) => <option value={variant.variantId} key={variant.id}>{modelSeasonsMapText.variant(variant.variantId, language)}</option>)}
          </select>
        </div>
      </section>

      {loading ? <p className="province-kpi-status" role="status">{language === 'vi' ? 'Đang tải KPI theo tỉnh…' : 'Loading provincial KPIs…'}</p>
        : error ? <div className="province-kpi-status" role="alert"><p>{language === 'vi' ? 'Không tải được dữ liệu KPI theo tỉnh.' : 'Could not load provincial KPI data.'}</p><button type="button" className="primary-button" onClick={retry}>{language === 'vi' ? 'Thử tải lại' : 'Try again'}</button></div>
          : !selectedVariant ? <p className="province-kpi-status" role="status">{language === 'vi' ? 'Chưa có dữ liệu cho lựa chọn này.' : 'No data is available for this selection.'}</p>
            : <>
              <aside className="scenario-summary" aria-labelledby="province-kpi-summary-title" aria-live="polite">
                <h2 id="province-kpi-summary-title">{language === 'vi' ? 'Phạm vi dữ liệu' : 'Data scope'}</h2>
                <p>{periodLabel}: <strong>{selectedVariant.yearStart}–{selectedVariant.yearEnd}</strong> · {modelSeasonsMapText.province(selectedProvince, language)} · {modelSeasonsMapText.variant(selectedVariant.variantId, language)}</p>
              </aside>
              {sections.map((section, index) => (
                <section className="scenario-section" id={`province-kpi-${section.id}`} aria-labelledby={`province-kpi-${section.id}-title`} key={section.id}>
                  <h2 id={`province-kpi-${section.id}-title`}><span>{index + 1}.</span> {section.id === 'environment' ? t.sustainability : t[section.id]}</h2>
                  <dl className={`scenario-kpis ${section.id === 'economics' ? 'economic-kpis' : ''}`}>
                    {section.metrics.map((metric) => {
                      const value = metricValue(metric)
                      return <div className="scenario-kpi" key={metric}>
                        <dt title={metric === 'roi' ? t.roiNote : undefined}>{metricLabel(metric)}</dt>
                        <dd className={`scenario-kpi-value${unit(metric) === '%' ? ' scenario-kpi-value--percent' : ''}`}><strong>{formatValue(value, metric)}</strong><span>{unit(metric)}</span></dd>
                        <dd className="scenario-kpi-change">{periodLabel} · {selectedVariant.yearStart}–{selectedVariant.yearEnd}</dd>
                      </div>
                    })}
                  </dl>
                </section>
              ))}
            </>}
    </div>
  )
}
