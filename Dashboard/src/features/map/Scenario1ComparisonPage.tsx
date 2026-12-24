import { summaryMetricsFor } from './comparisonSummary'
import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, LabelList, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import ChartInfo from '../../components/ChartInfo'
import ChartUnitLabel from '../../components/ChartUnitLabel'
import EmphasizedNumbers from '../../components/EmphasizedNumbers'
import ChartSeriesLegend from '../../components/ChartSeriesLegend'
import ScenarioAbbreviations from '../../components/ScenarioAbbreviations'
import { mobileScenarioLabel } from '../../components/mobileScenarioLabel'
import { BAR_CURSOR, CHART_TICK, LINE_CURSOR, SCENARIO_COLORS } from '../../components/chartStyles'
import { yearTicks } from '../../utils/yearTicks'
import { zeroBasedAxisScale } from '../../utils/zeroBasedAxisScale'
import type { Language } from '../../i18n'
import { useMapFile } from './useMapFile'
import type { MapCurrency } from './mapTypes'
import { modelSeasonsMapText } from './modelSeasonsMapText'
import type { ModelSeasonsAnalysisMetric, ModelSeasonsProvince, ModelSeasonsProvinceData } from './modelSeasonsMapData'
import { modelSeasonsProvinceInfo } from './modelSeasonsMapData'
import { scenario1FacetsForVariant, type Scenario1WeatherId } from './scenario1ConfigurationFacets'
import { analysisMean, analysisMeanByVariant, analysisRecords, analysisSeasons, analysisYears, preferredDirection, scenario1AnalysisCategories, summarizeScenario1Comparisons } from './scenario1Analysis'
import { scenario1DataText } from './scenario1DataText'
import { seasonalChartTitle, seasonalLabel, seasonalNumber, seasonalUnit, seasonalPrecision } from '../../shared/seasonalFormatting'
import '../../styles/economic-comparison.css'
import '../../styles/analysis-view.css'
import '../../styles/scenario1-data.css'

type Scope = 'annual' | 'season'
type SeasonView = 'seasons' | 'trend'
const provinces = Object.keys(modelSeasonsProvinceInfo) as ModelSeasonsProvince[]
const scenarioGroupColors = { bau: SCENARIO_COLORS.bau, calendarShift: SCENARIO_COLORS.oneMha } as const
const scenarioGroupOrder = ['bau', 'calendarShift']

export default function Scenario1ComparisonPage({ language }: { language: Language }) {
  const t = scenario1DataText(language)
  const [province, setProvince] = useState<ModelSeasonsProvince>(provinces[0] ?? 'an-giang')
  const [category, setCategory] = useState<(typeof scenario1AnalysisCategories)[number]['id']>('economy')
  const [scope, setScope] = useState<Scope>('annual')
  const [seasonView, setSeasonView] = useState<SeasonView>('seasons')
  const [harvest, setHarvest] = useState(1)
  const [weatherId, setWeatherId] = useState<Scenario1WeatherId>('baseline')
  const files = Object.fromEntries(provinces.map((key) => [key, modelSeasonsProvinceInfo[key].file])) as Record<ModelSeasonsProvince, string>
  const anGiang = useMapFile<ModelSeasonsProvinceData>(files['an-giang'])
  const dongThap = useMapFile<ModelSeasonsProvinceData>(files['dong-thap'])
  const vinhLong = useMapFile<ModelSeasonsProvinceData>(files['vinh-long'])
  const currency = useMapFile<MapCurrency>('currency.json')
  const selected = { 'an-giang': anGiang, 'dong-thap': dongThap, 'vinh-long': vinhLong }[province]
  const variants = selected.data?.variants.filter((variant) => variant.scenarioId === 'scenario-1') ?? []
  const years = analysisYears(variants)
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
  const seasons = analysisSeasons(comparisonVariants)
  const selectedHarvest = seasons.includes(harvest) ? harvest : seasons[0] ?? harvest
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
  const chartView = scope === 'annual' ? 'annual' : seasonView
  const valueFor = (variant: (typeof variants)[number], metric: ModelSeasonsAnalysisMetric) => scope === 'annual'
    ? analysisMeanByVariant(variant, metric, scope)
    : seasonView === 'seasons'
      ? analysisMean(analysisRecords(variant).filter((record) => record.season > 0), metric)
      : analysisMean(analysisRecords(variant, selectedHarvest), metric)
  const valueForSeason = (variant: (typeof variants)[number], metric: ModelSeasonsAnalysisMetric, harvest: number) =>
    analysisMean(analysisRecords(variant, harvest), metric)
  const valueForYear = (variant: (typeof variants)[number], metric: ModelSeasonsAnalysisMetric, year: number) =>
    analysisMean(analysisRecords(variant, selectedHarvest, year), metric)
  const summaryCounts = summarizeScenario1Comparisons(selectedCategory.metrics.map((metric) => ({
    value: adaptation ? valueFor(adaptation, metric) : null,
    baseline: baseline ? valueFor(baseline, metric) : null,
    preferred: preferredDirection(metric),
  })))
  const summaryMetrics = summaryMetricsFor(1, category).map((metric) => ({
    label: seasonalLabel(metric, language),
    metric,
    adaptation: adaptation ? valueFor(adaptation, metric) : null,
    baseline: baseline ? valueFor(baseline, metric) : null,
  })).map((item) => ({ ...item, adaptation: item.adaptation === null ? null : item.adaptation * factor(item.metric), baseline: item.baseline === null ? null : item.baseline * factor(item.metric) }))
  const provinceLabel = modelSeasonsMapText.province(province, language)
  const weatherDescription = selectedWeatherId === 'elNino2027' ? t.elNinoWeatherCondition : weatherConditionLabel(selectedWeatherId).toLocaleLowerCase(language)
  const summaryContext = language === 'vi'
    ? scope === 'annual'
      ? `Trung bình giai đoạn ${years[0] ?? ''}–${years.at(-1) ?? ''} tại ${provinceLabel}, trong điều kiện ${weatherDescription}`
      : seasonView === 'seasons'
        ? `Trung bình giai đoạn ${years[0] ?? ''}–${years.at(-1) ?? ''} theo từng vụ tại ${provinceLabel}, trong điều kiện ${weatherDescription}`
        : `Mùa vụ ${modelSeasonsMapText.cropSeason(selectedHarvest, language)}, giai đoạn ${years[0] ?? ''}–${years.at(-1) ?? ''} tại ${provinceLabel}, trong điều kiện ${weatherDescription}`
    : scope === 'annual'
      ? `Average for ${years[0] ?? ''}–${years.at(-1) ?? ''} in ${provinceLabel}, under ${weatherConditionLabel(selectedWeatherId)}`
      : seasonView === 'seasons'
        ? `Average by crop season for ${years[0] ?? ''}–${years.at(-1) ?? ''} in ${provinceLabel} under ${weatherConditionLabel(selectedWeatherId)}`
        : `${modelSeasonsMapText.cropSeason(selectedHarvest, language)}, ${years[0] ?? ''}–${years.at(-1) ?? ''} in ${provinceLabel} under ${weatherConditionLabel(selectedWeatherId)}`
  const summary = summaryCounts.total
    ? t.comparisonSummary(category, summaryCounts, summaryMetrics, summaryContext, t.calendarShiftScenarioGroup, t.bauScenarioGroup, selectedWeatherId)
    : t.noComparison
  return <div className="economic-comparison-page page-shell" id="scenario-1-data-comparison">
    <section className="intro" aria-labelledby="scenario1-comparison-title">
      <h1 id="scenario1-comparison-title">{t.comparisonTitle}</h1>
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
      <section className="scenario1-province-selector" aria-labelledby="scenario1-province-title">
        <h2 className="filter-group-title" id="scenario1-province-title">{t.provinceScope}</h2>
        <div className="scenario1-province-tabs" role="group" aria-labelledby="scenario1-province-title">
          {provinces.map((item) => <button type="button" key={item} aria-pressed={province === item} onClick={() => setProvince(item)}>{modelSeasonsMapText.province(item, language)}</button>)}
        </div>
      </section>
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
      <section className="comparison-filters" aria-label={t.filters}>
        <h2 className="filter-group-title">{t.filters}</h2>
        <fieldset><legend>{t.weatherCondition}</legend><select className="comparison-select" value={selectedWeatherId} onChange={(event) => setWeatherId(event.target.value as Scenario1WeatherId)}>{weatherConditions.map((condition) => <option key={condition} value={condition}>{weatherConditionLabel(condition)}</option>)}</select></fieldset>
        {scope === 'season' && seasonView === 'trend' && <fieldset><legend>{t.cropSeasonHeader}</legend><select className="comparison-select" value={selectedHarvest} onChange={(event) => setHarvest(Number(event.target.value))}>{seasons.map((item) => <option key={item} value={item}>{modelSeasonsMapText.cropSeason(item, language)}</option>)}</select></fieldset>}
      </section>
      {error ? <div className="comparison-no-data" role="alert"><p>{t.error}</p><button type="button" className="primary-button" onClick={retry}>{t.retry}</button></div> : loading ? <p className="scenario1-loading" role="status">{t.loading}</p> : comparisonVariants.length === 0 ? <p className="comparison-no-data">{t.empty}</p> : <div id="scenario1-category-panel" role="tabpanel" aria-labelledby={`scenario1-category-tab-${selectedCategory.id}`} tabIndex={0}>
        <aside className="comparison-summary" aria-labelledby="scenario1-comparison-summary-title">
          <h2 id="scenario1-comparison-summary-title">{t.summary}</h2>
          <p><EmphasizedNumbers text={summary} emphasisTerms={[t.calendarShiftScenarioGroup, t.bauScenarioGroup]} /></p>
        </aside>
        <div className="comparison-grid">{selectedCategory.metrics.map((metric) => {
          const plotNumber = new Intl.NumberFormat(language, { maximumFractionDigits: seasonalPrecision(metric) })
          const label = seasonalLabel(metric, language)
          const title = seasonalChartTitle(metric, language, years, chartView, modelSeasonsMapText.cropSeason(selectedHarvest, language))
          const points = comparisonVariants.map((variant) => {
            const groupId = scenario1FacetsForVariant(variant.variantId).groupId
            const color = scenarioGroupColors[groupId as keyof typeof scenarioGroupColors] ?? '#6575a8'
            return { variant, label: scenarioGroupLabel(groupId), value: valueFor(variant, metric), color }
          })
          type AnnualChartPoint = typeof points[number] & { plottedValue: number | null }
          type SeasonalChartPoint = {
            label: string
            harvest: number
            bauValue: number | null
            adaptationValue: number | null
            bauPlottedValue: number | null
            adaptationPlottedValue: number | null
          }
          type TrendChartPoint = {
            label: string
            year: number
            bauValue: number | null
            adaptationValue: number | null
            bauPlottedValue: number | null
            adaptationPlottedValue: number | null
          }
          const annualChartPoints: AnnualChartPoint[] = chartView !== 'annual' ? [] : points.map((point) => ({
            ...point,
            plottedValue: point.value === null ? null : point.value * plotFactor(metric),
          }))
          const seasonalChartPoints: SeasonalChartPoint[] = chartView !== 'seasons' ? [] : seasons.map((harvest) => {
              const bauValue = baseline ? valueForSeason(baseline, metric, harvest) : null
              const adaptationValue = adaptation ? valueForSeason(adaptation, metric, harvest) : null
              return {
                label: modelSeasonsMapText.cropSeason(harvest, language),
                harvest,
                bauValue,
                adaptationValue,
                bauPlottedValue: bauValue === null ? null : bauValue * plotFactor(metric),
                adaptationPlottedValue: adaptationValue === null ? null : adaptationValue * plotFactor(metric),
              }
            })
          const barValues = scope === 'annual'
            ? annualChartPoints.map((point) => point.plottedValue)
            : seasonalChartPoints.flatMap((point) => [point.bauPlottedValue, point.adaptationPlottedValue])
          const barScale = barValues.some((value) => value !== null && value < 0) ? zeroBasedAxisScale(barValues) : undefined
          const spreadSeasonBars = chartView === 'seasons'
          const trendChartPoints: TrendChartPoint[] = chartView !== 'trend' ? [] : years.map((itemYear) => {
              const bauValue = baseline ? valueForYear(baseline, metric, itemYear) : null
              const adaptationValue = adaptation ? valueForYear(adaptation, metric, itemYear) : null
              return {
                label: String(itemYear),
                year: itemYear,
                bauValue,
                adaptationValue,
                bauPlottedValue: bauValue === null ? null : bauValue * plotFactor(metric),
                adaptationPlottedValue: adaptationValue === null ? null : adaptationValue * plotFactor(metric),
              }
            })
          return <article className="comparison-chart-card scenario1-comparison-card" key={metric} aria-labelledby={`scenario1-comparison-${metric}`}>
            <header><h2 id={`scenario1-comparison-${metric}`}>{title}</h2></header>
            <div className="comparison-plot" role="group" aria-label={`${title} · ${plotUnit(metric)}`}>
              <ChartUnitLabel unit={plotUnit(metric)} language={language} />
              <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 600, height: 280 }}>
                {chartView === 'trend' ? <LineChart<TrendChartPoint> data={trendChartPoints} accessibilityLayer margin={{ top: 28, right: 20, bottom: 24, left: 0 }}>
                  <CartesianGrid vertical={false} stroke="#b5c2aa" />
                  <XAxis dataKey="year" ticks={yearTicks(years[0] ?? 0, years.at(-1) ?? 0, 600, 80)} tick={CHART_TICK} tickLine={false} axisLine={{ stroke: '#819275' }} label={{ value: t.selectedYear, position: 'insideBottom', offset: -18, fill: CHART_TICK.fill, fontSize: CHART_TICK.fontSize, fontWeight: CHART_TICK.fontWeight }} />
                  <YAxis width={68} tickFormatter={(value) => plotNumber.format(Number(value))} axisLine={false} tickLine={false} tick={CHART_TICK} />
                  <Tooltip isAnimationActive={false} cursor={LINE_CURSOR} content={(props) => <ChartInfo {...props} yearLabel={language === 'vi' ? 'Năm' : 'Year'} format={(value) => plotNumber.format(value)} unit={plotUnit(metric)} language={language} />} />
                  <Line dataKey="bauPlottedValue" name={scenarioGroupLabel('bau')} stroke={scenarioGroupColors.bau} strokeWidth={3} dot={{ r: 3 }} activeDot={{ r: 5 }} connectNulls={false} isAnimationActive={false} />
                  <Line dataKey="adaptationPlottedValue" name={scenarioGroupLabel('calendarShift')} stroke={scenarioGroupColors.calendarShift} strokeWidth={3} dot={{ r: 3 }} activeDot={{ r: 5 }} connectNulls={false} isAnimationActive={false} />
                </LineChart> : <BarChart<AnnualChartPoint | SeasonalChartPoint> data={scope === 'annual' ? annualChartPoints : seasonalChartPoints} accessibilityLayer margin={{ top: 28, right: 20, bottom: 24, left: 0 }} barCategoryGap={spreadSeasonBars ? '8%' : '30%'} barGap={spreadSeasonBars ? 20 : 4}>
                  <CartesianGrid vertical={false} stroke="#b5c2aa" />
                  <XAxis dataKey="label" axisLine={{ stroke: '#819275' }} tickLine={false} tick={(props) => {
                    const label = String(props.payload?.value ?? '')
                    const mobileLabel = mobileScenarioLabel(label)
                    return <text x={props.x} y={props.y} fill={CHART_TICK.fill} fontSize={CHART_TICK.fontSize} fontWeight={CHART_TICK.fontWeight} textAnchor="middle">
                      <tspan className="scenario1-chart-tick-desktop">{label}</tspan>
                      <tspan className="scenario1-chart-tick-mobile">{mobileLabel}</tspan>
                    </text>
                  }} tickMargin={12} interval={0} height={48} />
                  <YAxis width={68} domain={barScale?.domain} ticks={barScale?.ticks} tickFormatter={(value) => plotNumber.format(Number(value))} axisLine={false} tickLine={false} tick={CHART_TICK} />
                  {barScale && <ReferenceLine y={0} stroke="#30472d" strokeWidth={2} />}
                  <Tooltip isAnimationActive={false} cursor={BAR_CURSOR} content={(props) => <ChartInfo {...props} format={(value) => plotNumber.format(value)} unit={plotUnit(metric)} language={language} />} />
                  {scope === 'annual'
                    ? <Bar dataKey="plottedValue" name={label} maxBarSize={84} radius={[4, 4, 0, 0]} isAnimationActive={false}>
                      {annualChartPoints.map((point) => <Cell key={point.variant.variantId} fill={point.color} />)}
                      <LabelList dataKey="plottedValue" position="top" formatter={(value) => value === null ? '' : plotNumber.format(Number(value))} style={{ fontFamily: 'inherit', fontSize: 'var(--chart-axis-size)', fontWeight: 700, fill: '#30472d' }} />
                    </Bar>
                    : <>
                      <Bar dataKey="bauPlottedValue" name={scenarioGroupLabel('bau')} fill={scenarioGroupColors.bau} maxBarSize={84} radius={[4, 4, 0, 0]} isAnimationActive={false}><LabelList dataKey="bauPlottedValue" position="top" formatter={(value) => value === null ? '' : plotNumber.format(Number(value))} style={{ fontFamily: 'inherit', fontSize: 'var(--chart-axis-size)', fontWeight: 700, fill: '#30472d' }} /></Bar>
                      <Bar dataKey="adaptationPlottedValue" name={scenarioGroupLabel('calendarShift')} fill={scenarioGroupColors.calendarShift} maxBarSize={84} radius={[4, 4, 0, 0]} isAnimationActive={false}><LabelList dataKey="adaptationPlottedValue" position="top" formatter={(value) => value === null ? '' : plotNumber.format(Number(value))} style={{ fontFamily: 'inherit', fontSize: 'var(--chart-axis-size)', fontWeight: 700, fill: '#30472d' }} /></Bar>
                    </>}
                </BarChart>}
              </ResponsiveContainer>
            </div>
            <ChartSeriesLegend language={language} legendTitle={language === 'vi' ? 'Chú giải:' : 'Legend:'} label={language === 'vi' ? 'Mô hình' : 'Model'} items={scope === 'annual'
              ? points.map((point) => ({ key: point.variant.variantId, label: point.label, color: point.color, kind: 'bar' as const }))
              : [{ key: 'bau', label: scenarioGroupLabel('bau'), color: scenarioGroupColors.bau, kind: 'bar' as const }, { key: 'calendarShift', label: scenarioGroupLabel('calendarShift'), color: scenarioGroupColors.calendarShift, kind: 'bar' as const }]} />
            {scope === 'annual' && <dl className="comparison-values">{points.map((point) => {
              const value = point.value === null ? null : point.value * factor(metric)
              return <div key={point.variant.variantId}>
                <dt><span className="comparison-swatch" style={{ backgroundColor: point.color }} aria-hidden="true" /><ScenarioAbbreviations text={point.label} language={language} /></dt>
                <dd>{value === null ? <span>—</span> : <><strong>{['income', 'straw', 'cost'].includes(metric) ? seasonalNumber(value, metric, language) : plotNumber.format(value)}</strong>{' '}<span>{unit(metric)}</span></>}</dd>
              </div>
            })}</dl>}
          </article>
        })}</div>
      </div>}
      </section>
  </div>
}
