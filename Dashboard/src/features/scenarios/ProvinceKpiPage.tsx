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

const variantFacets = (id: string) => {
  const parts = id.split('-')
  const input = parts.pop() ?? ''
  const weather = parts.pop() ?? ''
  return { group: parts.join('-'), weather, input }
}
const facetLabels: Record<string, { vi: string; en: string }> = {
  Baseline_Weather: { vi: 'Thời tiết cơ sở', en: 'Baseline weather' },
  El_Nino_2027: { vi: 'El Niño 2027', en: '2027 El Niño' },
  Saline_Intrusion_Shock: { vi: 'Cú sốc xâm nhập mặn', en: 'Saline intrusion shock' },
  Standard: { vi: 'Đầu vào cơ sở', en: 'Baseline inputs' },
  Input_Shock_Plus30pct: { vi: 'Đầu vào tăng 30%', en: 'Inputs up 30%' },
}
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
  const selectedProvince = province
  const selectedData = provincesResult.data?.find((item) => item.province === selectedProvince)
  const availableScenarios = scenarios.filter((id) => selectedData?.variants.some((variant) => variant.scenarioId === id))
  const selectedScenario = availableScenarios.includes(scenarioId) ? scenarioId : availableScenarios[0]
  const variants = selectedData?.variants.filter((variant) => variant.scenarioId === selectedScenario) ?? []
  const selectedVariant = variants.find((variant) => variant.variantId === variantId) ?? variants[0]
  const facets = selectedVariant ? variantFacets(selectedVariant.variantId) : null
  const groups = [...new Set(variants.map((variant) => variantFacets(variant.variantId).group))]
  const matchingGroup = variants.filter((variant) => variantFacets(variant.variantId).group === facets?.group)
  const weatherOptions = [...new Set(matchingGroup.map((variant) => variantFacets(variant.variantId).weather))]
  const inputOptions = [...new Set(matchingGroup.filter((variant) => variantFacets(variant.variantId).weather === facets?.weather).map((variant) => variantFacets(variant.variantId).input))]
  const selectFacet = (field: 'group' | 'weather' | 'input', value: string) => {
    if (!facets) return
    const candidates = variants.filter((variant) => variantFacets(variant.variantId)[field] === value)
    const selected = candidates.find((variant) => {
      const next = variantFacets(variant.variantId)
      return (field === 'group' || next.group === facets.group) && (field === 'weather' || next.weather === facets.weather) && (field === 'input' || next.input === facets.input)
    }) ?? candidates.find((variant) => field === 'group' || variantFacets(variant.variantId).group === facets.group) ?? candidates[0]
    if (selected) setVariantId(selected.variantId)
  }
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

      <div className="province-kpi-provinces" role="group" aria-label={language === 'vi' ? 'Tỉnh' : 'Province'}>
        <h2>{language === 'vi' ? 'Tỉnh' : 'Province'}</h2>
        {provinces.map((key) => <button type="button" key={key} aria-pressed={selectedProvince === key} onClick={() => { setProvince(key); setVariantId('') }}>{modelSeasonsMapText.province(key, language)}</button>)}
      </div>
      <div className="province-kpi-scenario-tabs" role="tablist" aria-label={language === 'vi' ? 'Trường hợp kịch bản' : 'Scenario case'}>
        {availableScenarios.map((id, index) => <button type="button" role="tab" id={`province-kpi-tab-${id}`} key={id} aria-selected={selectedScenario === id} aria-controls="province-kpi-panel" tabIndex={selectedScenario === id ? 0 : -1} onClick={() => { setScenarioId(id); setVariantId('') }} onKeyDown={(event) => {
          const nextIndex = event.key === 'ArrowRight' ? (index + 1) % availableScenarios.length : event.key === 'ArrowLeft' ? (index - 1 + availableScenarios.length) % availableScenarios.length : event.key === 'Home' ? 0 : event.key === 'End' ? availableScenarios.length - 1 : -1
          if (nextIndex < 0) return
          event.preventDefault()
          const nextScenario = availableScenarios[nextIndex]
          setScenarioId(nextScenario)
          setVariantId('')
          event.currentTarget.parentElement?.querySelector<HTMLButtonElement>(`#province-kpi-tab-${nextScenario}`)?.focus()
        }}>{modelSeasonsMapText.scenario(id, language)}</button>)}
      </div>
      <div id="province-kpi-panel" role="tabpanel" aria-labelledby={selectedScenario ? `province-kpi-tab-${selectedScenario}` : undefined}>
      {loading ? <p className="province-kpi-status" role="status">{language === 'vi' ? 'Đang tải KPI theo tỉnh…' : 'Loading provincial KPIs…'}</p>
        : error ? <div className="province-kpi-status" role="alert"><p>{language === 'vi' ? 'Không tải được dữ liệu KPI theo tỉnh.' : 'Could not load provincial KPI data.'}</p><button type="button" className="primary-button" onClick={retry}>{language === 'vi' ? 'Thử tải lại' : 'Try again'}</button></div>
          : !selectedVariant ? <p className="province-kpi-status" role="status">{language === 'vi' ? 'Chưa có dữ liệu cho lựa chọn này.' : 'No data is available for this selection.'}</p>
            : <>
              <aside className="scenario-summary" aria-labelledby="province-kpi-summary-title" aria-live="polite">
                <h2 id="province-kpi-summary-title">{language === 'vi' ? 'Nhận xét tổng hợp' : 'Overall assessment'}</h2>
                <p>
                  {language === 'vi' ? 'Trung bình năm' : 'Annual average'}, <strong>{selectedVariant.yearStart}–{selectedVariant.yearEnd}</strong>, {modelSeasonsMapText.province(selectedProvince, language)}, <strong>{modelSeasonsMapText.variant(selectedVariant.variantId, language)}</strong>.
                  {sections.map((section) => {
                    const available = section.metrics.filter((metric) => metricValue(metric) !== null)
                    if (!available.length) return null
                    const sectionLabel = section.id === 'environment' ? t.sustainability : t[section.id]
                    return <span key={section.id}> {language === 'vi' ? 'Nhóm chỉ số' : 'Indicators'} {sectionLabel.toLocaleLowerCase(language)}: {available.map((metric, index) => <span key={metric}>{index > 0 ? '; ' : ''}{metricLabel(metric)}: <strong>{formatValue(metricValue(metric), metric)} {unit(metric)}</strong></span>)}.</span>
                  })}
                </p>
              </aside>
              <div className="province-kpi-filters">
                <div className="province-kpi-filter">
                  <label htmlFor="province-kpi-group">{language === 'vi' ? 'Nhóm kịch bản' : 'Scenario group'}</label>
                  <select id="province-kpi-group" value={facets?.group} onChange={(event) => selectFacet('group', event.target.value)}>
                    {groups.map((group) => {
                      const variant = variants.find((item) => variantFacets(item.variantId).group === group)!
                      return <option value={group} key={group}>{modelSeasonsMapText.variant(variant.variantId, language).split(' · ')[0]}</option>
                    })}
                  </select>
                </div>
                <div className="province-kpi-filter">
                  <label htmlFor="province-kpi-weather">{language === 'vi' ? 'Điều kiện thời tiết' : 'Weather condition'}</label>
                  <select id="province-kpi-weather" value={facets?.weather} onChange={(event) => selectFacet('weather', event.target.value)}>
                    {weatherOptions.map((weather) => <option value={weather} key={weather}>{facetLabels[weather]?.[language] ?? weather.replaceAll('_', ' ')}</option>)}
                  </select>
                </div>
                {inputOptions.length > 1 && <div className="province-kpi-filter">
                  <label htmlFor="province-kpi-input">{language === 'vi' ? 'Mức đầu vào' : 'Input level'}</label>
                  <select id="province-kpi-input" value={facets?.input} onChange={(event) => selectFacet('input', event.target.value)}>
                    {inputOptions.map((input) => <option value={input} key={input}>{facetLabels[input]?.[language] ?? input.replaceAll('_', ' ')}</option>)}
                  </select>
                </div>}
              </div>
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
    </div>
  )
}
