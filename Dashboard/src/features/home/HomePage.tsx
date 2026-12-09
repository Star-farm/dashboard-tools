import { useEffect, useRef } from 'react'
import landscape1280 from '../../assets/hero/landscape-1280.webp'
import landscape1920 from '../../assets/hero/landscape-1920.webp'
import landscape2560 from '../../assets/hero/landscape-2560.webp'
import mobile640 from '../../assets/hero/mobile-640.webp'
import mobile960 from '../../assets/hero/mobile-960.webp'
import mobile1280 from '../../assets/hero/mobile-1280.webp'
import aboutIllustration from '../../assets/lotus-harvest.webp'
import scenario1Illustration from '../../assets/farmer-3.webp'
import scenario2Illustration from '../../assets/drone-control.webp'
import scenario3Illustration from '../../assets/tom-om-lua.png'
import { translations } from '../../i18n'
import type { Language } from '../../i18n'
import { navigationTopics } from '../../app/navigationTopics'
import { modelSeasonsMapText } from '../map/modelSeasonsMapText'
import { scenario1DataText } from '../map/scenario1DataText'
import { scenario2DataText } from '../map/scenario2DataText'
import { scenario3DataText } from '../map/scenario3DataText'

export default function HomePage({ language }: { language: Language }) {
  const t = translations[language]
  const exploreRef = useRef<HTMLAnchorElement>(null)

  useEffect(() => {
    if (!window.matchMedia?.('(max-width: 767px)').matches) return
    const clearRestoredFocus = () => {
      if (document.activeElement === exploreRef.current) exploreRef.current?.blur()
    }
    clearRestoredFocus()
    const frame = window.requestAnimationFrame?.(clearRestoredFocus)
    window.addEventListener('pageshow', clearRestoredFocus)
    return () => {
      if (frame !== undefined) window.cancelAnimationFrame(frame)
      window.removeEventListener('pageshow', clearRestoredFocus)
    }
  }, [])

  return (
    <>
      <section className="home-hero" id="home" aria-labelledby="home-title">
        <picture className="hero-picture">
          <source media="(max-width: 600px)" srcSet={`${mobile640} 640w, ${mobile960} 960w, ${mobile1280} 1280w`} sizes="max(630px, calc(100svh - 120px))" />
          <img className="hero-art" src={landscape1920} srcSet={`${landscape1280} 1280w, ${landscape1920} 1920w, ${landscape2560} 2560w`} sizes="(max-width: 900px) 1230px, (max-width: 1800px) 1800px, 100vw" alt="" fetchPriority="high" width="4765" height="2480" />
        </picture>
        <div className="hero-shade" />
        <div className="hero-content">
          <h1 id="home-title">{t.heroTitle}{' '}<br /><span>{t.heroHighlight}</span></h1>
          <p className="hero-description">{t.heroDescription}</p>
          <p className="hero-project">{t.heroProject}</p>
          <div className="hero-actions">
            <a className="hero-primary" href="#home-about" ref={exploreRef}>{t.heroExplore}<span aria-hidden="true">{'↓'}</span></a>
          </div>
        </div>
      </section>

      <section className="home-about" id="home-about" aria-labelledby="home-about-title">
        <div className="home-about-inner content-width">
          <p className="eyebrow">STAR-FARM</p>
          <h2 id="home-about-title">{language === 'vi' ? 'Về dự án' : 'About the project'}</h2>
          <p className="home-about-copy">{language === 'vi'
            ? 'STAR-FARM là dự án do Liên minh châu Âu (EU) tài trợ với kinh phí 4,15 triệu euro, do Tổ chức Lương thực và Nông nghiệp Liên Hợp Quốc (FAO) triển khai trong giai đoạn 2023–2027. Dự án thúc đẩy chuyển đổi nông nghiệp sinh thái thông minh tại Đồng bằng sông Cửu Long, tăng khả năng chống chịu trước biến đổi khí hậu, suy thoái môi trường và các cú sốc từ bên ngoài.'
            : 'STAR-FARM is funded by the European Union (EU) with a contribution of €4.15 million and implemented by the Food and Agriculture Organization of the United Nations (FAO) from 2023 to 2027. The project supports smart agroecological transformation in the Mekong Delta and strengthens resilience to climate change, environmental degradation and other external shocks.'}</p>
          <p className="home-about-copy">{language === 'vi'
            ? 'Dự án hướng đến xây dựng chính sách và cơ chế hỗ trợ, củng cố chuỗi giá trị nông nghiệp sinh thái, nâng cao năng lực của các tổ chức nông dân, hợp tác xã và doanh nghiệp nông nghiệp, đồng thời tăng cường học hỏi và tư vấn thích ứng. Trang thông tin này giúp khám phá các kịch bản canh tác lúa ở Đồng Tháp đến năm 2050 qua bản đồ và các chỉ số kinh tế, tài nguyên và môi trường.'
            : 'The project aims to strengthen supportive policies and frameworks, consolidate agroecological value chains, build the capacity of farmer organizations, cooperatives and agricultural enterprises, and improve adaptive learning and advisory systems. This dashboard explores rice farming scenarios in Dong Thap through 2050 using maps and economic, resource and environmental indicators.'}</p>
          <p><a href="https://www.eeas.europa.eu/projects-star-farm_en" target="_blank" rel="noreferrer">{language === 'vi' ? 'Tìm hiểu thêm về dự án trên trang EU' : 'Read more about the project on the EU website'}</a></p>
        </div>
        <img className="home-about-illustration" src={aboutIllustration} alt="" loading="lazy" decoding="async" />
      </section>

      <section className="home-scenario1-data" id="home-scenario1-data" aria-labelledby="home-scenario1-data-title">
        <div className="home-scenario1-data-inner content-width">
          <p className="eyebrow">{t.scenarioCtaEyebrow}</p>
          <h2 id="home-scenario1-data-title">{language === 'vi' ? 'Kịch bản 1: ' : 'Scenario 1: '}{modelSeasonsMapText.scenario('scenario-1', language)}</h2>
          <p>{scenario1DataText(language).description}</p>
          <div className="home-scenario1-actions">
            <a href="#scenario-1-data-overview">{language === 'vi' ? 'Bảng thông tin' : 'Information table'}<span aria-hidden="true">{'>'}</span></a>
            <a href="#scenario-1-data-comparison">{language === 'vi' ? 'Bảng so sánh' : 'Comparison table'}<span aria-hidden="true">{'>'}</span></a>
            <a href="#map-scenario-1">{language === 'vi' ? 'Bản đồ' : 'Map'}<span aria-hidden="true">{'>'}</span></a>
          </div>
        </div>
        <img className="home-scenario1-illustration" src={scenario1Illustration} alt="" loading="lazy" decoding="async" />
      </section>

      <section className="home-scenario2-data" id="home-scenario2-data" aria-labelledby="home-scenario2-data-title">
        <div className="home-scenario2-data-inner content-width">
          <p className="eyebrow">{t.scenarioCtaEyebrow}</p>
          <h2 id="home-scenario2-data-title">{language === 'vi' ? 'Kịch bản 2: ' : 'Scenario 2: '}{modelSeasonsMapText.scenario('scenario-2', language)}</h2>
          <p>{scenario2DataText(language).description}</p>
          <div className="home-scenario2-actions">
            <a href="#scenario-2-data-overview">{language === 'vi' ? 'Bảng thông tin' : 'Information table'}<span aria-hidden="true">{'>'}</span></a>
            <a href="#scenario-2-data-comparison">{language === 'vi' ? 'Bảng so sánh' : 'Comparison table'}<span aria-hidden="true">{'>'}</span></a>
            <a href="#map-scenario-2">{language === 'vi' ? 'Bản đồ' : 'Map'}<span aria-hidden="true">{'>'}</span></a>
          </div>
        </div>
        <img className="home-scenario2-illustration" src={scenario2Illustration} alt="" loading="lazy" decoding="async" />
      </section>

      <section className="home-scenario3-data" id="home-scenario3-data" aria-labelledby="home-scenario3-data-title">
        <div className="home-scenario3-data-inner content-width">
          <p className="eyebrow">{t.scenarioCtaEyebrow}</p>
          <h2 id="home-scenario3-data-title">{language === 'vi' ? 'Kịch bản 3: ' : 'Scenario 3: '}{modelSeasonsMapText.scenario('scenario-3', language)}</h2>
          <p>{scenario3DataText(language).description}</p>
          <div className="home-scenario3-actions">
            <a href="#scenario-3-data-overview">{language === 'vi' ? 'Bảng thông tin' : 'Information table'}<span aria-hidden="true">{'>'}</span></a>
            <a href="#scenario-3-data-comparison">{language === 'vi' ? 'Bảng so sánh' : 'Comparison table'}<span aria-hidden="true">{'>'}</span></a>
            <a href="#map-scenario-3">{language === 'vi' ? 'Bản đồ' : 'Map'}<span aria-hidden="true">{'>'}</span></a>
          </div>
        </div>
        <img className="home-scenario3-illustration" src={scenario3Illustration} alt="" loading="lazy" decoding="async" />
      </section>

      <section className="home-explore content-width" id="home-explore" aria-label={t.homeExplore}>
        <aside className="glossary-callout" aria-labelledby="future-callout-title">
          <div><p className="eyebrow">{t.futureCtaEyebrow}</p><h2 id="future-callout-title">{t.navFuture}</h2><p>{t.futureCtaDescription}</p></div>
          <a href="#future">{t.navFuture}<span aria-hidden="true">{'>'}</span></a>
        </aside>
        <aside className="glossary-callout" aria-labelledby="map-callout-title">
          <div><p className="eyebrow">{t.mapCtaEyebrow} </p><h2 id="map-callout-title">{t.navMap}</h2><p>{t.mapCtaDescription}</p></div>
          <a href="#map">{t.navMap}<span aria-hidden="true">{'>'}</span></a>
        </aside>
        {navigationTopics.map((topic) => (
          <aside className="glossary-callout" key={topic.id} aria-labelledby={`${topic.id}-callout-title`}>
            <div><p className="eyebrow">{t.topicsCtaEyebrow}</p><h2 id={`${topic.id}-callout-title`}>{t[topic.label]}</h2><p>{t[topic.description]}</p></div>
            {topic.id === 'economics' ? <a href="#economics-overview">{t.economicExploreTitle}<span aria-hidden="true">{'>'}</span></a>
              : topic.id === 'resources' ? <a href="#resources-overview">{t.resourceExploreTitle}<span aria-hidden="true">{'>'}</span></a>
              : <a href="#environment-overview">{t.environmentExploreTitle}<span aria-hidden="true">{'>'}</span></a>}
          </aside>
        ))}
        <aside className="glossary-callout" aria-labelledby="scenario-callout-title">
          <div><p className="eyebrow">{t.scenarioCtaEyebrow}</p><h2 id="scenario-callout-title">{t.navScenarioDetails}</h2><p>{t.scenarioCtaDescription}</p></div>
          <a href="#scenario-details">{t.navScenarioDetails}<span aria-hidden="true">{'>'}</span></a>
        </aside>
      </section>
    </>
  )
}
