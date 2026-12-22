import { useEffect, useMemo, useState } from 'react'
import type { Language } from '../../i18n'
import { useMapFile } from './useMapFile'
import type { AdminBoundaryData, MapCurrency, PlotGeometry } from './mapTypes'
import { categoryLabel, isBaseLayer, layerGroups, layerIds, layers, layerScale, type PlotLayer, type PlotLayerData } from './plotLayers'
import PlotMap from './PlotMap'
import { mapText } from './mapText'
import { modelSeasonsMapText } from './modelSeasonsMapText'
import { modelSeasonsProvinceInfo } from './modelSeasonsMapData'
import type { ModelSeasonsMapManifest, ModelSeasonsPlotData, ModelSeasonsProvince, ModelSeasonsScenario } from './modelSeasonsMapData'
import { mapConfiguration } from './mapConfiguration'
import '../../styles/chart-info.css'
import '../../styles/map.css'

const emptyValues: (number | null)[] = []
const provinces = Object.keys(modelSeasonsProvinceInfo) as ModelSeasonsProvince[]

export default function ModelSeasonsMapPage({ language, scenarioId }: { language: Language; scenarioId: ModelSeasonsScenario }) {
  const t = mapText[language]
  const copy = modelSeasonsMapText.copy(language)
  const scenarioTitle = modelSeasonsMapText.scenario(scenarioId, language)
  const [province, setProvince] = useState<ModelSeasonsProvince>('an-giang')
  const [variantId, setVariantId] = useState('')
  const [year, setYear] = useState(2029)
  const [season, setSeason] = useState(0)
  const [metric, setMetric] = useState<PlotLayer>('yield')
  const [playing, setPlaying] = useState(false)
  const mapManifest = useMapFile<ModelSeasonsMapManifest>('model-seasons/map-manifest.json')
  const variantsByProvince = Object.fromEntries(provinces.map((key) => [key, mapManifest.data?.provinces[key].filter((item) => item.scenarioId === scenarioId) ?? []])) as Record<ModelSeasonsProvince, ModelSeasonsMapManifest['provinces'][ModelSeasonsProvince]>
  const availableProvinces = provinces.filter((key) => variantsByProvince[key].length > 0)
  const selectedProvince = availableProvinces.includes(province) ? province : availableProvinces[0]
  const selectedProvinceCode = selectedProvince ? modelSeasonsProvinceInfo[selectedProvince].code : undefined
  const provinceName = selectedProvince ? modelSeasonsMapText.province(selectedProvince, language) : ''
  const variants = selectedProvince ? variantsByProvince[selectedProvince] : []
  const config = mapConfiguration(scenarioId, language, variants.map((item) => item.variantId), variantId)
  const variant = variants.find((item) => item.variantId === config.selected?.variantId)
  function selectVariant(id: string | undefined) {
    const next = variants.find((item) => item.variantId === id)
    if (!next) return
    setVariantId(next.variantId)
    setYear(next.yearStart)
    setSeason(0)
    setPlaying(false)
  }
  const base = isBaseLayer(metric)
  const plotData = useMapFile<ModelSeasonsPlotData>(base ? variant?.plotDataFile : undefined)
  const extra = useMapFile<PlotLayerData>(base ? undefined : variant?.plotDataFile.replace(/\.json$/, `.${metric}.json`))
  const categories = extra.data?.categories
  const activeFile = base ? plotData : extra
  const geometry = useMapFile<PlotGeometry>(selectedProvince ? `model-seasons/geometry/${selectedProvince}.json` : undefined)
  const boundaries = useMapFile<AdminBoundaryData>('admin-boundaries.json')
  const visibleBoundaries = useMemo(() => {
    if (!boundaries.data || !selectedProvinceCode) return undefined
    return {
      ...boundaries.data,
      features: boundaries.data.features.filter((feature) => feature.properties.kind === 'province' || feature.properties.provinceCode === selectedProvinceCode),
    }
  }, [boundaries.data, selectedProvinceCode])
  const currency = useMapFile<MapCurrency>('currency.json')
  const selectedYear = variant ? Math.min(Math.max(year, variant.yearStart), variant.yearEnd) : year
  const currencyCode = language === 'vi' ? 'VND' : 'USD'
  const conversionRate = currency.data?.vndPerUsd ?? 0
  const incomeStep = currencyCode === 'VND' ? 10_000_000 : 500
  const { breaks, colors, digits = 0 } = useMemo(() => layerScale(metric, extra.data, incomeStep), [metric, extra.data, incomeStep])
  const selectedPlotRecord = plotData.data?.records.find((record) => record.year === selectedYear && record.season === season)
  const yieldValues = selectedPlotRecord?.plotValues.yield ?? emptyValues
  const incomeValues = useMemo(() => (selectedPlotRecord?.plotValues.income ?? emptyValues).map((item) => item === null ? null : item * (currencyCode === 'VND' ? conversionRate : 1)), [selectedPlotRecord, currencyCode, conversionRate])
  const values = metric === 'yield' ? yieldValues : metric === 'income' ? incomeValues
    : extra.data?.records.find((record) => record.year === selectedYear && record.season === season)?.values ?? emptyValues
  const mapGeometry = geometry.data
  const hasError = mapManifest.error || activeFile.error || geometry.error || boundaries.error || currency.error
  const loading = !mapManifest.data || !activeFile.data || !mapGeometry || !currency.data
  const maxYear = variant?.yearEnd ?? 2029
  const isPlaying = playing && selectedYear < maxYear
  const layerName = layers[metric][language]
  const unit = metric === 'income' && language === 'vi' ? 'triệu VND/ha' : layers[metric].units[language]
  const legendLabel = unit ? `${layerName} (${unit})` : layerName
  const legendNumber = new Intl.NumberFormat(language, { useGrouping: false, minimumFractionDigits: digits, maximumFractionDigits: digits })
  const formatValue = (value: number) => legendNumber.format(value)
  const noData = language === 'vi' ? 'Không có dữ liệu' : 'No data'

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
          <select id={`model-seasons-province-${scenarioId}`} value={selectedProvince ?? ''} onChange={(event) => { setProvince(event.target.value as ModelSeasonsProvince); setSeason(0); setPlaying(false) }}>
            {availableProvinces.map((item) => <option key={item} value={item}>{modelSeasonsMapText.province(item, language)}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor={`model-seasons-scenario-group-${scenarioId}`}>{config.groupTitle}</label>
          <select id={`model-seasons-scenario-group-${scenarioId}`} value={config.selected?.group ?? ''} onChange={(event) => selectVariant(config.variantForGroup(event.target.value))}>
            {Array.from(config.groups, ([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor={`model-seasons-weather-${scenarioId}`}>{config.conditionTitle}</label>
          <select id={`model-seasons-weather-${scenarioId}`} value={config.selected?.condition ?? ''} onChange={(event) => selectVariant(config.conditions.find((item) => item.condition === event.target.value)?.variantId)}>
            {config.conditions.map((item) => <option key={item.condition} value={item.condition}>{item.conditionLabel}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor={`model-seasons-metric-${scenarioId}`}>{t.layer}</label>
          <select id={`model-seasons-metric-${scenarioId}`} value={metric} onChange={(event) => { setMetric(event.target.value as PlotLayer); setPlaying(false) }}>
            {Object.entries(layerGroups).map(([group, title]) => <optgroup key={group} label={title[language]}>
              {layerIds.filter((id) => layers[id].group === group).map((id) => <option key={id} value={id}>{layers[id][language]}</option>)}
            </optgroup>)}
          </select>
        </div>
      </form>
    </div>
    <section className="map-workspace" aria-labelledby={`model-seasons-layer-title-${scenarioId}`}>
      <div className="map-workspace-heading">
        <h2 id={`model-seasons-layer-title-${scenarioId}`}>{layerName}</h2>
      </div>
      <div className="map-time-controls">
        <button type="button" className="map-play" aria-label={isPlaying ? t.pause : t.play} onClick={() => { setYear(selectedYear); setPlaying((current) => !current) }} disabled={loading || hasError || selectedYear >= maxYear}>
          <svg aria-hidden="true" viewBox="0 0 16 16" width="18" height="18" fill="currentColor">{isPlaying ? <path d="M3 2h4v12H3zM9 2h4v12H9z" /> : <path d="M3 1l12 7-12 7z" />}</svg>
        </button>
        <div className="map-year-control">
          <label htmlFor={`model-seasons-year-${scenarioId}`}>{t.year} <strong>{selectedYear}</strong></label>
          <input id={`model-seasons-year-${scenarioId}`} type="range" min={variant?.yearStart ?? 2029} max={maxYear} step={1} value={selectedYear} onChange={(event) => { setYear(Number(event.target.value)); setPlaying(false) }} />
          <div className="map-year-ticks" aria-hidden="true">{Array.from({ length: maxYear - (variant?.yearStart ?? 2029) + 1 }, (_, index) => <span key={index} />)}</div>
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
      {hasError && <div className="map-error" role="alert"><p>{copy.error}</p><button type="button" className="primary-button" onClick={() => { mapManifest.retry(); activeFile.retry(); geometry.retry(); boundaries.retry(); currency.retry() }}>{t.retry}</button></div>}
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
              categories={categories}
              breaks={breaks}
              colors={colors}
              language={language}
              yieldValues={yieldValues}
              incomeValues={incomeValues}
            /> : <div className="map-canvas-skeleton" />}
            {loading && !hasError && <div className="map-loading-overlay" role="status">{copy.loading}</div>}
          </div>
          <div className="map-legend" aria-label={`${t.legendTitle} ${legendLabel}`}>
            <div className="map-legend-title"><strong>{t.legendTitle}</strong><span><strong>{copy.plotValue}</strong> · {provinceName} · {legendLabel}</span></div>
            {categories || breaks[0] === breaks[1] ? <div className="map-legend-items">
              {colors.map((color, i) => <span key={i}><i style={{ background: color }} />{categories ? categoryLabel(categories[i], language) : formatValue(breaks[i])}</span>)}
            </div> : <div className="map-legend-steps" style={{ gridTemplateColumns: `repeat(${colors.length}, minmax(0, 1fr))` }}>
              {colors.map((color, index) => {
                const factor = metric === 'income' && language === 'vi' ? 1_000_000 : 1
                const negative = metric === 'income' && index === 0
                return <div key={index} className="map-legend-step">
                  <span style={{ background: color }} />
                  {negative ? <small className="map-legend-negative">&lt; 0</small> : <small className={index === 0 ? 'map-legend-first' : 'map-legend-boundary'}>{formatValue(breaks[index] / factor)}</small>}
                  {index === colors.length - 1 && <small className="map-legend-last">{formatValue(breaks[index + 1] / factor)}</small>}
                </div>
              })}
            </div>}
            <div className="map-legend-items"><span><i style={{ background: '#dce1d8' }} />{noData}</span></div>
            <p>{categories ? (language === 'vi' ? 'Hiển thị loại phổ biến nhất.' : 'Shows the most frequent category.') : colors.length > 1 && copy.legendNote}
              {' '}{language === 'vi' ? 'Đã loại bỏ các dòng dữ liệu không đầy đủ.' : 'Incomplete rows were excluded.'}</p>
          </div>
          <p className="map-interaction-help" id="map-interaction-help">{copy.instructions}</p>
        </div>
      </div>
    </section>
  </div>
}
