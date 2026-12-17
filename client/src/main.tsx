import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { applyTone } from './theme/tone'
import { applyMaterial } from './theme/material'
// Self-hosted default typefaces (no third-party font requests). Any other
// font the user picks is loaded on demand — see theme/fontLoaders.ts.
import '@fontsource-variable/geist'
import '@fontsource-variable/jetbrains-mono'
// Newsreader: the Field Journal serif (the house style), loaded up front so
// titles never swap faces after the first paint.
import '@fontsource-variable/newsreader/opsz.css'
// Nexora Ink faces (docs/redesign/01 §5): declared for everyone, downloaded only
// where used — under <html data-ui="ink">, and Devanagari only when Hindi is on screen.
import '@fontsource-variable/inter/opsz.css'
import '@fontsource-variable/newsreader/opsz-italic.css'
import '@fontsource/tiro-devanagari-hindi/devanagari-400.css'
import '@fontsource/tiro-devanagari-hindi/devanagari-400-italic.css'
import '@fontsource/ibm-plex-sans-devanagari/devanagari-400.css'
import '@fontsource/ibm-plex-sans-devanagari/devanagari-500.css'
import '@fontsource/ibm-plex-sans-devanagari/devanagari-600.css'
import './index.css'
import './styles/reading.css'
import './styles/reader.css'
import './styles/search.css'
import './styles/journal.css'
import 'virtual:nexora-theme.css'
import './theme/styles.css'
import './theme/themes.css'
import './theme/personal.css'
// Nexora Ink (docs/redesign): tokens, then the bridge that points old names at them. Both apply only under <html data-ui="ink">.
import './styles/ink.css'
import './styles/ink-kit.css'
import './styles/ink-bridge.css'
import { loadCodeFont, loadUiFont } from './theme/fontLoaders'
import App from './App'
import { AuthProvider } from './context/AuthContext'
import { ToastProvider } from './components/ui'
import { SocketProvider } from './lib/socket'
import { SiteProvider } from './context/SiteContext'
import { ThemeProvider } from './context/ThemeContext'
import { InkMotionConfig } from './theme/InkMotionConfig'
import { DefaultStyleSync } from './components/look/DefaultStyleSync'
import { initFaviconFx } from './lib/faviconFx'
import { initSentry } from './lib/sentry'

initSentry()
// The first-paint script has already put the chosen fonts on <html>; start
// fetching them now, before React renders, so the swap is as early as it can be.
void loadUiFont(document.documentElement.dataset.font ?? '')
void loadCodeFont(document.documentElement.dataset.codeFont ?? '')

initFaviconFx()

// The chosen theme tone and box material for each mode (Appearance).
applyTone()
applyMaterial()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* Every motion animation honours the reduced-motion setting. */}
    <InkMotionConfig>
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <SocketProvider>
            <SiteProvider>
              <DefaultStyleSync />
              <App />
            </SiteProvider>
          </SocketProvider>
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
    </InkMotionConfig>
  </StrictMode>,
)
