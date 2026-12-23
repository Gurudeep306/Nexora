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
import { pageKey } from '@/lib/pageKey'
import { addTransitionType, lazy, startTransition, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState, ViewTransition } from 'react'
import { Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { PrintFooter } from './PrintFooter'
import { useTrailRecorder } from '@/lib/backNav'
import { PageErrorBoundary } from './feedback/PageError'
import { openShortcuts } from '@/components/layout/ShortcutsDialog'
import { PageLoading } from '@/components/page/Loading'
import { InPage } from '@/lib/inPage'
import { DockSync } from '@/components/layout/DockSync'
import { openPaletteWithQuery, paletteIsMounted, queuePalette } from '@/components/layout/palette'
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
import { CustomizeHost } from './CustomizeHost'
import { TopBar } from './TopBar'
import { PhoneTopBar } from './PhoneTopBar'
import { CallCapsule } from './call/CallCapsule'
import { ConnectionChip } from './feedback/ConnectionChip'
import { UpdateBanner } from './feedback/UpdateBanner'
import { getActiveCall } from '@/live/activeCall'
import { TabBar } from './TabBar'
import { YouSheet } from './YouSheet'
import { edgePeek, focusMode, isReaderPath } from './nav'
import { areaHue } from '@/components/ink/areas'
import { getShell, setDevice, useShell } from './shellStore'
import { useFinePointer, useViewport } from './useViewport'
import { useKeys } from './keys/useKeys'
import { usePanelMode } from './panels/RightPanel'
import { InboxPanel } from './inbox/InboxPanel'
import { openAssistantEvent } from '@/context/AgentContext'
import { GO_TO, goTarget } from './keys/keymap'
import { ShortcutSheet } from './keys/ShortcutSheet'

const Palette = lazy(() => import('./palette/Palette').then((m) => ({ default: m.Palette })))
const AgentPanel = lazy(() => import('@/components/layout/AgentPanel').then((m) => ({ default: m.AgentPanel })))
const TeacherHost = lazy(() => import('@/voice/teacher/TeacherHost').then((m) => ({ default: m.TeacherHost })))

const PEEK_OPEN_MS = 120
const PEEK_CLOSE_MS = 300

function typingIn(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null
  return !!el && (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable)
}

export function InkShell() {
  // The tab's trail of pages (lib/backNav): Back buttons and the 404's report read it. The old look records it in its Topbar.
  useTrailRecorder()
  const location = useLocation()
  const { pathname } = location
  const viewport = useViewport()
  const fine = useFinePointer()
  const { device, account } = useShell()
  const { featureOn, blockedPart, isStaff } = useSite()
  const focus = focusMode(pathname)
  const phone = viewport === 'phone'
  const tablet = viewport === 'tablet'
  // The You sheet (phones): opened by the avatar, or by ?sheet=you (push notifications that point at Settings).
  const [params, setParams] = useSearchParams()
  const youOpen = params.get('sheet') === 'you'
  const youTrigger = useRef<HTMLButtonElement>(null)
  // Deep links to shell states (02 §21.6), read once on load, then removed from the address:
  // ?panel=ask[&q=…] · ?panel=inbox · ?k=<query> (⌘K with a query) · ?keys=1 (the shortcut sheet).
  const panelParam = params.get('panel')
  const paletteParam = params.get('k')
  const keysParam = params.get('keys')
  useEffect(() => {
    if (!panelParam && paletteParam === null && !keysParam) return
    if (panelParam === 'ask') openAssistantEvent(params.get('q') ?? undefined)
    else if (panelParam === 'inbox') setDevice({ rightPanel: 'inbox' })
    if (paletteParam !== null) {
      openPaletteWithQuery(paletteParam)
      wake()
    }
    if (keysParam) openShortcuts()
    setParams(
      (q) => {
        const next = new URLSearchParams(q)
        for (const k of ['panel', 'q', 'k', 'keys']) next.delete(k)
        return next
      },
      { replace: true },
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [panelParam, paletteParam, keysParam])
  // The Inbox as a phone or tablet sheet covers the whole page, so it is never brought back on a new
  // page or a reload (a remembered sheet trapped people in the Inbox; owner, 2026-12-20). Docked or
  // floating beside the page it stays remembered. ?panel=inbox still opens it.
  const sheetMode = usePanelMode() === 'sheet'
  useEffect(() => {
    if (sheetMode && !panelParam && getShell().device.rightPanel === 'inbox') setDevice({ rightPanel: null })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, sheetMode])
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
  // The hover strip at the left edge; reading pages keep that edge for their own lesson list.
  const edgeStrip = canPeek && edgePeek(pathname)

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

  // Escape closes a floating sidebar (the keymap below owns every other shell key).
  useEffect(() => {
    if (!overlay && !peek) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOverlay(false)
      setPeek(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [overlay, peek, setOverlay, setPeek])

  // The one keymap (02 §7): ⌘\ and [ for the sidebar, ? for the sheet, g + key to go places.
  const navigate = useNavigate()
  const goHandlers = Object.fromEntries(
    GO_TO.map((b) => [
      b.id,
      () => {
        const to = goTarget(b.id)
        // Keyboard-started: no animation (02 §21.2, ink.css :active-view-transition-type(kbd)).
        if (to)
          startTransition(() => {
            addTransitionType('kbd')
            navigate(to)
          })
      },
    ]),
  )
  useKeys(
    {
      sidebar: () => toggle(true),
      'sidebar-bracket': () => {
        // On a reading page [ belongs to the reader (it folds the lesson list).
        if (isReaderPath(pathname)) return false
        toggle(true)
      },
      sheet: () => openShortcuts(),
      // ⌘D mutes or unmutes the call you are in, from any page (02 §12).
      'call-mute': () => {
        const call = getActiveCall()
        if (call) call.session.setMic(!call.session.get().mic)
      },
      // F6 cycles the regions, as desktop apps do (02 §8): sidebar → page → right panel.
      regions: () => {
        const regions = [document.getElementById('sidebar'), document.getElementById('main-content'), document.querySelector<HTMLElement>('aside.rp')].filter((el): el is HTMLElement => !!el)
        if (!regions.length) return
        const at = regions.findIndex((el) => el.contains(document.activeElement))
        const next = regions[(at + 1) % regions.length]
        const target = next.id === 'main-content' ? next : next.querySelector<HTMLElement>('a[href], button, input, textarea, [tabindex]:not([tabindex="-1"])') ?? next
        target.focus()
      },
      ...goHandlers,
    },
    { singleKeys: account.singleKeys, exam: focus === 'exam', staff: isStaff },
  )

  // Back and Forward bring the page straight back, with its scroll: no animation for that one change.
  useEffect(() => {
    const html = document.documentElement
    const onPop = () => {
      html.dataset.navInstant = ''
      setTimeout(() => delete html.dataset.navInstant, 400)
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  // The palette and the AI panel load once the page is idle (lib/idle.ts); ⌘K, Ctrl+K or "/" wake them early.
  const [idle, wake] = useIdleReady()
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (paletteIsMounted()) return
      if (((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && getShell().account.singleKeys && !typingIn(e.target))) {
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
  // A docked right panel takes a column; the page reflows once (02 §8).
  const panelMode = usePanelMode()
  const panelCol = device.rightPanel && panelMode === 'dock' && focus !== 'exam' ? `var(--rp-live, ${device.rightWidth}px)` : '0px'
  const spacer = columnMode === 'expanded' ? `${device.sidebarWidth}px` : columnMode === 'rail' ? '56px' : '0px'

  // No page-change animation into or on a reading page: the browser would lay out the whole lesson
  // (hundreds of formulas and figures) inside the animation, freezing the old page for seconds and,
  // on slow phones, aborting with "DOM update timed out" (crawl, 2026-12-19).
  const fade = isReaderPath(pathname) ? 'none' : 'ink-page'
  const page = (
    <ViewTransition default="none" enter={fade} exit={fade} update={fade}>
      <div key={pageKey(pathname)} className="ink-page-root">
        <PageErrorBoundary key={pageKey(pathname)}>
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
      <CustomizeHost />
      <PageTitle />
      <GlobalActions />
      {idle && (
        <Suspense fallback={null}>
          <Palette />
        </Suspense>
      )}
      <ShortcutSheet />

      <div className="ink-shell" data-focus={focus} data-area={areaHue(pathname)} style={{ ['--sb-w' as string]: spacer, ['--rp-col' as string]: panelCol }}>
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
        {edgeStrip && !peek && <div className="sb-peek-strip" aria-hidden="true" onPointerEnter={startPeek} onPointerLeave={holdPeek} />}

        <div className="ink-column">
          <SiteBanners />
          {focus === 'exam' ? null : phone ? <PhoneTopBar onOpenYou={() => setYouOpen(true)} youRef={youTrigger} /> : <TopBar sidebarHidden={columnMode === 'hidden'} onShowSidebar={() => toggle(false)} />}
          {phone && focus !== 'exam' && <CallCapsule phone />}
          {phone && focus !== 'exam' && <ConnectionChip phone />}
          <main id="main-content" tabIndex={-1} className="ink-main" data-focus={focus}>
            {/* Kept outside the page's key: moving on keeps the old page up, and only a first visit shows this. */}
            <InPage value={true}>
              <Suspense fallback={<PageLoading />}>{page}</Suspense>
            </InPage>
            <PrintFooter />
          </main>
        </div>
      </div>

      {phone && focus === 'none' && <TabBar />}
      {phone && <YouSheet open={youOpen} onOpenChange={setYouOpen} returnFocus={youTrigger} />}
      {focus !== 'exam' && <InboxPanel />}
      <UpdateBanner />
      {idle && (
        <Suspense fallback={null}>
          <TeacherHost />
          {featureOn('ai_tutor') && <AgentPanel />}
        </Suspense>
      )}
    </AgentProvider>
  )
}
