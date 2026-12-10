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
    if (location.pathname !== '/') return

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
  }, [location.pathname])

  return null
}

function App() {
  const [locale] = useLocale()
  const t = getTranslations(locale)

  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <PageViewTracker />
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
