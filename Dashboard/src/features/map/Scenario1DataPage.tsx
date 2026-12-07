import { useState } from 'react'
import { useMapFile } from './useMapFile'
import type { MapCurrency } from './mapTypes'
import type { Language } from '../../i18n'
import { modelSeasonsMapText } from './modelSeasonsMapText'
import type { ModelSeasonsAnalysisMetric, ModelSeasonsProvince, ModelSeasonsProvinceData } from './modelSeasonsMapData'
import { modelSeasonsProvinceInfo } from './modelSeasonsMapData'
import { scenario1DataText } from './scenario1DataText'
import { analysisMean, analysisMeanByVariant, analysisRecords, analysisSeasons, analysisYears, compareMetric, scenario1AnalysisCategories } from './scenario1Analysis'
import { seasonalLabel, seasonalNumber, seasonalUnit } from '../economics/seasonalFormatting'
import '../../styles/economics.css'
import '../../styles/scenario1-data.css'

type Scope = 'annual' | 'season'
const provinces = Object.keys(modelSeasonsProvinceInfo) as ModelSeasonsProvince[]
const categories = scenario1AnalysisCategories
const categoryLabels = {
  economy: (t: ReturnType<typeof scenario1DataText>) => t.economyCategory,
  resources: (t: ReturnType<typeof scenario1DataText>) => t.resourcesCategory,
  environment: (t: ReturnType<typeof scenario1DataText>) => t.environmentCategory,
}
const defaultReference = 'BAU_ElNino_Base-Baseline_Weather-Standard'

export default function Scenario1DataPage({ language }: { language: Language }) {
  const t = scenario1DataText(language)
  const [province, setProvince] = useState<ModelSeasonsProvince>('dong-thap')
  const [scope, setScope] = useState<Scope>('annual')
  const [year, setYear] = useState(2029)
  const [referenceId, setReferenceId] = useState(defaultReference)
  const files = Object.fromEntries(provinces.map((key) => [key, modelSeasonsProvinceInfo[key].file])) as Record<ModelSeasonsProvince, string>
  const anGiang = useMapFile<ModelSeasonsProvinceData>(files['an-giang'])
  const dongThap = useMapFile<ModelSeasonsProvinceData>(files['dong-thap'])
  const vinhLong = useMapFile<ModelSeasonsProvinceData>(files['vinh-long'])
  const currency = useMapFile<MapCurrency>('currency.json')
  const selected = { 'an-giang': anGiang, 'dong-thap': dongThap, 'vinh-long': vinhLong }[province]
  const variants = selected.data?.variants.filter((variant) => variant.scenarioId === 'scenario-1') ?? []
  const years = analysisYears(variants)
  const selectedYear = years.includes(year) ? year : years[0] ?? year
  const seasons = analysisSeasons(variants, selectedYear)
  const reference = variants.find((variant) => variant.variantId === referenceId) ?? variants.find((variant) => variant.variantId === defaultReference) ?? variants[0]
  const referenceLabel = reference ? modelSeasonsMapText.variant(reference.variantId, language) : ''
  const metrics = categories.flatMap(({ metrics: items }) => items)
  const columnCount = metrics.length + 1
  const loading = !anGiang.data || !dongThap.data || !vinhLong.data || !currency.data
  const error = anGiang.error || dongThap.error || vinhLong.error || currency.error
  const retry = () => { anGiang.retry(); dongThap.retry(); vinhLong.retry(); currency.retry() }
  const format = (value: number | null, metric: ModelSeasonsAnalysisMetric) => {
    if (value === null) return '—'
    const factor = language === 'vi' && ['income', 'straw', 'cost'].includes(metric) ? currency.data?.vndPerUsd ?? 0 : 1
    return seasonalNumber(value * factor, metric, language)
  }
  const unit = (metric: ModelSeasonsAnalysisMetric) => seasonalUnit(metric, language)
  const valueFor = (variant: (typeof variants)[number], metric: ModelSeasonsAnalysisMetric) => analysisMeanByVariant(variant, metric, 'annual')
  const rows = scope === 'annual'
    ? variants.filter((variant) => variant.variantId !== reference?.variantId).map((variant) => ({ variant, season: null as number | null }))
    : variants.flatMap((variant) => seasons.map((item) => ({ variant, season: item })))

  return <div className="economics-page page-shell" id="scenario-1-data-overview">
    <section className="intro" aria-labelledby="scenario1-overview-title">
      <h1 id="scenario1-overview-title">{t.informationTitle}</h1>
      <p className="page-description">{t.description} · {years[0] ?? ''}–{years.at(-1) ?? ''}</p>
    </section>
    <section className="scenario1-filters comparison-filters" aria-label={t.filters}>
      <h2 className="filter-group-title">{t.filters}</h2>
      <fieldset><legend>{t.province}</legend><select className="comparison-select" value={province} onChange={(event) => setProvince(event.target.value as ModelSeasonsProvince)}>
        {provinces.map((item) => <option key={item} value={item}>{modelSeasonsMapText.province(item, language)}</option>)}
      </select></fieldset>
      <fieldset><legend>{t.analysisScope}</legend><select className="comparison-select" value={scope} onChange={(event) => setScope(event.target.value as Scope)}>
        <option value="annual">{t.annualAverage}</option><option value="season">{t.bySeason}</option>
      </select></fieldset>
      {scope === 'season' && <fieldset><legend>{t.selectedYear}</legend><select className="comparison-select" value={selectedYear} onChange={(event) => setYear(Number(event.target.value))}>{years.map((item) => <option key={item} value={item}>{item}</option>)}</select></fieldset>}
      <fieldset><legend>{t.referenceSetup}</legend><select className="comparison-select" value={reference?.variantId ?? ''} onChange={(event) => setReferenceId(event.target.value)}>{variants.map((variant) => <option key={variant.variantId} value={variant.variantId}>{modelSeasonsMapText.variant(variant.variantId, language)}</option>)}</select></fieldset>
    </section>
    <div className="economic-results-toolbar"><p role="status"><strong>{variants.length}</strong> {t.configurations}</p><span>{scope === 'annual' ? `${t.annualAverage} · ${years[0] ?? ''}–${years.at(-1) ?? ''}` : `${t.bySeason} · ${selectedYear}`}</span></div>
    {error ? <div className="economic-empty" role="alert"><h2>{t.error}</h2><button type="button" className="primary-button" onClick={retry}>{t.retry}</button></div> : loading ? <p className="scenario1-loading" role="status">{t.loading}</p> : variants.length === 0 ? <div className="economic-empty"><h2>{t.empty}</h2></div> : <>
      <div className="economic-pivot"><div className="economic-table-region scenario1-overview-region" role="region" aria-label={t.tableCaption} tabIndex={0}>
        <table className="economic-table economic-overview-table scenario1-overview-table">
          <caption>{modelSeasonsMapText.province(province, language)} · {scope === 'annual' ? `${t.annualAverage} ${years[0] ?? ''}–${years.at(-1) ?? ''}` : `${t.bySeason} · ${selectedYear}`}</caption>
          <colgroup><col className="scenario1-setup-column" />{metrics.map((metric) => <col key={metric} />)}</colgroup>
          <thead>
            <tr className="economic-column-groups"><th scope="colgroup">{t.tableSetup}</th>{categories.map((group) => <th key={group.id} scope="colgroup" colSpan={group.metrics.length}>{categoryLabels[group.id](t)}</th>)}</tr>
            <tr><th scope="col">{t.tableSetup}</th>{metrics.map((metric) => <th className="economic-numeric" scope="col" key={metric}><span>{seasonalLabel(metric, language)}</span><small>{unit(metric)}</small></th>)}</tr>
          </thead>
          {reference && scope === 'annual' && <tbody className="economic-baseline"><tr className="economic-baseline-label"><th colSpan={columnCount}>{t.referenceSetup} · {referenceLabel}</th></tr><tr>
            <th scope="row">{referenceLabel}</th>{metrics.map((metric) => <td className="economic-numeric" key={metric}>{format(valueFor(reference, metric), metric)}</td>)}
          </tr></tbody>}
          <tbody className="economic-scenario-group">{rows.map(({ variant, season: rowSeason }) => <tr className={variant.variantId === reference?.variantId && rowSeason !== null ? 'economic-baseline' : undefined} key={`${variant.variantId}-${rowSeason ?? 'annual'}`}>
            <th scope="row">{modelSeasonsMapText.variant(variant.variantId, language)}{rowSeason !== null && <small className="economic-row-period">{t.harvestShort(rowSeason)} · {selectedYear}</small>}</th>
            {metrics.map((metric) => {
              const value = rowSeason === null ? valueFor(variant, metric) : analysisMean(analysisRecords(variant, rowSeason, selectedYear), metric)
              const baseline = rowSeason === null ? valueFor(reference, metric) : analysisMean(analysisRecords(reference!, rowSeason, selectedYear), metric)
              const change = compareMetric(value, baseline, metric, language, unit(metric))
              const above = value !== null && baseline !== null && value !== baseline && (value > baseline) === !['cost', 'labor', 'water', 'fertilizer', 'pesticides', 'methane', 'intensity'].includes(metric)
              const tone = value === null || baseline === null || value === baseline ? '' : above ? 'above' : 'below'
              return <td className={`economic-numeric${tone ? ` economic-comparison-value ${tone}` : ''}`} key={metric}><span className="economic-metric-display"><span>{format(value, metric)}</span>{variant.variantId !== reference?.variantId && <small className="economic-comparison-change">({change})</small>}</span></td>
            })}
          </tr>)}</tbody>
        </table>
      </div></div>
      <div className="economic-income-legend" role="group" aria-label={t.comparisonLegend}><strong>{t.changeFromReference}</strong><span><i className="economic-legend-swatch above" aria-hidden="true" />{t.favorable}</span><span><i className="economic-legend-swatch below" aria-hidden="true" />{t.unfavorable}</span></div>
      <p className="scenario1-data-note">{t.averageScopeNote} {t.roiNote}</p>
    </>}
  </div>
}
