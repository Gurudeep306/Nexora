/*
  The Nexora Ink frame (docs/redesign/02-shell.md §2): sidebar, top bar, the
  main column and the global hosts, so a page draws only its own content.
  The main column scrolls the window (Back, find-in-page and scroll
  restoration keep working). The frame never animates; the sidebar is fixed
  with a spacer column that changes once per toggle.

  Widths (§1.2): phones get the phone top bar, the five-tab bar and the You
  sheet (§4, §5); tablet starts as the rail and expands over the page; desktop and wide use
  the person's choice (expanded by default). Focus routes (readers, Solve,
  Engineering lessons) hide the sidebar but let it peek; the exam console
  hides every part of the shell (D43).
*/
import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState, ViewTransition } from 'react'
import { Outlet, useLocation, useSearchParams } from 'react-router-dom'
import { PageErrorBoundary } from '@/components/layout/PageErrorBoundary'
import { ShortcutsDialog } from '@/components/layout/ShortcutsDialog'
import { RouteProgress } from '@/components/layout/RouteProgress'
import { DockSync } from '@/components/layout/DockSync'
import { paletteIsMounted, queuePalette } from '@/components/layout/palette'
import { LookSync } from '@/components/look/LookSync'
import { SiteBanners } from '@/components/site/SiteBanners'
import { PartOff, SectionOff } from '@/components/site/SectionOff'
import { GlobalActions } from '@/voice/actions/GlobalActions'
import { AgentProvider } from '@/context/AgentContext'
import { useSite } from '@/context/SiteContext'
import { featureForPath } from '@/lib/site'
import { useIdleReady } from '@/lib/idle'
import { announce } from '@/lib/announce'
import { prefersReducedMotion } from '@/lib/inkMotion'
import { ShellSync } from './ShellSync'
import { PageTitle } from './PageTitle'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'
import { PhoneTopBar } from './PhoneTopBar'
import { TabBar } from './TabBar'
import { YouSheet } from './YouSheet'
import { focusMode, isReaderPath } from './nav'
import { setDevice, useShell } from './shellStore'
import { useFinePointer, useViewport } from './useViewport'

const CommandPalette = lazy(() => import('@/components/layout/CommandPalette').then((m) => ({ default: m.CommandPalette })))
const AgentPanel = lazy(() => import('@/components/layout/AgentPanel').then((m) => ({ default: m.AgentPanel })))
const TeacherHost = lazy(() => import('@/voice/teacher/TeacherHost').then((m) => ({ default: m.TeacherHost })))

const PEEK_OPEN_MS = 120
const PEEK_CLOSE_MS = 300

function typingIn(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null
  return !!el && (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable)
}

export function InkShell() {
  const location = useLocation()
  const { pathname } = location
  const viewport = useViewport()
  const fine = useFinePointer()
  const { device, account } = useShell()
  const { featureOn, blockedPart } = useSite()
  const focus = focusMode(pathname)
  const phone = viewport === 'phone'
  const tablet = viewport === 'tablet'
  // The You sheet (phones): opened by the avatar, or by ?sheet=you (push notifications that point at Settings).
  const [params, setParams] = useSearchParams()
  const youOpen = params.get('sheet') === 'you'
  const youTrigger = useRef<HTMLButtonElement>(null)
  const setYouOpen = useCallback(
    (open: boolean) =>
      setParams(
        (q) => {
          const next = new URLSearchParams(q)
          if (open) next.set('sheet', 'you')
          else next.delete('sheet')
          return next
        },
        { replace: !open },
      ),
    [setParams],
  )

  // The width the person chose; first visit: expanded on desktop, rail on tablet.
  const chosen = device.sidebar ?? (tablet ? 'rail' : 'expanded')
  // Floating sidebars belong to the page they were opened on: a new page closes them.
  const [overlayAt, setOverlayAt] = useState<string | null>(null) // tablet: expanded over the page
  const [peekAt, setPeekAt] = useState<string | null>(null)
  const overlay = tablet && overlayAt === pathname
  const peek = peekAt === pathname
  const setOverlay = useCallback((on: boolean | ((o: boolean) => boolean)) => setOverlayAt((cur) => ((typeof on === 'function' ? on(cur === pathname) : on) ? pathname : null)), [pathname])
  const setPeek = useCallback((on: boolean | ((p: boolean) => boolean)) => setPeekAt((cur) => ((typeof on === 'function' ? on(cur === pathname) : on) ? pathname : null)), [pathname])
  const peekTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  // What is drawn in the column: phones and the exam draw nothing; focus routes hide it.
  const columnMode: 'expanded' | 'rail' | 'hidden' =
    phone || focus !== 'none' ? 'hidden' : tablet ? (chosen === 'hidden' ? 'hidden' : 'rail') : chosen
  const canPeek = !phone && focus !== 'exam' && fine && columnMode === 'hidden'

  const toggle = useCallback(
    (fromKeys = false) => {
      if (phone || focus === 'exam') return
      if (focus === 'focus') {
        setPeek((p) => !p)
        return
      }
      if (tablet) {
        setOverlay((o) => !o)
        return
      }
      const next = chosen === 'expanded' ? device.sidebarNarrow : 'expanded'
      setDevice({ sidebar: next })
      // Keyboard toggles never animate (02 §3 Motion).
      if (fromKeys) document.documentElement.dataset.shellInstant = ''
      announce(next === 'expanded' ? 'Sidebar expanded' : next === 'rail' ? 'Sidebar collapsed to icons' : 'Sidebar hidden. Press Command Backslash to show it.')
      if (fromKeys) requestAnimationFrame(() => requestAnimationFrame(() => delete document.documentElement.dataset.shellInstant))
    },
    [phone, focus, tablet, chosen, device.sidebarNarrow, setOverlay, setPeek],
  )

  // ⌘\ (Ctrl+\) anywhere; "[" when single-letter keys are on and the page is not a reader ([ ] fold its panels).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '\\' && (e.metaKey || e.ctrlKey) && !e.altKey) {
        e.preventDefault()
        toggle(true)
        return
      }
      if (e.key === 'Escape' && (overlay || peek)) {
        setOverlay(false)
        setPeek(false)
        return
      }
      if (e.key === '[' && !e.metaKey && !e.ctrlKey && !e.altKey && account.singleKeys && !typingIn(e.target) && !isReaderPath(pathname) && focus !== 'exam') {
        e.preventDefault()
        toggle(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [toggle, overlay, peek, account.singleKeys, pathname, focus, setOverlay, setPeek])

  // The palette and the AI panel load once the page is idle (lib/idle.ts); ⌘K, Ctrl+K or "/" wake them early.
  const [idle, wake] = useIdleReady()
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (paletteIsMounted()) return
      if (((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !typingIn(e.target))) {
        e.preventDefault()
        queuePalette()
        wake()
      }
    }
    const onOpen = () => wake()
    window.addEventListener('keydown', onKey)
    window.addEventListener('nexora:palette', onOpen)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('nexora:palette', onOpen)
    }
  }, [wake])

  // Attributes page CSS can react to (02 §2).
  const drawn = overlay ? 'overlay' : peek ? 'peek' : columnMode
  useLayoutEffect(() => {
    const html = document.documentElement
    html.dataset.shellSidebar = phone ? 'none' : drawn
    html.dataset.shellFocus = focus
    return () => {
      delete html.dataset.shellSidebar
      delete html.dataset.shellFocus
    }
  }, [phone, drawn, focus])

  const startPeek = () => {
    clearTimeout(peekTimer.current)
    peekTimer.current = setTimeout(() => setPeek(true), prefersReducedMotion() ? 0 : PEEK_OPEN_MS)
  }
  const holdPeek = () => clearTimeout(peekTimer.current)
  useEffect(() => () => clearTimeout(peekTimer.current), [])
  // While peeking, the pointer's distance from the panel decides: past its edge it closes after 300ms,
  // back over it the close is cancelled (enter/leave alone miss a panel that slid in under a resting pointer).
  useEffect(() => {
    if (!peek) return
    const edge = device.sidebarWidth + 16
    let closing = false
    const onMove = (e: PointerEvent) => {
      const away = e.clientX > edge
      if (away && !closing) {
        closing = true
        clearTimeout(peekTimer.current)
        peekTimer.current = setTimeout(() => setPeek(false), PEEK_CLOSE_MS)
      } else if (!away && closing) {
        closing = false
        clearTimeout(peekTimer.current)
      }
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [peek, device.sidebarWidth, setPeek])

  const partOff = blockedPart(pathname + location.search)
  const flag = featureForPath(pathname)
  const sectionOff = !partOff && flag && !featureOn(flag) ? flag : null
  const spacer = columnMode === 'expanded' ? `${device.sidebarWidth}px` : columnMode === 'rail' ? '56px' : '0px'

  const page = (
    <ViewTransition default="none" enter="ink-page" exit="ink-page" update="ink-page">
      <div key={pathname} className="ink-page-root">
        <PageErrorBoundary key={pathname}>
          {sectionOff ? <SectionOff flag={sectionOff} /> : partOff ? <PartOff part={partOff} /> : <Outlet />}
        </PageErrorBoundary>
      </div>
    </ViewTransition>
  )

  return (
    <AgentProvider>
      <a href="#main-content" className="ink-skip">
        Skip to content
      </a>
      <LookSync />
      <DockSync />
      <ShellSync />
      <PageTitle />
      <GlobalActions />
      <RouteProgress />
      {idle && (
        <Suspense fallback={null}>
          <CommandPalette />
        </Suspense>
      )}
      <ShortcutsDialog />

      <div className="ink-shell" data-focus={focus} style={{ ['--sb-w' as string]: spacer }}>
        {focus !== 'exam' && !phone && columnMode !== 'hidden' && (
          <Sidebar mode={columnMode === 'rail' ? 'rail' : 'expanded'} onToggle={() => toggle(false)} />
        )}
        {focus !== 'exam' && !phone && (overlay || peek) && (
          <>
            {overlay && <div className="ink-scrim sb-scrim" aria-hidden="true" onClick={() => setOverlay(false)} />}
            <Sidebar
              mode="expanded"
              floating={overlay ? 'overlay' : 'peek'}
              onToggle={() => (overlay ? setOverlay(false) : setPeek(false))}
              onNavigate={() => {
                setOverlay(false)
                setPeek(false)
              }}
            />
          </>
        )}
        {canPeek && !peek && <div className="sb-peek-strip" aria-hidden="true" onPointerEnter={startPeek} onPointerLeave={holdPeek} />}

        <div className="ink-column">
          <SiteBanners />
          {focus === 'exam' ? null : phone ? <PhoneTopBar onOpenYou={() => setYouOpen(true)} youRef={youTrigger} /> : <TopBar sidebarHidden={columnMode === 'hidden'} onShowSidebar={() => toggle(false)} />}
          <main id="main-content" tabIndex={-1} className="ink-main" data-focus={focus}>
            {page}
          </main>
        </div>
      </div>

      {phone && focus === 'none' && <TabBar />}
      {phone && <YouSheet open={youOpen} onOpenChange={setYouOpen} returnFocus={youTrigger} />}
      {idle && (
        <Suspense fallback={null}>
          <TeacherHost />
          {featureOn('ai_tutor') && <AgentPanel />}
        </Suspense>
      )}
    </AgentProvider>
  )
}
