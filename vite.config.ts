import { defineConfig, Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// Plugin pour charger le CSS de manière asynchrone (non-bloquant)
function asyncCssPlugin(): Plugin {
  return {
    name: 'async-css',
    transformIndexHtml(html) {
      // Remplace <link rel="stylesheet"> par un chargement asynchrone
      return html.replace(
        /<link rel="stylesheet" crossorigin href="([^"]+)">/g,
        `<link rel="preload" href="$1" as="style" onload="this.onload=null;this.rel='stylesheet'">
<noscript><link rel="stylesheet" href="$1"></noscript>`
      )
    }
  }
}

export default defineConfig(({ command }) => ({
  plugins: [
    react(),
    asyncCssPlugin(),
    VitePWA({
      registerType: 'autoUpdate',
      // Différer l'inscription du SW pour ne pas bloquer le rendu
      injectRegister: null,
      workbox: {
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
        // Assets JS/CSS avec hash - cache longue durée (1 an)
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2}'],
        runtimeCaching: [
          {
            // Assets statiques hashés - CacheFirst (1 an)
            urlPattern: /\.(?:js|css)$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'static-assets',
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 60 * 60 * 24 * 365 // 1 an
              }
            }
          },
          {
            // Images et polices - NetworkFirst pour éviter de conserver un ancien visuel
            urlPattern: /\.(?:png|jpg|jpeg|svg|gif|webp|ico|woff|woff2)$/,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'images-fonts-v2',
              networkTimeoutSeconds: 5,
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 * 24 * 30 // 30 jours
              }
            }
          },
          {
            // Fichiers JSON (données) - StaleWhileRevalidate (rafraîchit en arrière-plan)
            urlPattern: /\.json$/,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'json-data',
              networkTimeoutSeconds: 5,
              expiration: {
                maxEntries: 20,
                maxAgeSeconds: 60 * 60 * 24 // 1 jour
              }
            }
          },
          {
            // PDFs - CacheFirst (7 jours)
            urlPattern: /\.pdf$/,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'pdf-files',
              networkTimeoutSeconds: 8,
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 60 * 60 * 24 * 7 // 7 jours
              }
            }
          }
        ]
      },
      manifest: {
        name: 'A/Normal - Ressources',
        short_name: 'A/Normal',
        description: 'Ressources officielles du jeu de rôle A/Normal',
        theme_color: '#1a1a2e',
        background_color: '#1a1a2e',
        display: 'standalone',
        icons: [
          {
            src: 'favicon.svg',
            sizes: 'any',
            type: 'image/svg+xml'
          }
        ]
      }
    })
  ],
  base: command === 'build' ? '/A-Normal/' : '/',
  build: {
    outDir: 'dist',
    // Optimisations pour réduire le JavaScript inutilisé
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true
      }
    },
    rollupOptions: {
      output: {
        // Séparation des vendors pour un meilleur caching
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'router': ['react-router-dom'],
          'ui': ['react-kariu']
        }
      }
    },
    target: 'es2020',
    cssCodeSplit: true,
    // Inliner les petits fichiers pour réduire les requêtes
    assetsInlineLimit: 4096,
    // Désactiver le polyfill modulepreload (supporté par les navigateurs modernes)
    modulePreload: {
      polyfill: false
    }
  }
}))
