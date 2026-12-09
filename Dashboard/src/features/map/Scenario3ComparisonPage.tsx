import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, LabelList, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import ChartInfo from '../../components/ChartInfo'
import ChartSeriesLegend from '../../components/ChartSeriesLegend'
import ChartUnitLabel from '../../components/ChartUnitLabel'
import { mobileScenarioLabel } from '../../components/mobileScenarioLabel'
import EmphasizedNumbers from '../../components/EmphasizedNumbers'
import { CHART_TICK, SCENARIO_COLORS } from '../../components/chartStyles'
import { yearTicks } from '../../utils/yearTicks'
import type { Language } from '../../i18n'
import { useMapFile } from './useMapFile'
import type { MapCurrency } from './mapTypes'
import { modelSeasonsMapText } from './modelSeasonsMapText'
import type { ModelSeasonsAnalysisMetric, ModelSeasonsProvinceData } from './modelSeasonsMapData'
import { modelSeasonsProvinceInfo } from './modelSeasonsMapData'
import { analysisMean, analysisMeanByVariant, analysisRecords, analysisSeasons, analysisYears, compareMetric, preferredDirection, scenario1AnalysisCategories } from './scenario1Analysis'
import { scenario3DataText } from './scenario3DataText'
import { scenario3Provinces, scenario3Systems, scenario3Variant, scenario3Variants, scenario3Weather, type Scenario3WeatherId } from './scenario3Configuration'
import { seasonalChartUnit, seasonalLabel, seasonalNumber, seasonalUnit } from '../economics/seasonalFormatting'
import '../../styles/economic-comparison.css'
import '../../styles/analysis-view.css'
import '../../styles/scenario1-data.css'

type Scope = 'annual' | 'season'
type SeasonView = 'seasons' | 'trend'
const colors = { bau: SCENARIO_COLORS.bau, ricePrawnCoconut: SCENARIO_COLORS.oneMha, riceShrimpPineapple: '#b78343' } as const
export default function Scenario3ComparisonPage({ language }: { language: Language }) {
  const t = scenario3DataText(language)
  const [category, setCategory] = useState<(typeof scenario1AnalysisCategories)[number]['id']>('economy')
  const [province, setProvince] = useState<(typeof scenario3Provinces)[number]>('an-giang')
  const [weather, setWeather] = useState<Scenario3WeatherId>('baseline')
  const [scope, setScope] = useState<Scope>('annual')
  const [seasonView, setSeasonView] = useState<SeasonView>('seasons')
  const [harvest, setHarvest] = useState(1)
  const data = useMapFile<ModelSeasonsProvinceData>(modelSeasonsProvinceInfo[province].file)
  const currency = useMapFile<MapCurrency>('currency.json')
  const variants = scenario3Variants(data.data)
  const years = analysisYears(variants)
  const seasons = analysisSeasons(variants)
  const selectedHarvest = seasons.includes(harvest) ? harvest : seasons[0] ?? harvest
  const systems = scenario3Systems.map(({ id }) => ({ id, variant: scenario3Variant(variants, id, weather) })).filter((item) => item.variant)
  const baseline = scenario3Variant(variants, 'bau', weather)
  const selectedCategory = scenario1AnalysisCategories.find((item) => item.id === category) ?? scenario1AnalysisCategories[0]
  const loading = !data.data || !currency.data
  const error = data.error || currency.error
  const factor = (metric: ModelSeasonsAnalysisMetric) => language === 'vi' && ['income', 'straw', 'cost'].includes(metric) ? currency.data?.vndPerUsd ?? 1 : 1
  const plotFactor = (metric: ModelSeasonsAnalysisMetric) => factor(metric) / (language === 'vi' && ['income', 'straw', 'cost'].includes(metric) ? 1_000_000 : 1)
  const unit = (metric: ModelSeasonsAnalysisMetric) => seasonalUnit(metric, language)
  const plotUnit = (metric: ModelSeasonsAnalysisMetric) => seasonalChartUnit(metric, language)
  const value = (variant: NonNullable<typeof systems[number]['variant']>, metric: ModelSeasonsAnalysisMetric, season: number | null) => season === null
    ? analysisMeanByVariant(variant, metric, 'annual')
    : analysisMean(analysisRecords(variant, season), metric)
  const categoryLabel = (id: string) => id === 'economy' ? t.economyCategory : id === 'resources' ? t.resourcesCategory : t.environmentCategory
  const systemChartLabel = (id: (typeof scenario3Systems)[number]['id']) => id === 'bau'
    ? language === 'vi' ? 'Canh tác như thường lệ' : 'Business as usual'
    : t.systemLabel(id)
  const number = new Intl.NumberFormat(language, { maximumFractionDigits: 2 })
  const valueForSeason = (variant: NonNullable<typeof baseline>, metric: ModelSeasonsAnalysisMetric, season: number) => analysisMean(analysisRecords(variant, season), metric)
  const valueForYear = (variant: NonNullable<typeof baseline>, metric: ModelSeasonsAnalysisMetric, year: number) => analysisMean(analysisRecords(variant, selectedHarvest, year), metric)
  const valueForSummary = (variant: NonNullable<typeof baseline>, metric: ModelSeasonsAnalysisMetric) => scope === 'annual'
    ? value(variant, metric, null)
    : seasonView === 'seasons'
      ? analysisMean(analysisRecords(variant).filter((record) => record.season > 0), metric)
      : analysisMean(analysisRecords(variant, selectedHarvest), metric)
  const summaryContext = language === 'vi'
    ? `${scope === 'annual' ? 'Trung bình năm' : seasonView === 'seasons' ? 'Trung bình theo từng vụ' : `Mùa vụ ${modelSeasonsMapText.cropSeason(selectedHarvest, language)}`} giai đoạn ${years[0] ?? ''}–${years.at(-1) ?? ''} tại ${modelSeasonsMapText.province(province, language)}, trong điều kiện ${t.weatherLabel(weather).toLocaleLowerCase(language)}`
    : `${scope === 'annual' ? 'Annual average' : seasonView === 'seasons' ? 'Average by crop season' : `${modelSeasonsMapText.cropSeason(selectedHarvest, language)} average`} for ${years[0] ?? ''}–${years.at(-1) ?? ''} in ${modelSeasonsMapText.province(province, language)}, under ${t.weatherLabel(weather).toLocaleLowerCase(language)}`
  const summaryComparisons = systems.filter(({ id }) => id !== 'bau').map(({ id, variant }) => {
    const metrics = selectedCategory.metrics.map((metric) => ({
      label: seasonalLabel(metric, language),
      metric,
      value: variant ? valueForSummary(variant, metric) : null,
      baseline: baseline ? valueForSummary(baseline, metric) : null,
    }))
    return { label: systemChartLabel(id), metrics }
  })
  const summary = summaryComparisons.some(({ metrics }) => metrics.some(({ value: current, baseline: reference }) => current !== null && reference !== null))
    ? t.comparisonSummary(selectedCategory.id, summaryComparisons, summaryContext, systemChartLabel('bau'))
    : t.noComparison

  return <div className="economics-page page-shell scenario1-comparison-page" id="scenario-3-data-comparison">
    <section className="intro" aria-labelledby="scenario3-comparison-title"><h1 id="scenario3-comparison-title">{t.comparisonTitle}</h1><p className="page-description">{t.description}</p></section>
    <div className="analysis-view-switch" role="group" aria-label={t.analysisScope}><h2 className="filter-group-title">{t.analysisScope}</h2><button type="button" title={t.annualAverage} aria-pressed={scope === 'annual'} onClick={() => setScope('annual')}>{t.annualAverage}</button><button type="button" title={t.bySeason} aria-pressed={scope === 'season'} onClick={() => setScope('season')}>{t.bySeason}</button></div>
    {scope === 'season' && <div className="analysis-view-switch" role="group" aria-label={t.seasonView}><h2 className="filter-group-title">{t.seasonView}</h2><button type="button" aria-pressed={seasonView === 'seasons'} onClick={() => setSeasonView('seasons')}>{t.betweenSeasons}</button><button type="button" aria-pressed={seasonView === 'trend'} onClick={() => setSeasonView('trend')}>{t.acrossYears}</button></div>}
    <section className="scenario1-province-selector" aria-labelledby="scenario3-province-title"><h2 className="filter-group-title" id="scenario3-province-title">{t.provinceScope}</h2><div className="scenario1-province-tabs" role="group" aria-labelledby="scenario3-province-title">{scenario3Provinces.map((item) => <button type="button" key={item} aria-pressed={province === item} onClick={() => setProvince(item)}>{modelSeasonsMapText.province(item, language)}</button>)}</div></section>
    <div className="scenario1-category-tabs" role="tablist" aria-label={t.metricCategory}>
      {scenario1AnalysisCategories.map((item, index) => <button type="button" role="tab" id={`scenario3-category-tab-${item.id}`} key={item.id} aria-selected={category === item.id} aria-controls="scenario3-category-panel" tabIndex={category === item.id ? 0 : -1} onClick={() => setCategory(item.id)} onKeyDown={(event) => {
        const nextIndex = event.key === 'ArrowRight' ? (index + 1) % scenario1AnalysisCategories.length : event.key === 'ArrowLeft' ? (index - 1 + scenario1AnalysisCategories.length) % scenario1AnalysisCategories.length : event.key === 'Home' ? 0 : event.key === 'End' ? scenario1AnalysisCategories.length - 1 : -1
        if (nextIndex < 0) return
        event.preventDefault()
        const nextCategory = scenario1AnalysisCategories[nextIndex]
        setCategory(nextCategory.id)
        event.currentTarget.parentElement?.querySelector<HTMLButtonElement>(`#scenario3-category-tab-${nextCategory.id}`)?.focus()
      }}>{categoryLabel(item.id)}</button>)}
    </div>
    <section className="comparison-filters" aria-label={t.filters}><h2 className="filter-group-title">{t.filters}</h2>
      {scope === 'season' && seasonView === 'trend' && <fieldset><legend>{t.selectedSeason}</legend><select className="comparison-select" value={selectedHarvest} onChange={(event) => setHarvest(Number(event.target.value))}>{seasons.map((item) => <option key={item} value={item}>{modelSeasonsMapText.cropSeason(item, language)}</option>)}</select></fieldset>}
      <fieldset><legend>{t.weather}</legend><select className="comparison-select" value={weather} onChange={(event) => setWeather(event.target.value as Scenario3WeatherId)}>{scenario3Weather.map((item) => <option key={item} value={item}>{t.weatherLabel(item)}</option>)}</select></fieldset>
    </section>
    {error ? <div className="comparison-no-data" role="alert"><p>{t.error}</p><button type="button" className="primary-button" onClick={() => { data.retry(); currency.retry() }}>{t.retry}</button></div> : loading ? <p className="scenario1-loading" role="status">{t.loading}</p> : !baseline || systems.length < 3 ? <p className="comparison-no-data">{t.empty}</p> : <>
      <div id="scenario3-category-panel" role="tabpanel" aria-labelledby={`scenario3-category-tab-${selectedCategory.id}`} tabIndex={0}>
        <aside className="comparison-summary"><h2>{t.summary}</h2><p><EmphasizedNumbers text={summary} emphasisTerms={[...summaryComparisons.map(({ label }) => label), systemChartLabel('bau')]} /></p></aside>
        <section className="scenario3-chart-section" aria-label={categoryLabel(selectedCategory.id)}>
          <div className="comparison-grid">{selectedCategory.metrics.map((metric) => {
          const dataPoints = scope === 'annual'
            ? systems.map(({ id, variant }) => {
              const current = variant ? value(variant, metric, null) : null
              return { label: systemChartLabel(id), system: id, value: current === null ? null : current * plotFactor(metric) }
            })
            : seasonView === 'seasons'
              ? seasons.map((season) => Object.fromEntries([
              ['label', modelSeasonsMapText.cropSeason(season, language)],
              ...systems.map(({ id, variant }) => [id, variant ? valueForSeason(variant, metric, season) === null ? null : valueForSeason(variant, metric, season)! * plotFactor(metric) : null]),
              ]))
              : years.map((year) => Object.fromEntries([
                ['year', year],
                ...systems.map(({ id, variant }) => [id, variant ? valueForYear(variant, metric, year) === null ? null : valueForYear(variant, metric, year)! * plotFactor(metric) : null]),
              ]))
          const title = `${seasonalLabel(metric, language)} ${scope === 'annual' ? t.annualAverage.toLocaleLowerCase(language) : seasonView === 'seasons' ? t.bySeason.toLocaleLowerCase(language) : `${language === 'vi' ? 'qua các năm' : 'over the years'} · ${modelSeasonsMapText.cropSeason(selectedHarvest, language)}`}`
          return <article className="comparison-chart-card scenario1-comparison-card" key={metric} aria-labelledby={`scenario3-${metric}`}>
            <header><h3 id={`scenario3-${metric}`}>{title}</h3></header>
            <div className="comparison-plot" role="group" aria-label={`${title} · ${plotUnit(metric)}`}><ChartUnitLabel unit={plotUnit(metric)} language={language} />
              <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 600, height: 280 }}>
                {scope === 'season' && seasonView === 'trend' ? <LineChart data={dataPoints as never[]} accessibilityLayer margin={{ top: 28, right: 20, bottom: 24, left: 0 }}>
                  <CartesianGrid vertical={false} stroke="#b5c2aa" />
                  <XAxis dataKey="year" ticks={yearTicks(years[0] ?? 0, years.at(-1) ?? 0, 600, 80)} tick={CHART_TICK} tickLine={false} axisLine={{ stroke: '#819275' }} label={{ value: t.selectedYear, position: 'insideBottom', offset: -18, fill: CHART_TICK.fill, fontSize: CHART_TICK.fontSize, fontWeight: CHART_TICK.fontWeight }} />
                  <YAxis width={68} tickFormatter={(value) => number.format(Number(value))} axisLine={false} tickLine={false} tick={CHART_TICK} />
                  <Tooltip isAnimationActive={false} cursor={{ stroke: '#829074', strokeDasharray: '3 3' }} content={(props) => <ChartInfo {...props} yearLabel={t.selectedYear} format={(value) => number.format(value)} unit={plotUnit(metric)} language={language} />} />
                  {systems.map(({ id }) => <Line key={id} dataKey={id} name={systemChartLabel(id)} stroke={colors[id]} strokeWidth={3} dot={{ r: 3 }} activeDot={{ r: 5 }} connectNulls={false} isAnimationActive={false} />)}
                </LineChart> : <BarChart data={dataPoints as never[]} accessibilityLayer margin={{ top: 28, right: 16, bottom: 24, left: 0 }} barCategoryGap="25%">
                  <CartesianGrid vertical={false} stroke="#b5c2aa" />
                  <XAxis dataKey="label" axisLine={{ stroke: '#819275' }} tickLine={false} tick={scope === 'annual' ? (props) => {
                    const label = String(props.payload?.value ?? '')
                    const shortLabel = label === systemChartLabel('bau') ? 'BAU' : mobileScenarioLabel(label)
                    return <g transform={`translate(${props.x},${props.y})`}><text dy="0.71em" textAnchor="middle" fill={CHART_TICK.fill} fontSize={CHART_TICK.fontSize} fontWeight={CHART_TICK.fontWeight} className="scenario3-annual-tick-desktop">{label}</text><text dy="0.71em" textAnchor="middle" fill={CHART_TICK.fill} fontSize={CHART_TICK.fontSize} fontWeight={CHART_TICK.fontWeight} className="scenario3-annual-tick-mobile">{shortLabel}</text></g>
                  } : CHART_TICK} interval={0} height={54} />
                  <YAxis width={68} tickFormatter={(value) => number.format(Number(value))} axisLine={false} tickLine={false} tick={CHART_TICK} />
                  <Tooltip isAnimationActive={false} cursor={{ fill: '#254f3d0a' }} content={(props) => <ChartInfo {...props} hideEntryName={scope === 'annual'} format={(value) => number.format(value)} unit={plotUnit(metric)} language={language} />} />
                  {scope === 'annual' ? <Bar dataKey="value" name={t.system} maxBarSize={70} radius={[4, 4, 0, 0]} isAnimationActive={false}>
                    {systems.map(({ id }) => <Cell key={id} fill={colors[id]} />)}
                    <LabelList dataKey="value" position="top" formatter={(value) => value === null ? '' : number.format(Number(value))} style={{ fontFamily: 'inherit', fontSize: 'var(--chart-axis-size)', fontWeight: 700, fill: '#30472d' }} />
                  </Bar> : systems.map(({ id }) => <Bar key={id} dataKey={id} name={t.systemLabel(id)} fill={colors[id]} maxBarSize={42} radius={[4, 4, 0, 0]} isAnimationActive={false}>
                    <LabelList dataKey={id} position="top" formatter={(value) => value === null ? '' : number.format(Number(value))} style={{ fontFamily: 'inherit', fontSize: 'var(--chart-axis-size)', fontWeight: 700, fill: '#30472d' }} />
                  </Bar>)}
                </BarChart>}
              </ResponsiveContainer>
            </div>
            <ChartSeriesLegend language={language} legendTitle={language === 'vi' ? 'Chú giải:' : 'Legend:'} label={t.system} items={systems.map(({ id }) => ({ key: id, label: systemChartLabel(id), color: colors[id], kind: scope === 'season' && seasonView === 'trend' ? 'line' as const : 'bar' as const }))} />
            {scope === 'annual' && <dl className="comparison-values scenario3-comparison-values">{systems.map(({ id, variant }) => {
              const current = variant ? value(variant, metric, null) : null
              const reference = value(baseline, metric, null)
              const change = id === 'bau' ? null : compareMetric(current, reference, metric, language, unit(metric))
              const preferred = preferredDirection(metric)
              const above = current !== null && reference !== null && current !== reference && ((current > reference) === (preferred === 'higher'))
              const tone = current === null || reference === null || current === reference ? '' : above ? 'above' : 'below'
              return <div key={id}><dt><span className="comparison-swatch" style={{ backgroundColor: colors[id] }} aria-hidden="true" /><span className="scenario3-system-label-desktop">{systemChartLabel(id)}</span><span className="scenario3-system-label-mobile">{mobileScenarioLabel(systemChartLabel(id))}</span></dt><dd>{current === null ? '—' : <><strong>{seasonalNumber(current * factor(metric), metric, language)}</strong> <span>{unit(metric)}</span>{change && <small className={`economic-comparison-change ${tone}`}>({change})</small>}</>}</dd></div>
            })}</dl>}
          </article>
        })}</div>
        </section>
      <p className="scenario1-data-note">{t.averageScopeNote} {language === 'vi' ? 'Mỗi phương án đa dạng hóa được đối chiếu với BAU trong cùng điều kiện thời tiết.' : 'Each diversification option is compared with BAU under the same weather condition.'}</p>
      </div>
    </>}
  </div>
}
