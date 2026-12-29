/*
  Nexora Motion, network: the stage. panels/ says where everything stands on each
  step, between.ts where it is at every moment on the way, and this file puts it
  on the page. React draws the items of a step once; while they move, one clock
  writes their places straight to the page. A jump, reduced motion and "Pause all
  figures" cut to the finished picture.
*/
import katex from 'katex'
import 'katex/dist/katex.min.css'
import { createContext, useContext, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import { useBox } from '../automata/MachineStage.tsx'
import { SetInput } from '../compiler/setInput.ts'
import type { FigureStage } from '../Figure.tsx'
import { usePrefersReduced } from '../MotionStage.tsx'
import { change, still, type Change, type Pose } from './between.ts'
import { Machine } from './Machine.tsx'
import type { Item } from './panels/item.ts'
import { layoutNet, spread } from './panels/index.ts'
import type { Panel } from './picture.ts'
import './network.css'

type Point = Extract<Item, { k: 'point' }>
type Tap = Extract<Item, { k: 'tap' }>
type Tex = Extract<Item, { k: 'tex' }>

const about = ({ spin }: Pose) => {
  if (!spin) return ''
  const [by, x, y, flat] = spin.map((v) => v?.toFixed(3))
  return flat ? `translate(${x} ${y}) scale(1 ${flat}) rotate(${by}) scale(1 ${(1 / spin[3]!).toFixed(4)}) translate(${-spin[1]} ${-spin[2]}) ` : `rotate(${by} ${x} ${y}) `
}
const at = (p: Pose, turn?: number) => `${about(p)}translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})${turn ? ` rotate(${turn})` : ''}`

/** What a course adds to the stage: a class for its surface, and how much a small picture may grow where there is room. */
export const Desk = createContext<{ cls: string; grow: number }>({ cls: '', grow: 1 })
/** A picture is not made larger than this many px in height. */
const TALL = 470

/** `from`: this run goes on from the one before it at that step (a tap in the drawing), so its picture moves on, too. */
export function NetStage({ panels, stage, from }: { panels: Panel[][]; stage: FigureStage; from?: number }) {
  const [box, width] = useBox<HTMLDivElement>()
  const { cls, grow } = useContext(Desk)
  // Several figures stand on one page: their clips and patterns must not share a name.
  const mine = useId().replace(/[^\w-]/g, '')
  const reduced = usePrefersReduced()
  const lay = useMemo(() => {
    if (!width) return null
    // A picture that wants a little more than there is gets it, and is shown smaller.
    const first = layoutNet(panels, width)
    if (first.over > 1.005) return layoutNet(panels, Math.ceil(width * first.over))
    // A small picture on a wide stage is laid out narrower and shown larger.
    const by = Math.min(grow, width / (spread(first) + 24), TALL / first.h)
    if (by < 1.08) return first
    const larger = layoutNet(panels, Math.floor(width / by))
    return larger.over > 1.005 || larger.cut.length > first.cut.length || larger.h * by > TALL ? first : larger
  }, [panels, width, grow])
  const step = Math.max(0, Math.min(panels.length - 1, stage.step))

  const [was, setWas] = useState<{ step: number; lay: typeof lay; move: Change | null }>({ step, lay, move: null })
  if (was.step !== step || was.lay !== lay) {
    const goesOn = was.lay === lay || (from === step && was.lay?.w === lay?.w && was.lay?.h === lay?.h)
    // The next step, or a closer look at the same one: then everything glides from where it was.
    const closer = step === was.step && from === step && was.lay !== lay
    const near = lay && was.lay && goesOn && (step === was.step + 1 || closer) && !stage.paused && !reduced
    setWas({ step, lay, move: near ? change(was.lay!.steps[was.step], lay.steps[step]) : null })
  }
  const { move } = was
  const [over, setOver] = useState<Change | null>(null)
  const items = !lay ? [] : move && over !== move ? move.items : lay.steps[step]

  const nodes = useRef(new Map<string, SVGElement | HTMLElement>())
  const now = useRef({ stage, ms: 0 })
  useLayoutEffect(() => {
    now.current.stage = stage
  })

  useLayoutEffect(() => {
    if (!lay) return
    const byId = new Map(items.map((it) => [it.id, it]))
    const put = (poses: Map<string, Pose>) => {
      for (const [id, p] of poses) {
        const el = nodes.current.get(id)
        const it = byId.get(id)
        if (el && it) write(el, it, p)
      }
    }
    const tone = (it: Item, t: string | undefined) => {
      const el = nodes.current.get(it.id)
      if (t) el?.setAttribute('data-tone', t)
      else el?.removeAttribute('data-tone')
    }
    // A step that was left before its packet landed still wears older tones, and React does not know.
    items.forEach((it) => it.k !== 'window' && it.k !== 'tap' && tone(it, it.tone))
    if (!move || over === move) {
      put(still(lay.steps[step]))
      if (!move) now.current.stage.onSettled()
      return
    }
    // What a packet brings about waits for the packet: the new tones come when it lands.
    const old = new Map(lay.steps[Math.max(0, step - 1)].map((it) => [it.id, it.tone]))
    const late = move.land ? items.filter((it) => !it.route && !it.id.includes('.p.') && old.has(it.id) && old.get(it.id) !== it.tone) : []
    late.forEach((it) => tone(it, old.get(it.id)))
    let landed = !late.length
    let ms = 0
    let last = performance.now()
    let raf = 0
    put(move.at(0))
    const tick = (t: number) => {
      // A hidden tab or a slow frame must not make things jump.
      if (!now.current.stage.paused) ms += Math.min(50, t - last) * now.current.stage.speed
      last = t
      if (!landed && ms >= move.land) {
        landed = true
        late.forEach((it) => tone(it, it.tone))
      }
      if (ms < move.ms) {
        put(move.at(ms))
        raf = requestAnimationFrame(tick)
        return
      }
      put(move.at(move.ms))
      setOver(move)
      now.current.stage.onSettled()
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [lay, step, move, over]) // eslint-disable-line react-hooks/exhaustive-deps

  const keep = (id: string) => (el: SVGElement | HTMLElement | null) => {
    if (el) nodes.current.set(id, el)
    else nodes.current.delete(id)
  }
  const k = lay && width ? width / lay.w : 1
  // A picture with a handle to pull is a group: inside an image nothing could be reached.
  const handles = useMemo(() => lay?.steps.some((its) => its.some((it) => (it.k === 'point' && it.drag) || it.k === 'tap')), [lay])
  const tex = items.filter((it): it is Tex => it.k === 'tex')
  return (
    <div className={cls ? `nt ${cls}` : 'nt'}>
      <div ref={box}>
      {lay && (
        <div className="nt-in" style={{ height: lay.h * k }}>
          <div style={{ width: lay.w, height: lay.h, transform: Math.abs(k - 1) > 0.002 ? `scale(${k})` : undefined, transformOrigin: '0 0' }}>
            <svg className="nt-svg" width={lay.w} height={lay.h} viewBox={`0 0 ${lay.w} ${lay.h}`} role={handles ? 'group' : 'img'} aria-label={stage.label} style={{ '--nt-hatch': `url(#nt-hatch-${mine})`, '--nt-key': `url(#nt-key-${mine})`, '--nt-lit': `url(#nt-lit-${mine})` } as CSSProperties}>
              <defs>
                <pattern id={`nt-hatch-${mine}`} width={6} height={6} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <path className="nt-hatch-line" d="M0 0V6" />
                </pattern>
                {cls && ['key', 'lit'].map((g) => (
                  <linearGradient key={g} id={`nt-${g}-${mine}`} x1={0} y1={0} x2={0} y2={1}>
                    <stop className={`nt-${g}-a`} offset={0} />
                    <stop className={`nt-${g}-b`} offset={1} />
                  </linearGradient>
                ))}
                {items.map((it) =>
                  it.k === 'window' ? (
                    <clipPath key={it.id} id={clipId(mine, it.id)}>
                      <rect ref={keep(it.id)} width={it.w} height={it.h} transform={at(it as never)} />
                    </clipPath>
                  ) : null,
                )}
              </defs>
              {items.map((it) => {
                if (it.k === 'tex' || it.k === 'window') return null
                if (it.k === 'tap') return <Tapped key={it.id} it={it} keep={keep(it.id)} go={stage.go} />
                const shape = it.k === 'point' ? <Handle key={it.id} it={it} keep={keep(it.id)} /> : <Shape key={it.id} it={it} keep={keep(it.id)} />
                return it.clip ? (
                  <g key={it.id} clipPath={`url(#${clipId(mine, it.clip)})`}>
                    {shape}
                  </g>
                ) : (
                  shape
                )
              })}
            </svg>
            {tex.map((it) => (
              <Formula key={it.id} it={it} keep={keep(it.id)} />
            ))}
          </div>
        </div>
      )}
      </div>
    </div>
  )
}

const clipId = (mine: string, id: string) => `nt-${mine}-${id.replace(/[^\w-]/g, '_')}`

/** One item's pose, written to its element. */
function write(el: SVGElement | HTMLElement, it: Item, p: Pose) {
  if (it.k === 'tex') {
    el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`
    el.style.opacity = String(p.o)
    return
  }
  el.style.opacity = p.o >= 1 ? '' : p.o.toFixed(3)
  if (it.k === 'path') {
    if (p.d) el.setAttribute('d', p.d)
    if (p.spin) el.setAttribute('transform', about(p))
    // A curve on its way: a dash as long as the part that is drawn (pathLength is 1).
    if (p.drawn !== undefined && p.drawn < 1) {
      el.setAttribute('pathLength', '1')
      el.style.strokeDasharray = `${p.drawn.toFixed(4)} 2`
    } else {
      el.removeAttribute('pathLength')
      el.style.strokeDasharray = ''
    }
    return
  }
  el.setAttribute('transform', at(p, it.k === 'text' ? it.turn : undefined))
  if (p.w !== undefined && p.h !== undefined) {
    el.setAttribute('width', p.w.toFixed(1))
    el.setAttribute('height', p.h.toFixed(1))
  }
}

type Keep = (el: SVGElement | HTMLElement | null) => void

function Shape({ it, keep }: { it: Exclude<Item, Point | Tap | Tex | { k: 'window' }>; keep: Keep }) {
  const look = { 'data-tone': it.tone, 'data-layer': it.layer, ref: keep as (el: SVGElement | null) => void }
  if (it.k === 'path') return <path className={it.cls} {...look} d={it.d} />
  if (it.k === 'rect') return <rect className={it.cls} {...look} width={it.w} height={it.h} rx={it.r} />
  if (it.k === 'img') return <image className={it.cls} {...look} href={it.href} width={it.w} height={it.h} preserveAspectRatio="none" />
  if (it.k === 'part')
    return (
      <g className="nt-part" {...look}>
        <Machine part={it.part} />
      </g>
    )
  return (
    <text className={it.cls} {...look} textAnchor={it.anchor}>
      {it.t}
    </text>
  )
}

/** A point of a curve; one with `drag` is pulled along its axis, or moved with the arrow keys. */
function Handle({ it, keep }: { it: Point; keep: Keep }) {
  const set = useContext(SetInput)
  const d = it.drag
  if (!d) return <circle className="nt-point" data-tone={it.tone} r={5} ref={keep as (el: SVGCircleElement | null) => void} />
  const move = (e: PointerEvent<SVGGElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
    const svg = e.currentTarget.ownerSVGElement!
    const box = svg.getBoundingClientRect()
    const x = ((e.clientX - box.left) * svg.viewBox.baseVal.width) / box.width
    set.to(d.key, d.min + ((x - d.x0) / (d.x1 - d.x0)) * (d.max - d.min))
  }
  const key = (e: KeyboardEvent) => {
    const by = ({ ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 } as const)[e.key as 'ArrowUp']
    if (!by) return
    e.preventDefault()
    e.stopPropagation()
    set.by(d.key, by)
  }
  return (
    <g className="nt-handle" data-tone={it.tone} ref={keep as (el: SVGGElement | null) => void} tabIndex={0} role="slider" aria-label={d.label} aria-valuemin={d.min} aria-valuemax={d.max} aria-valuenow={d.value} onPointerDown={(e) => { e.stopPropagation(); e.currentTarget.setPointerCapture(e.pointerId) }} onPointerMove={move} onKeyDown={key}>
      <circle className="nt-grab" r={22} />
      <circle className="nt-point" r={7.5} />
    </g>
  )
}

/** A place in the drawing that is a button: a switch to flip, a part to read about. */
function Tapped({ it, keep, go }: { it: Tap; keep: Keep; go: (step: number) => void }) {
  const set = useContext(SetInput)
  const press = () => (it.set ? set.put(it.set.key, it.set.value) : it.step !== undefined && go(it.step))
  return (
    <rect
      className="nt-tap" width={it.w} height={it.h} rx={6} ref={keep as (el: SVGRectElement | null) => void} role="button" tabIndex={0} aria-label={it.label} aria-pressed={it.pressed}
      onClick={press}
      onKeyDown={(e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return
        e.preventDefault()
        e.stopPropagation()
        press()
      }}
    />
  )
}

/** Unknown TeX must not break a figure: KaTeX then prints it in red. */
const typeset = (tex: string) => katex.renderToString(tex, { throwOnError: false, displayMode: true, output: 'html', macros: { '\\now': '\\htmlClass{nt-now}{#1}' }, trust: (c) => c.command === '\\htmlClass', strict: false })

function Formula({ it, keep }: { it: Tex; keep: Keep }) {
  const html = useMemo(() => typeset(it.tex), [it.tex])
  const inner = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = inner.current
    if (!el) return
    let here = true
    const measure = () => {
      if (!here) return
      const fit = Math.min(1, it.w / (el.scrollWidth || 1), it.h / (el.scrollHeight || 1))
      el.style.transform = fit < 0.999 ? `scale(${fit})` : ''
    }
    measure()
    // The faces of KaTeX load on first use, and the line is wider in them.
    void document.fonts?.ready.then(measure)
    return () => {
      here = false
    }
  }, [html, it.w, it.h])
  return (
    <div className="nt-tex" data-tone={it.tone} ref={keep as (el: HTMLDivElement | null) => void} style={{ width: it.w, height: it.h }}>
      <div ref={inner} dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  )
}
