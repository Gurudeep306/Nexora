/*
  The zoom viewer (docs/redesign/polish/research/reader-zoom.md): a block of a
  lesson, large, on the whole screen.

  Built on Base UI's Dialog (focus held inside, Esc closes, focus goes back to
  the block) and d3-zoom (ISC; the pan and zoom behind React Flow and most
  maps: wheel, drag, pinch, double-click or double-tap). Every gesture has a
  one-pointer, no-keyboard twin on the toolbar (WCAG 2.5.1, 2.5.7):
  − zoom out, the size (fits again), + zoom in, Fit, Close. Keys: + − 0,
  arrows pan (Shift further). On phones the Back gesture closes it.

  The content is a copy of the block, so the lesson keeps its place and its
  own state; it is styled by the same reader classes as on the page.
  Only this window stops the browser's own touch zoom (touch-action), so
  pinch here zooms the block; the page's zoom is never blocked.
*/
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Dialog } from '@base-ui/react/dialog'
import { select, type Selection } from 'd3-selection'
import { zoom as d3zoom, zoomIdentity, zoomTransform, type ZoomBehavior, type ZoomTransform } from 'd3-zoom'
import { Maximize, Minus, Plus, X } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { Button } from '@/components/sc/button'
import { fitView, MAX_SCALE, minScale, percent, STEP, tableWidth, zoomKey, type Size, type ZoomKind } from './targets'

export interface ZoomOpen {
  /** The block on the page; focus returns to it. */
  source: HTMLElement
  kind: ZoomKind
  label: string
  caption?: string
  /** Classes of the prose container, given to the copy so it is styled as on the page. */
  scope: string
}

/** A copy of the block for the viewer: no ids outside drawings (no duplicates), no focus stops, every lazy picture loaded. */
function copyOf(src: HTMLElement): HTMLElement {
  const copy = src.cloneNode(true) as HTMLElement
  const all = [copy, ...copy.querySelectorAll<HTMLElement>('*')]
  for (const el of all) {
    if (el.id && !el.closest('svg')) el.removeAttribute('id')
    el.removeAttribute('tabindex')
    el.removeAttribute('aria-description')
    el.removeAttribute('aria-keyshortcuts')
    el.removeAttribute('data-zoom')
    if (el instanceof HTMLImageElement) el.loading = 'eager'
  }
  // The copy is the picture of the block, not a second scroll area or focus stop.
  copy.removeAttribute('role')
  copy.removeAttribute('aria-label')
  copy.classList.add('zm-copy')
  return copy
}

const BACK_STATE = 'nx-zoom'

export default function ZoomViewer({ item, onClose }: { item: ZoomOpen; onClose: () => void }) {
  const [open, setOpen] = useState(true)
  const stage = useRef<HTMLDivElement | null>(null)
  // The popup mounts in a portal after this component's own effects; the stage's arrival starts the wiring.
  const [stageNode, setStageNode] = useState<HTMLDivElement | null>(null)
  const stageRef = useCallback((n: HTMLDivElement | null) => {
    stage.current = n
    setStageNode(n)
  }, [])
  const holder = useRef<HTMLDivElement>(null)
  const behavior = useRef<ZoomBehavior<HTMLDivElement, unknown> | null>(null)
  const sel = useRef<Selection<HTMLDivElement, unknown, null, undefined> | null>(null)
  // Once the person zooms or moves the view, a resize no longer fits it again.
  const touched = useRef(false)
  const [k, setK] = useState(1)
  // The zoom range: from a little under "fit" to MAX_SCALE (set when the block is fitted).
  const [range, setRange] = useState<[number, number]>([0.1, MAX_SCALE])
  const [ready, setReady] = useState(false)
  const reduced = useRef(typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)

  const close = useCallback(() => setOpen(false), [])

  // Phones: Back closes the viewer instead of leaving the lesson (one history entry while open).
  useEffect(() => {
    const st = window.history.state
    window.history.pushState({ ...(st && typeof st === 'object' ? st : {}), [BACK_STATE]: true }, '')
    const onPop = () => setOpen(false)
    window.addEventListener('popstate', onPop)
    return () => {
      window.removeEventListener('popstate', onPop)
      if (window.history.state?.[BACK_STATE]) window.history.back()
    }
  }, [])

  /** Moves the view; animated for buttons and keys, unless motion is reduced. */
  const apply = useCallback((to: ZoomTransform, animate: boolean) => {
    const s = sel.current
    const z = behavior.current
    if (!s || !z) return
    const box = holder.current
    if (box && animate && !reduced.current) {
      box.dataset.anim = ''
      window.setTimeout(() => {
        if (box) delete box.dataset.anim
      }, 200)
    }
    z.transform(s, to)
  }, [])

  const fitTransform = useCallback((): ZoomTransform => {
    const st = stage.current
    const box = holder.current
    if (!st || !box) return zoomIdentity
    const S: Size = { w: st.clientWidth, h: st.clientHeight }
    const C: Size = { w: box.offsetWidth, h: box.offsetHeight }
    const img = box.querySelector('img')
    const natural = item.kind === 'picture' && img ? { w: img.naturalWidth, h: img.naturalHeight } : undefined
    const v = fitView(C, S, item.kind, natural)
    return zoomIdentity.translate(v.x, v.y).scale(v.k)
  }, [item.kind])

  // Put the copy in, wire d3-zoom, and fit once the copy (and any picture in it) has its size.
  useLayoutEffect(() => {
    const st = stage.current
    const box = holder.current
    if (!open || !st || !box || st !== stageNode) return
    const copy = copyOf(item.source)
    box.replaceChildren(copy)
    // A table is laid out as wide as the screen allows, so its cells wrap less than in the column.
    const layout = () => {
      if (item.kind !== 'table') return
      copy.style.inlineSize = 'max-content'
      const most = copy.offsetWidth
      copy.style.inlineSize = `${tableWidth(item.source.getBoundingClientRect().width, most, st.clientWidth)}px`
    }
    layout()
    const z = d3zoom<HTMLDivElement, unknown>()
      .scaleExtent([0.1, MAX_SCALE])
      // d3's default input: wheel and trackpad pinch zoom, drag moves, double-click or double-tap zooms in.
      .on('zoom', (e: { transform: ZoomTransform; sourceEvent: Event | null }) => {
        const t = e.transform
        if (e.sourceEvent) touched.current = true
        box.style.transform = `translate(${t.x}px, ${t.y}px) scale(${t.k})`
        setK(t.k)
      })
    const s = select(st)
    s.call(z)
    behavior.current = z
    sel.current = s
    let cancelled = false
    const fit = () => {
      if (cancelled) return
      layout()
      const t = fitTransform()
      touched.current = false
      z.scaleExtent([minScale(t.k), MAX_SCALE])
      setRange([minScale(t.k), MAX_SCALE])
      z.transform(s, t)
      setReady(true)
    }
    const pics = [...box.querySelectorAll('img')].filter((i) => !i.complete)
    if (pics.length) {
      let left = pics.length
      const one = () => {
        left -= 1
        if (left === 0) fit()
      }
      for (const p of pics) {
        p.addEventListener('load', one, { once: true })
        p.addEventListener('error', one, { once: true })
      }
    } else fit()
    // A turned phone or a resized window fits again only while the person has not zoomed.
    const ro = new ResizeObserver(() => {
      if (!touched.current) fit()
    })
    ro.observe(st)
    return () => {
      cancelled = true
      ro.disconnect()
      s.on('.zoom', null)
    }
  }, [open, stageNode, item.source, fitTransform])

  const zoomBy = useCallback(
    (f: number) => {
      const s = sel.current
      const z = behavior.current
      const st = stage.current
      if (!s || !z || !st) return
      touched.current = true
      const t = zoomTransform(st)
      const [lo, hi] = z.scaleExtent()
      const nk = Math.min(hi, Math.max(lo, t.k * f))
      // Zoom around the stage's centre, as the buttons and keys have no pointer position.
      const cx = st.clientWidth / 2
      const cy = st.clientHeight / 2
      const px = (cx - t.x) / t.k
      const py = (cy - t.y) / t.k
      apply(zoomIdentity.translate(cx - px * nk, cy - py * nk).scale(nk), true)
    },
    [apply],
  )
  const panBy = useCallback(
    (dx: number, dy: number) => {
      const st = stage.current
      if (!st) return
      touched.current = true
      const t = zoomTransform(st)
      apply(zoomIdentity.translate(t.x + dx, t.y + dy).scale(t.k), true)
    },
    [apply],
  )
  const refit = useCallback(() => {
    touched.current = false
    apply(fitTransform(), true)
  }, [apply, fitTransform])

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return
    // Arrows on a focused toolbar button still move the view: the toolbar has no arrow navigation of its own.
    const act = zoomKey(e.key, e.shiftKey)
    if (!act) return
    e.preventDefault()
    if (act === 'fit') refit()
    else if ('zoom' in act) zoomBy(act.zoom)
    else panBy(act.pan[0], act.pan[1])
  }

  const [lo, hi] = range
  const name = item.caption ? `${item.label}: ${item.caption}` : item.label

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(o) => {
        if (!o) close()
      }}
      onOpenChangeComplete={(o) => {
        if (!o) onClose()
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="zm-scrim" />
        <Dialog.Popup className="zm-view" initialFocus={stage} finalFocus={{ current: item.source }} onKeyDown={onKeyDown}>
          <div className="zm-bar">
            <Dialog.Title className="zm-title">{name}</Dialog.Title>
            <div className="zm-tools" role="group" aria-label="Zoom">
              <Button variant="ghost" size="icon-sm" aria-label="Zoom out (−)" onClick={() => zoomBy(1 / STEP)} disabled={k <= lo + 1e-3}>
                <Icon icon={Minus} size={16} />
              </Button>
              <Button variant="ghost" size="sm" className="zm-pct t-num" aria-label={`${percent(k)}. Fit to screen (0)`} onClick={refit}>
                {percent(k)}
              </Button>
              <Button variant="ghost" size="icon-sm" aria-label="Zoom in (+)" onClick={() => zoomBy(STEP)} disabled={k >= hi - 1e-3}>
                <Icon icon={Plus} size={16} />
              </Button>
              <Button variant="ghost" size="icon-sm" aria-label="Fit to screen (0)" onClick={refit}>
                <Icon icon={Maximize} size={16} />
              </Button>
              <Dialog.Close render={<Button variant="secondary" size="icon-sm" aria-label="Close (Esc)" />}>
                <Icon icon={X} size={16} />
              </Dialog.Close>
            </div>
          </div>
          {/* The stage takes focus first: the keys work at once and a screen reader hears what it holds and how to move it. */}
          <div ref={stageRef} className="zm-stage" data-kind={item.kind} tabIndex={0} role="group" aria-roledescription="zoomable view" aria-label={`${name}. Plus and minus zoom, 0 fits, arrows move.`}>
            <div ref={holder} className={`zm-holder ${item.scope}`} data-ready={ready || undefined} />
          </div>
          <p className="zm-help" aria-hidden="true">
            <span className="zm-help-touch">Pinch or double-tap to zoom · drag to move</span>
            <span className="zm-help-keys">Scroll or double-click to zoom · drag to move · + − 0 and arrows</span>
          </p>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
