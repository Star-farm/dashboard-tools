import { useState } from 'react'
import { useMapFile } from './useMapFile'
import type { MapCurrency } from './mapTypes'
import type { Language } from '../../i18n'
import { modelSeasonsMapText } from './modelSeasonsMapText'
import type { ModelSeasonsAnalysisMetric, ModelSeasonsProvinceData } from './modelSeasonsMapData'
import { modelSeasonsProvinceInfo } from './modelSeasonsMapData'
import { analysisMean, analysisMeanByVariant, analysisRecords, analysisSeasons, analysisYears, compareMetric, preferredDirection, scenario1AnalysisCategories } from './scenario1Analysis'
import { scenario2DataText } from './scenario2DataText'
import { seasonalLabel, seasonalNumber, seasonalUnit } from '../../shared/seasonalFormatting'
import '../../styles/economic-comparison.css'
import '../../styles/economics.css'
import '../../styles/analysis-view.css'
import '../../styles/scenario1-data.css'
import '../../styles/scenario2-data.css'

type Scope = 'annual' | 'season'
const metricCategories = scenario1AnalysisCategories

export default function Scenario2DataPage({ language }: { language: Language }) {
  const t = scenario2DataText(language)
  const [scope, setScope] = useState<Scope>('annual')
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(() => new Set())
  const data = useMapFile<ModelSeasonsProvinceData>(modelSeasonsProvinceInfo['dong-thap'].file)
  const currency = useMapFile<MapCurrency>('currency.json')
  const variants = data.data?.variants.filter((variant) => variant.scenarioId === 'scenario-2') ?? []
  const baseline = variants.find((variant) => variant.variantId === 'BAU_Preventive-Baseline_Weather-Standard')
  const adaptation = variants.find((variant) => variant.variantId === 'Sust_1M5R_Adaptive-Baseline_Weather-Standard')
  const years = analysisYears(variants)
  const seasons = analysisSeasons(variants)
  const metrics = metricCategories.flatMap(({ metrics: items }) => items)
  const columnCount = metrics.length + 1
  const loading = !data.data || !currency.data
  const error = data.error || currency.error
  const retry = () => { data.retry(); currency.retry() }
  const format = (value: number | null, metric: ModelSeasonsAnalysisMetric) => {
    if (value === null) return '—'
    const factor = language === 'vi' && ['income', 'straw', 'cost'].includes(metric) ? currency.data?.vndPerUsd ?? 1 : 1
    return seasonalNumber(value * factor, metric, language)
  }
  const unit = (metric: ModelSeasonsAnalysisMetric) => seasonalUnit(metric, language)
  const valueFor = (variant: NonNullable<typeof baseline>, metric: ModelSeasonsAnalysisMetric, season: number | null) =>
    season === null ? analysisMeanByVariant(variant, metric, 'annual') : analysisMean(analysisRecords(variant, season), metric)
  const scenarioLabel = (variantId: string) => variantId === baseline?.variantId ? t.bauScenarioGroup : t.adaptationScenarioGroup
  const scenarioVariants = [baseline, adaptation].filter((variant): variant is NonNullable<typeof baseline> => Boolean(variant))
  const toggleGroup = (groupKey: string) => setCollapsedGroups((current) => {
    const next = new Set(current)
    if (next.has(groupKey)) next.delete(groupKey)
    else next.add(groupKey)
    return next
  })
  const scopeLabel = scope === 'annual'
    ? `${t.annualAverage} ${years[0] ?? ''}–${years.at(-1) ?? ''}`
    : `${t.bySeason} · ${t.averageScopeNote}`
  const tableCaption = `${modelSeasonsMapText.province('dong-thap', language)} · ${scopeLabel}`

  return <div className="economics-page page-shell" id="scenario-2-data-overview">
    <section className="intro" aria-labelledby="scenario2-overview-title">
      <h1 id="scenario2-overview-title">{t.informationTitle}</h1>
      <p className="page-description">{t.description}</p>
    </section>
    <div className="analysis-view-switch" role="group" aria-label={t.analysisScope}>
      <h2 className="filter-group-title">{t.analysisScope}</h2>
      <button type="button" title={t.annualAverage} aria-pressed={scope === 'annual'} onClick={() => setScope('annual')}>{t.annualAverage}</button>
      <button type="button" title={t.bySeason} aria-pressed={scope === 'season'} onClick={() => setScope('season')}>{t.bySeason}</button>
    </div>
    <div className="economic-results-toolbar"><p role="status"><strong>{variants.length}</strong> {t.configurations}</p></div>
    {error ? <div className="economic-empty" role="alert"><h2>{t.error}</h2><button type="button" className="primary-button" onClick={retry}>{t.retry}</button></div> : loading ? <p className="scenario1-loading" role="status">{t.loading}</p> : variants.length === 0 ? <div className="economic-empty"><h2>{t.empty}</h2></div> : <>
      <div className="economic-pivot"><div className="economic-table-region scenario1-overview-region" role="region" aria-label={t.tableCaption} tabIndex={0}>
        <div className="scenario1-overview-caption">{tableCaption}</div>
        <table className={`economic-table economic-overview-table scenario1-overview-table scenario2-data-overview-table${scope === 'season' ? ' scenario1-season-table' : ''}`}>
          <caption className="sr-only">{tableCaption}</caption>
          <colgroup>{scope === 'annual' ? <col className="scenario2-configuration-column" /> : <col className="scenario1-season-column" />}{metrics.map((metric) => <col key={metric} />)}</colgroup>
          <thead>
            <tr className="economic-column-groups"><th className="scenario2-configuration-header" scope={scope === 'season' ? 'colgroup' : 'col'} colSpan={scope === 'season' ? 1 : undefined} rowSpan={scope === 'annual' ? 2 : undefined}>{t.scenarioTableGroup}</th>{metricCategories.map((group) => <th key={group.id} scope="colgroup" colSpan={group.metrics.length}>{group.id === 'economy' ? t.economyCategory : group.id === 'resources' ? t.resourcesCategory : t.environmentCategory}</th>)}</tr>
            {scope === 'season' && <tr><th scope="col">{t.cropSeasonHeader}</th>{metrics.map((metric) => <th className="economic-numeric" scope="col" key={metric}><span>{seasonalLabel(metric, language)}</span><small>{unit(metric)}</small></th>)}</tr>}
            {scope === 'annual' && <tr>{metrics.map((metric) => <th className="economic-numeric" scope="col" key={metric}><span>{seasonalLabel(metric, language)}</span><small>{unit(metric)}</small></th>)}</tr>}
          </thead>
          {scenarioVariants.map((variant) => {
            const key = variant.variantId
            const collapsed = collapsedGroups.has(key)
            const isBaseline = variant.variantId === baseline?.variantId
            const rowSeasons = scope === 'annual' ? [null] : seasons
            return <tbody className={isBaseline ? 'economic-baseline' : 'economic-scenario-group'} key={key}>
              <tr className="economic-group-heading"><th scope="rowgroup" colSpan={columnCount}><button type="button" aria-expanded={!collapsed} onClick={() => toggleGroup(key)}><span className="economic-pivot-group-title">{scenarioLabel(key)}{isBaseline ? ` · ${t.referenceSetup}` : ''}</span></button></th></tr>
              {!collapsed && rowSeasons.map((season) => <tr key={`${key}-${season ?? 'annual'}`}>
                <th scope="row">{season === null ? scenarioLabel(key) : modelSeasonsMapText.cropSeason(season, language)}</th>
                {metrics.map((metric) => {
                  const value = valueFor(variant, metric, season)
                  if (isBaseline || !baseline) return <td className="economic-numeric" key={metric}>{format(value, metric)}</td>
                  const reference = valueFor(baseline, metric, season)
                  const change = compareMetric(value, reference, metric, language, unit(metric))
                  const preferred = preferredDirection(metric)
                  const above = value !== null && reference !== null && value !== reference && ((value > reference) === (preferred === 'higher'))
                  const tone = value === null || reference === null || value === reference ? '' : above ? 'above' : 'below'
                  return <td className={`economic-numeric${tone ? ` economic-comparison-value ${tone}` : ''}`} key={metric}><span className="economic-metric-display"><span>{format(value, metric)}</span><small className="economic-comparison-change">({change})</small></span></td>
                })}
              </tr>)}
            </tbody>
          })}
        </table>
      </div></div>
      <div className="economic-income-legend" role="group" aria-label={t.comparisonLegend}><strong>{t.changeFromReference}</strong><span><i className="economic-legend-swatch above" aria-hidden="true" />{t.favorable}</span><span><i className="economic-legend-swatch below" aria-hidden="true" />{t.unfavorable}</span><span><i className="economic-legend-swatch" aria-hidden="true" />{t.unchanged}</span></div>
      <section className="economic-cards" aria-label={t.tableCaption}>{scenarioVariants.flatMap((variant) => (scope === 'annual' ? [null] : seasons).map((season) => {
        const periodLabel = scope === 'annual'
          ? `${t.annualAverage} ${years[0] ?? ''}–${years.at(-1) ?? ''}`
          : modelSeasonsMapText.cropSeason(season!, language)
        return <article className="economic-card" key={`${variant.variantId}-${season ?? 'annual'}`}>
          <header><h2><span>{scenarioLabel(variant.variantId)}</span>{scope === 'season' && <span>{periodLabel}</span>}</h2><p className="economic-card-period">{scope === 'annual' ? periodLabel : t.averageScopeNote}</p></header>
          <dl className="economic-card-facets"><div><dt>{t.weatherConditionHeader}</dt><dd>{t.baselineWeatherCondition}</dd></div></dl>
          <dl className="economic-card-values">{metrics.map((metric) => {
            const current = valueFor(variant, metric, season)
            const reference = baseline ? valueFor(baseline, metric, season) : null
            const change = compareMetric(current, reference, metric, language, unit(metric))
            const preferred = preferredDirection(metric)
            const above = current !== null && reference !== null && current !== reference && ((current > reference) === (preferred === 'higher'))
            const tone = current === null || reference === null || current === reference ? '' : above ? 'above' : 'below'
            return <div className={metric === 'income' ? 'economic-card-income' : undefined} key={metric}><dt>{seasonalLabel(metric, language)}</dt><dd><strong>{format(current, metric)}</strong><span>{unit(metric)}</span>{!baseline || variant.variantId === baseline.variantId ? null : <small className={`economic-comparison-change${tone ? ` ${tone}` : ''}`}>({change})</small>}</dd></div>
          })}</dl>
        </article>
      }))}</section>
    </>}
  </div>
}
