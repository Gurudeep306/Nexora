// The live computer on a page of its own, to look at before it is on the site: npx vite --config scripts/live-page/vite.config.ts (from client/). ?thing=relay shows one of the things, ?lab=core-wide a lab of the notes.
import { Suspense } from 'react'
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
import { ThingView } from '../../src/motion/computer/live/Thing'
import { LABS } from '../../src/gate/notes/labs'
import type { ThingId } from '../../src/motion/computer/live/things'

const q = new URLSearchParams(location.search)
const Lab = LABS[(q.get('lab') ?? '') as keyof typeof LABS]
createRoot(document.getElementById('root')!).render(<MemoryRouter>{Lab ? <Suspense><Lab /></Suspense> : q.get('thing') ? <ThingView id={q.get('thing') as ThingId} /> : <Explorer page start={Number(q.get('stop') ?? 0)} />}</MemoryRouter>)
