import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import ChartInfo from '../../components/ChartInfo'
import ChartUnitLabel from '../../components/ChartUnitLabel'
import { CHART_TICK } from '../../components/chartStyles'
import type { Language } from '../../i18n'
import { useMapFile } from './useMapFile'
import type { MapCurrency } from './mapTypes'
import { modelSeasonsMapText } from './modelSeasonsMapText'
import type { ModelSeasonsAnalysisMetric, ModelSeasonsProvince, ModelSeasonsProvinceData } from './modelSeasonsMapData'
import { modelSeasonsProvinceInfo } from './modelSeasonsMapData'
import { analysisMean, analysisMeanByVariant, analysisRecords, analysisSeasons, analysisYears, insightText, preferredDirection, scenario1AnalysisCategories } from './scenario1Analysis'
import { scenario1DataText } from './scenario1DataText'
import { seasonalLabel, seasonalNumber, seasonalUnit } from '../economics/seasonalFormatting'
import '../../styles/economic-comparison.css'
import '../../styles/scenario1-data.css'

type Scope = 'annual' | 'season'
const provinces = Object.keys(modelSeasonsProvinceInfo) as ModelSeasonsProvince[]
const seriesColors = ['#277a76', '#b57a1b', '#3868a8', '#8d5b9f', '#8c6240', '#b24c64', '#5c784b', '#6575a8', '#aa7f35', '#4e817d', '#a35e94', '#68747b', '#c26937', '#7796a1', '#8c8a4b', '#725b80']
const defaultReference = 'BAU_ElNino_Base-Baseline_Weather-Standard'

export default function Scenario1ComparisonPage({ language }: { language: Language }) {
  const t = scenario1DataText(language)
  const [province, setProvince] = useState<ModelSeasonsProvince>('dong-thap')
  const [category, setCategory] = useState<(typeof scenario1AnalysisCategories)[number]['id']>('economy')
  const [scope, setScope] = useState<Scope>('annual')
  const [year, setYear] = useState(2029)
  const [season, setSeason] = useState(1)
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
  const selectedSeason = seasons.includes(season) ? season : seasons[0] ?? season
  const selectedCategory = scenario1AnalysisCategories.find((item) => item.id === category) ?? scenario1AnalysisCategories[0]
  const categoryLabels = { economy: t.economyCategory, resources: t.resourcesCategory, environment: t.environmentCategory }
  const reference = variants.find((variant) => variant.variantId === referenceId) ?? variants.find((variant) => variant.variantId === defaultReference) ?? variants[0]
  const referenceLabel = reference ? modelSeasonsMapText.variant(reference.variantId, language) : ''
  const loading = !anGiang.data || !dongThap.data || !vinhLong.data || !currency.data
  const error = anGiang.error || dongThap.error || vinhLong.error || currency.error
  const retry = () => { anGiang.retry(); dongThap.retry(); vinhLong.retry(); currency.retry() }
  const factor = (metric: ModelSeasonsAnalysisMetric) => language === 'vi' && ['income', 'straw', 'cost'].includes(metric) ? currency.data?.vndPerUsd ?? 0 : 1
  const plotFactor = (metric: ModelSeasonsAnalysisMetric) => factor(metric) / (language === 'vi' && ['income', 'straw', 'cost'].includes(metric) ? 1_000_000 : 1)
  const unit = (metric: ModelSeasonsAnalysisMetric) => seasonalUnit(metric, language)
  const plotUnit = (metric: ModelSeasonsAnalysisMetric) => language === 'vi' && ['income', 'straw', 'cost'].includes(metric) ? 'triệu VNĐ/ha' : unit(metric)
  const plotNumber = new Intl.NumberFormat(language, { maximumFractionDigits: 2 })
  const format = (value: number | null, metric: ModelSeasonsAnalysisMetric) => value === null ? '—' : seasonalNumber(value * factor(metric), metric, language)
  const valueFor = (variant: (typeof variants)[number], metric: ModelSeasonsAnalysisMetric) => scope === 'annual'
    ? analysisMeanByVariant(variant, metric, scope)
    : analysisMean(analysisRecords(variant, selectedSeason, selectedYear), metric)
  const loadingLabel = scope === 'annual'
    ? `${t.annualAverage} · ${years[0] ?? ''}–${years.at(-1) ?? ''}`
    : `${t.harvestShort(selectedSeason)} · ${selectedYear}`

  return <div className="economic-comparison-page page-shell" id="scenario-1-data-comparison">
    <section className="intro" aria-labelledby="scenario1-comparison-title">
      <h1 id="scenario1-comparison-title">{t.comparisonTitle}</h1>
      <p className="page-description">{t.description} · {years[0] ?? ''}–{years.at(-1) ?? ''}</p>
    </section>
      <section className="comparison-filters" aria-label={t.filters}>
        <h2 className="filter-group-title">{t.filters}</h2>
        <fieldset><legend>{t.province}</legend><select className="comparison-select" value={province} onChange={(event) => setProvince(event.target.value as ModelSeasonsProvince)}>{provinces.map((item) => <option key={item} value={item}>{modelSeasonsMapText.province(item, language)}</option>)}</select></fieldset>
        <fieldset><legend>{t.metricCategory}</legend><select className="comparison-select" value={category} onChange={(event) => setCategory(event.target.value as typeof category)}>{scenario1AnalysisCategories.map((item) => <option key={item.id} value={item.id}>{categoryLabels[item.id]}</option>)}</select></fieldset>
        <fieldset><legend>{t.analysisScope}</legend><select className="comparison-select" value={scope} onChange={(event) => setScope(event.target.value as Scope)}><option value="annual">{t.annualAverage}</option><option value="season">{t.bySeason}</option></select></fieldset>
        {scope === 'season' && <>
          <fieldset><legend>{t.selectedYear}</legend><select className="comparison-select" value={selectedYear} onChange={(event) => setYear(Number(event.target.value))}>{years.map((item) => <option key={item} value={item}>{item}</option>)}</select></fieldset>
          <fieldset><legend>{t.harvest}</legend><select className="comparison-select" value={selectedSeason} onChange={(event) => setSeason(Number(event.target.value))}>{seasons.map((item) => <option key={item} value={item}>{t.harvestShort(item)}</option>)}</select></fieldset>
        </>}
        <fieldset><legend>{t.referenceSetup}</legend><select className="comparison-select" value={reference?.variantId ?? ''} onChange={(event) => setReferenceId(event.target.value)}>{variants.map((variant) => <option key={variant.variantId} value={variant.variantId}>{modelSeasonsMapText.variant(variant.variantId, language)}</option>)}</select></fieldset>
      </section>
      <aside className="comparison-summary" aria-labelledby="scenario1-comparison-summary-title">
        <h2 id="scenario1-comparison-summary-title">{t.changeFromReference}</h2>
        <p>{categoryLabels[selectedCategory.id]} · {loadingLabel} · {t.referenceSetup}: {referenceLabel}</p>
      </aside>
      {error ? <div className="comparison-no-data" role="alert"><p>{t.error}</p><button type="button" className="primary-button" onClick={retry}>{t.retry}</button></div> : loading ? <p className="scenario1-loading" role="status">{t.loading}</p> : variants.length === 0 ? <p className="comparison-no-data">{t.empty}</p> : <div className="comparison-grid">
        {selectedCategory.metrics.map((metric) => {
          const label = seasonalLabel(metric, language)
          const comparison = variants.filter((variant) => variant.variantId !== reference?.variantId).map((variant) => ({ value: valueFor(variant, metric), baseline: reference ? valueFor(reference, metric) : null }))
          const insight = reference ? insightText(comparison, preferredDirection(metric), language, label, referenceLabel, metric) : t.noComparison
          const points = variants.map((variant, index) => ({ variant, label: modelSeasonsMapText.variant(variant.variantId, language), value: valueFor(variant, metric), color: seriesColors[index % seriesColors.length] }))
          const chartPoints = points.map((point) => ({ ...point, plottedValue: point.value === null ? null : point.value * plotFactor(metric) }))
          return <article className="comparison-chart-card scenario1-comparison-card" key={metric} aria-labelledby={`scenario1-comparison-${metric}`}>
            <header><h2 id={`scenario1-comparison-${metric}`}>{label} · {loadingLabel}</h2></header>
            <div className="comparison-plot" role="group" aria-label={`${label} · ${loadingLabel} · ${plotUnit(metric)}`}>
              <ChartUnitLabel unit={plotUnit(metric)} language={language} />
              <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 600, height: 280 }}>
                <BarChart data={chartPoints} accessibilityLayer margin={{ top: 28, right: 20, bottom: 24, left: 0 }} barCategoryGap="30%">
                  <CartesianGrid vertical={false} stroke="#b5c2aa" />
                  <XAxis dataKey="label" axisLine={{ stroke: '#819275' }} tickLine={false} tick={CHART_TICK} tickMargin={12} interval={0} height={48} />
                  <YAxis width={68} tickFormatter={(value) => plotNumber.format(Number(value))} axisLine={false} tickLine={false} tick={CHART_TICK} />
                  <Tooltip isAnimationActive={false} cursor={{ fill: '#254f3d0a' }} content={(props) => <ChartInfo {...props} format={(value) => plotNumber.format(value)} unit={plotUnit(metric)} language={language} />} />
                  <Bar dataKey="plottedValue" name={label} maxBarSize={84} radius={[4, 4, 0, 0]} isAnimationActive={false}>
                    {chartPoints.map((point) => <Cell key={point.variant.variantId} fill={point.color} />)}
                    <LabelList dataKey="plottedValue" position="top" formatter={(value) => value === null ? '' : plotNumber.format(Number(value))} style={{ fontFamily: 'inherit', fontSize: 'var(--chart-axis-size)', fontWeight: 700, fill: '#30472d' }} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="scenario1-comparison-legend" role="group" aria-label={t.comparisonLegend}>
              {points.map((point) => <span key={point.variant.variantId}><i style={{ backgroundColor: point.color }} aria-hidden="true" />{point.label}</span>)}
            </div>
            <aside className="scenario1-chart-insight" aria-label={`${t.chartInsight} · ${label}`}><h3>{t.chartInsight}</h3><p>{insight}</p></aside>
            <dl className="comparison-values scenario1-comparison-values">{points.map((point) => <div key={point.variant.variantId}>
              <dt><i style={{ backgroundColor: point.color }} aria-hidden="true" />{point.label}</dt>
              <dd><strong>{format(point.value, metric)}</strong><span>{unit(metric)}</span>{point.variant.variantId !== reference?.variantId && <small>{insightText([{ value: point.value, baseline: reference ? valueFor(reference, metric) : null }], preferredDirection(metric), language, label, referenceLabel, metric)}</small>}</dd>
            </div>)}</dl>
          </article>
        })}
      </div>}
  </div>
}
