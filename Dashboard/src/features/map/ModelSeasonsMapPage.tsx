import { useEffect, useMemo, useState } from 'react'
import type { Language } from '../../i18n'
import { useMapFile } from './useMapFile'
import type { AdminBoundaryData, MapCurrency, PlotGeometry, MapMetric } from './mapTypes'
import { incomeMapColors, mapColors } from './mapData'
import PlotMap from './PlotMap'
import { mapText } from './mapText'
import { modelSeasonsMapText } from './modelSeasonsMapText'
import { modelSeasonsProvinceInfo, plotValueBreaks, provinceMeasure } from './modelSeasonsMapData'
import type { ModelSeasonsMapManifest, ModelSeasonsPlotData, ModelSeasonsProvince, ModelSeasonsScenario } from './modelSeasonsMapData'
import { scenario1FacetsForVariant, type Scenario1WeatherId } from './scenario1ConfigurationFacets'
import { scenario1DataText } from './scenario1DataText'
import { formatQuantity } from '../../utils/formatQuantity'
import '../../styles/chart-info.css'
import '../../styles/map.css'

const emptyValues: (number | null)[] = []
const provinces = Object.keys(modelSeasonsProvinceInfo) as ModelSeasonsProvince[]

export default function ModelSeasonsMapPage({ language, scenarioId }: { language: Language; scenarioId: ModelSeasonsScenario }) {
  const t = mapText[language]
  const copy = modelSeasonsMapText.copy(language)
  const scenario1Copy = scenario1DataText(language)
  const scenarioTitle = modelSeasonsMapText.scenario(scenarioId, language)
  const [province, setProvince] = useState<ModelSeasonsProvince>('an-giang')
  const [variantId, setVariantId] = useState('')
  const [scenarioGroupId, setScenarioGroupId] = useState('bau')
  const [weatherId, setWeatherId] = useState<Scenario1WeatherId>('baseline')
  const [year, setYear] = useState(2029)
  const [season, setSeason] = useState(0)
  const [metric, setMetric] = useState<MapMetric>('yield')
  const [playing, setPlaying] = useState(false)
  const mapManifest = useMapFile<ModelSeasonsMapManifest>('model-seasons/map-manifest.json')
  const variantsByProvince = Object.fromEntries(provinces.map((key) => [key, mapManifest.data?.provinces[key].filter((item) => item.scenarioId === scenarioId) ?? []])) as Record<ModelSeasonsProvince, ModelSeasonsMapManifest['provinces'][ModelSeasonsProvince]>
  const availableProvinces = provinces.filter((key) => variantsByProvince[key].length > 0)
  const selectedProvince = availableProvinces.includes(province) ? province : availableProvinces[0]
  const provinceName = selectedProvince ? modelSeasonsMapText.province(selectedProvince, language) : ''
  const variants = selectedProvince ? variantsByProvince[selectedProvince] : []
  const scenarioGroups = [...new Set(variants.map((item) => scenario1FacetsForVariant(item.variantId).groupId))]
  const selectedScenarioGroup = scenarioGroups.includes(scenarioGroupId) ? scenarioGroupId : scenarioGroups[0] ?? scenarioGroupId
  const weatherConditions = [...new Set(variants.filter((item) => scenario1FacetsForVariant(item.variantId).groupId === selectedScenarioGroup).map((item) => scenario1FacetsForVariant(item.variantId).weatherId))]
  const selectedWeatherId = weatherConditions.includes(weatherId) ? weatherId : weatherConditions[0] ?? weatherId
  const variant = scenarioId === 'scenario-1'
    ? variants.find((item) => {
      const facets = scenario1FacetsForVariant(item.variantId)
      return facets.groupId === selectedScenarioGroup && facets.weatherId === selectedWeatherId
    }) ?? variants[0]
    : variants.find((item) => item.id === variantId) ?? variants[0]
  const plotData = useMapFile<ModelSeasonsPlotData>(variant?.plotDataFile)
  const geometry = useMapFile<PlotGeometry>(selectedProvince ? `model-seasons/geometry/${selectedProvince}.json` : undefined)
  const boundaries = useMapFile<AdminBoundaryData>('admin-boundaries.json')
  const visibleBoundaries = useMemo(() => {
    if (!boundaries.data || !selectedProvince) return undefined
    const selectedProvinceCode = modelSeasonsProvinceInfo[selectedProvince].code
    return {
      ...boundaries.data,
      features: boundaries.data.features.filter((feature) => feature.properties.kind === 'province' || feature.properties.provinceCode === selectedProvinceCode),
    }
  }, [boundaries.data, selectedProvince])
  const currency = useMapFile<MapCurrency>('currency.json')
  const selectedYear = variant ? Math.min(Math.max(year, variant.yearStart), variant.yearEnd) : year
  const value = variant ? provinceMeasure(variant, selectedYear, season, metric) : { value: null, count: 0 }
  const currencyCode = language === 'vi' ? 'VND' : 'USD'
  const conversionRate = currency.data?.vndPerUsd ?? 0
  const displayFactor = metric === 'income' && currencyCode === 'VND' ? conversionRate : 1
  const displayValue = value.value === null ? null : value.value * displayFactor
  const rawBreaks = useMemo(() => plotValueBreaks(plotData.data, metric), [plotData.data, metric])
  const breaks = displayFactor === 1 ? rawBreaks : rawBreaks.map((breakValue) => breakValue * displayFactor)
  const colors = metric === 'income' ? incomeMapColors : mapColors
  const selectedPlotRecord = plotData.data?.records.find((record) => record.year === selectedYear && record.season === season)
  const yieldValues = selectedPlotRecord?.plotValues.yield ?? emptyValues
  const incomeValues = useMemo(() => (selectedPlotRecord?.plotValues.income ?? emptyValues).map((item) => item === null ? null : item * (currencyCode === 'VND' ? conversionRate : 1)), [selectedPlotRecord, currencyCode, conversionRate])
  const values = metric === 'yield' ? yieldValues : incomeValues
  const mapGeometry = geometry.data
  const hasError = mapManifest.error || plotData.error || geometry.error || boundaries.error || currency.error
  const loading = !mapManifest.data || !plotData.data || !mapGeometry || !currency.data
  const maxYear = variant?.yearEnd ?? 2029
  const isPlaying = playing && selectedYear < maxYear
  const unit = metric === 'yield' ? t.yieldUnit : t.incomeUnit
  const number = new Intl.NumberFormat(language, { maximumFractionDigits: 2 })
  const legendNumber = metric === 'income' && currencyCode === 'VND'
    ? new Intl.NumberFormat(language, { notation: 'compact', maximumFractionDigits: 1 })
    : new Intl.NumberFormat(language, { maximumFractionDigits: language === 'vi' ? 0 : 2 })
  const formatValue = (numberValue: number) => legendNumber.format(metric === 'income' && currencyCode === 'USD' ? Math.round(numberValue / 100) * 100 : numberValue)

  useEffect(() => {
    if (!isPlaying || loading || hasError) return
    const timer = window.setInterval(() => setYear((current) => current < maxYear ? Math.max(current, selectedYear) + 1 : maxYear), 1000)
    return () => window.clearInterval(timer)
  }, [isPlaying, loading, hasError, maxYear, selectedYear])

  return <div className="map-page page-shell" id={`map-${scenarioId}`}>
    <section className="intro" aria-labelledby="model-seasons-map-title">
      <h1 id="model-seasons-map-title">{scenarioTitle}</h1>
      <p className="map-description">{modelSeasonsMapText.scenarioDescription(scenarioId, language)}</p>
    </section>
    <div className="map-filter-section">
      <h2 className="map-filter-title">{copy.setup}</h2>
      <form className="map-filters" aria-label={copy.variant} onSubmit={(event) => event.preventDefault()}>
        <div>
          <label htmlFor={`model-seasons-province-${scenarioId}`}>{copy.province}</label>
          <select id={`model-seasons-province-${scenarioId}`} value={selectedProvince ?? ''} onChange={(event) => { setProvince(event.target.value as ModelSeasonsProvince); setVariantId(''); setSeason(0); setPlaying(false) }}>
            {availableProvinces.map((item) => <option key={item} value={item}>{modelSeasonsMapText.province(item, language)}</option>)}
          </select>
        </div>
        {scenarioId === 'scenario-1' ? <>
          <div>
            <label htmlFor={`model-seasons-scenario-group-${scenarioId}`}>{copy.scenario}</label>
            <select id={`model-seasons-scenario-group-${scenarioId}`} value={selectedScenarioGroup} onChange={(event) => {
              const nextGroup = event.target.value
              const nextWeatherConditions = [...new Set(variants.filter((item) => scenario1FacetsForVariant(item.variantId).groupId === nextGroup).map((item) => scenario1FacetsForVariant(item.variantId).weatherId))]
              const nextWeather = nextWeatherConditions.includes(selectedWeatherId) ? selectedWeatherId : nextWeatherConditions[0]
              const next = variants.find((item) => {
                const facets = scenario1FacetsForVariant(item.variantId)
                return facets.groupId === nextGroup && facets.weatherId === nextWeather
              })
              setScenarioGroupId(nextGroup)
              if (next) { setYear(next.yearStart); setSeason(0) }
              setPlaying(false)
            }}>
              {scenarioGroups.map((groupId) => <option key={groupId} value={groupId}>{groupId === 'bau' ? scenario1Copy.bauScenarioGroup : groupId === 'calendarShift' ? scenario1Copy.calendarShiftScenarioGroup : modelSeasonsMapText.variant(groupId, language)}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor={`model-seasons-weather-${scenarioId}`}>{copy.weatherCondition}</label>
            <select id={`model-seasons-weather-${scenarioId}`} value={selectedWeatherId} onChange={(event) => {
              const nextWeather = event.target.value as Scenario1WeatherId
              const next = variants.find((item) => {
                const facets = scenario1FacetsForVariant(item.variantId)
                return facets.groupId === selectedScenarioGroup && facets.weatherId === nextWeather
              })
              setWeatherId(nextWeather)
              if (next) { setYear(next.yearStart); setSeason(0) }
              setPlaying(false)
            }}>
              {weatherConditions.map((condition) => <option key={condition} value={condition}>{condition === 'baseline' ? scenario1Copy.baselineWeatherCondition : condition === 'elNino2027' ? scenario1Copy.elNinoWeatherCondition : scenario1Copy.otherWeatherCondition}</option>)}
            </select>
          </div>
        </> : <div>
          <label htmlFor={`model-seasons-variant-${scenarioId}`}>{copy.variant}</label>
          <select id={`model-seasons-variant-${scenarioId}`} value={variant?.id ?? ''} onChange={(event) => { const next = variants.find((item) => item.id === event.target.value); if (next) { setYear(next.yearStart); setSeason(0) } setVariantId(event.target.value); setPlaying(false) }}>
            {variants.map((item) => <option key={item.id} value={item.id}>{modelSeasonsMapText.variant(item.variantId, language)}</option>)}
          </select>
        </div>}
      </form>
    </div>
    <section className="map-workspace" aria-labelledby={`model-seasons-layer-title-${scenarioId}`}>
      <div className="map-workspace-heading">
        <div><h2 id={`model-seasons-layer-title-${scenarioId}`}>{t[metric]}</h2></div>
        <div className="map-layer-switch" role="group" aria-label={t.layer}>
          {(['yield', 'income'] as const).map((nextMetric) => <button type="button" key={nextMetric} aria-pressed={metric === nextMetric} onClick={() => setMetric(nextMetric)}>{t[nextMetric]}</button>)}
        </div>
      </div>
      <div className="map-time-controls">
        <button type="button" className="map-play" aria-label={isPlaying ? t.pause : t.play} onClick={() => { setYear(selectedYear); setPlaying((current) => !current) }} disabled={loading || hasError || selectedYear >= maxYear}>
          <svg aria-hidden="true" viewBox="0 0 16 16" width="18" height="18" fill="currentColor">{isPlaying ? <path d="M3 2h4v12H3zM9 2h4v12H9z" /> : <path d="M3 1l12 7-12 7z" />}</svg>
        </button>
        <div className="map-year-control">
          <label htmlFor={`model-seasons-year-${scenarioId}`}>{t.year} <strong>{selectedYear}</strong></label>
          <input id={`model-seasons-year-${scenarioId}`} type="range" min={variant?.yearStart ?? 2029} max={maxYear} step={1} value={selectedYear} onChange={(event) => { setYear(Number(event.target.value)); setPlaying(false) }} />
          <div className="map-year-labels" aria-hidden="true"><span>{variant?.yearStart ?? 2029}</span><span>{Math.round(((variant?.yearStart ?? 2029) + maxYear) / 2)}</span><span>{maxYear}</span></div>
        </div>
        <div className="map-season-control">
          <label htmlFor={`model-seasons-harvest-${scenarioId}`}>{copy.cropSeason}</label>
          <select id={`model-seasons-harvest-${scenarioId}`} value={season} onChange={(event) => { setSeason(Number(event.target.value)); setPlaying(false) }}>
            <option value={0}>{copy.allCropSeasons}</option>
            {Array.from({ length: variant?.maxHarvests ?? 0 }, (_, index) => <option key={index + 1} value={index + 1}>{modelSeasonsMapText.cropSeason(index + 1, language)}</option>)}
          </select>
        </div>
      </div>
      {hasError && <div className="map-error" role="alert"><p>{copy.error}</p><button type="button" className="primary-button" onClick={() => { mapManifest.retry(); plotData.retry(); geometry.retry(); boundaries.retry(); currency.retry() }}>{t.retry}</button></div>}
      <div className="map-explorer-grid" aria-busy={loading && !hasError}>
        <div className="map-visual-column">
          <div className="map-canvas-container">
            {mapGeometry ? <PlotMap
              key={selectedProvince}
              geometry={mapGeometry}
              adminBoundaries={visibleBoundaries}
              mapLabelText={`${copy.title}: ${scenarioTitle} · ${provinceName}`}
              values={values}
              metric={metric}
              breaks={breaks}
              colors={colors}
              language={language}
              yieldValues={yieldValues}
              incomeValues={incomeValues}
            /> : <div className="map-canvas-skeleton" />}
            {loading && !hasError && <div className="map-loading-overlay" role="status">{copy.loading}</div>}
          </div>
          <div className="map-legend" aria-label={`${t.legendTitle} ${t[metric]} (${unit})`}>
            <div className="map-legend-title"><strong>{t.legendTitle}</strong><span><strong>{copy.plotValue}</strong> · {provinceName} · {t[metric]} ({unit})</span></div>
            <div className="map-legend-steps">{colors.map((color, index) => <div key={color}><span style={{ background: color }} /><small title={breaks.length ? `${formatValue(breaks[index])} – ${formatValue(breaks[index + 1])}` : undefined}>{breaks.length === 6 ? `${formatValue(breaks[index])} – ${formatValue(breaks[index + 1])}` : '-'}</small></div>)}</div>
            <p aria-live="polite">{displayValue === null ? copy.empty : `${copy.mean}: ${formatQuantity(number.format(displayValue), unit)} · ${formatQuantity(number.format(value.count), copy.observations)}`}</p>
            <p>{copy.legendNote}</p>
          </div>
          <p className="map-interaction-help" id="map-interaction-help">{copy.instructions}</p>
          <p className="map-static-note">{copy.seasonMapping} {copy.aggregation} {copy.source}</p>
        </div>
      </div>
    </section>
  </div>
}
