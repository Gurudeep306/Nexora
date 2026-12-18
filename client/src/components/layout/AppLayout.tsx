import { lazy, Suspense, useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Topbar } from './Topbar'
import { PageErrorBoundary } from './PageErrorBoundary'
import { ShortcutsDialog } from './ShortcutsDialog'
import { MobileTabBar } from './MobileTabBar'
import { Deck } from './Deck'
import { isReaderRoute } from '@/components/reader/panels'
import { RouteProgress } from './RouteProgress'
import { LookSync } from '../look/LookSync'
import { DockSync } from './DockSync'
import { GlobalActions } from '@/voice/actions/GlobalActions'
import { AgentProvider } from '@/context/AgentContext'
import { cn } from '@/lib/utils'
import { useSite } from '@/context/SiteContext'
import { featureForPath } from '@/lib/site'
import { SiteBanners } from '@/components/site/SiteBanners'
import { PartOff, SectionOff } from '@/components/site/SectionOff'
import { DUR, EASE_EMPHASIZED } from '@/lib/motion'
import { useIdleReady } from '@/lib/idle'
import { paletteIsMounted, queuePalette } from './palette'
import { useInk } from '@/lib/ink'
import { AppErrorBoundary } from '@/components/shell/feedback/PageError'

// Not needed to draw a page: loaded as their own chunks once the browser is
// idle (lib/idle.ts), so every page paints and answers sooner.
// The Nexora Ink frame: only staff see it before the flip, so it stays out of everyone's first load.
const InkShell = lazy(() => import('@/components/shell/InkShell').then((m) => ({ default: m.InkShell })))
// The admin console has its own frame with nothing from the member app (06 F0).
const AdminFrame = lazy(() => import('@/components/admin/console/ink/AdminFrame').then((m) => ({ default: m.AdminFrame })))
const CommandPalette = lazy(() => import('./CommandPalette').then((m) => ({ default: m.CommandPalette })))
const AgentPanel = lazy(() => import('./AgentPanel').then((m) => ({ default: m.AgentPanel })))
const TeacherHost = lazy(() => import('@/voice/teacher/TeacherHost').then((m) => ({ default: m.TeacherHost })))

export function AppLayout() {
  const ink = useInk()
  const { pathname } = useLocation()
  // Nexora Ink draws its own frame (docs/redesign/02-shell.md §2); the old body stays for everyone else until the flip.
  if (ink)
    return (
      <AppErrorBoundary>
        <Suspense fallback={null}>{pathname === '/admin' || pathname.startsWith('/admin/') ? <AdminFrame /> : <InkShell />}</Suspense>
      </AppErrorBoundary>
    )
  return <OldLayout />
}

function OldLayout() {
  const location = useLocation()
  // Workspace pages (the solver) use the full width; everything else sits in a centred column.
  // Solving and reading use the whole window.
  const wide = location.pathname.startsWith('/solve') || isReaderRoute(location.pathname)
  // Sections an admin switched off (feature flags) render a notice instead.
  const { featureOn, blockedPart } = useSite()
  // Admin → Site map: parts hidden, staff only or coming soon for this viewer
  // (it says which); the older flag notice only when no part is known.
  const partOff = blockedPart(location.pathname + location.search)
  const flag = featureForPath(location.pathname)
  const sectionOff = !partOff && flag && !featureOn(flag) ? flag : null
  // The theme's drawn scene sits behind every page except reading and solving,
  // which keep a calm, plain paper.

  // The palette, the AI panel and the voice teacher mount once the page is idle;
  // ⌘K, Ctrl+K, "/" or a request to open the palette before then mounts it at once.
  const [idle, wake] = useIdleReady()
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (paletteIsMounted()) return
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target as HTMLElement)?.tagName) || (e.target as HTMLElement)?.isContentEditable
      if (((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !typing)) {
        e.preventDefault()
        queuePalette()
        wake()
      }
    }
    const onOpen = () => wake()
    // Until the palette has mounted (its own listeners take over from then).
    window.addEventListener('keydown', onKey)
    window.addEventListener('nexora:palette', onOpen)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('nexora:palette', onOpen)
    }
  }, [wake])

  // Start every page at the top (Nexora Ink's InkShell restores scroll instead, 02-shell.md §21.4).
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [location.pathname])

  return (
    <AgentProvider>
    <div className="relative min-h-dvh">
      <a
        href="#main-content"
        className="fixed top-2 left-2 z-[1400] -translate-y-20 rounded-[var(--radius-control)] bg-accent-brand px-3 py-2 text-sm font-semibold text-on-accent-brand transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>
      <LookSync />
      <DockSync />
      <GlobalActions />

      <RouteProgress />
      {idle && (
        <Suspense fallback={null}>
          <CommandPalette />
        </Suspense>
      )}
      <ShortcutsDialog />

      <div className="relative z-10 flex min-h-dvh flex-col">
        <SiteBanners />
        <Topbar />
        <main
          id="main-content"
          tabIndex={-1}
          className={cn(
            'min-w-0 flex-1 px-4 pt-6 pb-24 outline-none md:px-6 md:pb-28 lg:px-8',
            wide && 'lg:px-5 lg:pt-4',
          )}
        >
          <div className={cn(!wide && 'mx-auto w-full max-w-[1320px]')}>
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                /* Position only: an opacity fade would make this wrapper a
                   backdrop root, and every glass card inside would lose its
                   blur for the length of the transition. */
                initial={{ y: 6 }}
                animate={{ y: 0 }}
                exit={{ transition: { duration: 0 } }}
                transition={{ duration: DUR.slow, ease: EASE_EMPHASIZED }}
              >
                <PageErrorBoundary key={location.pathname}>
                  {sectionOff ? <SectionOff flag={sectionOff} /> : partOff ? <PartOff part={partOff} /> : <Outlet />}
                </PageErrorBoundary>
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
      <MobileTabBar />
      <Deck />
      {idle && (
        <Suspense fallback={null}>
          <TeacherHost />
          {featureOn('ai_tutor') && <AgentPanel />}
        </Suspense>
      )}
    </div>
    </AgentProvider>
  )
}
