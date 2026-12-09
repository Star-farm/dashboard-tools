import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, LabelList, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import ChartInfo from '../../components/ChartInfo'
import ChartSeriesLegend from '../../components/ChartSeriesLegend'
import ChartUnitLabel from '../../components/ChartUnitLabel'
import EmphasizedNumbers from '../../components/EmphasizedNumbers'
import { CHART_TICK, SCENARIO_COLORS } from '../../components/chartStyles'
import { yearTicks } from '../../utils/yearTicks'
import type { Language } from '../../i18n'
import { useMapFile } from './useMapFile'
import type { MapCurrency } from './mapTypes'
import { modelSeasonsMapText } from './modelSeasonsMapText'
import type { ModelSeasonsAnalysisMetric, ModelSeasonsProvinceData } from './modelSeasonsMapData'
import { modelSeasonsProvinceInfo } from './modelSeasonsMapData'
import { mobileScenarioLabel } from '../../components/mobileScenarioLabel'
import { analysisMean, analysisMeanByVariant, analysisRecords, analysisSeasons, analysisYears, preferredDirection, scenario1AnalysisCategories, summarizeScenario1Comparisons } from './scenario1Analysis'
import { scenario2DataText } from './scenario2DataText'
import { seasonalChartUnit, seasonalLabel } from '../economics/seasonalFormatting'
import '../../styles/economic-comparison.css'
import '../../styles/analysis-view.css'
import '../../styles/scenario1-data.css'
import '../../styles/scenario2-data.css'

type Scope = 'annual' | 'season'
type SeasonView = 'seasons' | 'trend'
const categories = scenario1AnalysisCategories
const scenarioColors = { bau: SCENARIO_COLORS.bau, adaptation: SCENARIO_COLORS.oneMha } as const

export default function Scenario2ComparisonPage({ language }: { language: Language }) {
  const t = scenario2DataText(language)
  const [category, setCategory] = useState<(typeof categories)[number]['id']>('economy')
  const [scope, setScope] = useState<Scope>('annual')
  const [seasonView, setSeasonView] = useState<SeasonView>('seasons')
  const [harvest, setHarvest] = useState(1)
  const data = useMapFile<ModelSeasonsProvinceData>(modelSeasonsProvinceInfo['dong-thap'].file)
  const currency = useMapFile<MapCurrency>('currency.json')
  const variants = data.data?.variants.filter((variant) => variant.scenarioId === 'scenario-2') ?? []
  const baseline = variants.find((variant) => variant.variantId === 'BAU_Preventive-Baseline_Weather-Standard')
  const adaptation = variants.find((variant) => variant.variantId === 'Sust_1M5R_Adaptive-Baseline_Weather-Standard')
  const years = analysisYears(variants)
  const seasons = analysisSeasons(variants)
  const selectedHarvest = seasons.includes(harvest) ? harvest : seasons[0] ?? harvest
  const selectedCategory = categories.find((item) => item.id === category) ?? categories[0]
  const loading = !data.data || !currency.data
  const error = data.error || currency.error
  const retry = () => { data.retry(); currency.retry() }
  const factor = (metric: ModelSeasonsAnalysisMetric) => language === 'vi' && ['income', 'straw', 'cost'].includes(metric) ? currency.data?.vndPerUsd ?? 1 : 1
  const plotFactor = (metric: ModelSeasonsAnalysisMetric) => factor(metric) / (language === 'vi' && ['income', 'straw', 'cost'].includes(metric) ? 1_000_000 : 1)
  const plotUnit = (metric: ModelSeasonsAnalysisMetric) => seasonalChartUnit(metric, language)
  const valueForAnnual = (variant: NonNullable<typeof baseline>, metric: ModelSeasonsAnalysisMetric) => analysisMeanByVariant(variant, metric, 'annual')
  const valueForSeason = (variant: NonNullable<typeof baseline>, metric: ModelSeasonsAnalysisMetric, season: number) => analysisMean(analysisRecords(variant, season), metric)
  const valueForYear = (variant: NonNullable<typeof baseline>, metric: ModelSeasonsAnalysisMetric, year: number) => analysisMean(analysisRecords(variant, selectedHarvest, year), metric)
  const valueForSummary = (variant: NonNullable<typeof baseline>, metric: ModelSeasonsAnalysisMetric) => scope === 'annual'
    ? valueForAnnual(variant, metric)
    : seasonView === 'seasons'
      ? analysisMean(analysisRecords(variant).filter((record) => record.season > 0), metric)
      : analysisMean(analysisRecords(variant, selectedHarvest), metric)
  const categoryLabel = (id: (typeof categories)[number]['id']) => id === 'economy' ? t.economyCategory : id === 'resources' ? t.resourcesCategory : t.environmentCategory
  const summaryCounts = summarizeScenario1Comparisons(selectedCategory.metrics.map((metric) => ({
    value: adaptation ? valueForSummary(adaptation, metric) : null,
    baseline: baseline ? valueForSummary(baseline, metric) : null,
    preferred: preferredDirection(metric),
  })))
  const summaryMetrics = selectedCategory.metrics.map((metric) => ({
    label: seasonalLabel(metric, language),
    metric,
    adaptation: adaptation ? valueForSummary(adaptation, metric) : null,
    baseline: baseline ? valueForSummary(baseline, metric) : null,
  })).map((item) => ({ ...item, adaptation: item.adaptation === null ? null : item.adaptation * factor(item.metric), baseline: item.baseline === null ? null : item.baseline * factor(item.metric) }))
  const summaryContext = language === 'vi'
    ? scope === 'annual'
      ? `Trung bình giai đoạn ${years[0] ?? ''}–${years.at(-1) ?? ''} tại ${t.dongThap}, trong điều kiện ${t.baselineWeatherCondition.toLocaleLowerCase(language)}`
      : seasonView === 'seasons'
        ? `Trung bình theo từng vụ giai đoạn ${years[0] ?? ''}–${years.at(-1) ?? ''} tại ${t.dongThap}, trong điều kiện ${t.baselineWeatherCondition.toLocaleLowerCase(language)}`
        : `${modelSeasonsMapText.cropSeason(selectedHarvest, language)}, giai đoạn ${years[0] ?? ''}–${years.at(-1) ?? ''} tại ${t.dongThap}, trong điều kiện ${t.baselineWeatherCondition.toLocaleLowerCase(language)}`
    : scope === 'annual'
      ? `Average for ${years[0] ?? ''}–${years.at(-1) ?? ''} in ${t.dongThap}, under ${t.baselineWeatherCondition.toLocaleLowerCase(language)}`
      : seasonView === 'seasons'
        ? `Average by crop season for ${years[0] ?? ''}–${years.at(-1) ?? ''} in ${t.dongThap}, under ${t.baselineWeatherCondition.toLocaleLowerCase(language)}`
        : `${modelSeasonsMapText.cropSeason(selectedHarvest, language)}, ${years[0] ?? ''}–${years.at(-1) ?? ''} in ${t.dongThap}, under ${t.baselineWeatherCondition.toLocaleLowerCase(language)}`
  const summary = summaryCounts.total
    ? t.comparisonSummary(selectedCategory.id, summaryCounts, summaryMetrics, summaryContext, t.adaptationScenarioGroup, t.bauScenarioGroup)
    : t.noComparison
  const titleFor = (metric: ModelSeasonsAnalysisMetric) => {
    const label = seasonalLabel(metric, language)
    return scope === 'annual'
      ? language === 'vi' ? `${label} trung bình` : `${label} average`
      : seasonView === 'seasons'
        ? language === 'vi' ? `${label} theo từng vụ, trung bình` : `${label} by crop season, averaged`
        : language === 'vi' ? `${label} qua các năm · ${modelSeasonsMapText.cropSeason(selectedHarvest, language)}` : `${label} across years · ${modelSeasonsMapText.cropSeason(selectedHarvest, language)}`
  }
  const toPlotted = (value: number | null, metric: ModelSeasonsAnalysisMetric) => value === null ? null : value * plotFactor(metric)

  return <div className="economics-page page-shell scenario1-comparison-page" id="scenario-2-data-comparison">
    <section className="intro" aria-labelledby="scenario2-comparison-title">
      <h1 id="scenario2-comparison-title">{t.comparisonTitle}</h1>
      <p className="page-description">{t.description}</p>
    </section>
    <div className="analysis-view-switch" role="group" aria-label={t.analysisScope}>
      <h2 className="filter-group-title">{t.analysisScope}</h2>
      <button type="button" title={t.annualAverage} aria-pressed={scope === 'annual'} onClick={() => setScope('annual')}>{t.annualAverage}</button>
      <button type="button" title={t.bySeason} aria-pressed={scope === 'season'} onClick={() => setScope('season')}>{t.bySeason}</button>
    </div>
    {scope === 'season' && <div className="analysis-view-switch" role="group" aria-label={t.seasonView}>
      <h2 className="filter-group-title">{t.seasonView}</h2>
      <button type="button" aria-pressed={seasonView === 'seasons'} onClick={() => setSeasonView('seasons')}>{t.betweenSeasons}</button>
      <button type="button" aria-pressed={seasonView === 'trend'} onClick={() => setSeasonView('trend')}>{t.acrossYears}</button>
    </div>}
    {scope === 'season' && seasonView === 'trend' && <section className="comparison-filters" aria-label={t.filters}>
      <fieldset><legend>{t.cropSeasonHeader}</legend><select className="comparison-select" value={selectedHarvest} onChange={(event) => setHarvest(Number(event.target.value))}>{seasons.map((item) => <option key={item} value={item}>{modelSeasonsMapText.cropSeason(item, language)}</option>)}</select></fieldset>
    </section>}
    <div className="scenario1-category-tabs" role="tablist" aria-label={t.metricCategory}>
      {categories.map((item, index) => <button type="button" role="tab" id={`scenario2-category-tab-${item.id}`} key={item.id} aria-selected={category === item.id} aria-controls="scenario2-category-panel" tabIndex={category === item.id ? 0 : -1} onClick={() => setCategory(item.id)} onKeyDown={(event) => {
        const nextIndex = event.key === 'ArrowRight' ? (index + 1) % categories.length : event.key === 'ArrowLeft' ? (index - 1 + categories.length) % categories.length : event.key === 'Home' ? 0 : event.key === 'End' ? categories.length - 1 : -1
        if (nextIndex < 0) return
        event.preventDefault()
        const nextCategory = categories[nextIndex]
        setCategory(nextCategory.id)
        event.currentTarget.parentElement?.querySelector<HTMLButtonElement>(`#scenario2-category-tab-${nextCategory.id}`)?.focus()
      }}>{categoryLabel(item.id)}</button>)}
    </div>
    {error ? <div className="comparison-no-data" role="alert"><p>{t.error}</p><button type="button" className="primary-button" onClick={retry}>{t.retry}</button></div> : loading ? <p className="scenario1-loading" role="status">{t.loading}</p> : !baseline || !adaptation ? <p className="comparison-no-data">{t.empty}</p> : <div id="scenario2-category-panel" role="tabpanel" aria-labelledby={`scenario2-category-tab-${selectedCategory.id}`} tabIndex={0}>
      <aside className="comparison-summary" aria-labelledby="scenario2-comparison-summary-title">
        <h2 id="scenario2-comparison-summary-title">{t.summary}</h2>
        <p><EmphasizedNumbers text={summary} emphasisTerms={[t.adaptationScenarioGroup, t.bauScenarioGroup]} /></p>
      </aside>
      <div className="comparison-grid">{selectedCategory.metrics.map((metric) => {
        const isVietnameseCurrency = language === 'vi' && ['income', 'straw', 'cost'].includes(metric)
        const plotNumber = new Intl.NumberFormat(language, { maximumFractionDigits: 2 })
        const amountNumber = new Intl.NumberFormat(language, { maximumFractionDigits: isVietnameseCurrency ? 0 : 2 })
        const annualData = [
          {
            label: t.bauScenarioGroup,
            bauValue: valueForAnnual(baseline, metric),
            adaptationValue: null,
            bauPlottedValue: toPlotted(valueForAnnual(baseline, metric), metric),
            adaptationPlottedValue: null,
          },
          {
            label: t.adaptationScenarioGroup,
            bauValue: null,
            adaptationValue: valueForAnnual(adaptation, metric),
            bauPlottedValue: null,
            adaptationPlottedValue: toPlotted(valueForAnnual(adaptation, metric), metric),
          },
        ]
        const seasonData = seasons.map((season) => ({
          label: modelSeasonsMapText.cropSeason(season, language),
          season,
          bauValue: valueForSeason(baseline, metric, season),
          adaptationValue: valueForSeason(adaptation, metric, season),
          bauPlottedValue: toPlotted(valueForSeason(baseline, metric, season), metric),
          adaptationPlottedValue: toPlotted(valueForSeason(adaptation, metric, season), metric),
        }))
        const trendData = years.map((year) => ({
          year,
          bauPlottedValue: toPlotted(valueForYear(baseline, metric, year), metric),
          adaptationPlottedValue: toPlotted(valueForYear(adaptation, metric, year), metric),
        }))
        const chartData: { label: string; bauPlottedValue: number | null; adaptationPlottedValue: number | null }[] = scope === 'annual' ? annualData : seasonData
        const title = titleFor(metric)
        return <article className="comparison-chart-card scenario1-comparison-card" key={metric} aria-labelledby={`scenario2-comparison-${metric}`}>
          <header><h2 id={`scenario2-comparison-${metric}`}>{title}</h2></header>
          <div className="comparison-plot" role="group" aria-label={`${title} · ${plotUnit(metric)}`}>
            <ChartUnitLabel unit={plotUnit(metric)} language={language} />
            <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 600, height: 280 }}>
              {scope === 'season' && seasonView === 'trend' ? <LineChart data={trendData} accessibilityLayer margin={{ top: 28, right: 20, bottom: 24, left: 0 }}>
                <CartesianGrid vertical={false} stroke="#b5c2aa" />
                <XAxis dataKey="year" ticks={yearTicks(years[0] ?? 0, years.at(-1) ?? 0, 600, 80)} tick={CHART_TICK} tickLine={false} axisLine={{ stroke: '#819275' }} label={{ value: t.selectedYear, position: 'insideBottom', offset: -18, fill: CHART_TICK.fill, fontSize: CHART_TICK.fontSize, fontWeight: CHART_TICK.fontWeight }} />
                <YAxis width={68} tickFormatter={(value) => plotNumber.format(Number(value))} axisLine={false} tickLine={false} tick={CHART_TICK} />
                <Tooltip isAnimationActive={false} cursor={{ stroke: '#829074', strokeDasharray: '3 3' }} content={(props) => <ChartInfo {...props} yearLabel={t.selectedYear} format={(value) => plotNumber.format(value)} unit={plotUnit(metric)} language={language} />} />
                <Line dataKey="bauPlottedValue" name={t.bauScenarioGroup} stroke={scenarioColors.bau} strokeWidth={3} dot={{ r: 3 }} activeDot={{ r: 5 }} connectNulls={false} isAnimationActive={false} />
                <Line dataKey="adaptationPlottedValue" name={t.adaptationScenarioGroup} stroke={scenarioColors.adaptation} strokeWidth={3} dot={{ r: 3 }} activeDot={{ r: 5 }} connectNulls={false} isAnimationActive={false} />
              </LineChart> : <BarChart data={chartData} accessibilityLayer margin={{ top: 28, right: 20, bottom: 24, left: 0 }} barCategoryGap="30%">
                <CartesianGrid vertical={false} stroke="#b5c2aa" />
                <XAxis dataKey="label" axisLine={{ stroke: '#819275' }} tickLine={false} tick={scope === 'annual' ? (props) => <g transform={`translate(${props.x},${props.y})`}><text dy="0.71em" textAnchor="middle" fill={CHART_TICK.fill} fontSize={CHART_TICK.fontSize} fontWeight={CHART_TICK.fontWeight} className="scenario2-annual-tick-desktop">{props.payload.value}</text><text dy="0.71em" textAnchor="middle" fill={CHART_TICK.fill} fontSize={CHART_TICK.fontSize} fontWeight={CHART_TICK.fontWeight} className="scenario2-annual-tick-mobile">{mobileScenarioLabel(String(props.payload.value))}</text></g> : CHART_TICK} interval={0} height={48} />
                <YAxis width={68} tickFormatter={(value) => plotNumber.format(Number(value))} axisLine={false} tickLine={false} tick={CHART_TICK} />
                <Tooltip isAnimationActive={false} cursor={{ fill: '#254f3d0a' }} content={(props) => <ChartInfo {...props} format={(value) => plotNumber.format(value)} unit={plotUnit(metric)} language={language} />} />
                <Bar dataKey="bauPlottedValue" name={t.bauScenarioGroup} stackId={scope === 'annual' ? 'scenario' : undefined} fill={scenarioColors.bau} maxBarSize={84} radius={[4, 4, 0, 0]} isAnimationActive={false}>
                  <LabelList dataKey="bauPlottedValue" position="top" formatter={(value) => value === null ? '' : plotNumber.format(Number(value))} style={{ fontFamily: 'inherit', fontSize: 'var(--chart-axis-size)', fontWeight: 700, fill: '#30472d' }} />
                </Bar>
                <Bar dataKey="adaptationPlottedValue" name={t.adaptationScenarioGroup} stackId={scope === 'annual' ? 'scenario' : undefined} fill={scenarioColors.adaptation} maxBarSize={84} radius={[4, 4, 0, 0]} isAnimationActive={false}>
                  <LabelList dataKey="adaptationPlottedValue" position="top" formatter={(value) => value === null ? '' : plotNumber.format(Number(value))} style={{ fontFamily: 'inherit', fontSize: 'var(--chart-axis-size)', fontWeight: 700, fill: '#30472d' }} />
                </Bar>
              </BarChart>}
            </ResponsiveContainer>
          </div>
          <ChartSeriesLegend language={language} legendTitle={language === 'vi' ? 'Chú giải:' : 'Legend:'} label={language === 'vi' ? 'Mô hình' : 'Model'} items={[
            { key: 'bau', label: t.bauScenarioGroup, color: scenarioColors.bau, kind: scope === 'season' && seasonView === 'trend' ? 'line' : 'bar' },
            { key: 'adaptation', label: t.adaptationScenarioGroup, color: scenarioColors.adaptation, kind: scope === 'season' && seasonView === 'trend' ? 'line' : 'bar' },
          ]} />
          {scope === 'annual' && <dl className="comparison-values">{[
            { key: 'bau', label: t.bauScenarioGroup, value: annualData[0].bauValue, color: scenarioColors.bau },
            { key: 'adaptation', label: t.adaptationScenarioGroup, value: annualData[1].adaptationValue, color: scenarioColors.adaptation },
          ].map((item) => {
            const value = item.value === null ? null : item.value * factor(metric)
            return <div key={item.key}><dt><span className="comparison-swatch" style={{ backgroundColor: item.color }} aria-hidden="true" />{item.label}</dt><dd>{value === null ? <span>—</span> : <><strong>{amountNumber.format(value)}</strong> <span>{language === 'vi' && ['income', 'straw', 'cost'].includes(metric) ? 'VNĐ/ha' : plotUnit(metric)}</span></>}</dd></div>
          })}</dl>}
        </article>
      })}</div>
    </div>}
  </div>
}
