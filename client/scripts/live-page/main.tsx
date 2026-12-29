// The live computer on a page of its own, to look at before it is on the site: npx vite --config scripts/live-page/vite.config.ts (from client/)
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import '@fontsource-variable/jetbrains-mono'
import '@fontsource-variable/inter/opsz.css'
import '../../src/index.css'
import 'virtual:nexora-theme.css'
import '../../src/styles/ink.css'
import '../../src/styles/ink-kit.css'
import '../../src/styles/ink-dropdown.css'
import '../../src/styles/ink-bridge.css'
import '../../src/styles/ink-premium.css'
import '../../src/styles/ink-finish.css'
import Explorer from '../../src/motion/computer/live/Explorer'

const q = new URLSearchParams(location.search)
createRoot(document.getElementById('root')!).render(<MemoryRouter><Explorer page start={Number(q.get('stop') ?? 0)} /></MemoryRouter>)
