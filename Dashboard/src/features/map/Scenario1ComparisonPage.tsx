import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import ChartInfo from '../../components/ChartInfo'
import ChartUnitLabel from '../../components/ChartUnitLabel'
import EmphasizedNumbers from '../../components/EmphasizedNumbers'
import { CHART_TICK, SCENARIO_COLORS } from '../../components/chartStyles'
import type { Language } from '../../i18n'
import { useMapFile } from './useMapFile'
import type { MapCurrency } from './mapTypes'
import { modelSeasonsMapText } from './modelSeasonsMapText'
import type { ModelSeasonsAnalysisMetric, ModelSeasonsProvince, ModelSeasonsProvinceData } from './modelSeasonsMapData'
import { modelSeasonsProvinceInfo } from './modelSeasonsMapData'
import { scenario1FacetsForVariant, type Scenario1WeatherId } from './scenario1ConfigurationFacets'
import { analysisMean, analysisMeanByVariant, analysisRecords, analysisSeasons, analysisYears, preferredDirection, scenario1AnalysisCategories, summarizeScenario1Comparisons } from './scenario1Analysis'
import { scenario1DataText } from './scenario1DataText'
import { seasonalLabel, seasonalUnit } from '../economics/seasonalFormatting'
import '../../styles/economic-comparison.css'
import '../../styles/analysis-view.css'
import '../../styles/scenario1-data.css'

type Scope = 'annual' | 'season'
const provinces = Object.keys(modelSeasonsProvinceInfo) as ModelSeasonsProvince[]
const scenarioGroupColors = { bau: SCENARIO_COLORS.bau, calendarShift: SCENARIO_COLORS.oneMha } as const
const scenarioGroupOrder = ['bau', 'calendarShift']

export default function Scenario1ComparisonPage({ language }: { language: Language }) {
  const t = scenario1DataText(language)
  const [province, setProvince] = useState<ModelSeasonsProvince>('dong-thap')
  const [category, setCategory] = useState<(typeof scenario1AnalysisCategories)[number]['id']>('economy')
  const [scope, setScope] = useState<Scope>('annual')
  const [year, setYear] = useState(2029)
  const [season, setSeason] = useState(1)
  const [weatherId, setWeatherId] = useState<Scenario1WeatherId>('baseline')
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
  const categoryLabels = { economy: t.economyCategory, resources: t.resourcesCategory, environment: t.environmentCategory }
  const selectedCategory = scenario1AnalysisCategories.find((item) => item.id === category) ?? scenario1AnalysisCategories[0]
  const weatherConditions = [...new Set(variants.map((variant) => scenario1FacetsForVariant(variant.variantId).weatherId))]
  const selectedWeatherId = weatherConditions.includes(weatherId) ? weatherId : weatherConditions[0] ?? weatherId
  const comparisonVariants = variants.filter((variant) => scenario1FacetsForVariant(variant.variantId).weatherId === selectedWeatherId).sort((left, right) => {
    const leftGroup = scenario1FacetsForVariant(left.variantId).groupId
    const rightGroup = scenario1FacetsForVariant(right.variantId).groupId
    const leftOrder = scenarioGroupOrder.indexOf(leftGroup)
    const rightOrder = scenarioGroupOrder.indexOf(rightGroup)
    return (leftOrder < 0 ? scenarioGroupOrder.length : leftOrder) - (rightOrder < 0 ? scenarioGroupOrder.length : rightOrder)
  })
  const scenarioGroupLabel = (groupId: string) => groupId === 'bau'
    ? t.bauScenarioGroup
    : groupId === 'calendarShift'
      ? t.calendarShiftScenarioGroup
      : modelSeasonsMapText.variant(groupId, language)
  const baseline = comparisonVariants.find((variant) => scenario1FacetsForVariant(variant.variantId).groupId === 'bau')
  const adaptation = comparisonVariants.find((variant) => scenario1FacetsForVariant(variant.variantId).groupId === 'calendarShift')
  const weatherConditionLabel = (weatherId: Scenario1WeatherId) => {
    if (weatherId === 'baseline') return t.baselineWeatherCondition
    if (weatherId === 'elNino2027') return t.elNinoWeatherCondition
    return t.otherWeatherCondition
  }
  const loading = !anGiang.data || !dongThap.data || !vinhLong.data || !currency.data
  const error = anGiang.error || dongThap.error || vinhLong.error || currency.error
  const retry = () => { anGiang.retry(); dongThap.retry(); vinhLong.retry(); currency.retry() }
  const factor = (metric: ModelSeasonsAnalysisMetric) => language === 'vi' && ['income', 'straw', 'cost'].includes(metric) ? currency.data?.vndPerUsd ?? 0 : 1
  const plotFactor = (metric: ModelSeasonsAnalysisMetric) => factor(metric) / (language === 'vi' && ['income', 'straw', 'cost'].includes(metric) ? 1_000_000 : 1)
  const unit = (metric: ModelSeasonsAnalysisMetric) => seasonalUnit(metric, language)
  const plotUnit = (metric: ModelSeasonsAnalysisMetric) => language === 'vi' && ['income', 'straw', 'cost'].includes(metric) ? 'triệu VNĐ/ha' : unit(metric)
  const plotNumber = new Intl.NumberFormat(language, { maximumFractionDigits: 2 })
  const valueFor = (variant: (typeof variants)[number], metric: ModelSeasonsAnalysisMetric) => scope === 'annual'
    ? analysisMeanByVariant(variant, metric, scope)
    : analysisMean(analysisRecords(variant, selectedSeason, selectedYear), metric)
  const summaryCounts = summarizeScenario1Comparisons(selectedCategory.metrics.map((metric) => ({
    value: adaptation ? valueFor(adaptation, metric) : null,
    baseline: baseline ? valueFor(baseline, metric) : null,
    preferred: preferredDirection(metric),
  })))
  const summaryMetrics = selectedCategory.metrics.map((metric) => ({
    label: seasonalLabel(metric, language),
    metric,
    adaptation: adaptation ? valueFor(adaptation, metric) : null,
    baseline: baseline ? valueFor(baseline, metric) : null,
  })).map((item) => ({ ...item, adaptation: item.adaptation === null ? null : item.adaptation * factor(item.metric), baseline: item.baseline === null ? null : item.baseline * factor(item.metric) }))
  const provinceLabel = modelSeasonsMapText.province(province, language)
  const summaryContext = language === 'vi'
    ? scope === 'annual'
      ? `Trung bình giai đoạn ${years[0] ?? ''}–${years.at(-1) ?? ''} tại ${provinceLabel}, trong điều kiện ${weatherConditionLabel(selectedWeatherId).toLocaleLowerCase(language)}`
      : `Năm ${selectedYear}, lượt thu hoạch ${selectedSeason} tại ${provinceLabel}, trong điều kiện ${weatherConditionLabel(selectedWeatherId).toLocaleLowerCase(language)}`
    : scope === 'annual'
      ? `Average for ${years[0] ?? ''}–${years.at(-1) ?? ''} in ${provinceLabel}, under ${weatherConditionLabel(selectedWeatherId)}`
      : `Year ${selectedYear}, harvest ${selectedSeason}, in ${provinceLabel} under ${weatherConditionLabel(selectedWeatherId)}`
  const summary = summaryCounts.total
    ? t.comparisonSummary(category, summaryCounts, summaryMetrics, summaryContext, t.calendarShiftScenarioGroup, t.bauScenarioGroup)
    : t.noComparison
  const loadingLabel = scope === 'annual'
    ? `${t.annualAverage} · ${years[0] ?? ''}–${years.at(-1) ?? ''}`
    : `${t.harvestShort(selectedSeason)} · ${selectedYear}`

  return <div className="economic-comparison-page page-shell" id="scenario-1-data-comparison">
    <section className="intro" aria-labelledby="scenario1-comparison-title">
      <h1 id="scenario1-comparison-title">{t.comparisonTitle}</h1>
      <p className="page-description">{t.description} · {years[0] ?? ''}–{years.at(-1) ?? ''}</p>
    </section>
      <div className="analysis-view-switch" role="group" aria-label={t.analysisScope}>
        <h2 className="filter-group-title">{t.analysisScope}</h2>
        <button type="button" title={t.annualAverage} aria-pressed={scope === 'annual'} onClick={() => setScope('annual')}>{t.annualAverage}</button>
        <button type="button" title={t.bySeason} aria-pressed={scope === 'season'} onClick={() => setScope('season')}>{t.bySeason}</button>
      </div>
      <section className="comparison-filters" aria-label={t.filters}>
        <h2 className="filter-group-title">{t.filters}</h2>
        <fieldset><legend>{t.weatherCondition}</legend><select className="comparison-select" value={selectedWeatherId} onChange={(event) => setWeatherId(event.target.value as Scenario1WeatherId)}>{weatherConditions.map((condition) => <option key={condition} value={condition}>{weatherConditionLabel(condition)}</option>)}</select></fieldset>
        {scope === 'season' && <>
          <fieldset><legend>{t.selectedYear}</legend><select className="comparison-select" value={selectedYear} onChange={(event) => setYear(Number(event.target.value))}>{years.map((item) => <option key={item} value={item}>{item}</option>)}</select></fieldset>
          <fieldset><legend>{t.harvest}</legend><select className="comparison-select" value={selectedSeason} onChange={(event) => setSeason(Number(event.target.value))}>{seasons.map((item) => <option key={item} value={item}>{t.harvestShort(item)}</option>)}</select></fieldset>
        </>}
      </section>
      <div className="scenario1-province-tabs" role="group" aria-label={t.province}>
        {provinces.map((item) => <button type="button" key={item} aria-pressed={province === item} onClick={() => setProvince(item)}>{modelSeasonsMapText.province(item, language)}</button>)}
      </div>
      <section className="scenario1-province-content" aria-label={modelSeasonsMapText.province(province, language)}>
      <div className="scenario1-category-tabs" role="tablist" aria-label={t.metricCategory}>
        {scenario1AnalysisCategories.map((item, index) => <button
          type="button"
          role="tab"
          id={`scenario1-category-tab-${item.id}`}
          key={item.id}
          aria-selected={category === item.id}
          aria-controls="scenario1-category-panel"
          tabIndex={category === item.id ? 0 : -1}
          onClick={() => setCategory(item.id)}
          onKeyDown={(event) => {
            const nextIndex = event.key === 'ArrowRight' ? (index + 1) % scenario1AnalysisCategories.length
              : event.key === 'ArrowLeft' ? (index - 1 + scenario1AnalysisCategories.length) % scenario1AnalysisCategories.length
                : event.key === 'Home' ? 0
                  : event.key === 'End' ? scenario1AnalysisCategories.length - 1
                    : -1
            if (nextIndex < 0) return
            event.preventDefault()
            const nextCategory = scenario1AnalysisCategories[nextIndex]
            setCategory(nextCategory.id)
            event.currentTarget.parentElement?.querySelector<HTMLButtonElement>(`#scenario1-category-tab-${nextCategory.id}`)?.focus()
          }}
        >{categoryLabels[item.id]}</button>)}
      </div>
      {error ? <div className="comparison-no-data" role="alert"><p>{t.error}</p><button type="button" className="primary-button" onClick={retry}>{t.retry}</button></div> : loading ? <p className="scenario1-loading" role="status">{t.loading}</p> : comparisonVariants.length === 0 ? <p className="comparison-no-data">{t.empty}</p> : <div id="scenario1-category-panel" role="tabpanel" aria-labelledby={`scenario1-category-tab-${selectedCategory.id}`} tabIndex={0}>
        <aside className="comparison-summary" aria-labelledby="scenario1-comparison-summary-title">
          <h2 id="scenario1-comparison-summary-title">{t.summary}</h2>
          <p><EmphasizedNumbers text={summary} /></p>
        </aside>
        <div className="comparison-grid">{selectedCategory.metrics.map((metric) => {
          const label = seasonalLabel(metric, language)
          const points = comparisonVariants.map((variant) => {
            const groupId = scenario1FacetsForVariant(variant.variantId).groupId
            const color = scenarioGroupColors[groupId as keyof typeof scenarioGroupColors] ?? '#6575a8'
            return { variant, label: scenarioGroupLabel(groupId), value: valueFor(variant, metric), color }
          })
          const chartPoints = points.map((point) => ({ ...point, plottedValue: point.value === null ? null : point.value * plotFactor(metric) }))
          return <article className="comparison-chart-card scenario1-comparison-card" key={metric} aria-labelledby={`scenario1-comparison-${metric}`}>
            <header><h2 id={`scenario1-comparison-${metric}`}>{label} · {loadingLabel} · {weatherConditionLabel(selectedWeatherId)}</h2></header>
            <div className="comparison-plot" role="group" aria-label={`${label} · ${loadingLabel} · ${weatherConditionLabel(selectedWeatherId)} · ${plotUnit(metric)}`}>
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
          </article>
        })}</div>
      </div>}
      </section>
  </div>
}
