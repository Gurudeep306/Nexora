/* Codes that work: a word that finds its own wrong bit, decimal digits in a 4-bit adder, and a product from one subtraction and one addition. */
import { useState } from 'react'
import { Bits, flipAt, from } from './bits.tsx'
import { AHEAD, CHECKS, bitsOf, booth, columnsOf, covers, digits, fails, hamming, onDisc, product, reading, recoded, seen, show, syndrome, type Code, type NumberSpec } from './numbers.ts'
import { Seg, Shell, usePlay } from './shell.tsx'

const arc = (a: number, b: number, r: number, w: number) => {
  const at = (t: number, q: number) => { const x = (t / 16) * 2 * Math.PI - Math.PI / 2; return `${(170 + q * Math.cos(x)).toFixed(2)} ${(170 + q * Math.sin(x)).toFixed(2)}` }
  return `M${at(a, r)}A${r} ${r} 0 0 1 ${at(b, r)}L${at(b, r - w)}A${r - w} ${r - w} 0 0 0 ${at(a, r - w)}Z`
}
export function DiscView({ spec }: { spec: NumberSpec }) {
  const [touched, setTouched] = useState(false)
  const [how, setHow] = useState<'binary' | 'gray'>(() => from(spec, 'code', 'binary') as 'binary')
  const [turn, setTurn] = useState(() => from(spec, 'turn', 7.7))
  const now = seen(turn, how)
  const true_ = Math.floor(turn) % 16
  const edge = turn % 1 > 1 - Math.max(...AHEAD) - 1e-9
  const next = (true_ + 1) % 16
  const box = usePlay(touched, 260, () => { const t = turn + 0.1; if (t >= 16) { setTurn(0); setHow(how === 'gray' ? 'binary' : 'gray') } else setTurn(Number(t.toFixed(2))) })
  const changes = [...onDisc(true_, how)].filter((b, i) => b !== onDisc(next, how)[i]).length
  const says = !edge ? { title: `All four eyes look at sector ${true_}.`, text: 'In the middle of a sector both codes read right. Turn on to the next border.' }
    : how === 'gray' ? { title: `Border ${true_} to ${next}: one ring changes.`, text: `The reading is ${now.sector}, one of the two neighbours. A half-finished change cannot give anything else.` }
      : now.far > 1 ? { title: `Between ${true_} and ${next} the disc reads ${now.sector}.`, text: `${changes} rings change at this border, and some eyes already see the new sector while others do not.` }
        : { title: `Border ${true_} to ${next}: ${changes === 1 ? 'one ring changes' : `${changes} rings change`}.`, text: changes === 1 ? 'With one change, the reading is one of the two neighbours.' : `Here the reading is ${now.sector}. Turn a little further: the eyes do not change together.` }
  const [R, W] = [150, 27]
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says} facts={<><span>true sector {true_}</span><span data-good={now.far < 2 || undefined}>read as {now.sector}</span></>}
      top={<Seg label="Code on the disc" all={[{ id: 'binary' as const, name: 'Plain binary' }, { id: 'gray' as const, name: 'Gray code' }]} now={how} onPick={(v) => { setTouched(true); setHow(v) }} />}>
      <div className="chip-desk chip-two num" ref={box} data-zoom-skip>
        <svg className="num-dial" viewBox="0 0 340 340" role="img" aria-label={`The disc, turned to sector ${true_}, read as ${now.sector}`}>
          <circle cx="170" cy="170" r="158" className="num-plate" />
          <g transform={`rotate(${-turn * 22.5} 170 170)`}>
            {Array.from({ length: 16 }, (_, s) => [...onDisc(s, how)].map((b, i) => <path key={`${s}-${i}`} d={arc(s, s + 1, 52 + W * (i + 1), W - 2)} className="num-ringbit" data-one={b === '1' || undefined} />))}
          </g>
          {AHEAD.map((a, i) => { const t = (a / 16) * 2 * Math.PI - Math.PI / 2, r = 52 + W * (i + 1) - W / 2; return <circle key={i} cx={170 + r * Math.cos(t)} cy={170 + r * Math.sin(t)} r="5.5" className="num-eye" data-one={now.bits[i] === '1' || undefined} /> })}
          <path d={`M170 ${170 - R - 6}V6`} className="num-mark" />
          <text x="170" y="164" className="num-mid" data-bad={now.far > 1 || undefined}>{now.sector}</text><text x="170" y="192" className="num-mid-small">{now.bits}</text>
        </svg>
        <div className="num-side">
          <div className="num-reads num-plain">
            <div><span>true sector</span> <b>{true_}</b></div>
            <div><span>on the disc</span> <b>{onDisc(true_, how)}</b></div>
            <div data-bad={now.far > 1 || undefined}><span>the eyes see</span> <b>{now.bits}</b></div>
            <div data-bad={now.far > 1 || undefined}><span>read as</span> <b>{now.sector}</b></div>
          </div>
          <label className="num-slide"><span>Turn</span><input type="range" min="0" max="15.9" step="0.1" value={turn} onChange={(e) => { setTouched(true); setTurn(Number(e.target.value)) }} /><output>{turn.toFixed(1)}</output></label>
        </div>
      </div>
    </Shell>
  )
}

export function HammingView({ spec }: { spec: NumberSpec }) {
  const [touched, setTouched] = useState(false)
  const [data, setData] = useState(() => from(spec, 'data', '1011'))
  const [hit, setHit] = useState<number[]>([])
  const sent = hamming(data)
  const word = [...sent].map((b, i) => (hit.includes(i + 1) ? (b === '1' ? '0' : '1') : b)).join('')
  const s = syndrome(word)
  const bad = CHECKS.filter((c) => fails(word, c))
  const box = usePlay(touched, 2300, () => setHit(hit.length ? (hit[0] === 7 ? [] : [hit[0] + 1]) : [1]))
  const toggle = (p: number) => { setTouched(true); setHit(hit.includes(p) ? hit.filter((x) => x !== p) : [...hit, p]) }
  const list = bad.length === 1 ? `check ${bad[0]} fails` : bad.length === 2 ? `checks ${bad[1]} and ${bad[0]} fail` : 'all three checks fail'
  const says = !hit.length ? { title: 'Every check has an even number of 1s.', text: 'So the word is taken as good. Tap any arrived bit to spoil it on the way.' }
    : hit.length === 1 ? { title: `${list[0].toUpperCase() + list.slice(1)}: ${bad.length > 1 ? `${[...bad].reverse().join(' + ')} = ${s}` : `the sum is ${s}`}.`, text: `Bit ${s} is the only one that sits in exactly ${bad.length === 1 ? 'this check' : 'these checks'}, so it is the wrong one. Flip it back.` }
      : s === 0 ? { title: `${hit.length} wrong bits, and no check fails.`, text: 'The word has become another good word. This code cannot see it.' }
        : hit.length === 2 ? { title: `Two wrong bits: the checks point at bit ${s}.`, text: `But bit ${s} was right. This code repairs one wrong bit, not two.` }
          : { title: `${hit.length} wrong bits: the checks point at bit ${s}.`, text: hit.includes(s) ? 'Flipping it back still leaves the others wrong.' : 'But that bit was right. This code repairs one wrong bit only.' }
  const all = [1, 2, 3, 4, 5, 6, 7]
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says} facts={<><span>4 data bits, 3 check bits</span><span data-good={s === 0 && !hit.length || undefined}>{s ? `Points at bit ${s}` : 'Points at nothing'}</span></>}>
      <div className="chip-desk num" ref={box} data-zoom-skip>
        <div className="num-row"><span className="num-soft">data</span><Bits bits={data} label="Data bits" onTap={(i) => { setTouched(true); setData(flipAt(data, i)) }} name={(i) => `data bit for place ${[3, 5, 6, 7][i]}`} /></div>
        <div className="num-check">
          <span>bit</span>{all.map((p) => <i key={p} data-aim={p === s || undefined}>{p}</i>)}<span />
          <span>sent</span>{all.map((p) => <b key={p} data-check={CHECKS.includes(p) || undefined}>{sent[p - 1]}</b>)}<span />
          <span>arrived</span>{all.map((p) => <button key={p} type="button" aria-pressed={hit.includes(p)} data-aim={p === s || undefined} onClick={() => toggle(p)}><span className="sr-only">arrived bit {p} is </span>{word[p - 1]}</button>)}<span />
          {CHECKS.map((c) => { const no = fails(word, c); return [
            <span key={`n${c}`} data-bad={no || undefined}>check {c}</span>,
            ...all.map((p) => <u key={`${c}-${p}`} data-in={covers(c).includes(p) || undefined} data-bad={(no && covers(c).includes(p)) || undefined}>{covers(c).includes(p) ? word[p - 1] : ''}</u>),
            <em key={`r${c}`} data-bad={no || undefined}>{no ? 'odd' : 'even'}</em>] })}
        </div>
        <div className="chip-tries"><button type="button" disabled={!s} onClick={() => { setTouched(true); setHit(hit.includes(s) ? hit.filter((x) => x !== s) : [...hit, s]) }}>Flip bit {s || '…'} back</button><button type="button" disabled={!hit.length} onClick={() => { setTouched(true); setHit([]) }}>Send again</button></div>
      </div>
    </Shell>
  )
}

export function DigitsView({ spec }: { spec: NumberSpec }) {
  const [touched, setTouched] = useState(false)
  const [code, setCode] = useState<Code>(() => from(spec, 'code', 'bcd') as Code)
  const [x, setX] = useState(() => from(spec, 'x', 278))
  const [y, setY] = useState(() => from(spec, 'y', 159))
  const [at, setAt] = useState(0)
  const n = 3
  const cols = columnsOf(x, y, n, code)
  const done = Math.min(at, n)
  const box = usePlay(touched, 2300, () => { if (at < n) setAt(at + 1); else { setAt(0); setCode(code === 'bcd' ? 'xs3' : 'bcd') } })
  const now = at > 0 ? cols[Math.min(at, n) - 1] : null
  const place = ['ones', 'tens', 'hundreds'][done - 1]
  const c4 = (d: number) => bitsOf(code === 'bcd' ? d : d + 3, 4)
  const says = !now ? { title: `${x} + ${y}, one digit at a time.`, text: code === 'bcd' ? 'Every digit has its own 4 bits. A plain 4-bit adder takes the ones first.' : 'In excess-3 every digit is stored as itself plus 3. A plain 4-bit adder takes the ones first.' }
    : code === 'bcd' ? now.fix ? { title: `The ${place}: ${now.a} + ${now.b}${now.carry ? ' + 1' : ''} = ${now.a + now.b + now.carry}, more than 9.`, text: `Four bits count to 15, digits only to 9. Adding 6 skips the six patterns that are no digit and sends a carry on.` } : { title: `The ${place}: ${now.a} + ${now.b}${now.carry ? ' + 1' : ''} = ${now.a + now.b + now.carry}, a digit.`, text: 'It is 9 or less, so nothing has to be put right.' }
      : now.fix > 0 ? { title: `The ${place} gave a carry: add 3.`, text: 'The two extra 3s went out with the carry, so one 3 has to come back.' } : { title: `The ${place} gave no carry: take 3 away.`, text: 'Both digits brought an extra 3, and only one of them may stay.' }
  const turn = (which: 'x' | 'y', i: number) => {
    setTouched(true); setAt(0)
    const w = 10 ** i
    const next = (v: number) => (Math.floor(v / w) % 10 === 9 ? v - 9 * w : v + w)
    if (which === 'x') setX(next(x)); else setY(next(y))
  }
  const [dx, dy] = [digits(x, 10, n), digits(y, 10, n)]
  const front = done === n ? cols[n - 1].out : 0
  const answer = cols.slice(0, done).reduce((s, c, i) => s + c.digit * 10 ** i, front * 10 ** n)
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says} facts={<><span>{x} + {y}</span><span data-good={done === n || undefined}>{done === n ? `= ${answer}` : `${n - done} ${n - done === 1 ? 'digit' : 'digits'} to go`}</span></>}
      top={<Seg label="Code" all={[{ id: 'bcd' as Code, name: 'BCD' }, { id: 'xs3' as Code, name: 'Excess-3' }]} now={code} onPick={(v) => { setTouched(true); setCode(v); setAt(0) }} />}>
      <div className="chip-desk num" ref={box} data-zoom-skip>
        <div className="num-columns">
          {[2, 1, 0].map((i) => { const c = cols[i], on = i < done, me = i === done - 1; return (
            <div key={i} className="num-column" data-now={me || undefined}>
              <div className="num-carry" data-one={(on && c.carry > 0) || undefined}>{on ? `carry in ${c.carry}` : ''}</div>
              <button type="button" onClick={() => turn('x', i)}><span className="sr-only">First number, {['ones', 'tens', 'hundreds'][i]}: </span><b>{dx[n - 1 - i]}</b> <span>{c4(dx[n - 1 - i])}</span></button>
              <button type="button" onClick={() => turn('y', i)}><span className="sr-only">Second number, {['ones', 'tens', 'hundreds'][i]}: </span><b>{dy[n - 1 - i]}</b> <span>{c4(dy[n - 1 - i])}</span></button>
              <div className="num-out"><i>{on && c.out ? '1' : ''}</i> <span>{on ? bitsOf(c.sum, 4) : ''}</span></div>
              <div className="num-fix" data-one={(on && c.fix !== 0) || undefined}><i>{on ? (c.fix > 0 ? '+' : c.fix < 0 ? '−' : '') : ''}</i> <span>{on ? (c.fix ? bitsOf(Math.abs(c.fix), 4) : 'fits') : ''}</span></div>
              <div className="num-digit"><b>{on ? c.digit : ''}</b> <span>{on ? bitsOf(c.code, 4) : ''}</span></div>
            </div>) })}
        </div>
        <div className="num-total"><span className="num-soft">{x} + {y} =</span> {done === n ? answer : '…'}</div>
        <div className="chip-tries"><button type="button" disabled={!at} onClick={() => { setTouched(true); setAt(0) }}>Start again</button><button type="button" disabled={at >= n} onClick={() => { setTouched(true); setAt(at + 1) }}>Next digit</button></div>
      </div>
    </Shell>
  )
}

export function BoothView({ spec }: { spec: NumberSpec }) {
  const [touched, setTouched] = useState(false)
  const [m, setM] = useState(() => from(spec, 'm', '00101'))
  const [q, setQ] = useState(() => from(spec, 'q', '01110'))
  const [at, setAt] = useState(0)
  const n = q.length
  const rounds = booth(m, q)
  const [M, Q] = [reading(m, 'twos'), reading(q, 'twos')]
  const d = recoded(q)
  const box = usePlay(touched, 2100, () => { if (at < n) setAt(at + 1); else { setAt(0); setQ(q === '01110' ? '11101' : q === '11101' ? '01010' : '01110') } })
  const r = at ? rounds[at - 1] : null
  const pair = r && (r.op < 0 ? '10' : r.op > 0 ? '01' : `${q[n - at]}${q[n - at]}`)
  const terms = d.map((x, i) => ({ x, w: 2 ** (n - 1 - i) })).filter((t) => t.x)
  const sum = terms.map((t, i) => `${t.x > 0 ? (i ? ' + ' : '') : i ? ' − ' : '−'}${t.w}`).join('') || '0'
  const says = !r ? { title: `${show(Q)} = ${sum}.`, text: terms.length ? `Each run of 1s costs one subtraction where it begins, from the right, and one addition just after it ends. Here: ${terms.length} instead of ${[...q].filter((b) => b === '1').length}.` : 'There is no run of 1s, so there is nothing to add.' }
    : at === n ? { title: `After ${n} rounds A and Q hold ${show(product(r))}.`, text: `${show(M)} × ${show(Q)} = ${show(M * Q)}. No step asked whether a number was negative.` }
      : { title: `Round ${at}: the pair is ${pair}. ${r.op < 0 ? 'Subtract M.' : r.op > 0 ? 'Add M.' : 'Only shift.'}`, text: `${r.op < 0 ? 'A run of 1s begins here.' : r.op > 0 ? 'The run ended one place before.' : pair === '11' ? 'We are inside a run.' : 'We are between runs.'} Then everything moves one place right, and the sign bit is copied.` }
  const set = (which: 'm' | 'q', b: string) => { setTouched(true); setAt(0); if (which === 'm') setM(b); else setQ(b) }
  const A0 = '0'.repeat(n + 1)
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says} facts={<><span>{show(M)} × {show(Q)}</span><span>{terms.length} {terms.length === 1 ? 'addition or subtraction' : 'additions and subtractions'}</span><span data-good={at === n || undefined}>{at === n ? `= ${show(M * Q)}` : `round ${at} of ${n}`}</span></>}>
      <div className="chip-desk num" ref={box} data-zoom-skip>
        <div className="num-factors">
          <div className="num-row"><span className="num-soft">M</span><Bits bits={m} label="Multiplicand M" onTap={(i) => set('m', flipAt(m, i))} name={(i) => `M bit ${n - 1 - i}`} /><span className="num-equals">{show(M)}</span></div>
          <div className="num-row"><span className="num-soft">Q</span><div className="num-field"><Bits bits={q} label="Multiplier Q" onTap={(i) => set('q', flipAt(q, i))} name={(i) => `Q bit ${n - 1 - i}`} />
            <div className="num-recoded">{d.map((x, i) => <b key={i} data-sign={x || undefined}>{x > 0 ? '+1' : x < 0 ? '−1' : '0'}</b>)}</div></div><span className="num-equals">{show(Q)}</span></div>
        </div>
        <div className="chip-table num-rounds">
          <table>
            <thead><tr><th scope="col">step</th><th scope="col">A</th><th scope="col">Q</th><th scope="col">Q₋₁</th></tr></thead>
            <tbody>
              <tr data-now={!at || undefined}><td>start</td><td>{A0}</td><td>{q.slice(0, -1)}<mark>{q[n - 1]}</mark></td><td><mark>0</mark></td></tr>
              {rounds.map((x, i) => <tr key={i} data-now={i === at - 1 || undefined} data-wait={i >= at || undefined}><td>{x.op < 0 ? '−M, ' : x.op > 0 ? '+M, ' : ''}shift</td><td>{i < at ? x.a : ''}</td><td>{i < at && <>{x.q.slice(0, -1)}<mark>{x.q[n - 1]}</mark></>}</td><td>{i < at && <mark>{x.last}</mark>}</td></tr>)}
            </tbody>
          </table>
        </div>
        <div className="chip-tries"><button type="button" disabled={!at} onClick={() => { setTouched(true); setAt(0) }}>Start again</button><button type="button" disabled={at >= n} onClick={() => { setTouched(true); setAt(at + 1) }}>Next round</button></div>
      </div>
    </Shell>
  )
}
