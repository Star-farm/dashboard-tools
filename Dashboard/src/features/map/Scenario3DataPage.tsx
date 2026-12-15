import { Fragment, useState } from 'react'
import type { Language } from '../../i18n'
import { useMapFile } from './useMapFile'
import type { MapCurrency } from './mapTypes'
import { modelSeasonsMapText } from './modelSeasonsMapText'
import type { ModelSeasonsAnalysisMetric, ModelSeasonsProvinceData } from './modelSeasonsMapData'
import { modelSeasonsProvinceInfo } from './modelSeasonsMapData'
import { analysisMeanByVariant, analysisSeasons, analysisYears, compareMetric, scenario1AnalysisCategories } from './scenario1Analysis'
import { scenario3DataText } from './scenario3DataText'
import { scenario3Provinces, scenario3Systems, scenario3Variant, scenario3Variants, scenario3Weather } from './scenario3Configuration'
import { seasonalLabel, seasonalNumber, seasonalUnit } from '../../shared/seasonalFormatting'
import '../../styles/economic-comparison.css'
import '../../styles/economics.css'
import '../../styles/analysis-view.css'
import '../../styles/scenario1-data.css'

type Scope = 'annual' | 'season'
export default function Scenario3DataPage({ language }: { language: Language }) {
  const t = scenario3DataText(language)
  const [province, setProvince] = useState<(typeof scenario3Provinces)[number]>(scenario3Provinces[0])
  const [scope, setScope] = useState<Scope>('annual')
  const data = useMapFile<ModelSeasonsProvinceData>(modelSeasonsProvinceInfo[province].file)
  const currency = useMapFile<MapCurrency>('currency.json')
  const variants = scenario3Variants(data.data)
  const seasons = analysisSeasons(variants)
  const years = analysisYears(variants)
  const metrics = scenario1AnalysisCategories.flatMap(({ metrics: items }) => items)
  const selectedVariants = scenario3Systems.flatMap((system) => scenario3Weather.map((weather) => ({ system: system.id, weather, variant: scenario3Variant(variants, system.id, weather) }))).filter((item): item is typeof item & { variant: NonNullable<typeof item.variant> } => Boolean(item.variant))
  const loading = !data.data || !currency.data
  const error = data.error || currency.error
  const format = (value: number | null, metric: ModelSeasonsAnalysisMetric) => {
    if (value === null) return '—'
    const factor = language === 'vi' && ['income', 'straw', 'cost'].includes(metric) ? currency.data?.vndPerUsd ?? 1 : 1
    return seasonalNumber(value * factor, metric, language)
  }
  const unit = (metric: ModelSeasonsAnalysisMetric) => seasonalUnit(metric, language)
  const valueFor = (variant: NonNullable<typeof selectedVariants[number]['variant']>, metric: ModelSeasonsAnalysisMetric, season: number | null) =>
    season === null ? analysisMeanByVariant(variant, metric, 'annual') : analysisMeanByVariant(variant, metric, 'season', undefined)
  const valuesFor = (variant: NonNullable<typeof selectedVariants[number]['variant']>, metric: ModelSeasonsAnalysisMetric, season: number | null) => {
    if (season === null) return valueFor(variant, metric, null)
    const record = variant.analysisRecords.filter((item) => item.season === season)
    const measures = record.map((item) => item.metrics[metric]).filter((item) => item?.value !== null && item?.value !== undefined && item.count > 0)
    const count = measures.reduce((total, item) => total + item.count, 0)
    return count ? measures.reduce((total, item) => total + item.value! * item.count, 0) / count : null
  }
  const comparisonTone = (value: number | null, reference: number | null, metric: ModelSeasonsAnalysisMetric) => {
    if (value === null || reference === null || value === reference) return ''
    const favorable = (value > reference) === !['cost', 'labor', 'water', 'fertilizer', 'pesticides', 'methane', 'intensity'].includes(metric)
    return favorable ? 'above' : 'below'
  }
  const tableCaption = `${modelSeasonsMapText.province(province, language)} · ${scope === 'annual' ? `${t.annualAverage} ${years[0] ?? ''}–${years.at(-1) ?? ''}` : t.bySeason}`
  const categoryLabel = (id: string) => id === 'economy' ? t.economyCategory : id === 'resources' ? t.resourcesCategory : t.environmentCategory
  return <div className="economics-page page-shell" id="scenario-3-data-overview">
    <section className="intro" aria-labelledby="scenario3-overview-title"><h1 id="scenario3-overview-title">{t.informationTitle}</h1><p className="page-description">{t.description}</p></section>
    <div className="analysis-view-switch" role="group" aria-label={t.analysisScope}><h2 className="filter-group-title">{t.analysisScope}</h2><button type="button" aria-pressed={scope === 'annual'} onClick={() => setScope('annual')}>{t.annualAverage}</button><button type="button" aria-pressed={scope === 'season'} onClick={() => setScope('season')}>{t.bySeason}</button></div>
    <section className="scenario1-province-selector" aria-labelledby="scenario3-province-title"><h2 className="filter-group-title" id="scenario3-province-title">{t.provinceScope}</h2><div className="scenario1-province-tabs" role="group" aria-labelledby="scenario3-province-title">{scenario3Provinces.map((item) => <button type="button" key={item} aria-pressed={province === item} onClick={() => setProvince(item)}>{modelSeasonsMapText.province(item, language)}</button>)}</div></section>
    <div className="economic-results-toolbar"><p role="status"><strong>{selectedVariants.length}</strong> {t.configurations}</p></div>
    {error ? <div className="economic-empty" role="alert"><h2>{t.error}</h2><button type="button" className="primary-button" onClick={() => { data.retry(); currency.retry() }}>{t.retry}</button></div> : loading ? <p className="scenario1-loading" role="status">{t.loading}</p> : !selectedVariants.length ? <div className="economic-empty"><h2>{t.empty}</h2></div> : <>
      <div className="economic-pivot"><div className="economic-table-region scenario1-overview-region" role="region" aria-label={t.tableCaption} tabIndex={0}><div className="scenario1-overview-caption">{tableCaption}</div>
        <table className={`economic-table economic-overview-table scenario1-overview-table${scope === 'season' ? ' scenario1-season-table' : ''}`}><caption className="sr-only">{tableCaption}</caption>
          <colgroup><col className="scenario1-group-column" />{metrics.map((metric) => <col key={metric} />)}</colgroup>
          <thead><tr className="economic-column-groups"><th scope="colgroup" colSpan={scope === 'annual' ? 1 : 1}>{t.scenarioTableGroup}</th>{scenario1AnalysisCategories.map((group) => <th key={group.id} scope="colgroup" colSpan={group.metrics.length}>{categoryLabel(group.id)}</th>)}</tr>
            <tr><th scope="col">{scope === 'annual' ? t.weather : t.cropSeasonHeader}</th>{metrics.map((metric) => <th className="economic-numeric" scope="col" key={metric}><span>{seasonalLabel(metric, language)}</span><small>{unit(metric)}</small></th>)}</tr></thead>
          {scenario3Systems.map(({ id }) => {
            return <tbody className={id === 'continuousRice2S' ? 'economic-baseline' : 'economic-scenario-group'} key={id}>
              <tr className="economic-group-heading"><th scope="rowgroup" colSpan={metrics.length + 1}><span className="scenario3-pivot-group-title">{t.systemLabel(id)}{id === 'continuousRice2S' ? ` · ${t.referenceSetup}` : ''}</span></th></tr>
              {scenario3Weather.map((weather) => {
                const variant = scenario3Variant(variants, id, weather)
                if (!variant) return null
                return <Fragment key={weather}>
                  {scope === 'season' && <tr className="scenario1-weather-subgroup"><th colSpan={metrics.length + 1}><span>{t.weatherLabel(weather)}</span></th></tr>}
                  {(scope === 'annual' ? [null] : seasons).map((season) => <tr key={season ?? 'annual'}>
                    <th scope="row">{season === null ? t.weatherLabel(weather) : modelSeasonsMapText.cropSeason(season, language)}</th>
                    {metrics.map((metric) => {
                      const value = valuesFor(variant, metric, season)
                      const referenceVariant = id === 'continuousRice2S' ? null : scenario3Variant(variants, 'continuousRice2S', weather)
                      const reference = referenceVariant ? valuesFor(referenceVariant, metric, season) : null
                      const tone = comparisonTone(value, reference, metric)
                      return <td className={`economic-numeric${tone ? ` economic-comparison-value ${tone}` : ''}`} key={metric}><span className="economic-metric-display"><span>{format(value, metric)}</span>{referenceVariant && <small className="economic-comparison-change">({compareMetric(value, reference, metric, language, unit(metric))})</small>}</span></td>
                    })}
                  </tr>)}
                </Fragment>
              })}
            </tbody>
          })}
        </table>
      </div></div>
      <div className="economic-income-legend" role="group" aria-label={t.comparisonLegend}><strong>{t.changeFromReference}</strong><span><i className="economic-legend-swatch above" aria-hidden="true" />{t.favorable}</span><span><i className="economic-legend-swatch below" aria-hidden="true" />{t.unfavorable}</span></div>
      <section className="economic-cards" aria-label={tableCaption}>{selectedVariants.flatMap(({ system, weather, variant }) => (scope === 'annual' ? [null] : seasons).map((season) => {
        const referenceVariant = system === 'continuousRice2S' ? null : scenario3Variant(variants, 'continuousRice2S', weather)
        const periodLabel = scope === 'annual'
          ? `${t.annualAverage} ${years[0] ?? ''}–${years.at(-1) ?? ''}`
          : modelSeasonsMapText.cropSeason(season!, language)
        return <article className="economic-card" key={`${system}-${weather}-${season ?? 'annual'}`}>
          <header><h2><span>{t.systemLabel(system)}</span>{scope === 'season' && <span>{periodLabel}</span>}</h2>{scope === 'annual' && <p className="economic-card-period">{periodLabel}</p>}</header>
          <dl className="economic-card-facets"><div><dt>{t.weather}</dt><dd>{t.weatherLabel(weather)}</dd></div></dl>
          <dl className="economic-card-values">{metrics.map((metric) => {
            const value = valuesFor(variant, metric, season)
            const reference = referenceVariant ? valuesFor(referenceVariant, metric, season) : null
            const tone = comparisonTone(value, reference, metric)
            return <div className={metric === 'income' ? 'economic-card-income' : undefined} key={metric}>
            <dt>{seasonalLabel(metric, language)}</dt>
            <dd><strong>{format(value, metric)}</strong><span>{unit(metric)}</span>{referenceVariant && <small className={`economic-comparison-change${tone ? ` ${tone}` : ''}`}>({compareMetric(value, reference, metric, language, unit(metric))})</small>}</dd>
          </div>})}</dl>
        </article>
      }))}</section>
    </>}
  </div>
}

