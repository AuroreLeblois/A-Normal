import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ThemeProvider } from 'react-kariu'
import { customThemeDark } from './style/customTheme'
import App from './App'
import './App.css'

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    const swUrl = `${import.meta.env.BASE_URL}sw.js`
    const hadController = Boolean(navigator.serviceWorker.controller)
    let hasReloaded = false

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || hasReloaded) return

      hasReloaded = true
      void caches
        .keys()
        .then((cacheNames) => Promise.all(cacheNames.map((cacheName) => caches.delete(cacheName))) )
        .finally(() => window.location.reload())
    })

    void navigator.serviceWorker
      .register(swUrl)
      .then((registration) => registration.update())
      .catch(() => {
        // Keep app startup resilient if service worker registration fails.
      })
  })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider initialTheme="dark" customThemes={{ dark: customThemeDark }}>
      <App />
    </ThemeProvider>
  </StrictMode>
)
