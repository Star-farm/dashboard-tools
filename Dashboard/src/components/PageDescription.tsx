import type { Language } from '../i18n'
import '../styles/page-help.css'

const descriptions = {
  vi: {
    scenario: 'Chọn một kịch bản để xem các chỉ số kinh tế, sử dụng tài nguyên và môi trường, cùng mức thay đổi so với hiện trạng.',
    glossary: 'Tìm định nghĩa các chỉ số, phương pháp canh tác và điều kiện kịch bản bằng tiếng Việt hoặc tiếng Anh.',
  },
  en: {
    scenario: 'Select a scenario to explore economic, resource, and environmental indicators and their changes from historical conditions.',
    glossary: 'Find definitions of indicators, farming practices, and scenario conditions in English or Vietnamese.',
  },
}

export default function PageDescription({ language, kind }: { language: Language; kind: 'scenario' | 'glossary' }) {
  return <p className="page-description">{descriptions[language][kind]}</p>
}
