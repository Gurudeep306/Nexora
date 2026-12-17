import { StrictMode } from 'react'
import { MotionConfig } from 'motion/react'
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
import './styles/ink-bridge.css'
import { loadCodeFont, loadUiFont } from './theme/fontLoaders'
import App from './App'
import { AuthProvider } from './context/AuthContext'
import { ToastProvider } from './components/ui'
import { SocketProvider } from './lib/socket'
import { SiteProvider } from './context/SiteContext'
import { ThemeProvider } from './context/ThemeContext'
import { DefaultStyleSync } from './components/look/DefaultStyleSync'
import { initFaviconFx } from './lib/faviconFx'
import { initSentry } from './lib/sentry'
import { initVitals } from './lib/vitals'

initSentry()
initVitals()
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
    <MotionConfig reducedMotion="user">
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
    </MotionConfig>
  </StrictMode>,
)
