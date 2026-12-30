/* A set as an open box. The reader tests what lies in it, opens the boxes inside, and takes the power set. */
import { lazy, Suspense, useCallback, useMemo, useState } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { useInView } from '../inView.ts'
import { usePrefersReduced } from '../MotionStage.tsx'
import { Desk, Own, Pick } from '../logic/kit.tsx'
import { depth, isSet, key, plan, power, readBox, readThing, same, say, verdict, type Ask, type Spot, type Thing } from './rules/boxes.ts'
import type { SetsOf } from './spec.ts'

const Boxes3D = lazy(() => import('./live/Boxes3D.tsx'))
export type Lit = 'good' | 'bad'
export interface BoxesProps { spots: Spot[]; /** The box the reader looks into. */ at: Spot; lit: Record<string, Lit>; onTap: (s: Spot) => void }
const ASKS: { id: Ask; text: (x: string, a: string) => string }[] = [
  { id: 'in', text: (x, a) => `${x} ∈ ${a}` }, { id: 'sub', text: (x, a) => `${x} ⊆ ${a}` },
  { id: 'inP', text: (x, a) => `${x} ∈ P(${a})` }, { id: 'subP', text: (x, a) => `${x} ⊆ P(${a})` },
]
/** The boxes from above, for a device that draws no 3D and until the live ones are there. */
function Flat({ spots, at: r, lit, onTap }: BoxesProps) {
  const U = 50
  return (
    <svg className="wd-flat" viewBox={`${(r.x - r.w / 2) * U - 8} ${(r.z - r.d / 2) * U - 8} ${r.w * U + 16} ${r.d * U + 16}`} aria-hidden="true">
      {spots.map((s) => <g key={s.path} className="dz-flat" data-set={isSet(s.thing) || undefined} data-lit={lit[s.path]} data-odd={s.level % 2 || undefined} onClick={(e) => { e.stopPropagation(); onTap(s) }}><rect x={(s.x - s.w / 2) * U} y={(s.z - s.d / 2) * U} width={s.w * U} height={s.d * U} rx={isSet(s.thing) ? 7 : 20} />{!isSet(s.thing) && <text x={s.x * U} y={s.z * U}>{s.thing}</text>}</g>)}
    </svg>
  )
}

/** What stands on the table, and which box of it is open: a path as in the plan. */
interface Room { set: Thing[]; name: string; base: Thing[]; path: string }
const table = (set: Thing[], name: string): Room => ({ set, name, base: set, path: '0' })
export function BoxesFigure({ spec }: { spec: SetsOf<'boxes'> }) {
  const reduced = usePrefersReduced()
  const [touched, setTouched] = useState(false)
  const [which, setWhich] = useState(0)
  const first = (i: number) => table(readBox(spec.items[i].set), 'A')
  const [own, setOwn] = useState(false)
  /** The box on the table, and the ones the reader came through. */
  const [trail, setTrail] = useState<Room[]>(() => [first(0)])
  const [x, setX] = useState<Thing>(() => readThing(spec.items[0].try[0]))
  const [ask, setAsk] = useState<Ask>('in')
  const [more, setMore] = useState<string[]>([])
  const [live, setLive] = useState(false)
  const room = trail[trail.length - 1]
  const spots = useMemo(() => plan(room.base), [room.base])
  const at = spots.find((s) => s.path === room.path)!
  const v = verdict(ask, x, room.set, room.name)
  const lit = useMemo(() => {
    const out: Record<string, Lit> = {}
    for (const s of spots) if (s.level === at.level + 1 && s.path.startsWith(`${at.path}.`) && v.lit.some((t) => same(t, s.thing))) out[s.path] = 'good'
    return out
  }, [spots, at, v.lit])
  const tries = [...(own ? [] : spec.items[which].try), ...more]
  const pick = (i: number) => { setOwn(false); setWhich(i); setTrail([first(i)]); setX(readThing(spec.items[i].try[0])); setAsk('in'); setMore([]) }
  const box = usePlay(touched, 2600, () => {
    const i = tries.findIndex((t) => same(readThing(t), x))
    if (ask === 'in') setAsk('sub')
    else if (i + 1 < tries.length) { setX(readThing(tries[i + 1])); setAsk('in') } else pick((which + 1) % spec.items.length)
  })
  const { seen } = useInView(box)
  const mine = (f: () => void) => { setTouched(true); f() }
  const test = (t: Thing) => { setX(t); if (!tries.some((u) => same(readThing(u), t))) setMore([...more, say(t)].slice(-3)) }
  const tap = useCallback((s: Spot) => { if (s.path !== '0') mine(() => test(s.thing)) }, [more, which, own]) // eslint-disable-line react-hooks/exhaustive-deps
  const inner = isSet(x) ? spots.find((s) => s.level === at.level + 1 && s.path.startsWith(`${at.path}.`) && same(s.thing, x)) : undefined
  const board = { spots, at, lit, onTap: tap }
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={{ title: `${ASKS.find((a) => a.id === ask)!.text(say(x), room.name)} is ${v.ok ? 'true' : 'false'}.`, text: v.why }}
      facts={<><span>{room.name} holds {room.set.length} {room.set.length === 1 ? 'thing' : 'things'}</span><span>so it has {2 ** room.set.length} subsets</span></>}
      top={<>
        <Pick label="Set" names={spec.items.map((i) => i.name)} now={own ? -1 : which} onPick={(i) => mine(() => pick(i))} />
        <Own hint="Your own set: {1, {1}, ∅}" label="Your own set" keys={['{', '}', ',', '∅']} use={(t) => { const s = readBox(t); mine(() => { setOwn(true); setTrail([table(s, 'A')]); setMore([...new Set(['∅', ...s.slice(0, 3).map(say)])]); setX([]); setAsk('in') }) }} />
      </>}>
      <Desk box={box}>
        <div className="wd">
          <div className="wd-board dz-table">
            <div data-hidden={live || undefined}><Flat {...board} /></div>
            <Suspense fallback={null}><Boxes3D {...board} id={key(room.base)} still={reduced} active={seen} ready={setLive} /></Suspense>
          </div>
          <div className="wd-side">
            <div className="lg-head">{room.name === say(room.set) ? 'This box' : room.name} = <b>{say(room.set)}</b></div>
            <div className="chip-tries lg-left" role="group" aria-label="What to test">
              {tries.map((t) => <button key={t} type="button" aria-pressed={same(readThing(t), x)} onClick={() => mine(() => setX(readThing(t)))}>{t}</button>)}
            </div>
            <div className="lg-list">
              {ASKS.map((a) => { const r = verdict(a.id, x, room.set, room.name).ok; return <button key={a.id} type="button" className="lg-line" data-one={r || undefined} aria-pressed={ask === a.id} onClick={() => mine(() => setAsk(a.id))}><span>{a.text(say(x), room.name)}</span><i>{r ? 'T' : 'F'}</i></button> })}
            </div>
            <div className="chip-tries lg-left">
              {inner && <button type="button" onClick={() => mine(() => { const set = x as Thing[]; setTrail([...trail, { set, name: say(x), base: room.base, path: inner.path }]); setX(set[0] ?? []) })}>Look into {say(x)}</button>}
              <button type="button" disabled={room.set.length > 3 || depth(room.set) > 4 || trail.length > 3} onClick={() => mine(() => { setTrail([...trail, table(power(room.set), `P(${room.name})`)]); setX([]) })}>Take the power set</button>
              {trail.length > 1 && <button type="button" onClick={() => mine(() => { setTrail(trail.slice(0, -1)); setX(readThing(tries[0])) })}>Back to {trail[trail.length - 2].name}</button>}
            </div>
          </div>
        </div>
      </Desk>
    </Shell>
  )
}
