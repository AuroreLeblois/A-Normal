import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { getTranslations } from '../i18n'
import { useLocale } from '../hooks/useLocale'

function NewsCarousel() {
  const [locale] = useLocale()
  const t = getTranslations(locale)
  const [activeIndex, setActiveIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const news = t.home.news.items
  const activeNews = news[activeIndex]
  const wrappedImageSrc = `${import.meta.env.BASE_URL}images/buymeacoffee-wrapped-2026.png`

  useEffect(() => {
    if (isPaused || isOpen || news.length < 2) return

    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % news.length)
    }, 7000)

    return () => window.clearInterval(timer)
  }, [isPaused, isOpen, news.length])

  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false)
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  const showPrevious = () => {
    setActiveIndex((current) => (current - 1 + news.length) % news.length)
  }

  const showNext = () => {
    setActiveIndex((current) => (current + 1) % news.length)
  }

  if (!activeNews) return null

  return (
    <section className="news-section" aria-labelledby="news-title">
      <div className="news-section-inner">
        <div className="news-heading">
          <span className="home-section-label">{t.home.news.eyebrow}</span>
          <h2 id="news-title" className="news-title">{t.home.news.title}</h2>
        </div>

        <div
          className="news-carousel"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocus={() => setIsPaused(true)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setIsPaused(false)
          }}
        >
          <button className="news-slide" type="button" onClick={() => setIsOpen(true)}>
            <img src={wrappedImageSrc} alt="" className="news-slide-image" />
            <span className="news-slide-content">
              <span className="news-slide-date">{activeNews.date}</span>
              <span className="news-slide-title">{activeNews.title}</span>
              <span className="news-slide-summary">{activeNews.summary}</span>
              <span className="news-slide-cta">{t.home.news.readMore} <span aria-hidden="true">↗</span></span>
            </span>
          </button>

          {news.length > 1 && (
            <div className="news-controls" aria-label={t.home.news.controlsLabel}>
              <button type="button" className="news-arrow" onClick={showPrevious} aria-label={t.home.news.previous}>←</button>
              <span className="news-counter">{activeIndex + 1} / {news.length}</span>
              <button type="button" className="news-arrow" onClick={showNext} aria-label={t.home.news.next}>→</button>
            </div>
          )}
        </div>
      </div>

      {isOpen && createPortal(
        <div className="news-modal" role="dialog" aria-modal="true" aria-labelledby="news-modal-title">
          <button className="news-modal-close" type="button" onClick={() => setIsOpen(false)} aria-label={t.home.news.close}>×</button>
          <div className="news-modal-inner">
            <img src={wrappedImageSrc} alt="" className="news-modal-image" />
            <div className="news-modal-copy">
              <span className="news-slide-date">{activeNews.date}</span>
              <h2 id="news-modal-title">{activeNews.title}</h2>
              <p>{activeNews.body}</p>
              <p className="news-modal-note">{t.home.news.universeNote}</p>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </section>
  )
}

export default NewsCarousel
