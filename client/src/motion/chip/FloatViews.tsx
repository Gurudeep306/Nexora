/* Numbers with a floating point: a small format whose numbers can all be seen, the 32 bits of IEEE-754, and an addition step by step. */
import { useState } from 'react'
import { Bits, Ruler, flipAt, from } from './bits.tsx'
import { addition, bitsOf, every, hex, ofBits, show, tiny, toBits, valueOf, type NumberSpec } from './numbers.ts'
import { Seg, Shell, usePlay } from './shell.tsx'

const KIND = { zero: 'Zero', denormal: 'Denormal: no hidden 1', normal: 'Normal', infinite: 'Infinity', nan: 'Not a number' }

export function FloatView({ spec }: { spec: NumberSpec }) {
  const [touched, setTouched] = useState(false)
  const [e, setE] = useState<number>(() => from(spec, 'exponent', 3))
  const f = 6 - e
  const [bits, setBits] = useState(() => from(spec, 'bits', '011000'))
  const all = every(e, f)
  const now = tiny('0' + bits, e, f)
  const at = valueOf(bits)
  const top = all[all.length - 1]
  const finite = at < all.length
  const box = usePlay(touched, 900, () => setBits(bitsOf((at + 1) % all.length, 6)))
  const set = (b: string) => { setTouched(true); setBits(b) }
  const says = !finite ? { title: `${KIND[now.what]}.`, text: 'An exponent of all 1s is kept for these. No ordinary number uses it.' }
    : now.what === 'normal' ? { title: `1.${bits.slice(e)} × 2${sup(now.E)} = ${now.value}.`, text: `The next number is ${now.gap} away. When the exponent goes up by one, this gap doubles.` }
      : { title: now.what === 'zero' ? 'All bits 0 is the number 0.' : `0.${bits.slice(e)} × 2${sup(now.E)} = ${now.value}.`, text: 'With exponent bits all 0 the hidden 1 is gone, so the marks run evenly down to 0.' }
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says} facts={<><span>{all.length} numbers from 0 up</span><span>largest {top}</span><span>gap here {finite ? now.gap : 'none'}</span></>}
      top={<Seg label="How the six bits are shared" all={[2, 3, 4].map((id) => ({ id, name: `${id} exponent, ${6 - id} fraction` }))} now={e} onPick={(v) => { setTouched(true); setE(v) }} />}>
      <div className="chip-desk num" ref={box} data-zoom-skip>
        <div className="num-row">
          <div className="num-field"><Bits bits={bits.slice(0, e)} label="Exponent bits" tone="exp" onTap={(i) => set(flipAt(bits, i))} name={(i) => `exponent bit ${e - 1 - i}`} /><span>exponent</span></div>
          <div className="num-field"><Bits bits={bits.slice(e)} label="Fraction bits" tone="part" onTap={(i) => set(flipAt(bits, e + i))} name={(i) => `fraction bit ${f - 1 - i}`} /><span>fraction</span></div>
          <span className="num-equals">= {show(now.value)}</span>
        </div>
        <Ruler>{(share) => { const x = (v: number) => share(v / top); return <>
          {Array.from({ length: 2 ** e - 1 }, (_, k) => { const a = all[k * 2 ** f], b = all[(k + 1) * 2 ** f] ?? top; return <rect key={k} x={x(a)} y="30" width={Math.max(0, x(b) - x(a))} height="26" className="num-octave" data-odd={k % 2 || undefined} /> })}
          <path d={`M${x(0)} 56H${x(top)}`} className="num-axis" />
          {all.map((v, i) => <path key={i} d={`M${x(v)} 56V${i === at ? 22 : 38}`} className="num-tick" data-one={i === at || undefined} />)}
          {[0, 0.25, 0.5, 0.75, 1].map((k) => <text key={k} x={x(k * top)} y="80" style={{ textAnchor: k === 0 ? 'start' : k === 1 ? 'end' : 'middle' }}>{Number((k * top).toFixed(1))}</text>)}
        </> }}</Ruler>
        <div className="chip-tries"><button type="button" onClick={() => set(bitsOf((at + 63) % 64, 6))}>The number before</button><button type="button" onClick={() => set(bitsOf((at + 1) % 64, 6))}>The next number</button></div>
      </div>
    </Shell>
  )
}
const sup = (n: number) => String(n).split('').map((c) => (c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)])).join('')

const WORDS: { name: string; bits: string }[] = [
  { name: '1', bits: toBits(1) }, { name: '−6.5', bits: toBits(-6.5) }, { name: '0.1', bits: toBits(0.1) }, { name: 'Largest', bits: '0' + '11111110' + '1'.repeat(23) },
  { name: 'Smallest', bits: '0'.repeat(31) + '1' }, { name: '−0', bits: '1' + '0'.repeat(31) }, { name: '∞', bits: toBits(Infinity) }, { name: 'NaN', bits: '0' + '1'.repeat(9) + '0'.repeat(22) },
]
export function IeeeView({ spec }: { spec: NumberSpec }) {
  const [touched, setTouched] = useState(false)
  const [bits, setBits] = useState(() => WORDS[from(spec, 'word', 1)].bits)
  const [own, setOwn] = useState('')
  const now = ofBits(bits)
  const field = valueOf(bits.slice(1, 9))
  const frac = bits.slice(9)
  const short = frac.replace(/0+$/, '') || '0'
  const box = usePlay(touched, 2600, () => setBits(WORDS[(WORDS.findIndex((w) => w.bits === bits) + 1) % WORDS.length].bits))
  const set = (b: string) => { setTouched(true); setBits(b) }
  const size = valueOf(bits.slice(1))
  const says = now.what === 'nan' ? { title: 'Not a number.', text: 'The exponent bits are all 1 and the fraction is not 0. This is what 0 ÷ 0 gives.' }
    : now.what === 'infinite' ? { title: `${show(now.value)}: exponent all 1, fraction all 0.`, text: 'A result too large for the format becomes this.' }
      : now.what === 'zero' ? { title: `All bits after the sign are 0: this is ${show(now.value)}.`, text: 'There are two zeros, +0 and −0. They compare as equal.' }
        : { title: `Exponent field ${field}: ${now.what === 'normal' ? `${field} − 127 = ${show(now.E)}` : 'all 0, so the power is fixed at −126'}.`, text: now.what === 'normal' ? 'The 1 before the point is not stored. The fraction bits are what follows it.' : 'There is no hidden 1 here. These denormal numbers fill the space down to 0.' }
  const typed = own.trim() !== '' && Number.isFinite(Number(own.replace('−', '-')))
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says} facts={<><span>{KIND[now.what]}</span><span>0x{hex(bits)}</span>{Number.isFinite(now.value) && <span>next number {show(now.gap)} away</span>}</>}
      top={<form className="chip-own" onSubmit={(ev) => { ev.preventDefault(); if (typed) set(toBits(Number(own.replace('−', '-')))) }}>
        <input value={own} inputMode="decimal" aria-label="A number of your own" placeholder="A number, such as 0.2" onChange={(ev) => setOwn(ev.target.value)} /><button type="submit" disabled={!typed}>Show bits</button>
      </form>}>
      <div className="chip-desk num" ref={box} data-zoom-skip>
        <div className="num-word">
          <div className="num-field"><Bits bits={bits[0]} label="Sign bit" tone="sign" onTap={() => set(flipAt(bits, 0))} name={() => 'sign bit'} /><span>sign</span></div>
          <div className="num-field"><Bits bits={bits.slice(1, 9)} label="Exponent bits" tone="exp" onTap={(i) => set(flipAt(bits, 1 + i))} name={(i) => `exponent bit ${7 - i}`} /><span>exponent field {field}</span></div>
          <div className="num-field"><Bits bits={frac} label="Fraction bits" tone="part" onTap={(i) => set(flipAt(bits, 9 + i))} name={(i) => `fraction bit ${22 - i}`} /><span>fraction, 23 bits</span></div>
        </div>
        <div className="num-formula">{now.what === 'normal' || now.what === 'denormal' ? <><b data-tone="sign">{bits[0] === '1' ? '−' : '+'}</b> <b data-tone="part">{now.what === 'normal' ? 1 : 0}.{short}</b> × 2<sup data-tone="exp">{show(now.E)}</sup></> : KIND[now.what]}</div>
        <div className="num-total num-long">{show(now.value)}</div>
        <div className="chip-tries">
          {WORDS.map((w) => <button key={w.name} type="button" aria-pressed={bits === w.bits} onClick={() => set(w.bits)}>{w.name}</button>)}
          <button type="button" disabled={size >= 2 ** 31 - 1} onClick={() => set(bits[0] + bitsOf(size + 1, 31))}>Next pattern</button>
        </div>
      </div>
    </Shell>
  )
}

const PAIRS = [{ a: 0b11010, A: 3, b: 0b10110, B: 1, minus: false }, { a: 0b10000, A: 2, b: 0b11111, B: 1, minus: true }, { a: 0b11001, A: 5, b: 0b10011, B: 0, minus: false }, { a: 0b10001, A: 4, b: 0b11000, B: 0, minus: false }]
const STAGES = ['Two numbers', 'Line up', 'Add', 'Normalise', 'Round']
export function AddView({ spec }: { spec: NumberSpec }) {
  const [touched, setTouched] = useState(false)
  const [p, setP] = useState(PAIRS[from(spec, 'pair', 0)])
  const [at, setAt] = useState(0)
  const s = addition({ m: p.a, E: p.A }, { m: p.b, E: p.B }, p.minus)
  const [big, small, Eb, Es] = s.swapped ? [p.b, p.a, p.B, p.A] : [p.a, p.b, p.A, p.B]
  const box = usePlay(touched, 2300, () => { if (at < 4) setAt(at + 1); else { setAt(0); setP(PAIRS[(PAIRS.indexOf(p) + 1) % PAIRS.length]) } })
  const change = (q: Partial<typeof p>) => { setTouched(true); setP({ ...p, ...q }); setAt(0) }
  const word = p.minus ? 'Subtract' : 'Add'
  const text = (m: number) => { const b = bitsOf(m, 5); return `${b[0]}.${b.slice(1)}` }
  const says = [
    { title: `${text(big)} × 2${sup(Eb)} ${p.minus ? 'minus' : 'plus'} ${text(small)} × 2${sup(Es)}.`, text: s.d ? 'The powers differ, so the columns do not mean the same yet.' : 'The powers are equal, so the columns already match.' },
    { title: s.d ? `The smaller one moves ${s.d} to the right.` : 'Nothing has to move.', text: s.lost ? 'Bits that fall past the third extra place are not forgotten: S stays 1 to say that something was there.' : s.d ? `Its power becomes ${Eb} too. Three extra places, G, R and S, catch what leaves.` : 'Both numbers have the same power.' },
    { title: p.minus ? 'Now the columns can be subtracted.' : 'Now the columns can be added.', text: s.raw >= 256 ? 'The sum has a carry in front: two digits before the point.' : s.raw < 128 ? 'The front is 0 now, so the number is not in its normal shape.' : 'There is one 1 before the point, as it should be.' },
    { title: s.shift > 0 ? 'One place to the right, power one up.' : s.shift < 0 ? `${-s.shift} ${s.shift === -1 ? 'place' : 'places'} to the left, power ${-s.shift} down.` : s.norm ? 'Already normal.' : 'The result is 0.', text: s.norm ? 'A normal number has exactly one 1 before the point.' : 'The two numbers were equal.' },
    { title: s.tie ? `Exactly half way: ${s.up ? 'up' : 'down'}, to the even one.` : s.up ? 'More than half: round up.' : s.norm % 8 ? 'Less than half: cut off.' : 'Nothing to round.', text: s.value === s.exact ? `The answer is exact: ${show(s.value)}.` : `The true answer is ${show(s.exact)}. The format can hold ${show(s.value)}.` },
  ][at]
  const cells = (v: number, extra = true) => { const b = bitsOf(v, 9); return [...b].map((c, i) => ({ c: i === 0 && c === '0' ? '' : c, extra: i > 5 && extra })) }
  const row = (label: string, v: number, slide = 0, last = false) => (
    <div className="num-line" data-last={last || undefined}><span>{label}</span>
      <div style={{ transform: `translateX(${slide}%)` }}>{cells(v).map((x, i) => <b key={i} data-one={x.c === '1' || undefined} data-extra={x.extra || undefined} data-point={i === 1 || undefined}>{x.extra && x.c === '0' && !last && v === big * 8 ? '' : x.c}</b>)}</div>
    </div>)
  const Input = ({ name, m, E, set }: { name: string; m: number; E: number; set: (m: number, E: number) => void }) => (
    <div className="num-input"><span>{name}</span><em>1.</em><Bits bits={bitsOf(m, 5).slice(1)} label={`Fraction of ${name}`} tone="part" onTap={(i) => set(valueOf('1' + flipAt(bitsOf(m, 5).slice(1), i)), E)} name={(i) => `${name}, fraction bit ${3 - i}`} />
      <span className="num-power">× 2<sup>{E}</sup></span>
      <div className="num-steps"><button type="button" disabled={E <= 0} onClick={() => set(m, E - 1)}><span className="sr-only">Power of {name}: one less</span>−</button><button type="button" disabled={E >= 6} onClick={() => set(m, E + 1)}><span className="sr-only">Power of {name}: one more</span>+</button></div></div>)
  const result = at < 2 ? null : at === 2 ? s.raw : s.norm
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says} facts={<><span>exact {show(s.exact)}</span><span data-good={s.value === s.exact || undefined}>{at === 4 ? `stored ${show(s.value)}` : 'not rounded yet'}</span></>}
      top={<><Seg label="Step" all={STAGES.map((name, id) => ({ id, name: id === 2 ? word : name }))} now={at} onPick={(v) => { setTouched(true); setAt(v) }} /></>}>
      <div className="chip-desk num" ref={box} data-zoom-skip>
        <div className="num-inputs">
          {Input({ name: 'X', m: p.a, E: p.A, set: (a, A) => change({ a, A }) })}
          {Input({ name: 'Y', m: p.b, E: p.B, set: (b, B) => change({ b, B }) })}
        </div>
        <div className="num-sheet">
          <div className="num-line num-head"><span /><div>{['', '', '', '', '', '', 'G', 'R', 'S'].map((h, i) => <b key={i}>{h}</b>)}</div></div>
          {row(`2${sup(Eb)}`, big * 8)}
          {row(`2${sup(at > 0 ? Eb : Es)}`, at > 0 ? s.small : small * 8)}
          <div className="num-bar" />
          {result === null ? <div className="num-line"><span /><div>{Array.from({ length: 9 }, (_, i) => <b key={i} />)}</div></div>
            : at < 4 ? row(`2${sup(at === 2 ? Eb : s.E)}`, result, 0, true)
              : <div className="num-line" data-last data-done><span>{s.out ? `2${sup(s.out.E)}` : ''}</span><div>{[...' ' + bitsOf(s.out?.frac ?? 0, 5) + '   '].map((c, i) => <b key={i} data-one={c === '1' || undefined} data-point={i === 1 || undefined}>{c.trim()}</b>)}</div></div>}
        </div>
        <div className="chip-tries">
          <button type="button" onClick={() => change({ minus: !p.minus })}>{p.minus ? 'Add instead' : 'Subtract instead'}</button>
          <button type="button" onClick={() => { const next = PAIRS[(PAIRS.indexOf(p) + 1) % PAIRS.length]; setTouched(true); setP(next); setAt(0) }}>Another pair</button>
          <button type="button" disabled={at === 4} onClick={() => { setTouched(true); setAt(at + 1) }}>Next step</button>
        </div>
      </div>
    </Shell>
  )
}
