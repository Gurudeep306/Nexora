/*
  ZoomLayer — "Enlarge" on every table, code block, display equation, picture
  and still diagram of a reading column (docs/redesign/polish/research/reader-zoom.md).

  The lesson's own markup is never changed: the buttons live in one layer
  over the column, each at the top corner of its block (GitHub's code-block
  button pattern). With a mouse a button shows while its block is under the
  pointer; on touch screens they all show. Keyboard: the blocks are already
  focus stops (they scroll sideways), so Enter on a focused block opens it,
  and its button shows "Enter" beside it. A picture also opens on a click.

  The viewer itself (d3-zoom) loads on the first open, so a lesson that is
  only read never downloads it.
*/
import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { Maximize2 } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { MIN_PICTURE, ZOOM_SELECTOR, zoomKind, zoomLabel, type ZoomKind } from './targets'
import type { ZoomOpen } from './ZoomViewer'
import './zoom.css'

const ZoomViewer = lazy(() => import('./ZoomViewer'))

interface Spot {
  el: HTMLElement
  /** Where the button sits and what the pointer may rest on: the block, or its captioned figure. */
  anchor: HTMLElement
  kind: ZoomKind
  label: string
  top: number
  left: number
}

const HINT = 'Press Enter to enlarge'

/** Every block in `root` that opens large, with its place in the layer. */
function findSpots(root: HTMLElement): Spot[] {
  const base = root.getBoundingClientRect()
  const out: Spot[] = []
  for (const el of root.querySelectorAll<HTMLElement>(ZOOM_SELECTOR)) {
    const kind = zoomKind(el)
    if (!kind) continue
    const r = el.getBoundingClientRect()
    if (r.width === 0 || r.height === 0) continue // folded away
    // A captioned block (a notes table) puts its button on the caption line, clear of the content.
    const anchor = anchorOf(el)
    if (anchor !== el) anchor.dataset.zoomAnchor = ''
    const a = anchor.getBoundingClientRect()
    if (kind === 'picture' && (r.width < MIN_PICTURE || r.height < MIN_PICTURE)) continue
    const img = el instanceof HTMLImageElement ? el : null
    // The block is the keyboard's way in: focusable (it scrolls sideways anyway), described, Enter opens.
    if (!el.hasAttribute('tabindex')) el.tabIndex = 0
    if (kind === 'diagram' && !el.hasAttribute('role')) {
      el.setAttribute('role', 'group')
      el.setAttribute('aria-label', 'Diagram')
    }
    if (el.getAttribute('aria-description') !== HINT) el.setAttribute('aria-description', HINT)
    el.setAttribute('aria-keyshortcuts', 'Enter')
    el.dataset.zoom = kind
    out.push({
      el,
      anchor,
      kind,
      label: zoomLabel(kind, el.getAttribute('aria-label'), img?.alt),
      top: a.top - base.top,
      left: a.right - base.left,
    })
  }
  return out
}

/**
 * Equations written inside a sentence never push the page sideways: one wider
 * than its line becomes its own sideways-scrolling box, reachable by keyboard
 * (axe scrollable-region-focusable). Only spans: a figure carries .nm too. Display equations inside another block
 * scroll in their focusable wrapper.
 */
function markWideInline(root: HTMLElement) {
  for (const el of root.querySelectorAll<HTMLElement>('.nm:not(.nm-display):not(.rf-wide-math), .md-display-inline:not(.rf-wide-math)')) {
    // Nexora Motion figures carry the class nm too; they are not equations.
    if (el.closest(ZOOM_SELECTOR) || el.closest('.zm-stage') || el.closest('.am, .fig')) continue
    const line = el.parentElement
    if (!line) continue
    if (el.getBoundingClientRect().width > line.clientWidth + 1) {
      el.classList.add('rf-wide-math')
      el.tabIndex = 0
      el.setAttribute('role', 'group')
      el.setAttribute('aria-label', 'Equation, scrolls sideways')
    }
  }
}

function sameSpots(a: Spot[], b: Spot[]): boolean {
  if (a.length !== b.length) return false
  for (let i = 0; i < a.length; i++) {
    const x = a[i]
    const y = b[i]
    if (x.el !== y.el || x.label !== y.label || Math.abs(x.top - y.top) > 0.5 || Math.abs(x.left - y.left) > 0.5) return false
  }
  return true
}

export function ZoomLayer({ root }: { root: RefObject<HTMLElement | null> }) {
  const [spots, setSpots] = useState<Spot[]>([])
  const [active, setActive] = useState<HTMLElement | null>(null)
  const [focused, setFocused] = useState<HTMLElement | null>(null)
  const [open, setOpen] = useState<ZoomOpen | null>(null)
  const touch = useNoHover()
  const raf = useRef(0)
  // The latest spots for the delegated listeners, which are attached once.
  const spotsRef = useRef<Spot[]>([])
  useLayoutEffect(() => {
    spotsRef.current = spots
  }, [spots])

  // Measure once the column is drawn, and again whenever it changes size or content (lazy figures,
  // fonts, folds). A passive effect: the column's ref is attached after this child's layout effects.
  useEffect(() => {
    const el = root.current
    if (!el) return
    const measure = () => {
      raf.current = 0
      markWideInline(el)
      const next = findSpots(el)
      setSpots((cur) => (sameSpots(cur, next) ? cur : next))
    }
    const soon = () => {
      if (!raf.current) raf.current = requestAnimationFrame(measure)
    }
    measure()
    const ro = new ResizeObserver(soon)
    ro.observe(el)
    const mo = new MutationObserver(soon)
    mo.observe(el, { childList: true, subtree: true })
    window.addEventListener('resize', soon)
    return () => {
      ro.disconnect()
      mo.disconnect()
      window.removeEventListener('resize', soon)
      if (raf.current) cancelAnimationFrame(raf.current)
      raf.current = 0
    }
  }, [root])

  const openSpot = useCallback((s: Spot) => {
    setOpen({ source: s.el, kind: s.kind, label: s.label, caption: captionOf(s.el), scope: scopeOf(s.el) })
  }, [])

  // Pointer, focus and keys, delegated from the column (no listener per block).
  useEffect(() => {
    const el = root.current
    if (!el) return
    const spotOf = (t: EventTarget | null) => {
      const node = t instanceof Element ? (t.closest('[data-zoom]') as HTMLElement | null) : null
      return node && el.contains(node) ? node : null
    }
    const find = (node: HTMLElement) => spotsRef.current.find((s) => s.el === node)
    const onOver = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const t = e.target instanceof Element ? e.target : null
      const anchor = t?.closest<HTMLElement>('[data-zoom-anchor]')
      setActive(spotOf(e.target) ?? (anchor ? (spotsRef.current.find((s) => s.anchor === anchor)?.el ?? null) : null))
    }
    const onLeave = () => setActive(null)
    const onFocusIn = (e: FocusEvent) => setFocused(spotOf(e.target) === e.target ? (e.target as HTMLElement) : null)
    const onFocusOut = () => setFocused(null)
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
      const node = spotOf(e.target)
      if (!node || node !== e.target) return
      const s = find(node)
      if (!s) return
      e.preventDefault()
      openSpot(s)
    }
    const onClick = (e: MouseEvent) => {
      const node = spotOf(e.target)
      if (!node || node.dataset.zoom !== 'picture' || e.defaultPrevented) return
      const s = find(node)
      if (s) openSpot(s)
    }
    el.addEventListener('pointerover', onOver)
    el.addEventListener('pointerleave', onLeave)
    el.addEventListener('focusin', onFocusIn)
    el.addEventListener('focusout', onFocusOut)
    el.addEventListener('keydown', onKey)
    el.addEventListener('click', onClick)
    return () => {
      el.removeEventListener('pointerover', onOver)
      el.removeEventListener('pointerleave', onLeave)
      el.removeEventListener('focusin', onFocusIn)
      el.removeEventListener('focusout', onFocusOut)
      el.removeEventListener('keydown', onKey)
      el.removeEventListener('click', onClick)
    }
  }, [root, openSpot])

  return (
    <div className="zm-layer" data-touch={touch || undefined}>
      {spots.map((s, i) => {
        const shown = touch || s.el === active || s.el === focused
        return (
          <button
            key={i}
            type="button"
            className="zm-open"
            data-shown={shown || undefined}
            data-kind={s.kind}
            // Keyboard people open the focused block with Enter; the button is for pointers.
            tabIndex={-1}
            aria-label={`Enlarge ${s.kind === 'picture' ? 'picture' : s.kind}: ${s.label}`}
            style={{ insetBlockStart: s.top, insetInlineStart: s.left }}
            onPointerEnter={() => setActive(s.el)}
            onClick={() => openSpot(s)}
          >
            <Icon icon={Maximize2} size={16} />
            {s.el === focused && <kbd className="zm-key">Enter</kbd>}
          </button>
        )
      })}
      {open && (
        <Suspense fallback={null}>
          <ZoomViewer item={open} onClose={() => setOpen(null)} />
        </Suspense>
      )}
    </div>
  )
}

/** The figure's caption (a figcaption, or a notes block's title line), when the block sits in one. */
function captionOf(el: HTMLElement): string | undefined {
  const fig = el.closest('figure')
  const cap = fig?.querySelector('figcaption, .nb-head .nb-title')?.textContent?.trim()
  return cap || undefined
}

/** Where the button sits: a notes figure holding only this block has a title line with room on the right. */
function anchorOf(el: HTMLElement): HTMLElement {
  const fig = el.closest<HTMLElement>('figure.nb')
  if (fig && fig.querySelector(':scope > .nb-head') && fig.querySelectorAll(ZOOM_SELECTOR).length === 1) return fig
  return el
}

/** The classes of the prose container, so the copy in the viewer is styled as on the page. */
function scopeOf(el: HTMLElement): string {
  const prose = el.closest('.rf-prose')
  return prose ? prose.className : 'rf-prose'
}

/** True on screens without hover (touch): the buttons always show there. */
function useNoHover(): boolean {
  const [no, setNo] = useState(() => typeof window !== 'undefined' && window.matchMedia?.('(hover: none)').matches)
  useEffect(() => {
    const mq = window.matchMedia?.('(hover: none)')
    if (!mq) return
    const on = () => setNo(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return no
}
