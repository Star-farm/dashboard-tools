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
import type { ModelSeasonsAnalysisMetric, ModelSeasonsProvince, ModelSeasonsProvinceData, ModelSeasonsVariant } from './modelSeasonsMapData'
import { modelSeasonsProvinceInfo } from './modelSeasonsMapData'
import { analysisMean, analysisRecords, analysisSeasons, analysisYears, scenario1AnalysisCategories } from './scenario1Analysis'
import { scenario4DataText } from './scenario4DataText'
import { scenario4InputLevels, scenario4Markets, scenario4Provinces, scenario4Variant, scenario4Variants, type Scenario4InputLevel } from './scenario4Configuration'
import { seasonalChartUnit, seasonalLabel, seasonalNumber, seasonalUnit } from '../../shared/seasonalFormatting'
import '../../styles/economic-comparison.css'
import '../../styles/analysis-view.css'
import '../../styles/scenario1-data.css'

type Scope = 'annual' | 'season'
type SeasonView = 'seasons' | 'trend'
const marketColors = { middlemen: SCENARIO_COLORS.bau, cooperative: SCENARIO_COLORS.oneMha, combined: '#58779a' } as const
const wrapTickLabel = (label: string, maxCharacters: number) => label.split(' ').reduce<string[]>((lines, word) => {
  const lastLine = lines.at(-1)
  if (!lastLine || `${lastLine} ${word}`.length > maxCharacters) return [...lines, word]
  return [...lines.slice(0, -1), `${lastLine} ${word}`]
}, [])

export default function Scenario4ComparisonPage({ language }: { language: Language }) {
  const t = scenario4DataText(language)
  const [province, setProvince] = useState<ModelSeasonsProvince>('dong-thap')
  const [inputLevel, setInputLevel] = useState<Scenario4InputLevel>('standard')
  const [category, setCategory] = useState<(typeof scenario1AnalysisCategories)[number]['id']>('economy')
  const [scope, setScope] = useState<Scope>('annual')
  const [seasonView, setSeasonView] = useState<SeasonView>('seasons')
  const [harvest, setHarvest] = useState(1)
  const data = useMapFile<ModelSeasonsProvinceData>(modelSeasonsProvinceInfo[province].file)
  const currency = useMapFile<MapCurrency>('currency.json')
  const variants = scenario4Variants(data.data)
  const selectedMarkets = scenario4Markets.map(({ id }) => ({ id, variant: scenario4Variant(variants, id, inputLevel) }))
  const selectedVariants = selectedMarkets.flatMap(({ variant }) => variant ? [variant] : [])
  const years = selectedVariants.length ? analysisYears([selectedVariants[0]]).filter((year) => selectedVariants.every((variant) => analysisYears([variant]).includes(year))) : []
  const seasons = selectedVariants.length ? analysisSeasons([selectedVariants[0]]).filter((season) => selectedVariants.every((variant) => analysisSeasons([variant]).includes(season))) : []
  const selectedHarvest = seasons.includes(harvest) ? harvest : seasons[0] ?? harvest
  const selectedCategory = scenario1AnalysisCategories.find((item) => item.id === category) ?? scenario1AnalysisCategories[0]
  const categoryLabel = (id: string) => id === 'economy' ? t.economyCategory : id === 'resources' ? t.resourcesCategory : t.environmentCategory
  const loading = !data.data || !currency.data
  const error = data.error || currency.error
  const retry = () => { data.retry(); currency.retry() }
  const factor = (metric: ModelSeasonsAnalysisMetric) => language === 'vi' && ['income', 'straw', 'cost'].includes(metric) ? currency.data?.vndPerUsd ?? 1 : 1
  const plotFactor = (metric: ModelSeasonsAnalysisMetric) => factor(metric) / (language === 'vi' && ['income', 'straw', 'cost'].includes(metric) ? 1_000_000 : 1)
  const unit = (metric: ModelSeasonsAnalysisMetric) => seasonalUnit(metric, language)
  const plotUnit = (metric: ModelSeasonsAnalysisMetric) => seasonalChartUnit(metric, language)
  const valueFor = (variant: ModelSeasonsVariant | undefined, metric: ModelSeasonsAnalysisMetric, season?: number, year?: number) => {
    if (!variant) return null
    const records = analysisRecords(variant).filter((record) => years.includes(record.year))
    if (scope === 'annual') return analysisMean(records.filter((record) => record.season === 0), metric)
    if (seasonView === 'seasons' && season === undefined) return analysisMean(records.filter((record) => record.season > 0), metric)
    return analysisMean(records.filter((record) => record.season === (season ?? selectedHarvest) && (year === undefined || record.year === year)), metric)
  }
  const baseline = selectedMarkets.find(({ id }) => id === 'middlemen')?.variant
  const summaryRows = scenario4Markets.filter(({ id }) => id !== 'middlemen').flatMap(({ id }) => selectedCategory.metrics.map((metric) => ({
    label: `${t.marketLabel(id)} · ${seasonalLabel(metric, language)}`,
    metric,
    value: valueFor(selectedMarkets.find((item) => item.id === id)?.variant, metric),
    baseline: valueFor(baseline, metric),
  })))
  const summaryContext = language === 'vi'
    ? `${scope === 'annual' ? 'Trung bình năm' : seasonView === 'seasons' ? 'Trung bình theo từng vụ' : `Vụ ${modelSeasonsMapText.cropSeason(selectedHarvest, language)}`}, ${years[0] ?? ''}–${years.at(-1) ?? ''}, ${modelSeasonsMapText.province(province, language)}, ${t.inputLabel(inputLevel).toLocaleLowerCase(language)}`
    : `${scope === 'annual' ? 'Annual average' : seasonView === 'seasons' ? 'Average by crop season' : `${modelSeasonsMapText.cropSeason(selectedHarvest, language)} average`}, ${years[0] ?? ''}–${years.at(-1) ?? ''}, ${modelSeasonsMapText.province(province, language)}, ${t.inputLabel(inputLevel).toLocaleLowerCase(language)}`
  const summary = baseline ? t.comparisonSummary(category, summaryRows, summaryContext) : t.noComparison
  const plotNumber = new Intl.NumberFormat(language, { maximumFractionDigits: 2 })
  const chartTitle = (label: string) => scope === 'annual'
    ? `${label} · ${t.annualAverage.toLocaleLowerCase(language)} ${years[0] ?? ''}–${years.at(-1) ?? ''}`
    : seasonView === 'seasons'
      ? `${label} · ${t.bySeason.toLocaleLowerCase(language)} ${years[0] ?? ''}–${years.at(-1) ?? ''}`
      : `${label} · ${modelSeasonsMapText.cropSeason(selectedHarvest, language)}`
  const shortLabel = (text: string) => text.length > 22 ? `${text.slice(0, 20)}…` : text
  const shortMarketLabel = (label: string) => {
    const market = scenario4Markets.find(({ id }) => t.marketLabel(id) === label)
    if (!market) return shortLabel(label)
    if (language === 'vi') return { middlemen: 'Thương lái', cooperative: 'Hợp đồng HTX', combined: 'Kết hợp' }[market.id]
    return { middlemen: 'Middlemen', cooperative: 'Co-op contract', combined: 'Combined' }[market.id]
  }
  const marketSeries = scenario4Markets.map(({ id }) => ({ key: id, label: t.marketLabel(id), color: marketColors[id] }))

  return <div className="economic-comparison-page page-shell scenario1-comparison-page" id="scenario-4-data-comparison">
    <section className="intro" aria-labelledby="scenario4-comparison-title"><h1 id="scenario4-comparison-title">{t.comparisonTitle}</h1><p className="page-description">{t.description}</p></section>
    <div className="analysis-view-switch" role="group" aria-label={t.analysisScope}><h2 className="filter-group-title">{t.analysisScope}</h2><button type="button" aria-pressed={scope === 'annual'} onClick={() => setScope('annual')}>{t.annualAverage}</button><button type="button" aria-pressed={scope === 'season'} onClick={() => setScope('season')}>{t.bySeason}</button></div>
    {scope === 'season' && <div className="analysis-view-switch" role="group" aria-label={t.seasonView}><h2 className="filter-group-title">{t.seasonView}</h2><button type="button" aria-pressed={seasonView === 'seasons'} onClick={() => setSeasonView('seasons')}>{t.betweenSeasons}</button><button type="button" aria-pressed={seasonView === 'trend'} onClick={() => setSeasonView('trend')}>{t.acrossYears}</button></div>}
    <section className="scenario1-province-selector" aria-labelledby="scenario4-province-title"><h2 className="filter-group-title" id="scenario4-province-title">{t.provinceScope}</h2><div className="scenario1-province-tabs" role="group" aria-labelledby="scenario4-province-title">{scenario4Provinces.map((item) => <button type="button" key={item} aria-pressed={province === item} onClick={() => setProvince(item)}>{modelSeasonsMapText.province(item, language)}</button>)}</div></section>
    <div className="scenario1-category-tabs" role="tablist" aria-label={t.metricCategory}>{scenario1AnalysisCategories.map((item, index) => <button type="button" role="tab" id={`scenario4-category-tab-${item.id}`} key={item.id} aria-selected={category === item.id} aria-controls="scenario4-category-panel" tabIndex={category === item.id ? 0 : -1} onClick={() => setCategory(item.id)} onKeyDown={(event) => {
      const nextIndex = event.key === 'ArrowRight' ? (index + 1) % scenario1AnalysisCategories.length : event.key === 'ArrowLeft' ? (index - 1 + scenario1AnalysisCategories.length) % scenario1AnalysisCategories.length : event.key === 'Home' ? 0 : event.key === 'End' ? scenario1AnalysisCategories.length - 1 : -1
      if (nextIndex < 0) return
      event.preventDefault()
      const next = scenario1AnalysisCategories[nextIndex]
      setCategory(next.id)
      event.currentTarget.parentElement?.querySelector<HTMLButtonElement>(`#scenario4-category-tab-${next.id}`)?.focus()
    }}>{categoryLabel(item.id)}</button>)}</div>
    <section className="comparison-filters" aria-label={t.filters}><h2 className="filter-group-title">{t.filters}</h2>
      <fieldset><legend>{t.inputLevel}</legend><select className="comparison-select" value={inputLevel} onChange={(event) => setInputLevel(event.target.value as Scenario4InputLevel)}>{scenario4InputLevels.map((item) => <option key={item} value={item}>{t.inputLabel(item)}</option>)}</select></fieldset>
      {scope === 'season' && seasonView === 'trend' && <fieldset><legend>{t.selectedSeason}</legend><select className="comparison-select" value={selectedHarvest} onChange={(event) => setHarvest(Number(event.target.value))}>{seasons.map((item) => <option key={item} value={item}>{modelSeasonsMapText.cropSeason(item, language)}</option>)}</select></fieldset>}
    </section>
    {error ? <div className="comparison-no-data" role="alert"><p>{t.error}</p><button type="button" className="primary-button" onClick={retry}>{t.retry}</button></div> : loading ? <p className="scenario1-loading" role="status">{t.loading}</p> : !baseline || selectedVariants.length < 3 ? <p className="comparison-no-data">{t.empty}</p> : <div id="scenario4-category-panel" role="tabpanel" aria-labelledby={`scenario4-category-tab-${selectedCategory.id}`} tabIndex={0}>
      <aside className="comparison-summary"><h2>{t.summary}</h2><p><EmphasizedNumbers text={summary} emphasisTerms={[...scenario4Markets.map(({ id }) => t.marketLabel(id)), t.inputLabel(inputLevel)]} /></p></aside>
      <div className="comparison-grid">{selectedCategory.metrics.map((metric) => {
        const label = seasonalLabel(metric, language)
        const title = metric === 'income' && scope === 'annual' && language === 'vi' ? 'Thu nhập ròng trên héc ta trung bình năm' : chartTitle(label)
        const points = scope === 'annual'
          ? scenario4Markets.map(({ id }) => ({ label: t.marketLabel(id), value: valueFor(selectedMarkets.find((item) => item.id === id)?.variant, metric) })).map((point) => ({ ...point, value: point.value === null ? null : point.value * plotFactor(metric) }))
          : seasonView === 'seasons'
            ? seasons.map((season) => ({ label: modelSeasonsMapText.cropSeason(season, language), ...Object.fromEntries(scenario4Markets.map(({ id }) => [id, valueFor(selectedMarkets.find((item) => item.id === id)?.variant, metric, season)])) })).map((point) => Object.fromEntries(Object.entries(point).map(([key, value]) => [key, typeof value === 'number' ? value * plotFactor(metric) : value])))
            : years.map((year) => ({ year, ...Object.fromEntries(scenario4Markets.map(({ id }) => {
              const value = valueFor(selectedMarkets.find((item) => item.id === id)?.variant, metric, selectedHarvest, year)
              return [id, value === null ? null : value * plotFactor(metric)]
            })) }))
        return <article className="comparison-chart-card scenario1-comparison-card" key={metric} aria-labelledby={`scenario4-${metric}`}>
          <header><h3 id={`scenario4-${metric}`}>{title}</h3></header>
          <div className="comparison-plot" role="group" aria-label={`${title} · ${plotUnit(metric)}`}><ChartUnitLabel unit={plotUnit(metric)} language={language} />
            <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 600, height: 280 }}>
              {scope === 'season' && seasonView === 'trend' ? <LineChart data={points as never[]} accessibilityLayer margin={{ top: 28, right: 20, bottom: 24, left: 0 }}>
                <CartesianGrid vertical={false} stroke="#b5c2aa" /><XAxis dataKey="year" ticks={yearTicks(years[0] ?? 0, years.at(-1) ?? 0, 600, 80)} tick={CHART_TICK} tickLine={false} axisLine={{ stroke: '#819275' }} label={{ value: t.selectedYear, position: 'insideBottom', offset: -18, fill: CHART_TICK.fill, fontSize: CHART_TICK.fontSize, fontWeight: CHART_TICK.fontWeight }} />
                <YAxis width={68} tickFormatter={(value) => plotNumber.format(Number(value))} axisLine={false} tickLine={false} tick={CHART_TICK} /><Tooltip isAnimationActive={false} content={(props) => <ChartInfo {...props} yearLabel={t.selectedYear} format={(value) => plotNumber.format(value)} unit={plotUnit(metric)} language={language} />} />
                {marketSeries.map(({ key, label: seriesLabel, color }) => <Line key={key} dataKey={key} name={seriesLabel} stroke={color} strokeWidth={3} dot={{ r: 3 }} activeDot={{ r: 5 }} connectNulls={false} isAnimationActive={false} />)}
              </LineChart> : <BarChart data={points as never[]} accessibilityLayer margin={{ top: 28, right: 16, bottom: 24, left: 0 }} barCategoryGap="25%">
                <CartesianGrid vertical={false} stroke="#b5c2aa" /><XAxis dataKey="label" axisLine={{ stroke: '#819275' }} tickLine={false} tick={scope === 'annual' ? (props) => {
                  const label = String(props.payload?.value ?? '')
                  const renderLabelLines = (lines: string[], className: string) => <text textAnchor="middle" fill={CHART_TICK.fill} fontSize={CHART_TICK.fontSize} fontWeight={CHART_TICK.fontWeight} className={className}>{lines.map((line, index) => <tspan key={`${line}-${index}`} x="0" dy={index === 0 ? '0.71em' : '1.1em'}>{line}</tspan>)}</text>
                  return <g transform={`translate(${props.x},${props.y})`}>{renderLabelLines(wrapTickLabel(label, 18), 'scenario4-annual-tick-desktop')}{renderLabelLines(wrapTickLabel(shortMarketLabel(label), 12), 'scenario4-annual-tick-mobile')}</g>
                } : (props) => <g transform={`translate(${props.x},${props.y})`}><text dy="0.71em" textAnchor="middle" fill={CHART_TICK.fill} fontSize={CHART_TICK.fontSize} fontWeight={CHART_TICK.fontWeight}>{shortLabel(String(props.payload?.value ?? ''))}</text></g>} interval={0} height={54} />
                <YAxis width={68} tickFormatter={(value) => plotNumber.format(Number(value))} axisLine={false} tickLine={false} tick={CHART_TICK} /><Tooltip isAnimationActive={false} content={(props) => <ChartInfo {...props} hideEntryName={scope === 'annual'} format={(value) => plotNumber.format(value)} unit={plotUnit(metric)} language={language} />} />
                {scope === 'annual' ? <Bar dataKey="value" name={t.market} maxBarSize={70} radius={[4, 4, 0, 0]} isAnimationActive={false}>{points.map((_, index) => <Cell key={index} fill={marketColors[scenario4Markets[index].id]} />)}<LabelList dataKey="value" position="top" formatter={(value) => value === null ? '' : plotNumber.format(Number(value))} style={{ fontFamily: 'inherit', fontSize: 'var(--chart-axis-size)', fontWeight: 700, fill: '#30472d' }} /></Bar> : marketSeries.map(({ key, label: seriesLabel, color }) => <Bar key={key} dataKey={key} name={seriesLabel} fill={color} maxBarSize={42} radius={[4, 4, 0, 0]} isAnimationActive={false}><LabelList dataKey={key} position="top" formatter={(value) => value === null ? '' : plotNumber.format(Number(value))} style={{ fontFamily: 'inherit', fontSize: 'var(--chart-axis-size)', fontWeight: 700, fill: '#30472d' }} /></Bar>)}
              </BarChart>}
            </ResponsiveContainer>
          </div>
          <ChartSeriesLegend language={language} legendTitle={language === 'vi' ? 'Chú giải:' : 'Legend:'} label={t.market} items={marketSeries.map(({ key, label: seriesLabel, color }) => ({ key, label: seriesLabel, color, kind: scope === 'season' && seasonView === 'trend' ? 'line' as const : 'bar' as const }))} />
          {scope === 'annual' && <dl className="comparison-values">{scenario4Markets.map(({ id }) => {
            const value = valueFor(selectedMarkets.find((item) => item.id === id)?.variant, metric)
            return <div key={id}><dt><span className="comparison-swatch" style={{ backgroundColor: marketColors[id] }} aria-hidden="true" /><span className="scenario4-market-label-desktop">{t.marketLabel(id)}</span><span className="scenario4-market-label-mobile">{mobileScenarioLabel(t.marketLabel(id))}</span></dt><dd>{value === null ? '—' : <><strong>{seasonalNumber(value * factor(metric), metric, language)}</strong> <span>{unit(metric)}</span></>}</dd></div>
          })}</dl>}
        </article>
      })}</div>
    </div>}
  </div>
}
