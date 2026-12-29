/* How machines hold numbers (docs/ui/chip-figures.md): counting wheels, groups of bits, the point, and one pattern read five ways. The numbers come from numbers.ts. */
import { useState } from 'react'
import { Bits, Ruler, flipAt, from } from './bits.tsx'
import { BoothView, DigitsView, DiscView, HammingView } from './CodeViews.tsx'
import { AddView, FloatView, IeeeView } from './FloatViews.tsx'
import { GLYPH, READINGS, bitsOf, count, digits, fits, fixed, flip, groups, reach, reading, show, valueOf, worthOf, written, type NumberSpec, type Reading, type Show } from './numbers.ts'
import { Seg, Shell, usePlay } from './shell.tsx'

const WHEELS: Record<number, number> = { 2: 6, 3: 4, 8: 3, 10: 3, 16: 3 }
const up = (n: number) => String(n).split('').map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)] ?? '⁻').join('')

function WheelsView({ spec }: { spec: NumberSpec }) {
  const [touched, setTouched] = useState(false)
  const [base, setBase] = useState(() => from(spec, 'base', 3))
  const [ds, setDs] = useState(() => digits(from(spec, 'value', 46), base, WHEELS[base]))
  const [note, setNote] = useState<{ title: string; text: string } | null>(null)
  const n = ds.length
  const total = worthOf(ds, base)
  const step = (by: 1 | -1) => {
    const r = count(ds, base, by)
    setDs(r.ds)
    const last = GLYPH[base - 1]
    setNote(r.rolled === n ? { title: by > 0 ? 'All wheels rolled over.' : 'All wheels rolled back.', text: `${n} wheels hold ${base}${up(n)} = ${base ** n} numbers, from 0 to ${base ** n - 1}. One step further starts again.` }
      : r.rolled ? { title: by > 0 ? `${r.rolled === 1 ? 'One wheel' : `${r.rolled} wheels`} stood at ${last}.` : `${r.rolled === 1 ? 'One wheel' : `${r.rolled} wheels`} stood at 0.`, text: by > 0 ? `After ${last} there is no digit left, so ${r.rolled === 1 ? 'it goes' : 'they go'} to 0 and the next wheel moves one on.` : `Below 0 there is no digit, so ${r.rolled === 1 ? 'it goes' : 'they go'} to ${last} and the next wheel moves one back.` }
        : { title: by > 0 ? 'Only the last wheel moved.' : 'Only the last wheel moved back.', text: `It is worth 1, so the number changed by 1.` })
  }
  const box = usePlay(touched, 1500, () => step(1))
  const turn = (i: number, by: 1 | -1) => {
    setTouched(true)
    const d = (ds[i] + by + base) % base
    setDs(ds.map((x, k) => (k === i ? d : x)))
    setNote({ title: `This wheel is worth ${base ** (n - 1 - i)}.`, text: `At ${GLYPH[d]} it gives ${d} × ${base ** (n - 1 - i)} = ${d * base ** (n - 1 - i)}.` })
  }
  const pick = (b: number) => { setTouched(true); setBase(b); setDs(digits(total % b ** WHEELS[b], b, WHEELS[b])); setNote(total < b ** WHEELS[b] ? { title: `The same ${total} in base ${b}.`, text: `Each wheel now has ${b} digits, 0 to ${GLYPH[b - 1]}, and is worth ${b} times its right neighbour.` } : { title: `${total} does not fit on these wheels.`, text: `${WHEELS[b]} wheels of base ${b} go up to ${b ** WHEELS[b] - 1}.` }) }
  const says = note ?? { title: 'Each wheel has its own worth.', text: `The last one is worth 1, the next ${base}, then ${base * base}. Turn any wheel, or count.` }
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says} facts={<><span>{ds.map((d) => GLYPH[d]).join('')} in base {base}</span><span data-good>{total} in base ten</span></>}
      top={<Seg label="Base" all={Object.keys(WHEELS).map((b) => ({ id: Number(b), name: `Base ${b}` }))} now={base} onPick={pick} />}>
      <div className="chip-desk num" ref={box} data-zoom-skip>
        <div className="num-wheels" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
          {ds.map((d, i) => {
            const w = base ** (n - 1 - i)
            return (
              <div key={`${base}-${i}`} className="num-wheel">
                <button type="button" onClick={() => turn(i, 1)}><span className="sr-only">Wheel worth {w}: one more</span><svg viewBox="0 0 12 8" width="12" aria-hidden><path d="M1 7l5-5 5 5" /></svg></button>
                <div className="num-drum" aria-hidden><div style={{ transform: `translateY(${-d * 46}px)` }}>{[base - 1, ...Array.from({ length: base }, (_, k) => k), 0].map((k, j) => <b key={j} data-now={(j === d + 1) || undefined}>{GLYPH[k]}</b>)}</div></div>
                <button type="button" onClick={() => turn(i, -1)}><span className="sr-only">Wheel worth {w}: one less</span><svg viewBox="0 0 12 8" width="12" aria-hidden><path d="M1 1l5 5 5-5" /></svg></button>
                <span className="num-worth"><i>worth</i> {w}</span>
                <span className="num-gives" data-one={d > 0 || undefined}>{d * w}</span>
              </div>
            )
          })}
        </div>
        <div className="num-share" aria-hidden>{total > 0 && ds.map((d, i) => d > 0 && <span key={i} style={{ flexGrow: d * base ** (n - 1 - i) }}>{d * base ** (n - 1 - i) >= total * 0.09 ? d * base ** (n - 1 - i) : ''}</span>)}</div>
        <div className="num-total">{total}</div>
        <div className="chip-tries"><button type="button" onClick={() => { setTouched(true); step(-1) }}>Count one back</button><button type="button" onClick={() => { setTouched(true); step(1) }}>Count one on</button></div>
      </div>
    </Shell>
  )
}

function GroupsView({ spec }: { spec: NumberSpec }) {
  const [touched, setTouched] = useState(false)
  const [bits, setBits] = useState(() => from(spec, 'bits', '101101110110'))
  const [after, setAfter] = useState(() => from(spec, 'after', 0))
  const [k, setK] = useState<number>(() => from(spec, 'by', 4))
  const [note, setNote] = useState<{ title: string; text: string } | null>(null)
  const g = groups(bits, after, k)
  const name = k === 4 ? 'hexadecimal' : 'octal'
  const n = bits.length
  const box = usePlay(touched, 2600, () => { setNote(null); setK(k === 4 ? 3 : 4) })
  const added = [...g.whole, ...g.part].filter((x) => x.front || x.back)
  const says = note ?? { title: `Groups of ${k}: each is one ${name} digit.`, text: added.length ? `The groups start at the point. ${after && g.part.at(-1)?.back ? 'After the point the last group is filled with zeros behind, before it with zeros in front.' : 'The first group is short, so zeros go in front: they change nothing.'}` : `The groups start at the point and come out even. ${k} bits have ${2 ** k} patterns, one for each digit.` }
  const tap = (i: number) => {
    setTouched(true)
    const next = flipAt(bits, i)
    setBits(next)
    const find = (h: { whole: { from: number; digit: string }[]; part: { from: number; digit: string }[] }) => [...h.whole, ...h.part].filter((x) => x.from <= i).at(-1)!.digit
    setNote({ title: `One digit changed: ${find(g)} is now ${find(groups(next, after, k))}.`, text: 'The other groups do not notice. That is why these bases read so well for bits.' })
  }
  const move = (by: number) => { setTouched(true); setNote(null); setAfter(after + by) }
  const draw = (list: typeof g.whole) => list.map((x) => (
    <div key={x.from} className="num-group" style={{ gridTemplateColumns: `repeat(${k}, 1fr)` }}>
      {[...x.bits].map((b, j) => {
        const i = x.from + j - x.front
        return j < x.front || j >= k - x.back ? <i key={j} aria-hidden>0</i> : <button key={j} type="button" aria-pressed={b === '1'} onClick={() => tap(i)}><span className="sr-only">bit {i + 1} is </span>{b}</button>
      })}
      <b>{x.digit}</b>
    </div>
  ))
  const oct = groups(bits, after, 3), hx = groups(bits, after, 4)
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says} facts={<><span>{show(fixed(bits, after))} in base ten</span><span>octal {written(oct)}</span><span>hexadecimal {written(hx)}</span></>}
      top={<Seg label="Size of a group" all={[{ id: 3, name: 'By three: octal' }, { id: 4, name: 'By four: hexadecimal' }]} now={k} onPick={(v) => { setTouched(true); setNote(null); setK(v) }} />}>
      <div className="chip-desk num" ref={box} data-zoom-skip>
        <div className="num-groups">{draw(g.whole)}{after > 0 && <span className="num-point" aria-label="point">.</span>}{draw(g.part)}</div>
        <div className="num-total"><span className="num-soft">{name}</span> {written(g)}</div>
        <div className="chip-tries">
          <button type="button" disabled={after >= n - 1} onClick={() => move(1)}>Point one left</button>
          <button type="button" disabled={after <= 0} onClick={() => move(-1)}>Point one right</button>
        </div>
      </div>
    </Shell>
  )
}

const FAR = 16
function PointView({ spec }: { spec: NumberSpec }) {
  const [touched, setTouched] = useState(false)
  const [after, setAfter] = useState(() => from(spec, 'after', 2))
  const [want, setWant] = useState(() => from(spec, 'want', 3.3))
  const n = 6
  const { step, max } = reach(n, after)
  const near = fits(want, n, after)
  const bits = bitsOf(near, n)
  const got = near * step
  const miss = Math.abs(got - want)
  const box = usePlay(touched, 2200, () => setAfter((after + 1) % (n + 1)))
  const over = want > max + step / 2
  const says = over ? { title: `${want} is out of reach.`, text: `With ${after} ${after === 1 ? 'bit' : 'bits'} after the point the largest number is ${max}. Move the point right to reach further.` }
    : miss < 1e-9 ? { title: `${want} is exactly on a mark.`, text: `The bits hold it with no error. The marks are ${step} apart.` }
      : { title: `The nearest mark to ${want} is ${got}.`, text: `The marks are ${step} apart everywhere, so the error is never more than half of that, ${step / 2}.` }
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says} facts={<><span>step {step}</span><span>largest {max}</span><span data-good={miss < 1e-9 || undefined}>error {show(Number(miss.toFixed(6)))}</span></>}
      top={<Seg label="Bits after the point" all={Array.from({ length: n + 1 }, (_, i) => ({ id: i, name: `${n - i}.${i}` }))} now={after} onPick={(v) => { setTouched(true); setAfter(v) }} />}>
      <div className="chip-desk num" ref={box} data-zoom-skip>
        <div className="num-row">
          <div className="num-whole">
          <Bits bits={bits.slice(0, n - after)} label="Bits before the point" onTap={(i) => { setTouched(true); setWant(valueOf(flipAt(bits, i)) * step) }} name={(i) => `the bit worth ${2 ** (n - after - 1 - i)}`} />
          <span className="num-point" aria-label="point">.</span>
          <Bits bits={bits.slice(n - after)} label="Bits after the point" tone="part" onTap={(i) => { setTouched(true); setWant(valueOf(flipAt(bits, n - after + i)) * step) }} name={(i) => `the bit worth ${2 ** -(i + 1)}`} />
          </div>
          <span className="num-equals">= {got}</span>
        </div>
        <Ruler>{(share) => { const x = (v: number) => share(v / FAR); return <>
          <rect x={x(0)} y="30" width={x(Math.min(FAR, max)) - x(0)} height="26" rx="3" className="num-reach" />
          <path d={`M${x(0)} 56H${x(FAR)}`} className="num-axis" />
          {Array.from({ length: 2 ** n }, (_, i) => i * step).filter((v) => v <= FAR).map((v) => <path key={v} d={`M${x(v)} 56V${v === got ? 26 : 38}`} className="num-tick" data-one={v === got || undefined} />)}
          {[0, 4, 8, 12, 16].map((v) => <text key={v} x={x(v)} y="80">{v}</text>)}
          {want <= FAR && <path d={`M${x(want)} 24l-6 -11h12z`} className="num-want" />}
        </> }}</Ruler>
        <label className="num-slide"><span>Number wanted</span><input type="range" min="0" max={FAR} step="0.05" value={Math.min(FAR, want)} onChange={(e) => { setTouched(true); setWant(Number(e.target.value)) }} /><output>{want}</output></label>
      </div>
    </Shell>
  )
}

function SignedView({ spec }: { spec: NumberSpec }) {
  const [touched, setTouched] = useState(false)
  const [how, setHow] = useState<Reading>(() => from(spec, 'reading', 'twos') as Reading)
  const [bits, setBits] = useState(() => from(spec, 'bits', '0101'))
  const [note, setNote] = useState<{ title: string; text: string } | null>(null)
  const n = 4, N = 16
  const v = valueOf(bits)
  const val = (p: number, r: Reading = how) => reading(bitsOf(p, n), r)
  const step = (by: 1 | -1) => {
    const p = (v + by + N) % N
    const jump = val(p) - val(v)
    setBits(bitsOf(p, n))
    setNote(jump === by ? { title: `${show(val(v))} ${by > 0 ? '+' : '−'} 1 = ${show(val(p))}.`, text: 'One step on the wheel, one step in the number: the adder needs no help.' }
      : how === 'twos' || how === 'unsigned' || how === 'excess' ? { title: `${show(val(v))} ${by > 0 ? '+' : '−'} 1 came out as ${show(val(p))}.`, text: 'This step crossed the seam. The right answer has no pattern here: that is overflow.' }
        : { title: `${show(val(v))} ${by > 0 ? '+' : '−'} 1 came out as ${show(val(p))}.`, text: how === 'size' ? 'In this half the numbers run the wrong way round, so a plain adder gives a wrong answer.' : 'There are two zeros here. Crossing them costs one step, so the adder must add the carry again.' })
  }
  const box = usePlay(touched, 1500, () => step(1))
  const says = note ?? { title: `${bits} read as ${READINGS[how]}: ${show(val(v))}.`, text: 'The bits do not say what they mean. Choose another reading and the same bits are another number.' }
  const place = (p: number, r: number) => { const a = (p / N) * 2 * Math.PI - Math.PI / 2; return [170 + r * Math.cos(a), 170 + r * Math.sin(a)] }
  // Where the numbers jump, going round.
  const seams = Array.from({ length: N }, (_, p) => p).filter((p) => { const d = val((p + 1) % N) - val(p); return how === 'size' ? p === 7 || p === 15 : d !== 1 })
  const go = (r: Reading) => { setTouched(true); setHow(r); setNote(null) }
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says} facts={<><span>{show(Math.min(...Array.from({ length: N }, (_, p) => val(p))))} to {show(Math.max(...Array.from({ length: N }, (_, p) => val(p))))}</span><span>{new Set(Array.from({ length: N }, (_, p) => val(p) + 0)).size} different numbers in {N} patterns</span></>}
      top={<Seg label="Reading" all={(Object.keys(READINGS) as Reading[]).map((id) => ({ id, name: READINGS[id][0].toUpperCase() + READINGS[id].slice(1) }))} now={how} onPick={go} />}>
      <div className="chip-desk chip-two num" ref={box} data-zoom-skip>
        <svg className="num-dial" viewBox="0 0 340 340" role="img" aria-label={`The wheel of all ${N} patterns, now at ${bits}, worth ${show(val(v))}`}>
          <circle cx="170" cy="170" r="112" className="num-ring" />
          {seams.map((p) => { const [a, b] = place(p + 0.5, 92), [c, d] = place(p + 0.5, 164); return <path key={p} d={`M${a} ${b}L${c} ${d}`} className="num-seam" /> })}
          {Array.from({ length: N }, (_, p) => { const [cx, cy] = place(p, 142), [tx, ty] = place(p, 100); return (
            <g key={p} className="num-spot" data-now={p === v || undefined} data-neg={val(p) < 0 || Object.is(val(p), -0) || undefined} onClick={() => { setTouched(true); setNote(null); setBits(bitsOf(p, n)) }}>
              <circle cx={cx} cy={cy} r="20" /><text x={cx} y={cy}>{show(val(p))}</text><text x={tx} y={ty} className="num-pattern">{bitsOf(p, n)}</text>
            </g>) })}
          <text x="170" y="160" className="num-mid">{show(val(v))}</text><text x="170" y="190" className="num-mid-small">{bits}</text>
        </svg>
        <div className="num-side">
          <Bits bits={bits} label="The four bits" onTap={(i) => { setTouched(true); setNote(null); setBits(flipAt(bits, i)) }} />
          <div className="num-reads">{(Object.keys(READINGS) as Reading[]).map((r) => <button key={r} type="button" aria-pressed={r === how} onClick={() => go(r)}><span>{READINGS[r]}</span> <b>{show(val(v, r))}</b></button>)}</div>
          <div className="chip-tries">
            <button type="button" onClick={() => { setTouched(true); step(-1) }}>−1</button>
            <button type="button" onClick={() => { setTouched(true); step(1) }}>+1</button>
            <button type="button" onClick={() => { setTouched(true); const f = flip(bits); const p = bitsOf((valueOf(f) + 1) % N, n); setHow('twos'); setBits(p); setNote({ title: `${bits} → ${f} → ${p}: ${show(val(v, 'twos'))} became ${show(reading(p, 'twos'))}.`, text: p === bits && v ? 'Its opposite, +8, has no pattern in 4 bits, so −8 comes back as itself.' : 'Flip every bit, then add 1. On the wheel it is the mirror place, left and right of 0.' }) }}>Flip all, add 1</button>
          </div>
        </div>
      </div>
    </Shell>
  )
}

const VIEWS: Record<Show, (p: { spec: NumberSpec }) => React.ReactElement> = { wheels: WheelsView, groups: GroupsView, point: PointView, signed: SignedView, float: FloatView, ieee: IeeeView, add: AddView, disc: DiscView, hamming: HammingView, digits: DigitsView, booth: BoothView }
export function NumberFigure({ spec }: { spec: NumberSpec }) { const View = VIEWS[spec.show]; return <View spec={spec} /> }
