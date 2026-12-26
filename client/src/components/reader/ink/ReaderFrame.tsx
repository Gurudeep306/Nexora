/*
  ReaderFrame — the one reading layout under Nexora Ink (docs/redesign/03-learn.md §E1, §E20).

    ≥1280   rail 264 │ 48 │ column (all the room, to --lesson-max) │ 48 │ "On this page" 224 (gaps 32, 192 below 1600)
            each side folds to a 48px strip ([ and ], \ both), remembered on this device
    1024–1279  the rail starts folded; "On this page" stays
    768–1023   one centred column; both sides open as sheets from their strips
    phone      a 44px strip (Back · 3 / 24 · On this page · ⋯) that hides on scroll down,
               and bottom sheets for the lists

  Every table, code block, display equation, picture and still diagram in the
  column opens large (components/zoom). A 2px reading line runs along the top with the stop at its end (role
  progressbar). The time-left strip sits at the bottom of the column. The
  pages keep their own data and give the frame its parts as slots.
*/
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { Maximize2, Minimize2, PanelLeftClose, PanelLeftOpen, PanelRightClose, PanelRightOpen } from '@/components/icon/lucide'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/sc/tooltip'
import { Button } from '@/components/sc/button'
import { Sheet, SheetContent, SheetTitle } from '@/components/sc/sheet'
import { Drawer, DrawerContent, DrawerTitle } from '@/components/sc/drawer'
import { BackButton } from '@/components/ui'
import { Icon } from '@/components/icon/Icon'
import { useViewport } from '@/components/shell/useViewport'
import { useReaderPanels } from '../panels'
import { useReadShare, type ReadStore } from './readStore'
import { ZoomLayer } from '@/components/zoom/ZoomLayer'
import './reader-ink.css'

/** The 2px reading line at the top, with the stop at its end. */
function TopLine({ store, label }: { store: ReadStore; label: string }) {
  const v = useReadShare(store)
  const pct = Math.round(v * 100)
  return (
    <div className="rf-line" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
      <span className="rf-line-ink" style={{ transform: `scaleX(${v})` }} />
      {/* The stop marks where the line ends; before any reading there is no line, so no lone dot. */}
      {v > 0.005 && <span className="rf-line-stop" style={{ insetInlineStart: `${v * 100}%` }} />}
    </div>
  )
}

/** A folded side: one ink line the full height with a stop at the reader's place. */
function Spine({ place }: { place: number }) {
  return (
    <span className="rf-spine" aria-hidden="true">
      <span className="rf-spine-stop" style={{ insetBlockStart: `${Math.round(Math.min(1, Math.max(0, place)) * 100)}%` }} />
    </span>
  )
}
/** The folded "On this page": the same spine, its stop following the reading. */
function ReadSpine({ store }: { store: ReadStore }) {
  return <Spine place={useReadShare(store)} />
}

export interface ReaderFrameProps {
  /** For the lesson list: "Lessons in Operating Systems". */
  railLabel: string
  rail: ReactNode
  /** 0–1: where the current lesson sits in its course (the folded rail's stop). */
  railPlace?: number
  /** "On this page"; null hides the right side (a lesson with few sections). */
  toc: ReactNode | null
  /** The column: head, body, end block. */
  children: ReactNode
  /** Measured reading progress (from useMeasureRead). */
  read: ReadStore
  /** The bottom strip (TimeLeft). */
  timeLeft?: ReactNode
  /** Phone strip: the page/lesson place ("3 / 24"), opening the lesson list. */
  place?: string
  /** Phone strip: the ⋯ menu (the tool row's overflow). */
  phoneMenu?: ReactNode
  /** A focus-mode class from the page. */
  focus?: boolean
}

export function ReaderFrame({ railLabel, rail, railPlace, toc, children, read, timeLeft, place, phoneMenu, focus = false }: ReaderFrameProps) {
  const panels = useReaderPanels()
  const vp = useViewport()
  const frame = useRef<HTMLDivElement>(null)
  const col = useRef<HTMLElement>(null)
  const room = useFrameWidth(frame)
  const [sheet, setSheet] = useState<'rail' | 'toc' | null>(null)
  const hidden = useHideOnScrollDown(vp === 'phone')

  // The frame's own width decides (the site's sidebar takes room too): without room for the
  // open rail, the column and "On this page", the rail folds; with less still, so does the outline.
  const railFolded = room < ROOM_BOTH ? true : panels.left || focus
  const tocFolded = room < ROOM_TOC ? true : panels.right || focus
  const sheets = vp === 'phone' || vp === 'tablet'
  const closeSheet = () => setSheet(null)

  const railPanel = (
    <nav className="rf-rail-inner" aria-label={railLabel}>
      {rail}
    </nav>
  )
  const tocPanel = toc ? <div className="rf-toc-inner">{toc}</div> : null

  return (
    <div ref={frame} className="rf" data-vp={vp} data-focus={focus || undefined}>
      <TopLine store={read} label="Read so far" />

      {vp === 'phone' && (
        <div className="rf-strip" data-hidden={hidden || undefined}>
          <BackButton />
          {place && (
            <Button variant="ghost" size="sm" className="t-num" onClick={() => setSheet('rail')}>
              <span className="sr-only">Lessons, now on </span>
              {place}
            </Button>
          )}
          {toc && (
            <Button variant="ghost" size="sm" onClick={() => setSheet('toc')}>
              On this page
            </Button>
          )}
          <span className="rf-strip-end">{phoneMenu}</span>
        </div>
      )}

      <div className="rf-grid" data-rail={sheets ? 'sheet' : railFolded ? 'folded' : 'open'} data-toc={!toc ? 'none' : sheets ? 'sheet' : tocFolded ? 'folded' : 'open'}>
        {vp !== 'phone' && (
          <aside className="rf-rail">
            {sheets || railFolded ? (
              <div className="rf-fold">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Show the lesson list ["
                  onClick={() => (sheets || room < ROOM_BOTH ? setSheet('rail') : panels.toggleLeft())}
                >
                  <Icon icon={PanelLeftOpen} size={16} />
                </Button>
                <Spine place={railPlace ?? 0} />
              </div>
            ) : (
              <>
                <div className="rf-side-head">
                  <Button variant="ghost" size="icon-sm" aria-label="Fold the lesson list [" onClick={panels.toggleLeft}>
                    <Icon icon={PanelLeftClose} size={16} />
                  </Button>
                </div>
                {railPanel}
              </>
            )}
          </aside>
        )}

        {/* The shell's <main> holds the page; the column is the lesson itself. */}
        <article ref={col} className="rf-col" data-focus={focus || undefined}>
          {!sheets && (
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button variant="ghost" size="icon-sm" className="rf-focus-btn" aria-pressed={railFolded && tocFolded} aria-label={railFolded && tocFolded ? 'Show both side panels' : 'Focus reading: fold both side panels'} aria-keyshortcuts="Backslash" onClick={panels.toggleFocus} />
                }
              >
                <Icon icon={railFolded && tocFolded ? Minimize2 : Maximize2} size={16} />
              </TooltipTrigger>
              <TooltipContent side="left">{railFolded && tocFolded ? 'Show both side panels' : 'Focus reading'} <kbd className="rf-kbd">{'\\'}</kbd></TooltipContent>
            </Tooltip>
          )}
          {children}
          {timeLeft && <div className="rf-timeleft">{timeLeft}</div>}
          {/* Every table, code block, equation, picture and still diagram opens large. */}
          <ZoomLayer root={col} />
        </article>

        {toc && vp !== 'phone' && (
          <aside className="rf-toc" aria-label="On this page">
            {sheets || tocFolded ? (
              <div className="rf-fold">
                <Button variant="ghost" size="icon-sm" aria-label="Show On this page ]" onClick={() => (sheets || room < ROOM_TOC ? setSheet('toc') : panels.toggleRight())}>
                  <Icon icon={PanelRightOpen} size={16} />
                </Button>
                <ReadSpine store={read} />
              </div>
            ) : (
              <>
                <div className="rf-side-head rf-side-head--end">
                  <Button variant="ghost" size="icon-sm" aria-label="Fold On this page ]" onClick={panels.toggleRight}>
                    <Icon icon={PanelRightClose} size={16} />
                  </Button>
                </div>
                {tocPanel}
              </>
            )}
          </aside>
        )}
      </div>

      {/* Narrow screens: the lists as sheets (left/right on tablets and small desktops, bottom on phones). */}
      {vp === 'phone' ? (
        <Drawer open={sheet != null} onOpenChange={(o) => !o && closeSheet()}>
          <DrawerContent className="rf-drawer">
            <DrawerTitle className="rf-sheet-title">{sheet === 'toc' ? 'On this page' : railLabel}</DrawerTitle>
            <div className="rf-sheet-body" onClick={(e) => (e.target as HTMLElement).closest('a') && closeSheet()}>
              {sheet === 'toc' ? tocPanel : railPanel}
            </div>
          </DrawerContent>
        </Drawer>
      ) : (
        <Sheet open={sheet != null} onOpenChange={(o) => !o && closeSheet()}>
          <SheetContent side={sheet === 'toc' ? 'right' : 'left'} size="sm" className="rf-sheet">
            <SheetTitle className="rf-sheet-title">{sheet === 'toc' ? 'On this page' : railLabel}</SheetTitle>
            <div className="rf-sheet-body" onClick={(e) => (e.target as HTMLElement).closest('a') && closeSheet()}>
              {sheet === 'toc' ? tocPanel : railPanel}
            </div>
          </SheetContent>
        </Sheet>
      )}
    </div>
  )
}

/** Frame widths (px) that fit the column (680) with the open rail (264), the outline (224), gaps and padding. */
const ROOM_BOTH = 1260
const ROOM_TOC = 1000

/** The frame's own inline size, kept current with a ResizeObserver; wide until measured. */
function useFrameWidth(ref: RefObject<HTMLDivElement | null>): number {
  const [w, setW] = useState(Number.POSITIVE_INFINITY)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    setW(el.getBoundingClientRect().width)
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref])
  return w
}

/** The phone strip hides while scrolling down and comes back on scroll up (§E20). */
function useHideOnScrollDown(on: boolean): boolean {
  const [hidden, setHidden] = useState(false)
  useEffect(() => {
    if (!on) return
    let last = window.scrollY
    let raf = 0
    const tick = () => {
      raf = 0
      const y = window.scrollY
      if (Math.abs(y - last) < 8) return
      setHidden(y > last && y > 120)
      last = y
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(tick)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [on])
  return on && hidden
}
