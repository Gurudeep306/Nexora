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
import './styles/ink-rupee.css' // the rupee sign alone, not the 130 kB file that holds it (after Inter)
import '@fontsource-variable/newsreader/opsz-italic.css'
import './styles/ink-devanagari.css' // the Devanagari faces with their unicode-range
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
import './styles/ink-dropdown.css' // the dropdown pack (components/sc/dropdown.tsx)
import './styles/ink-shell.css'
import './styles/ink-bridge.css'
import './styles/ink-premium.css' // the premium layer: colour per area, depth, type, kit parts (docs/redesign/polish)
import './styles/ink-finish.css' // the finish layer: warm ground, soft 2px edges, pills, serif titles (polish/research/finish.md)
import './styles/print.css'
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
import { apiUrl } from './lib/api'
import { startBoot } from './lib/boot'
import { initSentry } from './lib/sentry'
import { initVitals } from './lib/vitals'

initSentry()
initVitals()
// Who is here and what the site allows: asked before the first render (index.html usually has already).
startBoot([apiUrl('/api/auth/status'), apiUrl('/api/site/status')])
// The first-paint script has already put the chosen fonts on <html>; start
// fetching them now, before React renders, so the swap is as early as it can be.
void loadUiFont(document.documentElement.dataset.font ?? '')
void loadCodeFont(document.documentElement.dataset.codeFont ?? '')

initFaviconFx()

// The page-change animation (React's <ViewTransition> in the Ink shell) gives up
// when a heavy page takes longer than the browser allows to draw; the page still
// opens, only the fade is skipped. The browser reports that as an unhandled
// error: it is not one, so it is not shown or reported.
window.addEventListener('unhandledrejection', (e) => {
  const r = e.reason
  if (r instanceof DOMException && (r.name === 'TimeoutError' || r.name === 'AbortError' || r.name === 'InvalidStateError') && /transition/i.test(r.message)) e.preventDefault()
})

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
