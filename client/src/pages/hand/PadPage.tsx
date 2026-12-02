import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { LogoMark } from '@/components/brand/Logo'
import { handApi, type DeviceInfo } from '@/components/hand/api'
import { cn } from '@/lib/utils'
import {
  COLORS,
  ERASER_R,
  GAP,
  H,
  SIZES,
  TONES,
  W,
  boundsOf,
  colorOf,
  drawStroke,
  drawStrokes,
  eraseFrom,
  lassoPick,
  measureQuestion,
  renderPage,
  snapShape,
  transformStrokes,
  type InkTool,
  type Page,
  type PaperStyle,
  type PaperTone,
  type Pt,
  type QuestionArt,
  type Stroke,
  type Tool,
} from './ink'
import './hand.css'

/*
  The writing pad: opened on a tablet (iPad, drawing pad) from a link made on
  the computer. It is a notebook: pages one under another, the question
  printed at the top of page 1 with the answer written below it.

    Write     a stylus or a finger (with a stylus in use, the palm is ignored);
              ink follows pressure (perfect-freehand). Hold the pen still at
              the end of a rough line, triangle, box or circle: it snaps clean
    Select    the lasso picks strokes to move, resize, recolour, duplicate
              or delete
    Erase     whole strokes, or only the part the eraser touches
    Move      two fingers drag the pages, a pinch zooms; the Move tool, the
              mouse wheel and the zoom buttons do the same
    Undo      tap with two fingers (three to redo), or ⌘Z
    Pages     the + button adds one; the current page is the one in view

  The pages are drawn from the strokes (each stroke's outline built once), at
  most once a frame. The stroke being written is drawn once a frame on its own
  layer, with the points the pen is predicted to reach.
  Pages are sent at full size (A4 at 150 dpi). Work is kept on the device as
  you write, so a reload loses nothing.
*/

type View = { x: number; y: number; s: number }
type Draft = { pages: Page[]; style: PaperStyle; tone: PaperTone; printQ: boolean }
const NO_STROKES: Page = []
const MAX_PAGES = 12
const draftKey = (token: string) => `nexora:pad:${token}`
const pageTop = (i: number) => i * (H + GAP)

export default function PadPage() {
  const { token = '' } = useParams()
  const [info, setInfo] = useState<DeviceInfo | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)
  const [cameFromSite] = useState(() => typeof document !== 'undefined' && !!document.referrer && new URL(document.referrer, window.location.href).origin === window.location.origin && window.history.length > 1)

  useEffect(() => {
    handApi
      .device(token)
      .then((r) => (r.mode === 'pad' ? setInfo(r) : setError('This link is for photos. Open it on your phone.')))
      .catch((e: Error) => setError(e.message || 'This link has expired. Make a new one on your computer.'))
  }, [token])

  if (error) return <DeviceMessage title="This link can't be used" body={error} />
  if (!info) return <DeviceMessage title="Opening your pad…" body="" busy />
  if (sent)
    return (
      <DeviceMessage
        title="Sent to your computer"
        body={`Your solution is on ${info.title}. You can close this tab, or write another one.`}
        done
        action={
          <div className="hw-msg-actions">
            {/* Opened from the question on this same device: go back to it. */}
            {cameFromSite && (
              <button type="button" className="hw-btn hw-btn-main" onClick={() => window.history.back()}>
                Back to the question
              </button>
            )}
            <button type="button" className={cameFromSite ? 'hw-btn' : 'hw-btn hw-btn-main'} onClick={() => setSent(false)}>
              Write another
            </button>
          </div>
        }
      />
    )
  return (
    <Pad
      token={token}
      info={info}
      sending={sending}
      onSubmit={async (images) => {
        setSending(true)
        try {
          await handApi.send(token, images)
          try {
            localStorage.removeItem(draftKey(token))
          } catch {
            /* ignore */
          }
          setSent(true)
        } catch (e) {
          alert((e as Error).message || 'Could not send. Check the connection and try again.')
        } finally {
          setSending(false)
        }
      }}
    />
  )
}

function useQuestionArt(info: DeviceInfo): QuestionArt | null {
  const [images, setImages] = useState<(HTMLImageElement | null)[]>([])
  const q = info.question
  useEffect(() => {
    if (!q?.figures.length) return
    let live = true
    const list: (HTMLImageElement | null)[] = q.figures.map(() => null)
    q.figures.forEach((f, i) => {
      const img = new Image()
      img.onload = () => {
        if (!live) return
        list[i] = img
        setImages([...list])
      }
      img.src = f.src
    })
    return () => {
      live = false
    }
  }, [q])
  return useMemo(() => (q ? { q, title: info.title, images } : null), [q, info.title, images])
}

function Pad({ token, info, sending, onSubmit }: { token: string; info: DeviceInfo; sending: boolean; onSubmit: (images: string[]) => void }) {
  const saved = useMemo<Draft | null>(() => {
    try {
      const v = JSON.parse(localStorage.getItem(draftKey(token)) || 'null') as Draft | null
      return v && Array.isArray(v.pages) ? v : null
    } catch {
      return null
    }
  }, [token])
  const [pages, setPages] = useState<Page[]>(saved?.pages?.length ? saved.pages : [[]])
  const [style, setStyle] = useState<PaperStyle>(saved?.style ?? 'ruled')
  const [tone, setTone] = useState<PaperTone>(saved?.tone ?? 'white')
  const [printQ, setPrintQ] = useState(saved?.printQ ?? true)
  const [tool, setToolState] = useState<Tool>('pen')
  const [color, setColor] = useState('ink')
  const [sizeIx, setSizeIx] = useState(1)
  const [eraseMode, setEraseMode] = useState<'stroke' | 'part'>('stroke')
  const [penOnly, setPenOnly] = useState(false)
  const [menu, setMenu] = useState<null | 'paper' | 'page' | 'ink'>(null)
  const [undo, setUndo] = useState<Page[][]>([])
  const [redo, setRedo] = useState<Page[][]>([])
  const [view, setView] = useState<View>({ x: 0, y: 0, s: 0.5 })
  const [full, setFull] = useState(false)
  const [hint, setHint] = useState<string | null>(null)
  // The lasso's selection, for the floating bar (the strokes themselves live in selRef).
  const [selBox, setSelBox] = useState<{ x: number; y: number; w: number; n: number } | null>(null)

  const art = useQuestionArt(info)
  const question = useMemo(() => (art && printQ ? { art, top: measureQuestion(art, tone) } : null), [art, printQ, tone])

  const root = useRef<HTMLDivElement>(null)
  const port = useRef<HTMLDivElement>(null)
  const base = useRef<HTMLCanvasElement>(null)
  const live = useRef<HTMLCanvasElement>(null)
  const size = useRef({ w: 800, h: 1000 })
  const [portSize, setPortSize] = useState({ w: 800, h: 1000 })
  const viewRef = useRef(view)
  const pagesRef = useRef(pages)
  const penOnlyRef = useRef(penOnly)
  const lookRef = useRef({ style, tone, question })
  // Handlers read the latest values through refs, kept in step before paint.
  useLayoutEffect(() => {
    viewRef.current = view
    pagesRef.current = pages
    penOnlyRef.current = penOnly
    lookRef.current = { style, tone, question }
  }, [view, pages, penOnly, style, tone, question])
  const fitted = useRef(false)

  const flash = useCallback((text: string) => {
    setHint(text)
    window.clearTimeout(hintTimer.current)
    hintTimer.current = window.setTimeout(() => setHint(null), 1400)
  }, [])
  const hintTimer = useRef(0)

  /* ── The view: fit the page width, keep it in reach ── */
  const clampView = useCallback((v: View): View => {
    const { w, h } = size.current
    const s = Math.min(4, Math.max(0.15, v.s))
    const docH = pagesRef.current.length * (H + GAP) - GAP
    const x = Math.min(w * 0.6, Math.max(w * 0.4 - W * s, v.x))
    const y = Math.min(h * 0.6, Math.max(h * 0.4 - docH * s, v.y))
    return { x, y, s }
  }, [])
  const fitWidth = useCallback(() => {
    const { w } = size.current
    const s = Math.min((w - 32) / W, 1.2)
    setView((v) => clampView({ s, x: (w - W * s) / 2, y: v.s === s ? v.y : 16 }))
  }, [clampView])

  /* ── Painting ──
     The visible pages are drawn straight from the strokes at the current
     zoom, so writing stays sharp however far you zoom in. Each finished
     stroke's outline is built once and kept (ink.ts), so a repaint is one
     fill per stroke: measured faster than copying cached page bitmaps, and
     at most once a frame however many events arrive. */
  const sel = useRef<Selection | null>(null)
  const shown = (i: number): Page => {
    const page = pagesRef.current[i] ?? NO_STROKES
    const s = sel.current
    return s && s.page === i ? page.filter((_, j) => !s.ids.has(j)) : page
  }
  const paint = useCallback(() => {
    const c = base.current
    if (!c) return
    const ctx = c.getContext('2d')!
    const dpr = c.width / Math.max(1, size.current.w)
    const v = viewRef.current
    const { style: st, tone: tn, question: q } = lookRef.current
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, c.width, c.height)
    pagesRef.current.forEach((_, i) => {
      const top = v.y + pageTop(i) * v.s
      if (top > size.current.h || top + H * v.s < 0) return
      ctx.save()
      ctx.setTransform(dpr * v.s, 0, 0, dpr * v.s, dpr * v.x, dpr * top)
      ctx.beginPath()
      ctx.rect(0, 0, W, H)
      ctx.clip()
      renderPage(ctx, shown(i), st, tn, i === 0 ? q : null)
      ctx.restore()
    })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const paintFrame = useRef(0)
  const requestPaint = useCallback(() => {
    if (paintFrame.current) return
    paintFrame.current = requestAnimationFrame(() => {
      paintFrame.current = 0
      paint()
    })
  }, [paint])
  useEffect(() => requestPaint(), [style, tone, question, requestPaint])
  useEffect(() => requestPaint(), [pages, view, requestPaint])

  // Size the canvases to the viewport.
  useEffect(() => {
    const el = port.current
    if (!el) return
    const resize = () => {
      const r = el.getBoundingClientRect()
      size.current = { w: r.width, h: r.height }
      setPortSize({ w: r.width, h: r.height })
      const dpr = Math.min(window.devicePixelRatio || 1, 3)
      for (const c of [base.current, live.current]) {
        if (!c) continue
        c.width = Math.round(r.width * dpr)
        c.height = Math.round(r.height * dpr)
        c.style.width = `${r.width}px`
        c.style.height = `${r.height}px`
      }
      if (!fitted.current) {
        fitted.current = true
        const s = Math.min((r.width - 32) / W, 1.2)
        setView({ s, x: (r.width - W * s) / 2, y: 16 })
      } else setView((v) => ({ ...v }))
      requestPaint()
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(el)
    return () => ro.disconnect()
  }, [requestPaint])

  /* ── Where a point on screen falls: page and position on it ── */
  const locate = (cx: number, cy: number) => {
    const r = port.current!.getBoundingClientRect()
    const v = viewRef.current
    const dx = (cx - r.left - v.x) / v.s
    const dy = (cy - r.top - v.y) / v.s
    const i = Math.floor(dy / (H + GAP))
    const y = dy - pageTop(i)
    if (i < 0 || i >= pagesRef.current.length || y > H || dx < 0 || dx > W) return null
    return { i, x: dx, y }
  }
  const onPage = (cx: number, cy: number, page: number) => {
    const r = port.current!.getBoundingClientRect()
    const v = viewRef.current
    return [(cx - r.left - v.x) / v.s, (cy - r.top - v.y) / v.s - pageTop(page)] as const
  }

  const setAll = (next: Page[]) => {
    pagesRef.current = next
    setPages(next)
  }
  const commit = (next: Page[], before = pagesRef.current) => {
    setUndo((u) => [...u.slice(-120), before])
    setRedo([])
    setAll(next)
  }
  const replacePage = (all: Page[], i: number, p: Page) => all.map((x, j) => (j === i ? p : x))

  /* ── The layer above the pages: the stroke being written, the lasso, the selection ── */
  type Draw = {
    id: number
    page: number
    kind: 'ink' | 'erase' | 'lasso' | 'move' | 'scale'
    stroke: Stroke | null
    predicted: Pt[]
    before: Page[]
    changed: boolean
    at: number
    lasso: number[][]
    start: [number, number]
    snapped: boolean
    eraseAt: [number, number] | null
  }
  const drawing = useRef<Draw | null>(null)
  const liveFrame = useRef(0)
  const drawLive = () => {
    liveFrame.current = 0
    const c = live.current
    if (!c) return
    const ctx = c.getContext('2d')!
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, c.width, c.height)
    const dpr = c.width / Math.max(1, size.current.w)
    const v = viewRef.current
    const { tone: tn } = lookRef.current
    const toPage = (page: number) => ctx.setTransform(dpr * v.s, 0, 0, dpr * v.s, dpr * v.x, dpr * (v.y + pageTop(page) * v.s))
    const d = drawing.current
    if (d?.kind === 'ink' && d.stroke) {
      toPage(d.page)
      drawStroke(ctx, d.predicted.length ? { ...d.stroke, pts: [...d.stroke.pts, ...d.predicted] } : d.stroke, tn, true)
    }
    if (d?.kind === 'lasso' && d.lasso.length > 1) {
      toPage(d.page)
      ctx.setLineDash([10 / v.s, 8 / v.s])
      ctx.lineWidth = 2 / v.s
      ctx.strokeStyle = tn === 'dark' ? '#e8e6df' : '#3b3f46'
      ctx.fillStyle = tn === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(30,60,120,0.05)'
      ctx.beginPath()
      d.lasso.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
      ctx.setLineDash([])
    }
    if (d?.kind === 'erase' && d.eraseAt) {
      toPage(d.page)
      ctx.lineWidth = 1.5 / v.s
      ctx.strokeStyle = tn === 'dark' ? 'rgba(255,255,255,0.7)' : 'rgba(20,22,26,0.55)'
      ctx.beginPath()
      ctx.arc(d.eraseAt[0], d.eraseAt[1], ERASER_R[sizeIxRef.current], 0, Math.PI * 2)
      ctx.stroke()
    }
    const s = sel.current
    if (s) {
      toPage(s.page)
      const b = s.box
      const k = s.k
      const ox = b.x0
      const oy = b.y0
      ctx.save()
      ctx.translate(ox + s.dx, oy + s.dy)
      ctx.scale(k, k)
      ctx.translate(-ox, -oy)
      drawStrokes(ctx, s.strokes, tn)
      ctx.restore()
      const x0 = ox + s.dx
      const y0 = oy + s.dy
      const w = (b.x1 - b.x0) * k
      const h = (b.y1 - b.y0) * k
      ctx.lineWidth = 2 / v.s
      ctx.setLineDash([8 / v.s, 6 / v.s])
      ctx.strokeStyle = SEL_COLOR
      ctx.strokeRect(x0, y0, w, h)
      ctx.setLineDash([])
      ctx.fillStyle = '#ffffff'
      ctx.beginPath()
      ctx.arc(x0 + w, y0 + h, 11 / v.s, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
    }
  }
  const requestLive = () => {
    if (!liveFrame.current) liveFrame.current = requestAnimationFrame(drawLive)
  }
  const sizeIxRef = useRef(sizeIx)
  useLayoutEffect(() => {
    sizeIxRef.current = sizeIx
  }, [sizeIx])
  // The selection follows the view (zoom, scroll).
  useEffect(() => {
    requestLive()
    const s = sel.current
    if (!s) return
    const v = view
    const top = v.y + pageTop(s.page) * v.s
    setSelBox({ x: v.x + (s.box.x0 + s.dx) * v.s, y: top + (s.box.y0 + s.dy) * v.s, w: (s.box.x1 - s.box.x0) * s.k * v.s, n: s.ids.size })
  }, [view]) // eslint-disable-line react-hooks/exhaustive-deps

  const showSelection = () => {
    const s = sel.current
    if (!s) return setSelBox(null)
    const v = viewRef.current
    const top = v.y + pageTop(s.page) * v.s
    setSelBox({ x: v.x + (s.box.x0 + s.dx) * v.s, y: top + (s.box.y0 + s.dy) * v.s, w: (s.box.x1 - s.box.x0) * s.k * v.s, n: s.ids.size })
    requestLive()
    requestPaint()
  }
  const dropSelection = () => {
    if (!sel.current) return
    sel.current = null
    showSelection()
  }
  const selectionAction = (act: 'delete' | 'duplicate' | 'color', value?: string) => {
    const s = sel.current
    if (!s) return
    const page = pagesRef.current[s.page]
    if (act === 'delete') {
      sel.current = null
      commit(replacePage(pagesRef.current, s.page, page.filter((_, j) => !s.ids.has(j))))
    } else if (act === 'duplicate') {
      const copies = transformStrokes(s.strokes, 40, 40)
      const next = [...page, ...copies]
      sel.current = { page: s.page, ids: new Set(copies.map((_, k) => page.length + k)), strokes: copies, box: boundsOf(copies), dx: 0, dy: 0, k: 1 }
      commit(replacePage(pagesRef.current, s.page, next))
    } else if (act === 'color' && value) {
      const recolored = page.map((st, j) => (s.ids.has(j) ? { ...st, color: value } : st))
      s.strokes = s.strokes.map((st) => ({ ...st, color: value }))
      commit(replacePage(pagesRef.current, s.page, recolored))
    }
    showSelection()
  }

  const setTool = (t: Tool) => {
    if (t !== 'lasso') dropSelection()
    setToolState(t)
  }

  /* ── Pointers: write, erase, select, move and zoom ── */
  const pointers = useRef(new Map<number, { x: number; y: number; type: string; sx: number; sy: number }>())
  const gesture = useRef<{ start: View; mid: { x: number; y: number }; dist: number; ids: number[] } | null>(null)
  // Taps with fingers: two undo, three redo (as in Notes and most drawing apps).
  const tap = useRef<{ at: number; n: number; moved: boolean } | null>(null)
  const hold = useRef(0)
  const toolRef = useRef(tool)
  const inkRef = useRef({ color, sizeIx, eraseMode })
  useLayoutEffect(() => {
    toolRef.current = tool
    inkRef.current = { color, sizeIx, eraseMode }
  }, [tool, color, sizeIx, eraseMode])
  const pressureOf = (e: PointerEvent) => (e.pointerType === 'pen' ? Math.max(0.05, e.pressure || 0.5) : 0.5)

  const startGesture = () => {
    const ids = [...pointers.current.keys()].filter((id) => pointers.current.get(id)!.type !== 'pen').slice(-2)
    if (!ids.length) return
    const pts = ids.map((id) => pointers.current.get(id)!)
    const r = port.current!.getBoundingClientRect()
    const mid = { x: pts.reduce((a, p) => a + p.x, 0) / pts.length - r.left, y: pts.reduce((a, p) => a + p.y, 0) / pts.length - r.top }
    const dist = pts.length > 1 ? Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) : 0
    gesture.current = { start: viewRef.current, mid, dist, ids }
  }
  const endGesture = () => {
    gesture.current = null
  }

  // Erasing is applied once per frame, however many points the pen reports.
  const eraseQueue = useRef<[number, number][]>([])
  const eraseFrame = useRef(0)
  const flushErase = () => {
    eraseFrame.current = 0
    const d = drawing.current
    if (!d || d.kind !== 'erase' || !eraseQueue.current.length) return
    const r = ERASER_R[inkRef.current.sizeIx]
    let page = pagesRef.current[d.page]
    const before = page
    for (const [x, y] of eraseQueue.current) {
      if (inkRef.current.eraseMode === 'stroke') page = page.filter((s) => !s.pts.some(([px, py]) => (px - x) ** 2 + (py - y) ** 2 < (r + s.size / 2) ** 2) && !(s.tool === 'line' || s.shape ? eraseFrom(s, x, y, r) : null))
      else {
        let hit = false
        const next: Page = []
        for (const s of page) {
          const parts = eraseFrom(s, x, y, r)
          if (parts) {
            hit = true
            next.push(...parts)
          } else next.push(s)
        }
        if (hit) page = next
      }
    }
    eraseQueue.current = []
    if (page !== before) {
      d.changed = true
      setAll(replacePage(pagesRef.current, d.page, page))
    }
  }

  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, .hw-selbar')) return
    setMenu(null)
    e.currentTarget.setPointerCapture(e.pointerId)
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY, type: e.pointerType, sx: e.clientX, sy: e.clientY })
    if (e.pointerType === 'pen' && !penOnlyRef.current) {
      setPenOnly(true)
      flash('Stylus found: fingers now move the page')
    }
    void keepAwake()
    const touches = [...pointers.current.values()].filter((p) => p.type === 'touch').length
    if (e.pointerType === 'touch') {
      tap.current = touches === 1 ? { at: Date.now(), n: 1, moved: false } : tap.current && { ...tap.current, n: Math.max(tap.current.n, touches) }
    }
    const t = toolRef.current

    // Fingers move the pages: always with two, and with one when a stylus
    // writes or the Move tool is on. A stroke a second finger interrupts
    // within a moment was the start of a pinch, so it is dropped.
    if (e.pointerType === 'touch' && (touches >= 2 || penOnlyRef.current || t === 'hand')) {
      const d = drawing.current
      if (d && d.kind === 'ink' && Date.now() - d.at < 400) {
        drawing.current = null
        window.clearTimeout(hold.current)
        requestLive()
      } else if (d) return
      startGesture()
      return
    }
    if (t === 'hand' || e.button === 1 || (e.pointerType === 'mouse' && e.button !== 0)) {
      startGesture()
      return
    }
    if (drawing.current) return
    const blank = { id: e.pointerId, stroke: null, predicted: [], before: pagesRef.current, changed: false, at: Date.now(), lasso: [], snapped: false, eraseAt: null }

    if (t === 'lasso') {
      const s = sel.current
      if (s) {
        const [x, y] = onPage(e.clientX, e.clientY, s.page)
        const b = s.box
        const [x0, y0] = [b.x0 + s.dx, b.y0 + s.dy]
        const [x1, y1] = [x0 + (b.x1 - b.x0) * s.k, y0 + (b.y1 - b.y0) * s.k]
        const handle = 30 / viewRef.current.s
        if (Math.hypot(x - x1, y - y1) < handle) {
          drawing.current = { ...blank, page: s.page, kind: 'scale', start: [x, y] }
          return
        }
        if (x >= x0 && x <= x1 && y >= y0 && y <= y1) {
          drawing.current = { ...blank, page: s.page, kind: 'move', start: [x - s.dx, y - s.dy] }
          return
        }
        dropSelection()
      }
      const at = locate(e.clientX, e.clientY)
      if (!at) return
      drawing.current = { ...blank, page: at.i, kind: 'lasso', start: [at.x, at.y], lasso: [[at.x, at.y]] }
      return
    }
    const at = locate(e.clientX, e.clientY)
    if (!at) return
    if (t === 'eraser') {
      drawing.current = { ...blank, page: at.i, kind: 'erase', start: [at.x, at.y], eraseAt: [at.x, at.y] }
      eraseQueue.current.push([at.x, at.y])
      flushErase()
      requestLive()
      return
    }
    const ink = inkRef.current
    const stroke: Stroke = { tool: t as InkTool, color: ink.color, size: SIZES[t as InkTool][ink.sizeIx], pts: [[at.x, at.y, pressureOf(e.nativeEvent)]] }
    drawing.current = { ...blank, page: at.i, kind: 'ink', stroke, start: [at.x, at.y] }
    armHold()
    requestLive()
  }

  // Hold the pen still at the end of a stroke: a rough line or figure snaps clean.
  const armHold = () => {
    window.clearTimeout(hold.current)
    hold.current = window.setTimeout(() => {
      const d = drawing.current
      if (!d || d.kind !== 'ink' || !d.stroke || d.snapped || d.stroke.tool === 'line' || d.stroke.tool === 'marker') return
      const shape = snapShape(d.stroke.pts)
      if (!shape) return
      d.stroke = { ...d.stroke, pts: shape, shape: true }
      d.snapped = true
      d.predicted = []
      flash(shape.length === 2 ? 'Straight line' : shape.length > 6 ? 'Circle' : shape.length === 4 ? 'Triangle' : 'Rectangle')
      requestLive()
    }, 520)
  }

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const p0 = pointers.current.get(e.pointerId)
    if (!p0) return
    pointers.current.set(e.pointerId, { ...p0, x: e.clientX, y: e.clientY })
    if (tap.current && e.pointerType === 'touch' && Math.hypot(e.clientX - p0.sx, e.clientY - p0.sy) > 14) tap.current.moved = true
    const g = gesture.current
    if (g && g.ids.includes(e.pointerId)) {
      const pts = g.ids.map((id) => pointers.current.get(id)).filter(Boolean) as { x: number; y: number }[]
      const r = port.current!.getBoundingClientRect()
      const mid = { x: pts.reduce((a, p) => a + p.x, 0) / pts.length - r.left, y: pts.reduce((a, p) => a + p.y, 0) / pts.length - r.top }
      const dist = pts.length > 1 ? Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) : 0
      const s = g.dist && dist ? Math.min(4, Math.max(0.15, (g.start.s * dist) / g.dist)) : g.start.s
      // The point under the fingers stays under the fingers.
      const k = s / g.start.s
      const v = clampView({ s, x: mid.x - (g.mid.x - g.start.x) * k, y: mid.y - (g.mid.y - g.start.y) * k })
      viewRef.current = v
      setView(v)
      return
    }
    const d = drawing.current
    if (!d || d.id !== e.pointerId) return
    const native = e.nativeEvent
    const events = native.getCoalescedEvents?.().length ? native.getCoalescedEvents() : [native]
    const last = events[events.length - 1]
    const [lx, ly] = onPage(last.clientX, last.clientY, d.page)

    if (d.kind === 'erase') {
      for (const ev of events) eraseQueue.current.push([...onPage(ev.clientX, ev.clientY, d.page)] as [number, number])
      d.eraseAt = [lx, ly]
      if (!eraseFrame.current) eraseFrame.current = requestAnimationFrame(flushErase)
      requestLive()
      return
    }
    if (d.kind === 'lasso') {
      const prev = d.lasso[d.lasso.length - 1]
      if (Math.hypot(lx - prev[0], ly - prev[1]) > 4 / viewRef.current.s) d.lasso.push([lx, ly])
      requestLive()
      return
    }
    const s = sel.current
    if (d.kind === 'move' && s) {
      s.dx = lx - d.start[0]
      s.dy = ly - d.start[1]
      showSelectionLive()
      return
    }
    if (d.kind === 'scale' && s) {
      const b = s.box
      const w = b.x1 - b.x0 || 1
      const h = b.y1 - b.y0 || 1
      const k = Math.max(0.2, Math.min(6, Math.max((lx - (b.x0 + s.dx)) / w, (ly - (b.y0 + s.dy)) / h)))
      s.k = k
      showSelectionLive()
      return
    }
    const st = d.stroke
    if (!st) return
    if (d.snapped) {
      // A snapped line still follows the pen; other shapes stay as drawn.
      if (st.pts.length === 2) {
        st.pts = [st.pts[0], [Math.round(lx * 10) / 10, Math.round(ly * 10) / 10, 0.5]]
        requestLive()
      }
      return
    }
    if (st.tool === 'line') st.pts = [st.pts[0], [lx, ly, 0.5]]
    else {
      const v = viewRef.current
      const before = st.pts.length
      for (const ev of events) {
        const [x, y] = onPage(ev.clientX, ev.clientY, d.page)
        const prev = st.pts[st.pts.length - 1]
        if ((x - prev[0]) ** 2 + (y - prev[1]) ** 2 < 0.6 / (v.s * v.s)) continue
        st.pts.push([x, y, pressureOf(ev)])
      }
      // Where the pen is about to be: drawn now, replaced by the real points next frame.
      const predicted = native.getPredictedEvents?.() ?? []
      d.predicted = predicted.slice(0, 2).map((ev) => [...onPage(ev.clientX, ev.clientY, d.page), pressureOf(ev)] as Pt)
      // Real movement re-arms the hold timer (a resting pen snaps).
      const moved = st.pts.length - before
      if (moved && Math.hypot(lx - d.start[0], ly - d.start[1]) > 3 / v.s) {
        d.start = [lx, ly]
        armHold()
      }
    }
    requestLive()
  }
  const showSelectionLive = () => {
    const s = sel.current
    if (!s) return
    const v = viewRef.current
    const top = v.y + pageTop(s.page) * v.s
    setSelBox({ x: v.x + (s.box.x0 + s.dx) * v.s, y: top + (s.box.y0 + s.dy) * v.s, w: (s.box.x1 - s.box.x0) * s.k * v.s, n: s.ids.size })
    requestLive()
  }

  const onUp = (e: React.PointerEvent<HTMLDivElement>) => {
    pointers.current.delete(e.pointerId)
    if (e.pointerType === 'touch' && tap.current && ![...pointers.current.values()].some((p) => p.type === 'touch')) {
      const t = tap.current
      tap.current = null
      if (!t.moved && Date.now() - t.at < 320 && t.n >= 2) {
        if (t.n === 2) doUndoRef.current()
        else doRedoRef.current()
      }
    }
    const g = gesture.current
    if (g && g.ids.includes(e.pointerId)) {
      endGesture()
      // One finger still down after a pinch keeps moving the pages.
      if (pointers.current.size && [...pointers.current.values()].every((p) => p.type === 'touch')) startGesture()
      return
    }
    const d = drawing.current
    if (!d || d.id !== e.pointerId) return
    drawing.current = null
    window.clearTimeout(hold.current)
    if (d.kind === 'erase') {
      flushErase()
      if (d.changed) {
        setUndo((u) => [...u.slice(-120), d.before])
        setRedo([])
      }
      requestLive()
      return
    }
    if (d.kind === 'lasso') {
      const page = pagesRef.current[d.page]
      const ids = lassoPick(page, d.lasso)
      if (ids.length) {
        const strokes = ids.map((j) => page[j])
        sel.current = { page: d.page, ids: new Set(ids), strokes, box: boundsOf(strokes), dx: 0, dy: 0, k: 1 }
      }
      showSelection()
      requestLive()
      return
    }
    if (d.kind === 'move' || d.kind === 'scale') {
      const s = sel.current
      if (!s || (s.dx === 0 && s.dy === 0 && s.k === 1)) return
      const moved = transformStrokes(s.strokes, s.dx, s.dy, s.k, s.box.x0, s.box.y0)
      const page = pagesRef.current[s.page]
      let k = 0
      const next = page.map((st, j) => (s.ids.has(j) ? moved[k++] : st))
      sel.current = { ...s, strokes: moved, box: boundsOf(moved), dx: 0, dy: 0, k: 1 }
      commit(replacePage(pagesRef.current, s.page, next))
      showSelection()
      return
    }
    const s = d.stroke!
    const clean: Stroke = { ...s, pts: s.pts.map(([x, y, p]) => [Math.round(x * 10) / 10, Math.round(y * 10) / 10, Math.round(p * 100) / 100] as Pt) }
    const old = pagesRef.current[d.page]
    const nextPage = [...old, clean]
    commit(replacePage(pagesRef.current, d.page, nextPage))
    // The live layer clears on the frame the page shows the stroke (no flicker).
    requestAnimationFrame(() => requestLive())
  }

  // Wheel and trackpad: scroll moves, ctrl/⌘ (or a pinch on a trackpad) zooms.
  useEffect(() => {
    const el = port.current
    if (!el) return
    const wheel = (e: WheelEvent) => {
      e.preventDefault()
      const r = el.getBoundingClientRect()
      const v = viewRef.current
      let next: View
      if (e.ctrlKey || e.metaKey) {
        const s = Math.min(4, Math.max(0.15, v.s * Math.exp(-e.deltaY * 0.01)))
        const k = s / v.s
        const mx = e.clientX - r.left
        const my = e.clientY - r.top
        next = clampView({ s, x: mx - (mx - v.x) * k, y: my - (my - v.y) * k })
      } else next = clampView({ ...v, x: v.x - e.deltaX, y: v.y - e.deltaY })
      viewRef.current = next
      setView(next)
    }
    // Safari's own page pinch would zoom the whole tool; its long-press menus would interrupt writing.
    const stop = (e: Event) => e.preventDefault()
    // (Buttons over the pages still need their taps.)
    const stopTouch = (e: TouchEvent) => !(e.target as HTMLElement).closest?.('button') && e.preventDefault()
    el.addEventListener('wheel', wheel, { passive: false })
    document.addEventListener('gesturestart', stop)
    el.addEventListener('touchstart', stopTouch, { passive: false })
    return () => {
      el.removeEventListener('wheel', wheel)
      document.removeEventListener('gesturestart', stop)
      el.removeEventListener('touchstart', stopTouch)
    }
  }, [clampView])

  const zoomBy = (k: number) => {
    const { w, h } = size.current
    const v = viewRef.current
    const s = Math.min(4, Math.max(0.15, v.s * k))
    const f = s / v.s
    setView(clampView({ s, x: w / 2 - (w / 2 - v.x) * f, y: h / 2 - (h / 2 - v.y) * f }))
  }

  /* ── The page in view, adding and removing pages ── */
  const current = Math.min(pages.length - 1, Math.max(0, Math.floor((portSize.h / 2 - view.y) / view.s / (H + GAP))))
  const goTo = (i: number) => setView((v) => clampView({ ...v, y: 16 - pageTop(i) * v.s }))
  const addPage = () => {
    if (pages.length >= MAX_PAGES) return
    commit([...pages, []])
    setMenu(null)
    requestAnimationFrame(() => goTo(pages.length))
  }
  const clearPage = () => {
    if (!pages[current].length) return
    if (confirm(`Clear everything on page ${current + 1}?`)) {
      dropSelection()
      commit(replacePage(pages, current, []))
    }
    setMenu(null)
  }
  const deletePage = () => {
    if (pages.length === 1) return clearPage()
    if (pages[current].length && !confirm(`Delete page ${current + 1}?`)) return
    dropSelection()
    commit(pages.filter((_, i) => i !== current))
    setMenu(null)
  }

  const doUndo = () => {
    if (!undo.length) return
    dropSelection()
    setRedo((r) => [...r, pagesRef.current])
    setAll(undo[undo.length - 1])
    setUndo((u) => u.slice(0, -1))
    flash('Undo')
  }
  const doRedo = () => {
    if (!redo.length) return
    dropSelection()
    setUndo((u) => [...u, pagesRef.current])
    setAll(redo[redo.length - 1])
    setRedo((r) => r.slice(0, -1))
    flash('Redo')
  }
  const doUndoRef = useRef(doUndo)
  const doRedoRef = useRef(doRedo)
  useLayoutEffect(() => {
    doUndoRef.current = doUndo
    doRedoRef.current = doRedo
  })
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest?.('input, textarea')) return
      const k = e.key.toLowerCase()
      if (e.metaKey || e.ctrlKey) {
        if (k === 'z') {
          e.preventDefault()
          if (e.shiftKey) doRedo()
          else doUndo()
        } else if (k === 'y') {
          e.preventDefault()
          doRedo()
        } else if (k === '=' || k === '+') {
          e.preventDefault()
          zoomBy(1.2)
        } else if (k === '-') {
          e.preventDefault()
          zoomBy(1 / 1.2)
        } else if (k === '0') {
          e.preventDefault()
          fitWidth()
        } else if (k === 'd' && sel.current) {
          e.preventDefault()
          selectionAction('duplicate')
        }
        return
      }
      if ((k === 'backspace' || k === 'delete') && sel.current) {
        e.preventDefault()
        selectionAction('delete')
      } else if (k === 'escape') dropSelection()
      else if (TOOL_KEYS[k]) setTool(TOOL_KEYS[k])
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })

  // Keep the work on this device.
  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        localStorage.setItem(draftKey(token), JSON.stringify({ pages, style, tone, printQ }))
      } catch {
        /* storage full: the work is still on screen */
      }
    }, 400)
    return () => window.clearTimeout(t)
  }, [pages, style, tone, printQ, token])

  // Live view: a small picture of the page in view goes to the computer.
  useEffect(() => {
    const t = window.setTimeout(() => {
      const c = document.createElement('canvas')
      c.width = 620
      c.height = Math.round((620 * H) / W)
      const ctx = c.getContext('2d')!
      ctx.scale(620 / W, 620 / W)
      renderPage(ctx, pages[current] ?? NO_STROKES, style, tone, current === 0 ? question : null)
      void handApi.sendPreview(token, c.toDataURL('image/jpeg', 0.6)).catch(() => {})
    }, 1200)
    return () => window.clearTimeout(t)
  }, [pages, current, style, tone, question, token])

  // The screen stays on while writing (where the browser allows it).
  const wake = useRef<{ release: () => Promise<void> } | null>(null)
  const keepAwake = async () => {
    if (wake.current || document.visibilityState !== 'visible') return
    try {
      const nav = navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<{ release: () => Promise<void>; addEventListener: (e: string, f: () => void) => void }> } }
      const lock = await nav.wakeLock?.request('screen')
      if (lock) {
        wake.current = lock
        lock.addEventListener('release', () => (wake.current = null))
      }
    } catch {
      /* not allowed: fine */
    }
  }
  useEffect(() => () => void wake.current?.release().catch(() => {}), [])

  // Full screen: the pad fills the screen and the browser's bars go away.
  useEffect(() => {
    const on = () => setFull(!!fullscreenElement())
    document.addEventListener('fullscreenchange', on)
    document.addEventListener('webkitfullscreenchange', on)
    return () => {
      document.removeEventListener('fullscreenchange', on)
      document.removeEventListener('webkitfullscreenchange', on)
    }
  }, [])
  const canFull = typeof document !== 'undefined' && !!(document.documentElement.requestFullscreen || (document.documentElement as FsElement).webkitRequestFullscreen)
  const toggleFull = () => {
    if (fullscreenElement()) return void (document.exitFullscreen?.() ?? (document as FsDocument).webkitExitFullscreen?.())?.catch?.(() => {})
    const el = (root.current ?? document.documentElement) as FsElement
    const go = el.requestFullscreen?.bind(el) ?? el.webkitRequestFullscreen?.bind(el)
    void Promise.resolve(go?.()).catch(() => flash('Full screen is not allowed here'))
  }

  const written = pages.map((p, i) => ({ p, i })).filter(({ p }) => p.length > 0)
  const submit = () => {
    if (!written.length || sending) return
    if (!confirm(`Send ${written.length} ${written.length === 1 ? 'page' : 'pages'} to your computer?`)) return
    dropSelection()
    const out = document.createElement('canvas')
    out.width = W
    out.height = H
    const ctx = out.getContext('2d')!
    const images = written.map(({ p, i }) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      renderPage(ctx, p, style, tone, i === 0 ? question : null)
      return out.toDataURL('image/png')
    })
    onSubmit(images)
  }

  const sizes = tool === 'eraser' ? ERASER_R : tool === 'hand' || tool === 'lasso' ? [] : SIZES[tool]
  const docBottom = view.y + (pages.length * (H + GAP) - GAP) * view.s

  return (
    <div className="hw-pad" data-tone={tone} ref={root}>
      <header className="hw-bar" role="toolbar" aria-label="Writing tools">
        <div className="hw-group hw-tools" role="radiogroup" aria-label="Tool">
          {TOOLS.map((t) => (
            <button key={t} type="button" role="radio" aria-checked={tool === t} className={cn('hw-tool', tool === t && 'is-on')} onClick={() => setTool(t)} aria-label={TOOL_LABEL[t]} title={`${TOOL_LABEL[t]} (${TOOL_KEY_OF[t].toUpperCase()})`}>
              <ToolIcon tool={t} />
            </button>
          ))}
        </div>
        <span className="hw-sep" aria-hidden="true" />
        <div className="hw-menu-wrap">
          <button
            type="button"
            className={cn('hw-ink-btn', menu === 'ink' && 'is-on')}
            onClick={() => setMenu(menu === 'ink' ? null : 'ink')}
            aria-expanded={menu === 'ink'}
            aria-label={`Colour and size: ${COLORS.find((c) => c.id === color)?.label}, ${['fine', 'medium', 'bold'][sizeIx]}`}
            title="Colour and size"
          >
            <span className="hw-ink-dot" style={{ background: colorOf(color, tone), width: 10 + sizeIx * 5, height: 10 + sizeIx * 5 }} />
          </button>
          {menu === 'ink' && (
            <div className="hw-menu hw-menu-left" role="dialog" aria-label="Colour and size">
              <p className="hw-menu-k">Colour</p>
              <div className="hw-colors" role="radiogroup" aria-label="Colour">
                {COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    role="radio"
                    aria-checked={color === c.id}
                    aria-label={c.label}
                    title={c.label}
                    className={cn('hw-swatch', color === c.id && 'is-on')}
                    style={{ background: colorOf(c.id, tone) }}
                    onClick={() => {
                      setColor(c.id)
                      if (tool === 'eraser' || tool === 'hand' || tool === 'lasso') setTool('pen')
                    }}
                  />
                ))}
              </div>
              {sizes.length > 0 && (
                <>
                  <p className="hw-menu-k">{tool === 'eraser' ? 'Eraser size' : 'Size'}</p>
                  <div className="hw-sizes" role="radiogroup" aria-label="Size">
                    {sizes.map((_, i) => (
                      <button key={i} type="button" role="radio" aria-checked={sizeIx === i} className={cn('hw-size', sizeIx === i && 'is-on')} onClick={() => setSizeIx(i)}>
                        <span style={{ width: 6 + i * 6, height: 6 + i * 6 }} />
                        {['Fine', 'Medium', 'Bold'][i]}
                      </button>
                    ))}
                  </div>
                </>
              )}
              {tool === 'eraser' && (
                <>
                  <p className="hw-menu-k">Eraser</p>
                  <div className="hw-menu-row">
                    {(
                      [
                        ['stroke', 'Whole stroke'],
                        ['part', 'Part of a stroke'],
                      ] as const
                    ).map(([m, label]) => (
                      <button key={m} type="button" className={cn('hw-opt', eraseMode === m && 'is-on')} aria-pressed={eraseMode === m} onClick={() => setEraseMode(m)}>
                        {label}
                      </button>
                    ))}
                  </div>
                </>
              )}
              <p className="hw-menu-tip">Hold the pen still at the end of a line, circle, triangle or box and it snaps clean.</p>
            </div>
          )}
        </div>
        <span className="hw-sep" aria-hidden="true" />
        <div className="hw-group">
          <button type="button" className="hw-tool" onClick={doUndo} disabled={!undo.length} aria-label="Undo" title="Undo (⌘Z, or tap with two fingers)">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 14 4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3" />
            </svg>
          </button>
          <button type="button" className="hw-tool" onClick={doRedo} disabled={!redo.length} aria-label="Redo" title="Redo (⇧⌘Z, or tap with three fingers)">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m15 14 5-5-5-5M20 9H9a5 5 0 0 0 0 10h3" />
            </svg>
          </button>
          <button type="button" className="hw-tool" onClick={addPage} disabled={pages.length >= MAX_PAGES} aria-label="Add a page" title="Add a page">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M12 11v6M9 14h6" />
            </svg>
          </button>
        </div>
        <div className="hw-group hw-push">
          <div className="hw-menu-wrap">
            <button type="button" className={cn('hw-chip', menu === 'paper' && 'is-on')} onClick={() => setMenu(menu === 'paper' ? null : 'paper')} aria-expanded={menu === 'paper'}>
              Paper
            </button>
            {menu === 'paper' && (
              <div className="hw-menu" role="dialog" aria-label="Paper">
                <p className="hw-menu-k">Lines</p>
                <div className="hw-menu-row">
                  {(['blank', 'ruled', 'grid', 'dots'] as PaperStyle[]).map((p) => (
                    <button key={p} type="button" className={cn('hw-opt', style === p && 'is-on')} aria-pressed={style === p} onClick={() => setStyle(p)}>
                      <PaperIcon style={p} />
                      {p[0].toUpperCase() + p.slice(1)}
                    </button>
                  ))}
                </div>
                <p className="hw-menu-k">Colour</p>
                <div className="hw-menu-row">
                  {(Object.keys(TONES) as PaperTone[]).map((t) => (
                    <button key={t} type="button" className={cn('hw-opt', tone === t && 'is-on')} aria-pressed={tone === t} onClick={() => setTone(t)}>
                      <span className="hw-tone" style={{ background: TONES[t].paper }} />
                      {TONES[t].label}
                    </button>
                  ))}
                </div>
                {art && (
                  <label className="hw-check">
                    <input type="checkbox" checked={printQ} onChange={(e) => setPrintQ(e.target.checked)} />
                    Print the question at the top of page 1
                  </label>
                )}
                <label className="hw-check">
                  <input type="checkbox" checked={penOnly} onChange={(e) => setPenOnly(e.target.checked)} />
                  Stylus only (fingers move the page)
                </label>
              </div>
            )}
          </div>
          <div className="hw-menu-wrap">
            <button type="button" className={cn('hw-chip', menu === 'page' && 'is-on')} onClick={() => setMenu(menu === 'page' ? null : 'page')} aria-expanded={menu === 'page'}>
              Page {current + 1}/{pages.length}
            </button>
            {menu === 'page' && (
              <div className="hw-menu hw-menu-pages" role="dialog" aria-label="Pages">
                <div className="hw-thumbs">
                  {pages.map((p, i) => (
                    <button key={i} type="button" className={cn('hw-thumb', i === current && 'is-on')} onClick={() => (goTo(i), setMenu(null))} aria-label={`Go to page ${i + 1}${p.length ? '' : ', empty'}`}>
                      <span>{i + 1}</span>
                    </button>
                  ))}
                  {pages.length < MAX_PAGES && (
                    <button type="button" className="hw-thumb hw-thumb-add" onClick={addPage} aria-label="Add a page">
                      +
                    </button>
                  )}
                </div>
                <button type="button" className="hw-opt hw-wide" onClick={clearPage}>
                  Clear page {current + 1}
                </button>
                {pages.length > 1 && (
                  <button type="button" className="hw-opt hw-wide hw-danger" onClick={deletePage}>
                    Delete page {current + 1}
                  </button>
                )}
              </div>
            )}
          </div>
          {canFull && (
            <button type="button" className="hw-tool" onClick={toggleFull} aria-label={full ? 'Leave full screen' : 'Full screen'} title={full ? 'Leave full screen' : 'Full screen'}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={full ? 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5' : 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'} />
              </svg>
            </button>
          )}
          <button type="button" className="hw-btn hw-btn-main" onClick={submit} disabled={!written.length || sending}>
            {sending ? 'Sending…' : 'Submit'}
          </button>
        </div>
      </header>

      <div
        ref={port}
        className={cn('hw-port', tool === 'hand' ? 'is-hand' : tool === 'eraser' ? 'is-eraser' : tool === 'lasso' ? 'is-lasso' : 'is-ink')}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onContextMenu={(e) => e.preventDefault()}
        role="application"
        aria-label={`Your notebook, ${pages.length} ${pages.length === 1 ? 'page' : 'pages'}. Write with a stylus or finger; two fingers move and zoom; tap with two fingers to undo.`}
      >
        <canvas ref={base} className="hw-canvas" aria-hidden="true" />
        <canvas ref={live} className="hw-canvas" aria-hidden="true" />
        {selBox && (
          <div className="hw-selbar" role="toolbar" aria-label={`${selBox.n} selected`} style={{ left: Math.max(8, Math.min(portSize.w - 300, selBox.x)), top: Math.max(8, selBox.y - 56) }}>
            {COLORS.slice(0, 5).map((c) => (
              <button key={c.id} type="button" className="hw-swatch hw-swatch-sm" style={{ background: colorOf(c.id, tone) }} aria-label={`Make it ${c.label.toLowerCase()}`} onClick={() => selectionAction('color', c.id)} />
            ))}
            <span className="hw-sep" aria-hidden="true" />
            <button type="button" className="hw-selbtn" onClick={() => selectionAction('duplicate')}>
              Duplicate
            </button>
            <button type="button" className="hw-selbtn hw-danger" onClick={() => selectionAction('delete')}>
              Delete
            </button>
          </div>
        )}
        {pages.length < MAX_PAGES && docBottom < portSize.h + 80 && (
          <button type="button" className="hw-addpage" style={{ top: docBottom + 18, left: view.x + (W * view.s) / 2 }} onClick={addPage}>
            + Add a page
          </button>
        )}
        {hint && (
          <div className="hw-hint" role="status">
            {hint}
          </div>
        )}
      </div>

      <footer className="hw-foot">
        <LogoMark size={16} intro={false} />
        <span className="truncate">
          {info.title} · {info.name}
        </span>
        <span className="hw-zoom" role="group" aria-label="Zoom">
          <button type="button" onClick={() => zoomBy(1 / 1.25)} aria-label="Zoom out" title="Zoom out (⌘−)">
            −
          </button>
          <button type="button" className="hw-zoom-pct" onClick={fitWidth} title="Fit the page width (⌘0)" aria-label={`Zoom ${Math.round(view.s * 100)}%. Fit the page width`}>
            {Math.round(view.s * 100)}%
          </button>
          <button type="button" onClick={() => zoomBy(1.25)} aria-label="Zoom in" title="Zoom in (⌘+)">
            +
          </button>
        </span>
      </footer>
    </div>
  )
}

/** The lasso's strokes, lifted off the page while they are moved or resized. */
type Selection = { page: number; ids: Set<number>; strokes: Stroke[]; box: { x0: number; y0: number; x1: number; y1: number }; dx: number; dy: number; k: number }
const SEL_COLOR = '#2f6fed'
const TOOLS: Tool[] = ['pen', 'pencil', 'marker', 'line', 'eraser', 'lasso', 'hand']
const TOOL_KEY_OF: Record<Tool, string> = { pen: 'p', pencil: 'n', marker: 'm', line: 'l', eraser: 'e', lasso: 's', hand: 'h' }
const TOOL_KEYS: Record<string, Tool> = Object.fromEntries(Object.entries(TOOL_KEY_OF).map(([t, k]) => [k, t as Tool]))
type FsElement = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void }
type FsDocument = Document & { webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => Promise<void> | void }
const fullscreenElement = () => document.fullscreenElement ?? (document as FsDocument).webkitFullscreenElement ?? null

const TOOL_LABEL: Record<Tool, string> = { pen: 'Pen', pencil: 'Pencil', line: 'Straight line', marker: 'Highlighter', eraser: 'Eraser', lasso: 'Select (lasso)', hand: 'Move the page' }

function ToolIcon({ tool }: { tool: Tool }) {
  const d: Record<Tool, string> = {
    pen: 'M4 20l4-1L19 8a2.1 2.1 0 0 0-3-3L5 16l-1 4zM14 7l3 3',
    pencil: 'M4 20l1-4L16 5l3 3L8 19l-4 1zM13 8l3 3M5 16l3 3',
    line: 'M5 19 19 5M5 19h.01M19 5h.01',
    marker: 'M9 15l-4 4h5l2-2M9 15l7-7 3 3-7 7M9 15l3 3',
    eraser: 'M8 20h12M4.5 15.5 13 7a2 2 0 0 1 2.8 0l2.7 2.7a2 2 0 0 1 0 2.8L11 20H8.5l-4-4a.7.7 0 0 1 0-.5z',
    hand: 'M8 13V5.5a1.5 1.5 0 0 1 3 0V12M11 11.5V4.5a1.5 1.5 0 0 1 3 0V12M14 11.5V6.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1a6 6 0 0 1-5-2.7L3.3 15a1.6 1.6 0 0 1 2.6-1.8L8 15',
    lasso: 'M7 17c-2.5-1.2-4-3.2-4-5.5C3 7.4 7 4 12 4s9 3.4 9 7.5S17 19 12 19c-1 0-2-.1-2.9-.4M7 17a2 2 0 1 0 2 3.5M7 17c.6 1.3 1.3 2.5 2 3.5',
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={d[tool]} />
    </svg>
  )
}

function PaperIcon({ style }: { style: PaperStyle }) {
  return (
    <svg viewBox="0 0 20 24" className="hw-paper-ic" aria-hidden="true">
      <rect x="1" y="1" width="18" height="22" rx="2" />
      {style === 'ruled' && <path d="M4 8h12M4 12h12M4 16h12" />}
      {style === 'grid' && <path d="M7 1v22M13 1v22M1 8h18M1 15h18" />}
      {style === 'dots' && <path d="M6 7h.01M10 7h.01M14 7h.01M6 12h.01M10 12h.01M14 12h.01M6 17h.01M10 17h.01M14 17h.01" strokeWidth="2" />}
    </svg>
  )
}

export function DeviceMessage({ title, body, busy, done, action }: { title: string; body: string; busy?: boolean; done?: boolean; action?: React.ReactNode }) {
  return (
    <main className="hw-msg">
      <div className="hw-msg-card">
        {done ? (
          <span className="hw-msg-ok" aria-hidden="true">
            ✓
          </span>
        ) : (
          <LogoMark size={40} loop={busy} intro={false} />
        )}
        <h1>{title}</h1>
        {body && <p>{body}</p>}
        {action}
      </div>
    </main>
  )
}
