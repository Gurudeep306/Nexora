/* A lattice with 0 at the bottom and 1 at the top: which partners of a point meet it in 0 and join it in 1? */
import { useMemo, useState } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Pick } from '../logic/kit.tsx'
import { Hasse, type Paint } from './Hasse.tsx'
import { complements, covers, glb, greatest, least, lub, places, readOrder, spoilers } from './rules/order.ts'
import type { SetsOf } from './spec.ts'

export function PartnersFigure({ spec }: { spec: SetsOf<'partners'> }) {
  const [touched, setTouched] = useState(false)
  const [which, setWhich] = useState(0)
  const item = spec.items[which]
  const o = useMemo(() => readOrder(item), [item])
  const at = useMemo(() => places(o, item.at), [o, item])
  const every = useMemo(() => o.names.map((_, x) => complements(o, x)), [o])
  const even = useMemo(() => !spoilers(o).length, [o])
  const all = o.names.map((_, x) => x)
  const [top, low] = [greatest(o, all)!, least(o, all)!]
  const start = (i: number) => readOrder(spec.items[i]).names.indexOf(spec.items[i].pick)
  const [x, setX] = useState(() => start(0))
  const [y, setY] = useState<number | null>(null)
  const rest = all.filter((z) => z !== x)
  const with_ = y ?? rest[0]
  const pick = (i: number) => { setWhich(i); setX(start(i)); setY(null) }
  const box = usePlay(touched, 1500, () => { const i = rest.indexOf(with_); if (i < rest.length - 1) setY(rest[i + 1]); else pick((which + 1) % spec.items.length) })
  const mine = (f: () => void) => { setTouched(true); f() }
  const N = (z: number) => o.names[z]
  const [J, M] = [lub(o, [x, with_])!, glb(o, [x, with_])!]
  const good = J === top && M === low
  const got = every[x]
  const tones: Record<number, Paint | undefined> = { [x]: 'now', [with_]: good ? 'new' : 'pick' }
  if (J !== x && J !== with_) tones[J] = J === top ? 'blue' : 'bad'
  if (M !== x && M !== with_) tones[M] = M === low ? 'blue' : 'bad'
  const lonely = every.findIndex((c) => !c.length)
  const kind = lonely >= 0 ? `${N(lonely)} has no complement: not complemented` : even ? 'Complemented and distributive: a Boolean lattice' : 'Complemented, but not distributive'
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={{ title: `${N(with_)} is ${good ? 'a' : 'no'} complement of ${N(x)}.`, text: good ? `They join in the top ${N(top)} and meet in the bottom ${N(low)}.` : [J !== top && `They join in ${N(J)}, below the top`, M !== low && `they meet in ${N(M)}, above the bottom`].filter(Boolean).join(', and ').replace(/^t/, 'T') + '.' }}
      facts={<><span>Complements of {N(x)}: {got.length ? got.map(N).join(', ') : 'none'}</span><span data-good={(lonely < 0 && even) || undefined}>{kind}</span></>}
      top={<Pick label="Lattice" names={spec.items.map((i) => i.name)} now={which} onPick={(i) => mine(() => pick(i))} />}>
      <Desk box={box} two>
        <Hasse o={o} at={at} tones={tones} lines={covers(o).map(([a, b]) => ({ a, b }))} marks={{ [top]: '1', [low]: '0' }} label="The lattice. Tap a point to look for its partners." say={(z) => `${N(z)}${z === x ? ', chosen' : ''}`} onNode={(z) => mine(() => { setX(z); setY(null) })} />
        <div className="lg-side">
          <div className="lg-head">Partners of <b>{N(x)}</b>: they must join in {N(top)} and meet in {N(low)}</div>
          <div className="dz-pairs">
            {rest.map((z) => <button key={z} type="button" aria-pressed={z === with_} data-good={got.includes(z) || undefined} onClick={() => mine(() => setY(z))}><b>{N(z)}</b><span>∨ {N(lub(o, [x, z])!)}</span><span>∧ {N(glb(o, [x, z])!)}</span></button>)}
          </div>
          <div className="lg-note">Tap a point of the diagram to look for its partners.</div>
        </div>
      </Desk>
    </Shell>
  )
}
