import { useState } from 'react'
import { useMapFile } from './useMapFile'
import type { MapCurrency } from './mapTypes'
import type { Language } from '../../i18n'
import { modelSeasonsMapText } from './modelSeasonsMapText'
import type { ModelSeasonsAnalysisMetric, ModelSeasonsProvince, ModelSeasonsProvinceData } from './modelSeasonsMapData'
import { modelSeasonsProvinceInfo } from './modelSeasonsMapData'
import { scenario1DataText } from './scenario1DataText'
import { scenario1FacetsForVariant, type Scenario1WeatherId } from './scenario1ConfigurationFacets'
import { analysisMean, analysisMeanByVariant, analysisRecords, analysisSeasons, analysisYears, compareMetric, scenario1AnalysisCategories } from './scenario1Analysis'
import { seasonalLabel, seasonalNumber, seasonalUnit } from '../economics/seasonalFormatting'
import '../../styles/economic-comparison.css'
import '../../styles/economics.css'
import '../../styles/analysis-view.css'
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
  const [referenceFacets, setReferenceFacets] = useState(() => scenario1FacetsForVariant(defaultReference))
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(() => new Set())
  const files = Object.fromEntries(provinces.map((key) => [key, modelSeasonsProvinceInfo[key].file])) as Record<ModelSeasonsProvince, string>
  const anGiang = useMapFile<ModelSeasonsProvinceData>(files['an-giang'])
  const dongThap = useMapFile<ModelSeasonsProvinceData>(files['dong-thap'])
  const vinhLong = useMapFile<ModelSeasonsProvinceData>(files['vinh-long'])
  const currency = useMapFile<MapCurrency>('currency.json')
  const selected = { 'an-giang': anGiang, 'dong-thap': dongThap, 'vinh-long': vinhLong }[province]
  const variants = selected.data?.variants.filter((variant) => variant.scenarioId === 'scenario-1') ?? []
  const years = analysisYears(variants)
  const seasons = analysisSeasons(variants)
  const reference = variants.find((variant) => {
    const facets = scenario1FacetsForVariant(variant.variantId)
    return facets.groupId === referenceFacets.groupId && facets.weatherId === referenceFacets.weatherId
  }) ?? variants.find((variant) => variant.variantId === defaultReference) ?? variants[0]
  const selectedReferenceFacets = reference ? scenario1FacetsForVariant(reference.variantId) : referenceFacets
  const referenceGroups = [...new Set(variants.map((variant) => scenario1FacetsForVariant(variant.variantId).groupId))]
  const referenceWeathers = [...new Set(variants.filter((variant) => scenario1FacetsForVariant(variant.variantId).groupId === selectedReferenceFacets.groupId).map((variant) => scenario1FacetsForVariant(variant.variantId).weatherId))]
  const selectReferenceGroup = (groupId: string) => {
    const groupVariants = variants.filter((variant) => scenario1FacetsForVariant(variant.variantId).groupId === groupId)
    const nextReference = groupVariants.find((variant) => scenario1FacetsForVariant(variant.variantId).weatherId === selectedReferenceFacets.weatherId) ?? groupVariants[0]
    if (nextReference) setReferenceFacets(scenario1FacetsForVariant(nextReference.variantId))
  }
  const referenceLabel = reference ? modelSeasonsMapText.variant(reference.variantId, language) : ''
  const metrics = categories.flatMap(({ metrics: items }) => items)
  const scenarioColumnCount = scope === 'annual' ? 2 : 1
  const columnCount = metrics.length + scenarioColumnCount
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
  const rowsByScenarioGroup = new Map<string, { groupId: string; weatherId: Scenario1WeatherId; rows: typeof rows }>()
  rows.forEach((row) => {
    const { groupId, weatherId } = scenario1FacetsForVariant(row.variant.variantId)
    const groupKey = scope === 'annual' ? groupId : `${groupId}:${weatherId}`
    const group = rowsByScenarioGroup.get(groupKey) ?? { groupId, weatherId, rows: [] }
    group.rows.push(row)
    rowsByScenarioGroup.set(groupKey, group)
  })
  const groupOrder = ['bau', 'calendarShift']
  const scenarioGroups = [...rowsByScenarioGroup].sort(([, left], [, right]) => {
    const leftOrder = groupOrder.indexOf(left.groupId)
    const rightOrder = groupOrder.indexOf(right.groupId)
    return (leftOrder < 0 ? groupOrder.length : leftOrder) - (rightOrder < 0 ? groupOrder.length : rightOrder)
  })
  const scenarioGroupLabel = (groupId: string) => groupId === 'bau'
    ? t.bauScenarioGroup
    : groupId === 'calendarShift'
      ? t.calendarShiftScenarioGroup
      : modelSeasonsMapText.variant(groupId, language)
  const weatherConditionLabel = (weatherId: Scenario1WeatherId) => {
    if (weatherId === 'baseline') return t.baselineWeatherCondition
    if (weatherId === 'elNino2027') return t.elNinoWeatherCondition
    return t.otherWeatherCondition
  }
  const toggleGroup = (groupKey: string) => setCollapsedGroups((current) => {
    const next = new Set(current)
    if (next.has(groupKey)) next.delete(groupKey)
    else next.add(groupKey)
    return next
  })

  return <div className="economics-page page-shell" id="scenario-1-data-overview">
    <section className="intro" aria-labelledby="scenario1-overview-title">
      <h1 id="scenario1-overview-title">{t.informationTitle}</h1>
      <p className="page-description">{t.description} · {years[0] ?? ''}–{years.at(-1) ?? ''}</p>
    </section>
    <div className="analysis-view-switch" role="group" aria-label={t.analysisScope}>
      <h2 className="filter-group-title">{t.analysisScope}</h2>
      <button type="button" title={t.annualAverage} aria-pressed={scope === 'annual'} onClick={() => setScope('annual')}>{t.annualAverage}</button>
      <button type="button" title={t.bySeason} aria-pressed={scope === 'season'} onClick={() => setScope('season')}>{t.bySeason}</button>
    </div>
    <section className="scenario1-filters comparison-filters" aria-label={t.filters}>
      <h2 className="filter-group-title">{t.filters}</h2>
      <fieldset><legend>{t.province}</legend><select className="comparison-select" value={province} onChange={(event) => setProvince(event.target.value as ModelSeasonsProvince)}>
        {provinces.map((item) => <option key={item} value={item}>{modelSeasonsMapText.province(item, language)}</option>)}
      </select></fieldset>
      <fieldset><legend>{t.referenceScenarioGroup}</legend><select className="comparison-select" value={selectedReferenceFacets.groupId} onChange={(event) => selectReferenceGroup(event.target.value)}>
        {referenceGroups.map((groupId) => <option key={groupId} value={groupId}>{scenarioGroupLabel(groupId)}</option>)}
      </select></fieldset>
      <fieldset><legend>{t.referenceWeatherCondition}</legend><select className="comparison-select" value={selectedReferenceFacets.weatherId} onChange={(event) => setReferenceFacets({ ...selectedReferenceFacets, weatherId: event.target.value as Scenario1WeatherId })}>
        {referenceWeathers.map((weatherId) => <option key={weatherId} value={weatherId}>{weatherConditionLabel(weatherId)}</option>)}
      </select></fieldset>
    </section>
    <div className="economic-results-toolbar"><p role="status"><strong>{variants.length}</strong> {t.configurations}</p><span>{scope === 'annual' ? `${t.annualAverage} · ${years[0] ?? ''}–${years.at(-1) ?? ''}` : `${t.bySeason} · ${t.averageFullPeriod}`}</span></div>
    {error ? <div className="economic-empty" role="alert"><h2>{t.error}</h2><button type="button" className="primary-button" onClick={retry}>{t.retry}</button></div> : loading ? <p className="scenario1-loading" role="status">{t.loading}</p> : variants.length === 0 ? <div className="economic-empty"><h2>{t.empty}</h2></div> : <>
      <div className="economic-pivot"><div className="economic-table-region scenario1-overview-region" role="region" aria-label={t.tableCaption} tabIndex={0}>
        <table className={`economic-table economic-overview-table scenario1-overview-table${scope === 'season' ? ' scenario1-season-table' : ''}`}>
          <caption>{modelSeasonsMapText.province(province, language)} · {scope === 'annual' ? `${t.annualAverage} ${years[0] ?? ''}–${years.at(-1) ?? ''}` : `${t.bySeason} · ${t.averageFullPeriod}`}</caption>
          <colgroup>{scope === 'annual' ? <><col className="scenario1-group-column" /><col className="scenario1-weather-column" /></> : <col className="scenario1-season-column" />}{metrics.map((metric) => <col key={metric} />)}</colgroup>
          <thead>
            <tr className="economic-column-groups"><th scope="colgroup" colSpan={scenarioColumnCount}>{t.scenarioTableGroup}</th>{categories.map((group) => <th key={group.id} scope="colgroup" colSpan={group.metrics.length}>{categoryLabels[group.id](t)}</th>)}</tr>
            <tr>{scope === 'annual' ? <><th scope="col">{t.scenarioGroupHeader}</th><th scope="col">{t.weatherConditionHeader}</th></> : <th scope="col">{t.cropSeasonHeader}</th>}{metrics.map((metric) => <th className="economic-numeric" scope="col" key={metric}><span>{seasonalLabel(metric, language)}</span><small>{unit(metric)}</small></th>)}</tr>
          </thead>
          {reference && scope === 'annual' && <tbody className="economic-baseline"><tr className="economic-baseline-label"><th colSpan={columnCount}>{t.referenceSetup} · {referenceLabel}</th></tr><tr>
            <th scope="row">{scenarioGroupLabel(selectedReferenceFacets.groupId)}</th><td>{weatherConditionLabel(selectedReferenceFacets.weatherId)}</td>{metrics.map((metric) => <td className="economic-numeric" key={metric}>{format(valueFor(reference, metric), metric)}</td>)}
          </tr></tbody>}
          {scenarioGroups.map(([groupKey, { groupId, weatherId, rows: groupRows }]) => {
            const collapsed = collapsedGroups.has(groupKey)
            return <tbody className="economic-scenario-group" key={groupKey}>
            <tr className="economic-group-heading"><th scope="rowgroup" colSpan={columnCount}><button type="button" aria-expanded={!collapsed} onClick={() => toggleGroup(groupKey)}><span className="economic-pivot-group-title">{scenarioGroupLabel(groupId)}</span>{scope === 'season' && <small className="scenario1-pivot-group-weather">{weatherConditionLabel(weatherId)}</small>}</button></th></tr>
            {!collapsed && groupRows.map(({ variant, season: rowSeason }) => <tr className={variant.variantId === reference?.variantId && rowSeason !== null ? 'economic-baseline' : undefined} key={`${variant.variantId}-${rowSeason ?? 'annual'}`}>
              <th scope="row">{rowSeason === null ? scenarioGroupLabel(groupId) : modelSeasonsMapText.cropSeason(rowSeason, language)}</th>
              {scope === 'annual' && <td>{weatherConditionLabel(scenario1FacetsForVariant(variant.variantId).weatherId)}</td>}
              {metrics.map((metric) => {
                const value = rowSeason === null ? valueFor(variant, metric) : analysisMean(analysisRecords(variant, rowSeason), metric)
                const baseline = rowSeason === null ? valueFor(reference, metric) : analysisMean(analysisRecords(reference!, rowSeason), metric)
                const change = compareMetric(value, baseline, metric, language, unit(metric))
                const above = value !== null && baseline !== null && value !== baseline && (value > baseline) === !['cost', 'labor', 'water', 'fertilizer', 'pesticides', 'methane', 'intensity'].includes(metric)
                const tone = value === null || baseline === null || value === baseline ? '' : above ? 'above' : 'below'
                return <td className={`economic-numeric${tone ? ` economic-comparison-value ${tone}` : ''}`} key={metric}><span className="economic-metric-display"><span>{format(value, metric)}</span>{variant.variantId !== reference?.variantId && <small className="economic-comparison-change">({change})</small>}</span></td>
              })}
            </tr>)}
          </tbody>
          })}
        </table>
      </div></div>
      <div className="economic-income-legend" role="group" aria-label={t.comparisonLegend}><strong>{t.changeFromReference}</strong><span><i className="economic-legend-swatch above" aria-hidden="true" />{t.favorable}</span><span><i className="economic-legend-swatch below" aria-hidden="true" />{t.unfavorable}</span></div>
      <p className="scenario1-data-note">{scope === 'season' && `${t.seasonAverageNote} `}{t.averageScopeNote} {t.roiNote}</p>
    </>}
  </div>
}
