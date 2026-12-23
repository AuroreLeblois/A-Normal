import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import Header from './components/Header'
import Footer from './components/Footer'
import { getTranslations } from './i18n'
import { useLocale } from './hooks/useLocale'

const HomePage = lazy(() => import('./pages/HomePage'))
const MJPage = lazy(() => import('./pages/MJPage'))
const PlayersPage = lazy(() => import('./pages/PlayersPage'))
const AboutPage = lazy(() => import('./pages/AboutPage'))
const LegalPage = lazy(() => import('./pages/LegalPage'))

type GoatCounterWindow = Window & {
  goatcounter?: {
    count?: (data: { path: string }) => void
  }
}

function PageViewTracker() {
  const location = useLocation()

  useEffect(() => {
    const goatcounter = (window as GoatCounterWindow).goatcounter
    const path = `${window.location.pathname}${window.location.search}${window.location.hash}`

    if (goatcounter?.count) {
      goatcounter.count({ path })
      return
    }

    let timeout = 0
    const interval = window.setInterval(() => {
      const count = (window as GoatCounterWindow).goatcounter?.count
      if (!count) return

      window.clearInterval(interval)
      window.clearTimeout(timeout)
      count({ path })
    }, 50)

    timeout = window.setTimeout(() => window.clearInterval(interval), 5000)

    return () => {
      window.clearInterval(interval)
      window.clearTimeout(timeout)
    }
  }, [location.pathname, location.search, location.hash])

  return null
}

function SeoMetadata() {
  const location = useLocation()
  const [locale] = useLocale()
  const titles: Record<string, string> = locale === 'fr'
    ? {
        '/': 'A/Normal — Ressources gratuites de jeu de rôle',
        '/meneur': 'Ressources pour Maître du Jeu — A/Normal',
        '/joueurs': 'Fiches et outils pour joueurs — A/Normal',
        '/a-propos': 'À propos de A/Normal — Jeu de rôle',
        '/mentions-legales': 'Mentions légales — A/Normal',
      }
    : {
        '/': 'A/Normal — Free tabletop RPG resources',
        '/meneur': 'Game Master resources — A/Normal',
        '/joueurs': 'Character sheets and player tools — A/Normal',
        '/a-propos': 'About A/Normal — Tabletop RPG',
        '/mentions-legales': 'Legal notice — A/Normal',
      }
  const description = locale === 'fr'
    ? 'Fiches, scénarios, plans et outils officiels pour jouer à A/Normal.'
    : 'Official character sheets, scenarios, maps and tools for playing A/Normal.'

  useEffect(() => {
    const title = titles[location.pathname] ?? titles['/']
    document.title = title
    const meta = document.querySelector('meta[name="description"]')
    meta?.setAttribute('content', description)
    const canonical = document.querySelector('link[rel="canonical"]')
    canonical?.setAttribute('href', `https://auroreleblois.github.io/A-Normal${location.pathname === '/' ? '/' : location.pathname}`)
  }, [location.pathname, locale])

  return null
}

function App() {
  const [locale] = useLocale()
  const t = getTranslations(locale)

  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <PageViewTracker />
      <SeoMetadata />
      <Header />
      <div className="content-wrapper">
        <Suspense fallback={<div className="loading">{t.app.loading}</div>}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/meneur" element={<MJPage />} />
            <Route path="/joueurs" element={<PlayersPage />} />
            <Route path="/a-propos" element={<AboutPage />} />
            <Route path="/mentions-legales" element={<LegalPage />} />
          </Routes>
        </Suspense>
      </div>
      <Footer />
    </BrowserRouter>
  )
}

export default App
