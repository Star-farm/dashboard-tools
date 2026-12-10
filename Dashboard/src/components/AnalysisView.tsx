import { lazy, Suspense, useState } from 'react'
import type { ReactNode } from 'react'
import type { Language } from '../i18n'
import type { SeasonalConfig, PackedSeasonalData } from '../shared/seasonalData'
import '../styles/analysis-view.css'

type Props = { language: Language; config: SeasonalConfig; children: ReactNode }
const SeasonalView = lazy(async () => {
  const [{ default: View }, { default: packed }, { unpackSeasonalData }] = await Promise.all([
    import('../shared/SeasonalComparison'), import('../data/all-seasonal.json'), import('../shared/seasonalData'),
  ])
  const data = unpackSeasonalData(packed as PackedSeasonalData)
  return { default: (props: Pick<Props, 'language' | 'config'>) => <View {...props} data={data} /> }
})

export default function AnalysisView({ language, config, children }: Props) {
  const [seasonal, setSeasonal] = useState(() => new URLSearchParams(window.location.search).get('view') === 'seasonal')
  return <>
    <div className="analysis-view-switch" role="group" aria-label={language === 'vi' ? 'Phạm vi phân tích' : 'Analysis scope'}>
      <h2 className="filter-group-title">{language === 'vi' ? 'Phạm vi phân tích' : 'Analysis scope'}</h2>
      <button type="button" title={language === 'vi' ? 'Trung bình năm' : 'Annual averages'} aria-pressed={!seasonal} onClick={() => setSeasonal(false)}>{language === 'vi' ? 'Trung bình năm' : 'Annual averages'}</button>
      <button type="button" title={language === 'vi' ? 'Theo từng vụ' : 'By crop season'} aria-pressed={seasonal} onClick={() => setSeasonal(true)}>{language === 'vi' ? 'Theo từng vụ' : 'By crop season'}</button>
    </div>
    {seasonal ? <Suspense fallback={<p role="status">{language === 'vi' ? 'Đang tải dữ liệu theo vụ…' : 'Loading seasonal data…'}</p>}><SeasonalView key={config.scenarioCode ?? config.family ?? config.kind} language={language} config={config} /></Suspense> : children}
  </>
}
