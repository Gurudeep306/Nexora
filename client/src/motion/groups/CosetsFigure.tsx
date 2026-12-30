/* A subgroup grows until it is closed; then its cosets lay the whole group out in equal rows. That is Lagrange's theorem. */
import { useMemo, useState } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Pick, } from '../logic/kit.tsx'
import { coset, cosets, generated, isNormal, one, readOp } from './rules/group.ts'
import type { GroupOf } from './spec.ts'

export function CosetsFigure({ spec }: { spec: GroupOf<'cosets'> }) {
  const [touched, setTouched] = useState(false)
  const [which, setWhich] = useState(0)
  const item = spec.items[which]
  const { names, t } = useMemo(() => readOp(item), [item])
  const start = (i: number) => { const l = readOp(spec.items[i]).names; return spec.items[i].from.map((x) => l.indexOf(x)) }
  const [from, setFrom] = useState(() => start(0))
  /** Representatives of the rows that stand, after H itself. */
  const [reps, setReps] = useState<number[]>([])
  const [side, setSide] = useState<'left' | 'right'>('left')
  const [grow, setGrow] = useState(false)
  const pick = (i: number) => { setWhich(i); setFrom(start(i)); setReps([]); setSide('left') }
  const h = useMemo(() => { const g = generated(t, from); const e = one(t)!; return [e, ...g.filter((x) => x !== e)] }, [t, from])
  const rows = [h, ...reps.map((r) => coset(t, h, r, side))]
  const used = rows.flat()
  const left = names.map((_, k) => k).filter((k) => !used.includes(k))
  const box = usePlay(touched, 1900, () => { if (left.length) setReps([...reps, left[0]]); else pick((which + 1) % spec.items.length) })
  const mine = (f: () => void) => { setTouched(true); f() }
  const N = (x: number) => names[x]
  const S = item.add || item.product ? '+' : '·'
  const last = reps[reps.length - 1]
  const same = useMemo(() => isNormal(t, h), [t, h])
  const tap = (x: number) => mine(() => { if (grow) { setFrom([...from, x]); setReps([]) } else setReps([...reps, x]) })
  const row = (r: number) => (side === 'left' ? `${N(r)} ${S} H` : `H ${S} ${N(r)}`)
  const says = !left.length ? { title: `${names.length} = ${rows.length} · ${h.length}.`, text: rows.length === 1 ? 'H is the whole group.' : `${rows.length} rows of ${h.length} fill the group exactly. So the size of a subgroup divides the size of the group.` }
    : last === undefined ? { title: `H = {${h.map(N).join(', ')}}.`, text: from.length ? `The smallest subgroup that holds ${from.map(N).join(' and ')}: every product of its elements is in it. Tap an element that is not in H.` : 'Only the identity. Let H grow, or tap an element.' }
      : { title: `${row(last)} = {${rows[rows.length - 1].map(N).join(', ')}}.`, text: `Each element of H, ${side === 'left' ? `with ${N(last)} before it` : `with ${N(last)} after it`}. No result repeats, and none stands in a row above.` }
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says}
      facts={<><span>|G| = {names.length}</span><span>|H| = {h.length}</span><span data-good={!left.length || undefined}>Rows: {rows.length} of {cosets(t, h, side).length}</span>{!same && <span>Left and right cosets of H differ</span>}</>}
      top={<Pick label="Group" names={spec.items.map((i) => i.name)} now={which} onPick={(i) => mine(() => pick(i))} />}>
      <Desk box={box} two>
        <div className="gp-rows">
          {rows.map((r, k) => <div key={k} className="gp-row" data-k={k % 6} data-last={(k > 0 && k === rows.length - 1) || undefined}><i>{k ? row(reps[k - 1]) : 'H'}</i><div style={{ gridTemplateColumns: `repeat(${h.length}, minmax(0, 46px))` }}>{r.map((x) => <b key={x}>{N(x)}</b>)}</div></div>)}
          {left.length > 0 && <div className="gp-pool" role="group" aria-label="Elements without a row">{left.map((x) => <button key={x} type="button" onClick={() => tap(x)}>{N(x)}</button>)}</div>}
        </div>
        <div className="lg-side">
          <div className="chip-seg" role="group" aria-label="What a tap does"><button type="button" aria-pressed={!grow} onClick={() => mine(() => setGrow(false))}>Make its coset</button><button type="button" aria-pressed={grow} onClick={() => mine(() => { setGrow(true); setReps([]) })}>Put it into H</button></div>
          <div className="lg-list">
            <div className="lg-line dz-line"><span>H</span><b>{h.length} of {names.length}</b></div>
            <div className="lg-line dz-line"><span>rows of {h.length} that fit</span><b>{names.length / h.length}</b></div>
          </div>
          <div className="chip-tries lg-left">
            <button type="button" disabled={!left.length} onClick={() => mine(() => { const all = [...reps]; const seen = new Set(used); names.forEach((_, x) => { if (!seen.has(x)) { all.push(x); coset(t, h, x, side).forEach((y) => seen.add(y)) } }); setReps(all) })}>All rows</button>
            <button type="button" disabled={!reps.length} onClick={() => mine(() => setReps([]))}>Only H</button>
            <button type="button" disabled={h.length === 1} onClick={() => mine(() => { setFrom([]); setReps([]) })}>H = {`{${N(one(t)!)}}`}</button>
            {!same && <button type="button" aria-pressed={side === 'right'} onClick={() => mine(() => { setSide(side === 'left' ? 'right' : 'left'); setReps([]) })}>Multiply from the right</button>}
          </div>
        </div>
      </Desk>
    </Shell>
  )
}
