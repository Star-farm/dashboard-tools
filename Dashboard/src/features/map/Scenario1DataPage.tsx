import { Fragment, useState } from 'react'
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
export default function Scenario1DataPage({ language }: { language: Language }) {
  const t = scenario1DataText(language)
  const [province, setProvince] = useState<ModelSeasonsProvince>('dong-thap')
  const [scope, setScope] = useState<Scope>('annual')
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
  const referenceVariants = variants.filter((variant) => scenario1FacetsForVariant(variant.variantId).groupId === 'bau')
  const referenceFor = (variant: (typeof variants)[number]) => {
    const weatherId = scenario1FacetsForVariant(variant.variantId).weatherId
    return referenceVariants.find((candidate) => scenario1FacetsForVariant(candidate.variantId).weatherId === weatherId)
  }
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
  const comparisonVariants = variants.filter((variant) => scenario1FacetsForVariant(variant.variantId).groupId !== 'bau')
  const rows = scope === 'annual'
    ? comparisonVariants.map((variant) => ({ variant, season: null as number | null }))
    : comparisonVariants.flatMap((variant) => seasons.map((item) => ({ variant, season: item })))
  const groupOrder = ['bau', 'calendarShift']
  const mobileRows = variants.flatMap((variant) => (scope === 'annual' ? [null] : seasons).map((season) => ({ variant, season })))
    .sort((left, right) => {
      const leftGroup = scenario1FacetsForVariant(left.variant.variantId).groupId
      const rightGroup = scenario1FacetsForVariant(right.variant.variantId).groupId
      const leftOrder = groupOrder.indexOf(leftGroup)
      const rightOrder = groupOrder.indexOf(rightGroup)
      return (leftOrder < 0 ? groupOrder.length : leftOrder) - (rightOrder < 0 ? groupOrder.length : rightOrder)
    })
  const rowsByScenarioGroup = new Map<string, { groupId: string; rows: typeof rows }>()
  rows.forEach((row) => {
    const { groupId } = scenario1FacetsForVariant(row.variant.variantId)
    const groupKey = groupId
    const group = rowsByScenarioGroup.get(groupKey) ?? { groupId, rows: [] }
    group.rows.push(row)
    rowsByScenarioGroup.set(groupKey, group)
  })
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
  const tableCaption = `${modelSeasonsMapText.province(province, language)} · ${scope === 'annual' ? `${t.annualAverage} ${years[0] ?? ''}–${years.at(-1) ?? ''}` : `${t.bySeason} · ${t.averageFullPeriod}`}`
  const toggleGroup = (groupKey: string) => setCollapsedGroups((current) => {
    const next = new Set(current)
    if (next.has(groupKey)) next.delete(groupKey)
    else next.add(groupKey)
    return next
  })
  const referenceCollapsed = collapsedGroups.has('bau')

  return <div className="economics-page page-shell" id="scenario-1-data-overview">
    <section className="intro" aria-labelledby="scenario1-overview-title">
      <h1 id="scenario1-overview-title">{t.informationTitle}</h1>
      <p className="page-description">{t.description}</p>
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
    </section>
    <div className="economic-results-toolbar"><p role="status"><strong>{variants.length}</strong> {t.configurations}</p></div>
    {error ? <div className="economic-empty" role="alert"><h2>{t.error}</h2><button type="button" className="primary-button" onClick={retry}>{t.retry}</button></div> : loading ? <p className="scenario1-loading" role="status">{t.loading}</p> : variants.length === 0 ? <div className="economic-empty"><h2>{t.empty}</h2></div> : <>
      <div className="economic-pivot"><div className="economic-table-region scenario1-overview-region" role="region" aria-label={t.tableCaption} tabIndex={0}>
        <div className="scenario1-overview-caption">{tableCaption}</div>
        <table className={`economic-table economic-overview-table scenario1-overview-table${scope === 'season' ? ' scenario1-season-table' : ''}`}>
          <caption className="sr-only">{tableCaption}</caption>
          <colgroup>{scope === 'annual' ? <><col className="scenario1-group-column" /><col className="scenario1-weather-column" /></> : <col className="scenario1-season-column" />}{metrics.map((metric) => <col key={metric} />)}</colgroup>
          <thead>
            <tr className="economic-column-groups"><th scope="colgroup" colSpan={scenarioColumnCount}>{t.scenarioTableGroup}</th>{categories.map((group) => <th key={group.id} scope="colgroup" colSpan={group.metrics.length}>{categoryLabels[group.id](t)}</th>)}</tr>
            <tr>{scope === 'annual' ? <><th scope="col">{t.scenarioGroupHeader}</th><th scope="col">{t.weatherConditionHeader}</th></> : <th scope="col">{t.cropSeasonHeader}</th>}{metrics.map((metric) => <th className="economic-numeric" scope="col" key={metric}><span>{seasonalLabel(metric, language)}</span><small>{unit(metric)}</small></th>)}</tr>
          </thead>
          {referenceVariants.length > 0 && <tbody className="economic-baseline"><tr className="economic-group-heading"><th scope="rowgroup" colSpan={columnCount}><button type="button" aria-expanded={!referenceCollapsed} onClick={() => toggleGroup('bau')}><span className="economic-pivot-group-title">{scenarioGroupLabel('bau')}</span></button></th></tr>
            {!referenceCollapsed && (scope === 'annual' ? referenceVariants.map((variant) => <tr key={variant.variantId}><th scope="row">{scenarioGroupLabel('bau')}</th><td>{weatherConditionLabel(scenario1FacetsForVariant(variant.variantId).weatherId)}</td>{metrics.map((metric) => <td className="economic-numeric" key={metric}>{format(valueFor(variant, metric), metric)}</td>)}</tr>)
              : referenceVariants.map((variant) => {
                const weatherId = scenario1FacetsForVariant(variant.variantId).weatherId
                return <Fragment key={variant.variantId}><tr className="scenario1-weather-subgroup"><th colSpan={columnCount}><span>{weatherConditionLabel(weatherId)}</span></th></tr>{seasons.map((season) => <tr key={`${variant.variantId}-${season}`}><th scope="row">{modelSeasonsMapText.cropSeason(season, language)}</th>{metrics.map((metric) => <td className="economic-numeric" key={metric}>{format(analysisMean(analysisRecords(variant, season), metric), metric)}</td>)}</tr>)}</Fragment>
              }))}
          </tbody>}
          {scenarioGroups.map(([groupKey, { groupId, rows: groupRows }]) => {
            const collapsed = collapsedGroups.has(groupKey)
            const rowsByWeather = new Map<Scenario1WeatherId, typeof groupRows>()
            groupRows.forEach((row) => {
              const weatherId = scenario1FacetsForVariant(row.variant.variantId).weatherId
              const weatherRows = rowsByWeather.get(weatherId) ?? []
              weatherRows.push(row)
              rowsByWeather.set(weatherId, weatherRows)
            })
            return <tbody className="economic-scenario-group" key={groupKey}>
            <tr className="economic-group-heading"><th scope="rowgroup" colSpan={columnCount}><button type="button" aria-expanded={!collapsed} onClick={() => toggleGroup(groupKey)}><span className="economic-pivot-group-title">{scenarioGroupLabel(groupId)}</span></button></th></tr>
            {!collapsed && [...rowsByWeather].map(([weatherId, weatherRows]) => <Fragment key={weatherId}>
            {scope === 'season' && <tr className="scenario1-weather-subgroup"><th colSpan={columnCount}><span>{weatherConditionLabel(weatherId)}</span></th></tr>}
            {weatherRows.map(({ variant, season: rowSeason }) => <tr key={`${variant.variantId}-${rowSeason ?? 'annual'}`}>
              <th scope="row">{rowSeason === null ? scenarioGroupLabel(groupId) : modelSeasonsMapText.cropSeason(rowSeason, language)}</th>
              {scope === 'annual' && <td>{weatherConditionLabel(scenario1FacetsForVariant(variant.variantId).weatherId)}</td>}
              {metrics.map((metric) => {
                const value = rowSeason === null ? valueFor(variant, metric) : analysisMean(analysisRecords(variant, rowSeason), metric)
                const baselineVariant = referenceFor(variant)
                const baseline = baselineVariant ? rowSeason === null ? valueFor(baselineVariant, metric) : analysisMean(analysisRecords(baselineVariant, rowSeason), metric) : null
                const change = compareMetric(value, baseline, metric, language, unit(metric))
                const above = value !== null && baseline !== null && value !== baseline && (value > baseline) === !['cost', 'labor', 'water', 'fertilizer', 'pesticides', 'methane', 'intensity'].includes(metric)
                const tone = value === null || baseline === null || value === baseline ? '' : above ? 'above' : 'below'
                return <td className={`economic-numeric${tone ? ` economic-comparison-value ${tone}` : ''}`} key={metric}><span className="economic-metric-display"><span>{format(value, metric)}</span>{baselineVariant && <small className="economic-comparison-change">({change})</small>}</span></td>
              })}
            </tr>)}
            </Fragment>)}
          </tbody>
          })}
        </table>
      </div></div>
      <div className="economic-income-legend" role="group" aria-label={t.comparisonLegend}><strong>{t.changeFromReference}</strong><span><i className="economic-legend-swatch above" aria-hidden="true" />{t.favorable}</span><span><i className="economic-legend-swatch below" aria-hidden="true" />{t.unfavorable}</span></div>
      <section className="economic-cards" aria-label={t.tableCaption}>{mobileRows.map(({ variant, season }) => {
        const facets = scenario1FacetsForVariant(variant.variantId)
        const baselineVariant = referenceFor(variant)
        const periodLabel = scope === 'annual'
          ? `${t.annualAverage} ${years[0] ?? ''}–${years.at(-1) ?? ''}`
          : modelSeasonsMapText.cropSeason(season!, language)
        return <article className="economic-card" key={`${variant.variantId}-${season ?? 'annual'}`}>
          <header><h2><span>{scenarioGroupLabel(facets.groupId)}</span>{scope === 'season' && <span>{periodLabel}</span>}</h2><p className="economic-card-period">{scope === 'annual' ? periodLabel : t.averageFullPeriod}</p></header>
          <dl className="economic-card-facets"><div><dt>{t.weatherConditionHeader}</dt><dd>{weatherConditionLabel(facets.weatherId)}</dd></div></dl>
          <dl className="economic-card-values">{metrics.map((metric) => {
            const current = season === null ? valueFor(variant, metric) : analysisMean(analysisRecords(variant, season), metric)
            const baseline = baselineVariant ? season === null ? valueFor(baselineVariant, metric) : analysisMean(analysisRecords(baselineVariant, season!), metric) : null
            const change = compareMetric(current, baseline, metric, language, unit(metric))
            const above = current !== null && baseline !== null && current !== baseline && (current > baseline) === !['cost', 'labor', 'water', 'fertilizer', 'pesticides', 'methane', 'intensity'].includes(metric)
            const tone = current === null || baseline === null || current === baseline ? '' : above ? 'above' : 'below'
            return <div className={metric === 'income' ? 'economic-card-income' : undefined} key={metric}><dt>{seasonalLabel(metric, language)}</dt><dd><strong>{format(current, metric)}</strong><span>{unit(metric)}</span>{baselineVariant && facets.groupId !== 'bau' && <small className={`economic-comparison-change${tone ? ` ${tone}` : ''}`}>({change})</small>}</dd></div>
          })}</dl>
        </article>
      })}</section>
      <p className="scenario1-data-note">{scope === 'season' && `${t.seasonAverageNote} `}{t.averageScopeNote} {t.roiNote}</p>
    </>}
  </div>
}
