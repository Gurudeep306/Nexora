/* A world the reader arranges, and sentences with "for all" and "there exists" that turn true or false while they do. */
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { useFigureSpeed } from '../figurePrefs.ts'
import { useInView } from '../inView.ts'
import { usePrefersReduced } from '../MotionStage.tsx'
import { Desk, Own, Pick } from './kit.tsx'
import { check, COLOURS, MOST, sentence, SHAPES, SIZE, text, worldOf, type Piece, type World } from './rules/world.ts'
import type { Scene, WorldSpec } from './spec.ts'
import './logic.css'

const World3D = lazy(() => import('./live/World3D.tsx'))
export type Tone = 'x' | 'y' | 'good' | 'bad' | 'sel'
export interface BoardProps { /** Which world of the figure: its pieces are its own. */ scene: number; world: World; marks: Record<string, Tone>; onTap: (id: string) => void; onMove: (id: string, to: Piece['at']) => void; onSquare: (at: Piece['at']) => void }

/** The board from above, for a device that draws no 3D and until the live one is there. */
function Flat({ world, marks, onTap, onSquare }: BoardProps) {
  const U = 60
  const at = ([c, r]: Piece['at']) => [c * U + U / 2, (SIZE - 1 - r) * U + U / 2]
  const INK = { red: '#c8372e', blue: '#2f6cc4', white: '#efe6d2' }
  return (
    <svg className="wd-flat" viewBox={`-6 -6 ${SIZE * U + 12} ${SIZE * U + 12}`} role="group" aria-label="The board from above; the front is at the bottom">
      {Array.from({ length: SIZE * SIZE }, (_, i) => [i % SIZE, Math.floor(i / SIZE)] as Piece['at']).map((s) => { const [x, y] = at(s); return <rect key={s.join()} x={x - U / 2 + 1} y={y - U / 2 + 1} width={U - 2} height={U - 2} rx={4} fill={(s[0] + s[1]) % 2 ? '#4a4d4e' : '#2c343a'} onClick={() => onSquare(s)} /> })}
      {world.pieces.map((p) => {
        const [x, y] = at(p.at)
        const r = p.big ? 21 : 13
        return (
          <g key={p.id} className="wd-piece" data-tone={marks[p.id]} role="button" tabIndex={0} aria-label={`${p.id}: ${p.big ? 'big' : 'small'} ${p.colour} ${p.shape}, column ${p.at[0] + 1} from the left, row ${p.at[1] + 1} from the front`} onClick={() => onTap(p.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTap(p.id) } }} transform={`translate(${x} ${y})`}>
            <circle r={26} className="wd-ring" />
            {p.shape === 'ball' ? <circle r={r} fill={INK[p.colour]} /> : p.shape === 'cube' ? <rect x={-r} y={-r} width={2 * r} height={2 * r} rx={3} fill={INK[p.colour]} /> : <path d={`M0 ${-r}L${r} ${r}H${-r}Z`} fill={INK[p.colour]} />}
            <text aria-hidden="true" y={p.shape === 'cone' ? 5 : 0} fill={p.colour === 'white' ? '#1b1405' : '#fff'}>{p.id}</text>
          </g>
        )
      })}
      {world.links.map((l) => {
        const [a, b] = l.split('>').map((id) => at(world.pieces.find((p) => p.id === id)!.at))
        if (l[0] === l[2]) return <path key={l} className="wd-link" d={`M${a[0] - 9} ${a[1] - 20}c-10 -22 28 -22 18 0`} />
        const [dx, dy] = [b[0] - a[0], b[1] - a[1]]
        const n = Math.hypot(dx, dy)
        const [ux, uy] = [dx / n, dy / n]
        const [ox, oy] = [-uy * 6, ux * 6]
        const [ex, ey] = [b[0] - ux * 24 + ox, b[1] - uy * 24 + oy]
        return <path key={l} className="wd-link" d={`M${a[0] + ux * 22 + ox} ${a[1] + uy * 22 + oy}L${ex} ${ey}M${ex - ux * 8 - uy * 5} ${ey - uy * 8 + ux * 5}L${ex} ${ey}L${ex - ux * 8 + uy * 5} ${ey - uy * 8 - ux * 5}`} />
      })}
    </svg>
  )
}

const QUANT = ['∀', '∃', '¬', '∧', '∨', '→', '↔', '≠']
const build = (s: Scene) => worldOf(s.pieces, s.links)
export function WorldFigure({ spec }: { spec: WorldSpec }) {
  const reduced = usePrefersReduced()
  const speed = useFigureSpeed()
  const [touched, setTouched] = useState(false)
  const [which, setWhich] = useState(0)
  const scene = spec.scenes[which]
  const [world, setWorld] = useState(() => build(scene))
  const [own, setOwn] = useState<string | null>(null)
  const [sel, setSel] = useState<string | null>(null)
  /** The sentence that is being checked, and how far. */
  const [run, setRun] = useState<{ i: number; k: number } | null>(null)
  const [wiring, setWiring] = useState(false)
  const [told, setTold] = useState(false)
  const [live, setLive] = useState(false)
  const board = useRef<HTMLDivElement>(null)
  const { seen } = useInView(board)
  const [near, setNear] = useState(false)
  if (seen && !near) setNear(true)
  const [wide, setWide] = useState(1.3)
  useEffect(() => {
    const el = board.current
    if (!el) return
    const o = new ResizeObserver(([e]) => { if (e.contentRect.height) setWide(e.contentRect.width / e.contentRect.height) })
    o.observe(el)
    return () => o.disconnect()
  }, [])

  const says = useMemo(() => [...scene.says, ...(own ? [own] : [])].map(sentence), [scene, own])
  const checks = useMemo(() => says.map((e) => check(e, world)), [says, world])
  const mine = (f: () => void) => { setTouched(true); f() }
  const change = (w: World) => mine(() => { setWorld(w); setRun(null); setTold(false) })
  const open = (i: number) => { setWhich(i); setWorld(build(spec.scenes[i])); setOwn(null); setSel(null); setRun(null); setWiring(false); setTold(false) }
  const box = usePlay(touched, 1900, () => {
    if (!run) { setRun({ i: 0, k: 0 }); return }
    if (run.k < checks[run.i].looks.length - 1) setRun({ ...run, k: run.k + 1 })
    else if (run.i < checks.length - 1) setRun({ i: run.i + 1, k: 0 })
    else open((which + 1) % spec.scenes.length)
  })
  const steps = run ? checks[run.i].looks.length : 0
  useEffect(() => {
    if (!touched || !run || run.k >= steps - 1) return
    const t = window.setTimeout(() => setRun((r) => r && { ...r, k: r.k + 1 }), 1100 / speed)
    return () => window.clearTimeout(t)
  }, [touched, run, steps, speed])

  const look = run ? checks[run.i].looks[run.k] : null
  const marks: Record<string, Tone> = sel ? { [sel]: 'sel' } : {}
  if (look?.y) marks[look.y] = 'y'
  if (look?.x) marks[look.x] = look.ok ? 'good' : 'bad'
  const piece = world.pieces.find((p) => p.id === sel)
  const set = (id: string, more: Partial<Piece>) => change({ ...world, pieces: world.pieces.map((p) => (p.id === id ? { ...p, ...more } : p)) })
  const free = (at: Piece['at']) => at.every((v) => v >= 0 && v < SIZE) && !world.pieces.some((p) => p.at.join() === at.join())
  const onMove = (id: string, to: Piece['at']) => { if (free(to)) { setSel(id); set(id, { at: to }) } }
  const onSquare = (at: Piece['at']) => { if (sel && !wiring && free(at)) onMove(sel, at) }
  const onTap = (id: string) => mine(() => {
    if (wiring && sel) {
      const l = `${sel}>${id}`
      change({ ...world, links: world.links.includes(l) ? world.links.filter((x) => x !== l) : [...world.links, l] })
      setSel(null)
    } else setSel(sel === id ? null : id)
  })
  const add = () => {
    const id = 'abcdef'.split('').find((x) => !world.pieces.some((p) => p.id === x))!
    const at = Array.from({ length: SIZE * SIZE }, (_, i) => [i % SIZE, Math.floor(i / SIZE)] as Piece['at']).find(free)!
    change({ ...world, pieces: [...world.pieces, { id, shape: 'cube', big: false, colour: 'white', at }] })
    setSel(id)
  }
  const done = !!scene.want && scene.want.every((w, i) => checks[i].ok === w)
  const never = scene.answer === 'never'
  const answer = () => mine(() => {
    if (scene.answer === 'never') { setTold(true); setRun(null); return }
    setWorld(worldOf(scene.answer!.pieces, scene.answer!.links)); setRun(null); setSel(null)
  })
  const word = (v: boolean) => (v ? 'true' : 'false')
  const last = run && run.k === steps - 1
  const says2 = told ? { title: 'No world can do it.', text: scene.why! }
    : look ? { title: last ? `${text(says[run!.i])} is ${word(checks[run!.i].ok)}.` : `Is ${text(says[run!.i])} true?`, text: look.text }
      : done ? { title: 'Done. This world does it.', text: `The sentences are ${scene.want!.map(word).join(', ')}, as asked. Tap a sentence to see why.` }
        : wiring ? { title: sel ? `From ${sel} to …` : 'Tap the piece an arrow starts from.', text: 'Then the piece it goes to. The same piece twice makes a loop; the same arrow again takes it away.' }
          : piece ? { title: `${piece.id} is a ${piece.big ? 'big' : 'small'} ${piece.colour} ${piece.shape}.`, text: 'Drag it, tap a free square, or change it below. The sentences are checked at once.' }
            : { title: scene.task ?? 'Change the world and watch the sentences.', text: 'Tap a sentence to see how it is checked, piece by piece.' }
  const props: BoardProps = { scene: which, world, marks, onTap, onMove, onSquare }
  const ready = useCallback((on: boolean) => setLive(on), [])
  const group = (label: string, all: readonly string[], now: string, pick: (v: string) => void) => <span role="group" aria-label={label}>{all.map((v) => <button key={v} type="button" aria-pressed={v === now} onClick={() => pick(v)}>{v}</button>)}</span>
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says2}
      facts={<><span>{world.pieces.length} {world.pieces.length === 1 ? 'piece' : 'pieces'}</span>{scene.want && <span data-good={done || undefined}>{done ? 'Task done' : 'Task open'}</span>}</>}
      top={<>
        <Pick label="World" names={spec.scenes.map((s) => s.name)} now={which} onPick={(i) => mine(() => open(i))} />
        <Own hint="Your own: ∃x Red(x)" label="Your own sentence about this world" button="Check" keys={QUANT} max={90} use={(t) => { sentence(t); mine(() => { setOwn(t); setRun({ i: scene.says.length, k: 0 }) }) }} />
      </>}>
      <Desk box={box}>
        <div className="wd">
          <div className="wd-board" ref={board}>
            <div data-hidden={live || undefined}><Flat {...props} /></div>
            {near && <Suspense fallback={null}><World3D {...props} still={reduced} active={seen} wide={wide} ready={ready} /></Suspense>}
          </div>
          <div className="wd-side">
            {scene.task && <div className="wd-task" data-good={done || undefined}>{scene.task}</div>}
            <div className="lg-list">
              {says.map((e, i) => (
                <button key={i} type="button" className="lg-line" data-one={checks[i].ok || undefined} data-no={!checks[i].ok || undefined} aria-pressed={run?.i === i} onClick={() => mine(() => { setRun({ i, k: 0 }); setTold(false) })}>
                  <span>{i === scene.says.length && <small>yours</small>}{text(e)}</span><i>{checks[i].ok ? 'T' : 'F'}</i>
                </button>
              ))}
            </div>
            {piece && !wiring ? (
              <div className="wd-edit chip-tries">
                {group('Shape', SHAPES, piece.shape, (v) => set(piece.id, { shape: v as Piece['shape'] }))}
                {group('Size', ['big', 'small'], piece.big ? 'big' : 'small', (v) => set(piece.id, { big: v === 'big' }))}
                {group('Colour', COLOURS, piece.colour, (v) => set(piece.id, { colour: v as Piece['colour'] }))}
                <span role="group" aria-label={`Move ${piece.id}`}>{([['←', 'left', -1, 0], ['→', 'right', 1, 0], ['↑', 'back', 0, 1], ['↓', 'forward', 0, -1]] as const).map(([s, n, c, r]) => { const to: Piece['at'] = [piece.at[0] + c, piece.at[1] + r]; return <button key={s} type="button" aria-label={`Move ${n}`} disabled={!free(to)} onClick={() => onMove(piece.id, to)}>{s}</button> })}</span>
                <button type="button" disabled={world.pieces.length < 2} onClick={() => { change({ pieces: world.pieces.filter((p) => p.id !== piece.id), links: world.links.filter((l) => !l.includes(piece.id)) }); setSel(null) }}>Remove {piece.id}</button>
              </div>
            ) : null}
            <div className="chip-tries">
              <button type="button" disabled={world.pieces.length >= MOST} onClick={add}>Add a piece</button>
              {scene.arrows && <button type="button" aria-pressed={wiring} onClick={() => mine(() => { setWiring(!wiring); setSel(null); setRun(null) })}>Draw arrows</button>}
              <button type="button" onClick={() => mine(() => open(which))}>Start again</button>
              {scene.want && !done && <button type="button" onClick={answer}>{never ? 'Is it possible?' : 'Show an answer'}</button>}
            </div>
          </div>
        </div>
      </Desk>
    </Shell>
  )
}
