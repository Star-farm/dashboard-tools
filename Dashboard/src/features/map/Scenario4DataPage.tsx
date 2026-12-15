import { useState } from 'react'
import type { Language } from '../../i18n'
import { useMapFile } from './useMapFile'
import type { MapCurrency } from './mapTypes'
import { modelSeasonsMapText } from './modelSeasonsMapText'
import type { ModelSeasonsAnalysisMetric, ModelSeasonsProvince, ModelSeasonsProvinceData } from './modelSeasonsMapData'
import { modelSeasonsProvinceInfo } from './modelSeasonsMapData'
import { analysisMean, analysisMeanByVariant, analysisRecords, analysisSeasons, analysisYears, compareMetric, preferredDirection, scenario1AnalysisCategories } from './scenario1Analysis'
import { scenario1DataText } from './scenario1DataText'
import { scenario4DataText } from './scenario4DataText'
import { scenario4InputLevels, scenario4Markets, scenario4Provinces, scenario4Variant, scenario4Variants } from './scenario4Configuration'
import { seasonalLabel, seasonalNumber, seasonalUnit } from '../../shared/seasonalFormatting'
import '../../styles/economic-comparison.css'
import '../../styles/economics.css'
import '../../styles/analysis-view.css'
import '../../styles/scenario1-data.css'

type Scope = 'annual' | 'season'

export default function Scenario4DataPage({ language }: { language: Language }) {
  const t = scenario4DataText(language)
  const comparisonText = scenario1DataText(language)
  const [province, setProvince] = useState<ModelSeasonsProvince>(scenario4Provinces[0] ?? 'an-giang')
  const [scope, setScope] = useState<Scope>('annual')
  const data = useMapFile<ModelSeasonsProvinceData>(modelSeasonsProvinceInfo[province].file)
  const currency = useMapFile<MapCurrency>('currency.json')
  const variants = scenario4Variants(data.data)
  const seasons = analysisSeasons(variants)
  const years = analysisYears(variants)
  const metrics = scenario1AnalysisCategories.flatMap(({ metrics: items }) => items)
  const loading = !data.data || !currency.data
  const error = data.error || currency.error
  const retry = () => { data.retry(); currency.retry() }
  const format = (value: number | null, metric: ModelSeasonsAnalysisMetric) => {
    if (value === null) return '—'
    const factor = language === 'vi' && ['income', 'straw', 'cost'].includes(metric) ? currency.data?.vndPerUsd ?? 1 : 1
    return seasonalNumber(value * factor, metric, language)
  }
  const unit = (metric: ModelSeasonsAnalysisMetric) => seasonalUnit(metric, language)
  const valueFor = (variant: (typeof variants)[number], metric: ModelSeasonsAnalysisMetric, season: number | null) => season === null
    ? analysisMeanByVariant(variant, metric, 'annual')
    : analysisMean(analysisRecords(variant, season), metric)
  const rows = scenario4Markets.flatMap((market) => scenario4InputLevels.flatMap((inputLevel) => {
    const variant = scenario4Variant(variants, market.id, inputLevel)
    if (!variant) return []
    const rowSeasons: (number | null)[] = scope === 'annual' ? [null] : seasons
    return rowSeasons.map((season) => ({ market, inputLevel, variant, season }))
  }))
  const tableCaption = `${modelSeasonsMapText.province(province, language)} · ${scope === 'annual' ? `${t.annualAverage} ${years[0] ?? ''}–${years.at(-1) ?? ''}` : t.bySeason}`
  const categoryLabel = (id: string) => id === 'economy' ? t.economyCategory : id === 'resources' ? t.resourcesCategory : t.environmentCategory

  return <div className="economics-page page-shell" id="scenario-4-data-overview">
    <section className="intro" aria-labelledby="scenario4-overview-title"><h1 id="scenario4-overview-title">{t.informationTitle}</h1><p className="page-description">{t.description}</p></section>
    <div className="analysis-view-switch" role="group" aria-label={t.analysisScope}><h2 className="filter-group-title">{t.analysisScope}</h2><button type="button" aria-pressed={scope === 'annual'} onClick={() => setScope('annual')}>{t.annualAverage}</button><button type="button" aria-pressed={scope === 'season'} onClick={() => setScope('season')}>{t.bySeason}</button></div>
    <section className="scenario1-province-selector" aria-labelledby="scenario4-province-title"><h2 className="filter-group-title" id="scenario4-province-title">{t.provinceScope}</h2><div className="scenario1-province-tabs" role="group" aria-labelledby="scenario4-province-title">{scenario4Provinces.map((item) => <button type="button" key={item} aria-pressed={province === item} onClick={() => setProvince(item)}>{modelSeasonsMapText.province(item, language)}</button>)}</div></section>
    <div className="economic-results-toolbar"><p role="status"><strong>{variants.length}</strong> {t.configurations}</p></div>
    {error ? <div className="economic-empty" role="alert"><h2>{t.error}</h2><button type="button" className="primary-button" onClick={retry}>{t.retry}</button></div> : loading ? <p className="scenario1-loading" role="status">{t.loading}</p> : !rows.length ? <div className="economic-empty"><h2>{t.empty}</h2></div> : <>
      <div className="economic-pivot"><div className="economic-table-region scenario1-overview-region" role="region" aria-label={t.tableCaption} tabIndex={0}><div className="scenario1-overview-caption">{tableCaption}</div>
        <table className={`economic-table economic-overview-table scenario1-overview-table${scope === 'season' ? ' scenario1-season-table' : ''}`}><caption className="sr-only">{tableCaption}</caption>
          <colgroup>{scope === 'annual' ? <col className="scenario1-weather-column" /> : <col className="scenario1-season-column" />}{metrics.map((metric) => <col key={metric} />)}</colgroup>
          <thead><tr className="economic-column-groups"><th scope="colgroup" colSpan={1}>{t.scenarioTableGroup}</th>{scenario1AnalysisCategories.map((group) => <th key={group.id} scope="colgroup" colSpan={group.metrics.length}>{categoryLabel(group.id)}</th>)}</tr>
            <tr>{scope === 'annual' ? <th scope="col">{t.inputLevel}</th> : <th scope="col">{t.cropSeasonHeader}</th>}{metrics.map((metric) => <th className="economic-numeric" scope="col" key={metric}><span>{seasonalLabel(metric, language)}</span><small>{unit(metric)}</small></th>)}</tr></thead>
          {scenario4Markets.map((market) => {
            const marketRows = rows.filter((row) => row.market.id === market.id)
            return <tbody className={market.id === 'middlemen' ? 'economic-baseline' : 'economic-scenario-group'} key={market.id}>
            <tr className="economic-group-heading"><th scope="rowgroup" colSpan={metrics.length + 1}><span>{t.marketLabel(market.id)}{market.id === 'middlemen' ? ` · ${comparisonText.referenceSetup}` : ''}</span></th></tr>
            {marketRows.map(({ inputLevel, variant, season }) => {
              const referenceVariant = scenario4Variant(variants, 'middlemen', inputLevel)
              return <tr key={`${market.id}-${inputLevel}-${season ?? 'annual'}`}>
              {scope === 'annual' ? <td>{t.inputLabel(inputLevel)}</td> : <th scope="row">{season === null ? t.annualAverage : modelSeasonsMapText.cropSeason(season, language)} · {t.inputLabel(inputLevel)}</th>}
              {metrics.map((metric) => {
                const value = valueFor(variant, metric, season)
                const baseline = referenceVariant ? valueFor(referenceVariant, metric, season) : null
                const change = compareMetric(value, baseline, metric, language, unit(metric))
                const neutral = value === null || baseline === null || Math.abs(value - baseline) < 0.000001
                const above = !neutral && ((value! > baseline!) === (preferredDirection(metric) === 'higher'))
                const tone = neutral ? '' : above ? 'above' : 'below'
                const showChange = market.id !== 'middlemen' && referenceVariant !== undefined
                return <td className={`economic-numeric${showChange && tone ? ` economic-comparison-value ${tone}` : ''}`} key={metric}><span className="economic-metric-display"><span>{format(value, metric)}</span>{showChange && <small className={`economic-comparison-change${tone ? ` ${tone}` : ''}`}>({change})</small>}</span></td>
              })}
            </tr>})}
          </tbody>
          })}
        </table>
      </div></div>
      <div className="economic-income-legend" role="group" aria-label={comparisonText.comparisonLegend}><strong>{comparisonText.changeFromReference}</strong><span><i className="economic-legend-swatch above" aria-hidden="true" />{comparisonText.favorable}</span><span><i className="economic-legend-swatch below" aria-hidden="true" />{comparisonText.unfavorable}</span></div>
      <section className="economic-cards" aria-label={tableCaption}>{rows.map(({ market, inputLevel, variant, season }) => {
        const variantYears = analysisYears([variant])
        const periodLabel = scope === 'annual' ? `${t.annualAverage} ${variantYears[0] ?? ''}–${variantYears.at(-1) ?? ''}` : `${modelSeasonsMapText.cropSeason(season!, language)} · ${variantYears[0] ?? ''}–${variantYears.at(-1) ?? ''}`
        const referenceVariant = scenario4Variant(variants, 'middlemen', inputLevel)
        return <article className="economic-card" key={`${market.id}-${inputLevel}-${season ?? 'annual'}`}>
          <header><h2><span>{t.marketLabel(market.id)}{market.id === 'middlemen' ? ` · ${comparisonText.referenceSetup}` : ''}</span>{scope === 'season' && <span>{periodLabel}</span>}</h2><p className="economic-card-period">{t.inputLabel(inputLevel)} · {periodLabel}</p></header>
          <dl className="economic-card-values">{metrics.map((metric) => {
            const value = valueFor(variant, metric, season)
            const baseline = referenceVariant ? valueFor(referenceVariant, metric, season) : null
            const change = compareMetric(value, baseline, metric, language, unit(metric))
            const neutral = value === null || baseline === null || Math.abs(value - baseline) < 0.000001
            const above = !neutral && ((value! > baseline!) === (preferredDirection(metric) === 'higher'))
            const tone = neutral ? '' : above ? 'above' : 'below'
            const showChange = market.id !== 'middlemen' && referenceVariant !== undefined
            return <div className={metric === 'income' ? 'economic-card-income' : undefined} key={metric}><dt>{seasonalLabel(metric, language)}</dt><dd><strong>{format(value, metric)}</strong><span>{unit(metric)}</span>{showChange && <small className={`economic-comparison-change${tone ? ` ${tone}` : ''}`}>({change})</small>}</dd></div>
          })}</dl>
        </article>
      })}</section>
    </>}
  </div>
}
