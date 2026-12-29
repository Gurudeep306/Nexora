/*
  A live circuit the reader can go into (docs/ui/chip-figures.md): switches to
  tap, wires that carry each change from gate to gate, and gates that open
  when the camera comes near, down to the silicon of one transistor.
*/
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Keypad } from './Keypad.tsx'
import { useInView } from '../inView.ts'
import { usePrefersReduced } from '../MotionStage.tsx'
import { useFigureNumber } from '../figureNumber.ts'
import { useFigureSpeed, useFiguresPaused } from '../figurePrefs.ts'
import { Icon } from '@/components/icon/Icon'
import { ChevronRight, Maximize, Minus, Pause, Play, Plus } from '@/components/icon/lucide'
import { Dropdown } from '@/components/sc/dropdown'
import { Clock } from './clock.ts'
import { loops as remembers, row, table, type Bit } from './net.ts'
import { opened, openedAt, paint, paintRace, paintWave, type Camera, type Hit } from './paint.ts'
import { broken, faultId, faults, lines as linesOf, sayFault, tests as testsOf } from './fault.ts'
import { formula, gateName, reader, say, worth } from './say.ts'
import { plan as planOf, spot, trail, up, type Box } from './scene.ts'
import { arrows } from './seq.ts'
import { arrowId, StateMap } from './StateMap.tsx'
import { Kmap } from './KmapView.tsx'
import { advice, best, cubeCells, gaps, missed, sideOf, standing, wanted, type Way } from './kmap.ts'
import { agree, cellsOf, circuitOf, firstPick, formName, formsOf, formulaOf, loopsOf, nextOf, sizeOf, startOf, type ChipSpec, type Pick } from './spec.ts'
import '../figure.css'
import './chip.css'

/** One gate time on the screen, in ms at 1×; and how long a row stands while the figure plays by itself. */
const UNIT = 620
const REST = 2600
const FLY = 850
/** The bits of a word, the first name first. */
const bitsOf = (names: string[], bits: string) => Object.fromEntries(names.map((n, i): [string, Bit] => [n, bits[i] === '1' ? 1 : 0]))
/** The nets that the lamps show, by the names the clock has for them. */
const lampsOf = (c: Clock) => c.top.circuit.outs.map((o) => c.top.nets.get(o.from)!.net)
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)

export function ChipFigure({ spec }: { spec: ChipSpec }) {
  const number = useFigureNumber(undefined)
  const reduced = usePrefersReduced()
  const pausedAll = useFiguresPaused()
  const speed = useFigureSpeed()
  const [pick, setPick] = useState<Pick>(() => firstPick(spec))
  const [draft, setDraft] = useState('')
  const [wrong, setWrong] = useState('')
  const [touched, setTouched] = useState(false)
  const [path, setPath] = useState('')
  /** What the last tap on the map did. */
  const [note, setNote] = useState('')
  /** How many gate times the last change took, on a board; null while it is on its way. */
  const [took, setTook] = useState<number | null>()

  /** The broken line, as "P=1"; and the inputs that are kept as tests. */
  const [broke, setBroke] = useState<string | null>(null)
  const [kept, setKept] = useState<number[]>([])

  const plan = useMemo(() => planOf(circuitOf(spec, pick)), [spec, pick])
  const { circuit } = plan
  /** It has loops: the switches alone do not say what it holds. */
  const keeps = useMemo(() => remembers(circuit), [circuit])
  const rows = useMemo(() => (keeps ? [] : table(circuit)), [circuit, keeps])
  const size = useMemo(() => sizeOf(circuit), [circuit])
  const { board } = circuit
  const lines = useMemo(() => (spec.faults ? linesOf(circuit) : []), [spec, circuit])
  const found = useMemo(() => (spec.faults ? testsOf(circuit) : new Map<string, number[]>()), [spec, circuit])
  const fault = useMemo(() => (broke && spec.faults ? faults(circuit).find((f) => faultId(f) === broke) ?? null : null), [broke, spec, circuit])
  // A display shows the same as its table, and needs the room.
  const cells = cellsOf(spec, pick)
  const loops = cells ? loopsOf(spec, pick) : []
  const way = pick.form as Way
  const listed = !cells && rows.length <= 16 && rows.length > 1 && !board?.face && circuit.outs.length < 8
  // A long chain runs faster, so that nobody waits half a minute for it.
  const { clock: pulse, beat = 9, state, pad } = board ?? {}
  const unit = pulse ? (path ? 330 : 125) : board ? Math.min(UNIT, 5200 / size.depth) : UNIT
  const racers = useMemo(() => (spec.race ? [0, 1].map((which) => ({ name: spec.circuits[which].name, circuit: circuitOf(spec, { ...firstPick(spec), which }) })) : null), [spec])
  const goal = useMemo(() => (racers ? Math.max(...racers.map((r) => sizeOf(r.circuit).depth)) + 1 : 0), [racers])
  /** The clock at the last moment of rest: what a circuit with memory holds is read from it. */
  const [rested, setRested] = useState<{ clock: Clock; t: number; restless: boolean } | null>(null)
  const [running, setRunning] = useState(false)
  /** The arrows of the state diagram that were taken, the last one at the end; and where the reader began. */
  const [walk, setWalk] = useState<string[]>([])
  /** A key of the keypad that has its bits on the wires and still waits for its pulse; "clear" for the owner's. */
  const [due, setDue] = useState<string | null>(null)
  const [key, setKey] = useState<string | null>(null)
  const [passed, setPassed] = useState<{ seen: number[]; time: number } | null>(null)
  const [whole, setWhole] = useState(spec.map === 'whole')
  const ways = useMemo(() => (spec.map && state ? arrows(circuit) : []), [spec, state, circuit])
  const states = useMemo(() => [...new Set(ways.map((a) => a.from))], [ways])
  const first = state ? state.bits.map((b) => circuit.loop?.[b] ?? 0).join('') : ''
  const [at, setAt] = useState<Record<string, Bit>>(() => startOf(spec, pick, circuit))
  // Another circuit: the switches both have stay as they are.
  const [last, setLast] = useState(plan)
  if (last !== plan) {
    setLast(plan)
    const start = startOf(spec, pick, circuit)
    const kept = last.circuit.ins.join() === circuit.ins.join()
    setAt(kept ? at : start)
    setPath('')
    setTook(undefined)
    setBroke(null)
    setKept([])
    setRunning(false)
    setWalk([])
    setPassed(null)
    setRested(null)
    setDue(null)
    setKey(null)
  }

  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const scope = useRef<HTMLCanvasElement>(null)
  const root = useRef<HTMLElement>(null)
  const { seen, on: onScreen } = useInView(stage)
  const still = reduced || pausedAll

  /* ---- everything that changes with every picture lives outside React */
  const live = useRef({ clock: null as Clock | null, cam: { x: 0, y: 0, k: 1 } as Camera, fly: null as null | { from: Camera; to: Camera; t0: number }, W: 0, H: 0, hits: [] as Hit[], other: null as Clock | null, t0: 0, asked: false, hover: null as string | null, raf: 0, before: 0, path: '', fitted: true, fall: null as number | null, onScreen: true, pulse: false, from: null as null | { state: string; x: string }, told: 0, rose: 0, due: null as string | null })
  const waves = useMemo(() => {
    if (board?.show) return board.show.map((n) => ({ name: circuit.names?.[n] ?? circuit.outs.find((o) => o.from === n)?.name ?? n, net: n }))
    if (!spec.wave) return []
    const outs = new Set(circuit.outs.map((o) => o.from))
    return [...circuit.ins.map((n) => ({ name: n, net: n })), ...circuit.gates.filter((g) => !outs.has(g.id)).map((g) => ({ name: formula(circuit, g.id), net: g.id })), ...circuit.outs.map((o) => ({ name: o.name, net: o.from }))]
  }, [spec, circuit, board])
  const span = spec.wave?.span ?? (pulse ? beat * 8 : board ? 24 : 12)

  const fit = useCallback((b: Box, air: number): Camera => {
    const { W, H } = live.current
    return { x: b.x + b.w / 2, y: b.y + b.h / 2, k: Math.min((W * air) / b.w, (H * air) / b.h) }
  }, [])
  const home = useCallback((): Camera => {
    const c = fit(spot(plan, '')!.box, 0.94)
    // A single gate must not open by itself.
    return { ...c, k: Math.min(c.k, 30) }
  }, [plan, fit])

  /** The circuit has come to rest: what it holds now, the way it went, and what it showed in between. */
  const rest = useCallback((clock: Clock, restless: boolean) => {
    const l = live.current
    setRested((was) => (was?.clock === clock && was.t === clock.now && was.restless === restless ? was : { clock, t: clock.now, restless }))
    if (!state || !l.from || restless) return
    const nets = clock.nets('')
    const to = state.bits.map((b) => nets.get(b)).join('')
    const way = arrowId({ from: l.from.state, to, x: l.from.x })
    l.from = null
    setWalk((w) => [...w.slice(-400), way])
    const word = board?.words?.find((w) => w.bits.every((b) => !circuit.ins.includes(b)))
    if (!word) return
    const ids = word.bits.map((b) => clock.top.nets.get(b)!.net)
    const times = [...new Set(ids.flatMap((n) => clock.history(n).map(([t]) => t).filter((t) => t > l.rose)))].sort((a, b) => a - b)
    const read = (t: number) => ids.reduce((s, n) => s * 2 + clock.value(n, t), 0)
    setPassed(times.length ? { seen: [read(l.rose), ...times.map(read)], time: times.at(-1)! - times[0] } : null)
  }, [state, board, circuit])

  const frame = useCallback(function step(now: number) {
    const l = live.current
    const { clock } = l
    const ctx = canvas.current?.getContext('2d')
    l.raf = 0
    if (!clock || !ctx || !l.W) return
    const dt = Math.min(64, now - (l.before || now))
    l.before = now
    if (l.fly) {
      const { from, to, t0 } = l.fly
      const t = Math.min(1, Math.max(0, now - t0) / FLY)
      const e = ease(t)
      const k = from.k * (to.k / from.k) ** e
      // Straight towards the target: the place moves as fast as the scale allows.
      const m = Math.abs(to.k / from.k - 1) < 0.02 ? e : (1 / from.k - 1 / k) / (1 / from.k - 1 / to.k)
      l.cam = t === 1 ? to : { k, x: from.x + (to.x - from.x) * m, y: from.y + (to.y - from.y) * m }
      if (t === 1) l.fly = null
    }
    const tail = spec.wave || (board?.show && !pulse) ? 3 : 0
    const { other } = l
    const busy = !clock.still || clock.now < clock.end + tail || (!!other && !other.still) || l.fall !== null
    if (busy) for (const c of [clock, other]) c?.run((dt / unit) * speed)
    // The key's bits have reached everything: now the clock may look at them.
    if (l.due && clock.still && l.fall === null) {
      const clear = l.due === 'clear'
      l.due = null
      setDue(null)
      if (clear) setAt((a) => ({ ...a, [pad!.clear.dip]: 1 }))
      else { l.pulse = true; setAt((a) => ({ ...a, [pulse!]: 1 })) }
    }
    if (l.fall !== null && clock.now >= l.fall && pulse) { l.fall = null; setAt((a) => ({ ...a, [pulse]: 0 })) }
    if (keeps && l.fall === null && l.told !== clock.end) {
      // At rest, or after long enough to know that it will not come to rest.
      const restless = !clock.still && clock.now > l.t0 + 12
      if (clock.still || restless) { l.told = clock.still ? clock.end : l.told; rest(clock, restless) }
    }
    const dpr = ctx.canvas.width / l.W
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    l.hits = paint(ctx, l.W, l.H, plan, clock, l.cam, l.hover, spec.faults ? { lines, good: fault ? other : null } : undefined)
    const wave = scope.current?.getContext('2d')
    if (wave) {
      const r = wave.canvas.width / wave.canvas.clientWidth
      wave.setTransform(r, 0, 0, r, 0, 0)
      if (racers && other) paintRace(wave, wave.canvas.clientWidth, wave.canvas.clientHeight, racers.map((x) => ({ name: x.name, clock: x.circuit === circuit ? clock : other, lamps: lampsOf(x.circuit === circuit ? clock : other) })), l.t0, goal)
      else paintWave(wave, wave.canvas.clientWidth, wave.canvas.clientHeight, clock, waves.map((w) => ({ name: w.name, net: clock.top.nets.get(w.net)!.net })), span, lampsOf(clock))
    }
    if (board && !busy && l.asked) setTook(Math.max(0, ...lampsOf(clock).map((n) => clock.history(n)).map((h) => (h.length > 1 ? h.at(-1)![0] - l.t0 : 0))))
    if (l.fly || l.due || (busy && !(keeps && !l.onScreen && l.fall === null))) l.raf = requestAnimationFrame(step)
    else l.before = 0
  }, [plan, circuit, board, waves, span, speed, spec, unit, racers, goal, lines, fault, keeps, pulse, pad, rest])
  const wake = useCallback(() => {
    if (!live.current.raf) live.current.raf = requestAnimationFrame(frame)
  }, [frame])
  useEffect(() => {
    wake()
    const l = live.current
    return () => { cancelAnimationFrame(l.raf); l.raf = 0 }
  }, [wake])

  // A new circuit gets a new clock, at rest; and the camera goes back to the whole.
  useLayoutEffect(() => {
    const l = live.current
    l.clock = new Clock(circuit, at, spec.delays)
    const rival = racers?.find((r) => r.circuit !== circuit)
    l.other = rival ? new Clock(rival.circuit, at, spec.delays) : null
    l.t0 = 0
    l.asked = false
    l.fly = null
    l.path = ''
    l.fitted = true
    l.fall = null
    l.from = null
    l.told = l.clock.end
    if (keeps) setRested({ clock: l.clock, t: 0, restless: false })
    if (l.W) l.cam = home()
    // The switches are set below; only the circuit decides when to start again.
  }, [circuit, plan]) // eslint-disable-line react-hooks/exhaustive-deps
  // A line breaks, or is whole again: the same circuit beside it shows what should be.
  useLayoutEffect(() => {
    if (!spec.faults) return
    const l = live.current
    l.clock = new Clock(circuit, at, spec.delays, fault)
    l.other = new Clock(circuit, at, spec.delays)
    wake()
  }, [spec, circuit, fault, wake]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const { clock } = live.current
    if (!clock) return
    const { other } = live.current
    if (circuit.ins.some((n) => clock.key(n) !== (at[n] ?? 0))) {
      live.current.t0 = clock.now
      live.current.asked = true
      setTook(null)
      const l = live.current
      l.told = -1
      if (pulse && at[pulse] && !clock.key(pulse)) {
        const nets = clock.nets('')
        l.rose = clock.now
        if (state) l.from = { state: state.bits.map((b) => nets.get(b)).join(''), x: (state.ins ?? []).map((n) => at[n] ?? 0).join('') }
        if (l.pulse) l.fall = clock.now + beat
        l.pulse = false
        setPassed(null)
      }
    }
    for (const c of [clock, other]) {
      if (!c) continue
      for (const n of circuit.ins) c.set(n, at[n] ?? 0)
      if (still) c.finish()
    }
    if (still && keeps) {
      if (live.current.fall !== null && pulse) { live.current.fall = null; clock.set(pulse, 0); clock.finish(); setAt((a) => ({ ...a, [pulse]: 0 })) }
      live.current.told = clock.end
      rest(clock, !clock.still)
    }
    // Both watches show the same time again.
    if (still && other) { const by = clock.now - other.now; (by > 0 ? other : clock).run(Math.abs(by)) }
    wake()
  }, [at, circuit, still, wake, keeps, pulse, beat, state, rest])

  // After the switches: only then does the clock know that something is on its way.
  useEffect(() => { live.current.due = due; if (due) wake() }, [due, wake])

  useEffect(() => {
    const [box, el] = [stage.current!, canvas.current!]
    const size = () => {
      const l = live.current
      const [W, H] = [box.clientWidth, box.clientHeight]
      if (!W) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5)
      const now = W !== l.W || H !== l.H
      for (const c of [el, scope.current]) if (c && (now || c.width !== Math.round(c.clientWidth * dpr))) { c.width = Math.round(c.clientWidth * dpr); c.height = Math.round(c.clientHeight * dpr) }
      if (!now) return
      l.W = W
      l.H = H
      l.fly = null
      l.cam = l.path ? fit(spot(plan, l.path)!.box, 0.86) : home()
      wake()
    }
    const ro = new ResizeObserver(size)
    ro.observe(box)
    size()
    return () => ro.disconnect()
  }, [plan, fit, home, wake, waves.length])

  const go = useCallback((to: string) => {
    const l = live.current
    const s = spot(plan, to)
    if (!s) return
    const target = to ? fit(s.box, 0.86) : home()
    l.path = to
    l.fitted = !to
    setPath(to)
    if (still) { l.cam = target; l.fly = null } else l.fly = { from: l.cam, to: target, t0: performance.now() }
    wake()
  }, [plan, fit, home, still, wake])

  /** After a free move of the camera: which place fills the view now? */
  const where = useCallback(() => {
    const l = live.current
    let here = ''
    for (;;) {
      const s = spot(plan, here)!
      const next = (s.within ? s.within.laid.nodes.filter((n) => n.kind === 'gate').map((n) => (here ? `${here}/` : '') + n.id) : s.cmos && !s.fet ? s.cmos.fets.map((f) => `${here}#${f.id}`) : [])
        .find((p) => {
          const { box: b, node, fet } = spot(plan, p)!
          return (fet ? opened(b.w * l.cam.k, l.W, l.H) : openedAt(node!, b.w * l.cam.k, b.h * l.cam.k, l.W, l.H)) > 0.6 && l.cam.x > b.x && l.cam.x < b.x + b.w && l.cam.y > b.y && l.cam.y < b.y + b.h
        })
      if (!next) break
      here = next
    }
    l.path = here
    setPath(here)
  }, [plan])
  const zoom = useCallback((by: number, px?: number, py?: number) => {
    const l = live.current
    const base = l.fly ? l.fly.to : l.cam
    const k = Math.max(home().k, Math.min(base.k * by, 9e5))
    const [dx, dy] = [(px ?? l.W / 2) - l.W / 2, (py ?? l.H / 2) - l.H / 2]
    const to = k <= home().k ? home() : { k, x: base.x + dx / base.k - dx / k, y: base.y + dy / base.k - dy / k }
    l.fly = null
    l.cam = to
    l.fitted = k <= home().k
    where()
    wake()
  }, [home, where, wake])

  /* ---- plays by itself until the reader takes over */
  const flip = useCallback((n: string) => setAt((a) => ({ ...a, [n]: a[n] ? 0 : 1 })), [])
  const auto = seen && onScreen && !touched && !still
  useEffect(() => { live.current.onScreen = onScreen; if (onScreen) wake() }, [onScreen, wake])
  /** One pulse of the clock: up now, down again after one beat. Not before the last one is over. */
  const tick = useCallback((more?: Record<string, Bit>) => {
    const l = live.current
    if (!pulse || l.fall !== null || l.pulse || (l.clock && !l.clock.still)) return
    if (l.clock?.key(pulse)) { setAt((a) => ({ ...a, [pulse]: 0 })); return }
    l.pulse = true
    setAt((a) => ({ ...a, ...more, [pulse]: 1 }))
  }, [pulse])
  const type = useCallback((name: string) => {
    const l = live.current
    if (!pad || l.due || l.fall !== null || l.pulse || !l.clock?.still) return
    const set = pad.keys.find((k) => k.name === name)?.set
    setKey(set ? name : null)
    setAt((a) => ({ ...a, [pulse!]: 0, ...(set ?? { [pad.clear.dip]: 0 as Bit }) }))
    setDue(set ? name : 'clear')
  }, [pad, pulse])
  const beats = pulse && ((running && touched) || auto) && onScreen && !still
  useEffect(() => {
    if (!beats) return
    let n = 0
    const go = () => {
      if (document.hidden) return
      if (pad) { type(pad.demo[n++ % pad.demo.length]); return }
      tick(touched ? undefined : Object.fromEntries(Object.entries(spec.feed ?? {}).filter(([k]) => circuit.ins.includes(k)).map(([k, bits]): [string, Bit] => [k, bits[n % bits.length] === '1' ? 1 : 0])))
      n++
    }
    const id = window.setInterval(go, ((pad ? 4.6 : 2) * beat * unit + (pad ? 2200 : 500)) / speed)
    return () => window.clearInterval(id)
  }, [beats, touched, tick, type, pad, spec, circuit, beat, unit, speed])
  useEffect(() => {
    if (!auto || !circuit.ins.length || pulse || (cells && !spec.circuits[pick.which].loops)) return
    const names = spec.plays ? [...spec.plays] : circuit.ins
    let n = 0
    // As in a Gray code: one switch at a time, and every row comes.
    const id = window.setInterval(() => {
      if (document.hidden) return
      n++
      if (spec.tries) { setAt(bitsOf(circuit.ins, spec.tries[n % spec.tries.length].bits)); return }
      let i = names.length - 1
      for (let q = n; q % 2 === 0 && i > 0; q /= 2) i--
      flip(names[i])
    }, Math.max(REST, (size.depth + 2) * unit + (spec.wave ? 3 * UNIT : 0) + (board ? 1500 : 0)) / speed)
    return () => window.clearInterval(id)
  }, [auto, circuit, board, spec, flip, speed, size, unit, pulse, cells, pick.which])
  // On a map one group after the other appears, each with a cell that needs it.
  const shows = auto && !!cells && !spec.circuits[pick.which].loops
  useEffect(() => {
    if (!shows) return
    const side = sideOf(way)
    const all = best(cells, side).covers[0]
    const names = [...'ABCDE'].slice(0, Math.log2(cells.length))
    let n = 0
    const id = window.setInterval(() => {
      if (document.hidden) return
      n = (n + 1) % (all.length + 3)
      const some = all.slice(0, Math.max(0, n - 1))
      const m = n < 2 ? wanted(cells, side)[0] : n === all.length + 2 ? wanted(cells, side === '1' ? '0' : '1')[0] : cubeCells(some.at(-1)!).find((c) => cells[c] === side)
      setPick((p) => ({ ...p, loops: { ...p.loops, [side]: some } }))
      if (m !== undefined) setAt(row(names, m))
    }, REST / speed)
    return () => window.clearInterval(id)
  }, [shows, cells, way, speed])

  const press = (n: string) => { setTouched(true); flip(n) }
  const choose = (p: Partial<Pick>) => { setTouched(true); setWrong(''); setNote(''); setPick((was) => ({ ...was, ...p })) }
  const own = () => {
    setTouched(true)
    try {
      circuitOf(spec, { ...pick, own: draft })
      choose({ own: draft })
    } catch (e) { setWrong((e as Error).message) }
  }

  /* ---- fingers, mouse and trackpad on the drawing */
  const fingers = useRef(new Map<number, { x: number; y: number }>())
  const drag = useRef({ moved: 0, wide: 0 })
  const local = (e: { clientX: number; clientY: number }) => { const r = canvas.current!.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top } }
  const under = ({ x, y }: { x: number; y: number }) => {
    const inThere = live.current.hits.filter((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h)
    const now = live.current.path
    // One level at a time: a tap opens the thing right below what is on the screen.
    return inThere.find((h) => h.input) ?? inThere.find((h) => h.line) ?? inThere.filter((h) => h.path !== now && up(h.path) === now)[0] ?? inThere.filter((h) => !now.startsWith(h.path) && up(h.path) === up(now))[0]
  }
  const down = (e: React.PointerEvent) => {
    fingers.current.set(e.pointerId, local(e))
    if (fingers.current.size === 1) drag.current = { moved: 0, wide: 0 }
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  }
  const move = (e: React.PointerEvent) => {
    const l = live.current
    const p = local(e)
    const was = fingers.current.get(e.pointerId)
    if (!was) {
      const h = under(p)
      const hover = h ? (h.input ? `in:${h.input}` : h.line ? `line:${h.line}` : h.path) : null
      if (hover !== l.hover) { l.hover = hover; canvas.current!.style.cursor = hover ? 'pointer' : l.fitted ? '' : 'grab'; wake() }
      return
    }
    fingers.current.set(e.pointerId, p)
    drag.current.moved += Math.hypot(p.x - was.x, p.y - was.y)
    if (fingers.current.size === 2) {
      const [a, b] = [...fingers.current.values()]
      const wide = Math.hypot(a.x - b.x, a.y - b.y)
      if (drag.current.wide) zoom(wide / drag.current.wide, (a.x + b.x) / 2, (a.y + b.y) / 2)
      drag.current.wide = wide
      setTouched(true)
    } else if (!l.fitted && drag.current.moved > 6) {
      l.fly = null
      const b = spot(plan, '')!.box
      l.cam = { ...l.cam, x: Math.max(b.x, Math.min(b.x + b.w, l.cam.x - (p.x - was.x) / l.cam.k)), y: Math.max(b.y, Math.min(b.y + b.h, l.cam.y - (p.y - was.y) / l.cam.k)) }
      where()
      wake()
    }
  }
  const lift = (e: React.PointerEvent) => {
    const p = fingers.current.get(e.pointerId)
    fingers.current.delete(e.pointerId)
    if (fingers.current.size < 2) drag.current.wide = 0
    if (!p || e.type === 'pointercancel' || drag.current.moved > 8) return
    const h = under(p)
    if (!h) return
    setTouched(true)
    if (h.input) flip(h.input)
    // Whole, held at 0, held at 1, and whole again.
    else if (h.line) setBroke(broke === `${h.line}=0` ? `${h.line}=1` : broke === `${h.line}=1` ? null : `${h.line}=0`)
    else go(h.path)
  }
  useEffect(() => {
    const el = canvas.current!
    // A pinch on a trackpad, or the wheel with Ctrl or ⌘; the wheel alone scrolls the page.
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return
      e.preventDefault()
      const r = el.getBoundingClientRect()
      setTouched(true)
      zoom(Math.exp(-e.deltaY * 0.01), e.clientX - r.left, e.clientY - r.top)
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => el.removeEventListener('wheel', wheel)
  }, [zoom])

  const fullScreen = () => { if (document.fullscreenElement) void document.exitFullscreen(); else void root.current?.requestFullscreen?.() }

  const said = cells && !path ? advice(cells, way, loops, note, !!spec.wave) : fault && !path ? sayFault(circuit, at, fault) : say(plan, at, path, rested?.clock)
  const here = spot(plan, path)
  const label = (p: string) => {
    const s = spot(plan, p)!
    if (!p) return 'Circuit'
    if (s.fet) return s.fet.type === 'n' ? 'n-type transistor' : 'p-type transistor'
    return gateName(s.node!.op!)
  }
  // The gates one level down, for those who do not point: keyboard and screen reader.
  const below = here?.within ? here.within.laid.nodes.filter((n) => n.kind === 'gate').map((n) => (path ? `${path}/` : '') + n.id) : here?.cmos && !here.fet ? here.cmos.fets.map((f) => `${path}#${f.id}`) : []
  const words = (board?.words ?? []).filter((w) => w.bits.every((b) => circuit.ins.includes(b)))
  const loose = circuit.ins.filter((n) => n !== pulse && !words.some((w) => w.bits.includes(n)))
  const read = reader(circuit, at)
  const step = (bits: string[], by: number) => {
    const v = (bits.reduce((s, b) => s * 2 + (at[b] ?? 0), 0) + by + 2 ** bits.length) % 2 ** bits.length
    setTouched(true)
    setAt({ ...at, ...bitsOf(bits, v.toString(2).padStart(bits.length, '0')) })
  }
  const nowBits = circuit.ins.map((n) => at[n] ?? 0).join('')
  const nowRow = circuit.ins.reduce((r, n) => r * 2 + (at[n] ?? 0), 0)
  // A long table scrolls to the row that is on now; only the table moves, never the page.
  const tableBox = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const box = tableBox.current
    const tr = box?.querySelector<HTMLElement>('tr[data-now]')
    if (!box || !tr) return
    const head = box.querySelector('thead')!.offsetHeight
    if (tr.offsetTop - head < box.scrollTop) box.scrollTop = tr.offsetTop - head
    else if (tr.offsetTop + tr.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = tr.offsetTop + tr.offsetHeight - box.clientHeight
  }, [nowRow, listed])
  const caught = lines.length ? [...found.values()].filter((r) => r.some((x) => kept.includes(x))).length : 0
  const never = [...found.values()].filter((r) => !r.length).length
  const bitsAt = (r: number) => r.toString(2).padStart(circuit.ins.length, '0')
  const holds = state && rested ? (() => { const nets = rested.clock.nets(''); return state.bits.map((b) => nets.get(b)).join('') })() : first
  /** Begins again from a state that the reader points at. */
  const jump = (to: string) => {
    if (!state || !pulse) return
    const l = live.current
    setTouched(true)
    setRunning(false)
    const calm = { ...at, [pulse]: 0 as Bit }
    l.clock = new Clock(circuit, calm, spec.delays, null, bitsOf(state.bits, to))
    l.fall = null
    l.from = null
    l.told = l.clock.end
    setAt(calm)
    setPassed(null)
    setTook(undefined)
    setRested({ clock: l.clock, t: 0, restless: false })
    wake()
  }
  const lamp = (n: string) => rested?.clock.nets('').get(circuit.outs.find((o) => o.name === n)!.from) ?? 0
  const next = nextOf(spec, pick)
  const forms = formsOf(spec)
  const equal = spec.same ? agree(circuit) : 0
  const tall = Math.min(1, plan.laid.h / plan.laid.w)

  return (
    <figure ref={root} className="nm fig chip" data-width="wide" aria-label={spec.title}>
      {(spec.circuits.length > 1 || forms.length > 1 || spec.own) && (
        <div className="chip-top">
          {spec.circuits.length > 1 && (spec.circuits.length <= 7 ? (
            <div className="chip-seg" role="group" aria-label="Circuit">
              {spec.circuits.map((c, i) => <button key={c.name} type="button" aria-pressed={pick.own === null && pick.which === i} onClick={() => choose({ which: i, own: null, next: undefined, cells: undefined, loops: undefined })}>{c.name}</button>)}
            </div>
          ) : (
            <Dropdown aria-label="Circuit" value={pick.own === null ? String(pick.which) : ''} onChange={(e) => choose({ which: Number(e.target.value), own: null })} options={spec.circuits.map((c, i) => ({ value: String(i), label: c.name }))} />
          ))}
          {forms.length > 1 && (
            <div className="chip-seg" role="group" aria-label="Built from">
              {forms.map((f) => <button key={f} type="button" aria-pressed={pick.form === f} onClick={() => choose({ form: f })}>{formName(spec, f)}</button>)}
            </div>
          )}
          {spec.own && (
            <form className="chip-own" onSubmit={(e) => { e.preventDefault(); own() }}>
              <input value={draft} onChange={(e) => setDraft(e.target.value)}  placeholder={spec.same ? 'F = A(B+C); G = AB+AC' : "Your own: AB + C'"} aria-label="Your own formula" aria-invalid={!!wrong} autoCapitalize="characters" autoComplete="off" spellCheck={false} maxLength={90} />
              <button type="submit" disabled={!draft.trim()}>Build it</button>
            </form>
          )}
          {wrong && <p className="chip-wrong" role="alert">{wrong}</p>}
        </div>
      )}
      <div className="chip-desk">
        <div className="chip-bar">
          <nav aria-label="Where you are in the circuit">
            {trail(path).map((p, i, a) => (
              <span key={p || 'top'}>
                {i > 0 && <Icon icon={ChevronRight} size={16} />}
                <button type="button" aria-current={i === a.length - 1 ? 'location' : undefined} onClick={() => { setTouched(true); go(p) }}>{label(p)}</button>
              </span>
            ))}
          </nav>
          <span className="chip-tools">
            <button type="button" aria-label="Zoom out" onClick={() => { setTouched(true); zoom(1 / 1.6) }}><Icon icon={Minus} size={16} /></button>
            <button type="button" aria-label="Zoom in" onClick={() => { setTouched(true); zoom(1.6) }}><Icon icon={Plus} size={16} /></button>
            <button type="button" aria-label="Full screen" onClick={fullScreen}><Icon icon={Maximize} size={16} /></button>
          </span>
        </div>
        <div className="chip-body" data-table={listed || undefined} data-map={states.length > 0 || !!cells || undefined}>
          <div>
            <div ref={stage} className="chip-stage" data-zoom-skip data-board={board ? '' : undefined} style={{ ['--tall' as string]: tall }}>
              <canvas ref={canvas} data-in={path ? '' : undefined} role="img" aria-label={`${said.title} ${said.text}`} onPointerDown={down} onPointerMove={move} onPointerUp={lift} onPointerCancel={lift} onPointerLeave={() => { if (live.current.hover) { live.current.hover = null; wake() } }} />
            </div>
            {racers && <div className="chip-wave"><canvas ref={scope} data-race role="img" aria-label="How long both circuits need for the same change" /></div>}
            {(spec.wave || board?.show) && <div className="chip-wave"><canvas key={waves.length} ref={scope} style={{ height: waves.length * (board ? 26 : 30) }} role="img" aria-label="The signals over the last moments" /></div>}
            {pad && <Keypad pad={pad} busy={due !== null || !!at[pulse!]} last={key} open={!!lamp('OPEN')} dead={!!lamp('STOP')} onKey={(name) => { setTouched(true); type(name) }} onClear={() => { setTouched(true); type('clear') }} code={pad.code.map((c) => c.bits.reduce((s, b) => s * 2 + (at[b] ?? 0), 0))} onCode={(bits) => step(bits, 1)} />}
            {!pad && <div className="chip-keys" role="group" aria-label="Switches">
              {pulse && (
                <div className="chip-pulse">
                  <button type="button" onClick={() => { setTouched(true); setRunning(false); tick() }}>One pulse</button>
                  <button type="button" aria-label={running ? 'Stop the clock' : 'Let the clock run'} aria-pressed={running} disabled={still} onClick={() => { setTouched(true); setRunning(!running) }}><Icon icon={running ? Pause : Play} size={16} /></button>
                  <button type="button" aria-pressed={!!at[pulse]} onClick={() => { setRunning(false); press(pulse) }}>{pulse} = {at[pulse] ?? 0}</button>
                </div>
              )}
              {words.map((w) => (
                <div key={w.name} className="chip-word" role="group" aria-label={w.name}>
                  <div>
                    <button type="button" aria-label={`${w.name}: one less`} onClick={() => step(w.bits, -1)}><Icon icon={Minus} size={16} /></button>
                    <output>{w.name} = {String(worth(w, read(w.name))).replace('-', '−')}</output>
                    <button type="button" aria-label={`${w.name}: one more`} onClick={() => step(w.bits, 1)}><Icon icon={Plus} size={16} /></button>
                  </div>
                  <div>{w.bits.map((n) => <button key={n} type="button" aria-pressed={!!at[n]} aria-label={`${n} = ${at[n] ?? 0}`} onClick={() => press(n)}>{at[n] ?? 0}</button>)}</div>
                </div>
              ))}
              {loose.length > 0 && <div className="chip-loose">{loose.map((n) => <button key={n} type="button" aria-pressed={!!at[n]} onClick={() => press(n)}>{n} = {at[n] ?? 0}</button>)}</div>}
            </div>}
            {lines.length > 0 && (
              <div className="chip-lines" role="group" aria-label="Break a line">
                {lines.map((l) => (
                  <div key={l.id}>
                    <b>{l.name}</b>
                    {[0, 1].map((v) => {
                      const id = `${l.id}=${v}`
                      const rows = found.get(id)!
                      const state = !rows.length ? 'never' : rows.some((x) => kept.includes(x)) ? 'caught' : undefined
                      return <button key={v} type="button" aria-pressed={broke === id} data-state={state} data-now={rows.includes(nowRow) || undefined} aria-label={`Line ${l.name} stuck at ${v}${state === 'never' ? ', no input shows it' : state ? ', found by a kept test' : ''}`} onClick={() => { setTouched(true); setBroke(broke === id ? null : id) }}>{v}</button>
                    })}
                  </div>
                ))}
              </div>
            )}
            {lines.length > 0 && (
              <div className="chip-kept">
                <button type="button" disabled={kept.includes(nowRow)} onClick={() => { setTouched(true); setKept([...kept, nowRow]) }}>Keep {circuit.ins.join('')} = {bitsAt(nowRow)} as a test</button>
                {kept.map((r) => <button key={r} type="button" aria-label={`Drop the test ${bitsAt(r)}`} onClick={() => { setTouched(true); setKept(kept.filter((x) => x !== r)) }}>{bitsAt(r)} ×</button>)}
              </div>
            )}
            {spec.tries && (
              <div className="chip-tries" role="group" aria-label="Examples">
                {spec.tries.map((t) => <button key={t.name} type="button" aria-pressed={t.bits === nowBits} onClick={() => { setTouched(true); setAt(bitsOf(circuit.ins, t.bits)) }}>{t.name}</button>)}
              </div>
            )}
          </div>
          {listed && (
            <div className="chip-table" ref={tableBox}>
              <table>
                <thead><tr>{circuit.ins.map((n) => <th key={n} scope="col">{n}</th>)}{circuit.outs.map((o) => <th key={o.name} scope="col" className="is-out">{o.name}</th>)}{fault && <th scope="col" className="is-out">broken</th>}</tr></thead>
                <tbody>
                  {rows.map((out, r) => {
                    const v = row(circuit.ins, r)
                    const go = () => { setTouched(true); setAt(v) }
                    return (
                      <tr key={r} data-now={r === nowRow || undefined} data-off={(spec.same && out[0] !== out[1]) || (broke && found.get(broke)?.includes(r)) || undefined} onClick={go}>
                        {circuit.ins.map((n, i) => <td key={n}>{i ? v[n] : <button type="button" aria-label={`Set ${circuit.ins.map((m) => `${m} = ${v[m]}`).join(', ')}`} onClick={(e) => { e.stopPropagation(); go() }}>{v[n]}</button>}</td>)}
                        {out.map((b, i) => (
                          <td key={i} className="is-out" data-one={b || undefined}>
                            {spec.rows ? <button type="button" className="chip-cell" aria-label={`Row ${r}: the output is ${b}. Change it.`} onClick={(e) => { e.stopPropagation(); choose({ ones: b ? pick.ones.filter((x) => x !== r) : [...pick.ones, r].sort((x, y) => x - y) }) }}>{b}</button> : b}
                          </td>
                        ))}
                        {fault && (() => { const f = broken(circuit, v, fault); const b = circuit.outs.map((o) => f.get(o.from)).join(''); return <td className="is-out" data-one={b === '1' || undefined}>{b}</td> })()}
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
          {cells && (
            <Kmap key={`${pick.which}${way}`} cells={cells} way={way} loops={loops} now={nowRow} primes={spec.primes} seams={!!spec.wave}
              onGo={(m) => { setTouched(true); setAt(row(circuit.ins, m)) }}
              onLoops={(l, note) => { choose({ loops: { ...pick.loops, [sideOf(way)]: l } }); setNote(note) }}
              onCells={(c) => choose({ cells: c, loops: { 1: standing(c, '1', sideOf(way) === '1' ? loops : pick.loops?.[1] ?? []), 0: standing(c, '0', sideOf(way) === '0' ? loops : pick.loops?.[0] ?? []) } })}
              onBest={() => { const b = best(cells, sideOf(way)).covers[0]; if (b.length > 8) { setTouched(true); setNote(`This function needs ${b.length} groups; the drawing has room for eight.`) } else choose({ loops: { ...pick.loops, [sideOf(way)]: b } }) }} />
          )}
          {spec.map && states.length > 0 && (
            <div className="chip-side">
              {next && (
                <div className="chip-table chip-next">
                  <table>
                    <thead><tr><th scope="col">now</th><th scope="col" className="is-out" colSpan={state!.bits.length}>next</th></tr></thead>
                    <tbody>
                      {next.map((w, i) => {
                        const from = i.toString(2).padStart(w.length, '0')
                        return (
                          <tr key={from} data-now={from === holds || undefined}>
                            <td><button type="button" aria-label={`Start from ${from}`} onClick={() => jump(from)}>{from}</button></td>
                            {[...w].map((b, k) => <td key={k} className={k ? undefined : 'is-out'}><button type="button" className="chip-cell" data-one={b === '1' || undefined} aria-label={`After ${from}, ${state!.bits[k]} is ${b === 'X' ? 'left open' : b}. Change it.`} onClick={() => choose({ next: next.map((q, j) => (j === i ? q.slice(0, k) + { 0: '1', 1: 'X', X: '0' }[b as '0'] + q.slice(k + 1) : q)) })}>{b === 'X' ? '×' : b}</button></td>)}
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
              <StateMap states={states} all={ways} first={first} now={holds} last={walk.at(-1) ?? null} taken={new Set(walk)} whole={whole} onPick={jump} />
              {spec.map === 'drawn' && <button type="button" className="chip-whole" aria-pressed={whole} onClick={() => { setTouched(true); setWhole(!whole) }}>{whole ? 'Only the ways taken' : 'Show every state'}</button>}
            </div>
          )}
        </div>
        {below.length > 0 && <div className="sr-only">{below.map((p) => <button key={p} type="button" onClick={() => { setTouched(true); go(p) }}>Go into {label(p)} {p.split(/[/#]/).at(-1)}</button>)}</div>}
      </div>
      <figcaption className="fig-caption">
        <p className="fig-title">
          {number && <span className="fig-num">Fig. {number}</span>}
          <span className="fig-cap-text">{spec.title}</span>
          {spec.hint && <span className="fig-legend"> {spec.hint}</span>}
        </p>
      </figcaption>
      <p className="chip-say" aria-live={touched ? 'polite' : 'off'}><b>{said.title}</b> {said.text}</p>
      <p className="chip-size">
        {keeps && rested?.restless && <span>It does not come to rest</span>}
        {passed && passed.seen.length > 2 && <span>It went {passed.seen.join(' → ')}, wrong for {+passed.time.toFixed(1)} gate {passed.time > 1 ? 'times' : 'time'} in between</span>}
        {board && !keeps && !racers && took !== undefined && <span>{took === null ? 'The change is on its way' : took ? `The last lamp changed after ${+took.toFixed(1)} of at most ${size.depth} gate times` : 'No lamp changed'}</span>}
        {board && !next && spec.circuits[pick.which].regs === undefined ? null : spec.rows || pick.own !== null || spec.circuits.length > 0 ? <span className="chip-formula">{(spec.rows || cells ? 'F = ' : '') + formulaOf(spec, pick).replace(/;\s*/g, ' ;  ')}</span> : null}
        <span>{size.gates} {size.gates === 1 ? 'gate' : 'gates'}, {size.transistors} transistors{keeps ? '' : `, at most ${size.depth} ${size.depth === 1 ? 'gate' : 'gates'} in a row`}</span>
        {cells && spec.wave && !missed(cells, sideOf(way), loops).length && (() => { const n = gaps(cells, sideOf(way), loops).length; return <span data-good={!n || undefined}>{n ? `${n} ${n === 1 ? 'place' : 'places'} where the lamp may flicker` : 'No single switch can make the lamp flicker'}</span> })()}
        {spec.rows && <span>Σ({pick.ones.join(', ')}) = Π({rows.flatMap((_, r) => (pick.ones.includes(r) ? [] : [r])).join(', ')})</span>}
        {lines.length > 0 && <span data-good={(kept.length > 0 && caught === found.size - never) || undefined}>{kept.length} {kept.length === 1 ? 'test finds' : 'tests find'} {caught} of {found.size} faults{never ? `; ${never} can never be found` : ''}</span>}
        {spec.same && <span data-good={equal === rows.length || undefined}>{equal === rows.length ? `Equal in all ${rows.length} rows: the same function` : `Equal in ${equal} of ${rows.length} rows: not the same`}</span>}
      </p>
    </figure>
  )
}
