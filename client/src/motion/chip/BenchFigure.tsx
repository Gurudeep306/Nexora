/* The figures of chapter 7 (docs/ui/chip-figures.md): inside a memory chip, chips joined, voltages turned into numbers, and what a wire carries. The rules are in bench.ts. */
import { useEffect, useState } from 'react'
import { CellInside } from './CellInside.tsx'
import { ADDRESS, FAMILIES, LOADS, PLANS, ROWS, VDD, blocks, cellFrames, charge, chooser, curve, dram, fanOut, gridOf, heard, hex, linesOf, margins, passed, racers, recorded, restFrame, round, sound, split, tick, turnOf, where, worst, type BenchShow, type BenchSpec, type CellAct, type CellFrame, type CellKind, type Family, type Load, type Switch } from './bench.ts'
import { Bits, flipAt, from } from './bits.tsx'
import { bitsOf, valueOf } from './numbers.ts'
import { Seg, Shell, usePlay } from './shell.tsx'

type P = { spec: BenchSpec }
const volts = (v: number) => `${round(v, 2)} V`.replace('-', '−')
const plural = (n: number, one: string, more = `${one}s`) => `${n} ${n === 1 ? one : more}`

function CellsView({ spec }: P) {
  const [touched, setTouched] = useState(false)
  const [r, setR] = useState(() => from(spec, 'rowBits', 3))
  const [a, setA] = useState(() => from(spec, 'address', 21))
  const [mem, setMem] = useState(() => Array.from({ length: 64 }, (_, i) => (i * 37 + (i >> 2) * 11) % 5 < 2 ? 1 : 0))
  const [wrote, setWrote] = useState(false)
  const [open, setOpen] = useState<CellKind | null>(() => (from(spec, 'open', '') || null) as CellKind | null)
  const [run, setRun] = useState<{ frames: CellFrame[]; at: number } | null>(null)
const ended = !run || run.at === run.frames.length - 1
  const begin = (k: CellKind, w: CellAct) => { setRun({ frames: cellFrames(k, mem[a] as 0 | 1, w), at: 0 }); if (w !== 'read') setMem(mem.map((x, i) => (i === a ? (w === 'write1' ? 1 : 0) : x))) }
  const box = usePlay(open ? touched && ended : touched, open ? 1900 : 1300, () => {
    if (!open) { setWrote(false); setA((a + 11) % 64) }
    else if (run && !ended) setRun({ ...run, at: run.at + 1 })
    else begin(open, run?.frames.length === 3 || !run ? 'read' : mem[a] ? 'write0' : 'write1')
  })
  const [rows, cols] = [2 ** r, 2 ** (ADDRESS - r)]
  const { row, col } = split(a, r)
  const bits = bitsOf(a, ADDRESS)
  const go = (v: number) => { setTouched(true); setWrote(false); setA(v) }
  const write = (v: 0 | 1) => { setTouched(true); setWrote(true); setMem(mem.map((x, i) => (i === a ? v : x))) }
  const size = Math.min(26, 260 / cols), high = Math.min(26, 230 / rows)
  const [L, T] = [38, 6]
  const W = L + cols * size + 8, H = T + rows * high + 44
  if (open) {
    const bit = mem[a] as 0 | 1
    const f = run ? run.frames[run.at] : restFrame(open, bit)
    const act = (w: CellAct) => { setTouched(true); begin(open, w) }
    const pick = (k: CellKind) => { setTouched(true); setRun(null); setOpen(k) }
    return (
      <Shell title={spec.title} hint={spec.hint} touched={touched} says={f} facts={<><span>{open === 'sram' ? '6 transistors for one bit' : '1 transistor and 1 capacitor for one bit'}</span>{run && <span>step {run.at + 1} of {run.frames.length}</span>}</>}
        top={<><button type="button" className="ben-out" onClick={() => { setTouched(true); setRun(null); setWrote(false); setOpen(null) }}>← Whole chip</button><Seg label="Kind of cell" all={[{ id: 'sram' as CellKind, name: 'SRAM cell' }, { id: 'dram' as CellKind, name: 'DRAM cell' }]} now={open} onPick={pick} /></>}>
        <div className="chip-desk num" ref={box} data-zoom-skip>
          <div className="cel-dive" key={open} style={{ transformOrigin: `${((L + (col + 0.5) * size) / W) * 100}% ${((T + (row + 0.5) * high) / H) * 100}%` }}><CellInside kind={open} f={f} /></div>
          <div className="chip-tries">
            <button type="button" disabled={!ended} onClick={() => act('read')}>Read it</button><button type="button" disabled={!ended} onClick={() => act('write0')}>Write 0</button><button type="button" disabled={!ended} onClick={() => act('write1')}>Write 1</button>
            <button type="button" disabled={ended} onClick={() => { if (run) setRun({ ...run, at: run.at + 1 }) }}>Next step</button>
          </div>
        </div>
      </Shell>
    )
  }
  const says = wrote ? { title: `Cell ${a} now holds ${mem[a]}.`, text: `The bit line was driven to ${mem[a]}, and only the cell on the raised row line in this column took it.` }
    : { title: `Row ${row}, column ${col}: the bit is ${mem[a]}.`, text: `The first ${r} address bits raise one row line. All ${cols} cells of that row speak, and the last ${ADDRESS - r} bits let one of them through.` }
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says} facts={<><span>{rows} + {cols} = {linesOf(r)} decoder lines</span><span>one decoder alone: 64</span></>}
      top={<Seg label="Shape of the array" all={[2, 3, 4].map((id) => ({ id, name: `${2 ** id} rows × ${2 ** (ADDRESS - id)}` }))} now={r} onPick={(v) => { setTouched(true); setWrote(false); setR(v) }} />}>
      <div className="chip-desk chip-two num" ref={box} data-zoom-skip>
        <svg className="ben-cells" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${rows} rows of ${cols} cells; row ${row}, column ${col} is chosen and holds ${mem[a]}`}>
          <rect x="2" y={T} width="20" height={rows * high} rx="4" className="ben-block" />
          <rect x={L} y={T + rows * high + 20} width={cols * size} height="18" rx="4" className="ben-block" />
          <path d={`M22 ${T + (row + 0.5) * high}H${L + cols * size}`} className="ben-word" />
          {Array.from({ length: cols }, (_, c) => <path key={c} d={`M${L + (c + 0.5) * size} ${T + (row + 0.5) * high}V${T + rows * high + 20}`} className="ben-line" data-one={mem[row * cols + c] === 1 || undefined} />)}
          {mem.map((v, i) => { const [y, x] = [Math.floor(i / cols), i % cols]; return <g key={i} className="ben-cell" data-one={v === 1 || undefined} data-row={y === row || undefined} data-now={i === a || undefined} onClick={() => go(i)}><rect x={L + x * size + 1.5} y={T + y * high + 1.5} width={size - 3} height={high - 3} rx="3" />{size > 15 && high > 15 && <text x={L + (x + 0.5) * size} y={T + (y + 0.5) * high}>{v}</text>}</g> })}
          <path d={`M${L + (col + 0.5) * size} ${T + rows * high + 20}v24`} className="ben-word" data-out />
        </svg>
        <div className="num-side">
          <div className="num-row"><div className="num-field"><Bits bits={bits.slice(0, r)} label="Row bits" onTap={(i) => go(valueOf(flipAt(bits, i)))} name={(i) => `row bit ${r - 1 - i}`} /><span>row {row}</span></div><div className="num-field"><Bits bits={bits.slice(r)} label="Column bits" tone="exp" onTap={(i) => go(valueOf(flipAt(bits, r + i)))} name={(i) => `column bit ${ADDRESS - r - 1 - i}`} /><span>column {col}</span></div></div>
          <div className="num-total"><span className="num-soft">address {a} holds</span> {mem[a]}</div>
          <div className="chip-tries"><button type="button" onClick={() => write(0)}>Write 0</button><button type="button" onClick={() => write(1)}>Write 1</button><button type="button" className="ben-in" onClick={() => { setTouched(true); setWrote(false); setRun(null); setOpen('sram') }}>Open this cell</button></div>
        </div>
      </div>
    </Shell>
  )
}

function LeakView({ spec }: P) {
  const [touched, setTouched] = useState(false)
  const [halt, setHalt] = useState(false)
  const [period, setPeriod] = useState<number>(() => from(spec, 'period', 64))
  const [s, setS] = useState(dram)
  const step = () => setS((x) => tick(x, period || null))
  const box = usePlay(halt, 320, step)
  const turn = period ? turnOf(s.t, period) : null
  const low = Math.min(...s.at.map((_, i) => charge(s, i)))
  const weak = s.bits.filter((r, i) => charge(s, i) < 0.5 && r.some(Boolean)).length
  const says = s.lost ? { title: `${plural(s.lost, 'bit')} lost.`, text: 'A refresh reads a cell and writes back what it read. It came too late, read 0 and wrote 0. The 1 is gone for good.' }
    : weak ? { title: `${plural(weak, 'row')} can no longer be read right.`, text: period ? 'Their turn to be refreshed comes too late.' : 'Nobody refills the cells. A cell under the mark reads as 0.' }
      : period ? { title: `Every ${period} ms each row has its turn.`, text: `That is one row every ${period / ROWS} ms. All cells of the row are read and filled up again at once.` }
        : { title: 'The charge drains away.', text: 'There is no refresh now. After 80 ms the first 1s can no longer be told from 0s.' }
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says} facts={<><span>{s.t} ms</span><span>lowest charge {Math.round(low * 100)}%</span><span data-good={!s.lost || undefined}>{s.lost} lost</span></>}
      top={<Seg label="Refresh" all={[{ id: 32, name: 'Every 32 ms' }, { id: 64, name: 'Every 64 ms' }, { id: 96, name: 'Every 96 ms' }, { id: 0, name: 'Never' }]} now={period} onPick={(v) => { setTouched(true); setPeriod(v); setS(dram()); setHalt(false) }} />}>
      <div className="chip-desk num" ref={box} data-zoom-skip>
        <div className="ben-dram">
          {s.bits.map((row, i) => (
            <div key={i} className="ben-dramrow" data-now={turn === i || undefined}>
              <span>row {i}</span>
              {row.map((on, k) => <i key={k} role="img" aria-label={on ? `${Math.round(charge(s, i) * 100)}% full` : 'empty'} data-weak={(on && charge(s, i) < 0.5) || undefined}><b style={{ height: `${on ? charge(s, i) * 100 : 0}%` }} /></i>)}
              <em>{turn === i ? 'refill' : ''}</em>
            </div>
          ))}
        </div>
        <div className="chip-tries">
          <button type="button" onClick={() => { setTouched(true); setHalt(!halt) }}>{halt ? 'Go on' : 'Stop the time'}</button>
          <button type="button" onClick={() => { setTouched(true); setHalt(true); step() }}>4 ms on</button>
          <button type="button" onClick={() => { setTouched(true); setS(dram()) }}>Fill all again</button>
        </div>
      </div>
    </Shell>
  )
}

function BanksView({ spec }: P) {
  const [touched, setTouched] = useState(false)
  const [k, setK] = useState(() => from(spec, 'plan', 0))
  const p = PLANS[k]
  const { rows, cols } = gridOf(p)
  const { bits, outputs } = chooser(p)
  const top = p.chipWords * outputs
  const [at, setAt] = useState(() => from(spec, 'address', 0x5a7))
  const a = at % top
  const [mem, setMem] = useState<Record<number, number>>({})
  const [word, setWord] = useState(0xc4)
  const [wrote, setWrote] = useState(false)
  const box = usePlay(touched, 1500, () => setAt((at + 0x2b1) % top))
  const { row, word: inside } = where(p, a)
  const spare = row >= rows
  const held = mem[a] ?? (a * 73 + 41) % 256
  const lines = Math.log2(p.chipWords)
  const full = bitsOf(a, lines + bits)
  const go = (v: number) => { setTouched(true); setWrote(false); setAt(v) }
  const says = spare ? { title: `Output ${row} of the decoder goes nowhere.`, text: 'No chip answers at this address. The data lines float, and a read gives rubbish.' }
    : wrote ? { title: `${hex(held, 2)} is stored in row ${row}.`, text: `Every chip heard “write”, but only the chosen row took the word${cols > 1 ? ', half of it in each chip' : ''}.` }
      : bits ? { title: `The ${bits} high bits choose row ${row}.`, text: `The ${lines} low bits go to every chip and mean word ${hex(inside, 3)} there. All other rows leave the data lines alone.` }
        : { title: 'Both chips answer every time.', text: 'One holds the left half of each word, the other the right half. There is nothing to choose, so there is no decoder.' }
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says} facts={<><span>{plural(rows * cols, 'chip')}</span><span>{bits ? `${bits} : ${outputs} decoder` : 'no decoder'}</span><span>{lines + bits} address lines</span></>}
      top={<Seg label="Memory" all={PLANS.map((x, id) => ({ id, name: x.name }))} now={k} onPick={(v) => { setTouched(true); setWrote(false); setMem({}); setK(v) }} />}>
      <div className="chip-desk num" ref={box} data-zoom-skip>
        <div className="ben-address">{bits > 0 && <><b data-tone="part">{full.slice(0, bits)}</b> </>}<b data-tone="exp">{full.slice(bits)}</b><span className="num-soft">address {hex(a, 3)}</span></div>
        <div className="ben-banks">
          {Array.from({ length: outputs }, (_, r) => (
            <div key={r} className="ben-bank" data-on={r === row || undefined} data-spare={r >= rows || undefined}>
              <span className="ben-select">{bits ? bitsOf(r, bits) : 'on'}</span>
              <div style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
                {Array.from({ length: cols }, (_, c) => <div key={c} className="ben-chip">{r >= rows ? <span>no chip</span> : <><span>{hex(r * p.chipWords, 3)} to {hex((r + 1) * p.chipWords - 1, 3)}</span><b>{r === row ? (cols > 1 ? hex(c ? held % 16 : held >> 4, 1) : hex(held, 2)) : 'Z'}</b></>}</div>)}
              </div>
            </div>
          ))}
        </div>
        <div className="ben-bus"><span className="num-soft">data lines</span> <b>{spare ? '??' : hex(held, 2)}</b></div>
        <label className="num-slide"><span>Address</span><input type="range" min="0" max={top - 1} value={a} onChange={(e) => go(Number(e.target.value))} /><output>{hex(a, 3)}</output></label>
        <div className="chip-tries">
          {bits > 0 && <button type="button" onClick={() => go((a + p.chipWords) % top)}>Same word, next row</button>}
          <button type="button" disabled={spare} onClick={() => { setTouched(true); setWrote(true); setMem({ ...mem, [a]: word }); setWord((word * 5 + 57) % 256) }}>Write {hex(word, 2)} here</button>
        </div>
      </div>
    </Shell>
  )
}

function MapView({ spec }: P) {
  const [touched, setTouched] = useState(false)
  const [want, setWant] = useState(() => from(spec, 'want', '1---'))
  const TRY = ['1000', '100-', '10--', '1---']
  const box = usePlay(touched, 2000, () => setWant(TRY[(TRY.indexOf(want) + 1) % TRY.length]))
  const on = blocks(want)
  const free = [...want].filter((c) => c === '-').length
  const next: Record<string, string> = { '1': '0', '0': '-', '-': '1' }
  const says = free === 0 ? { title: 'Every address bit is looked at: one place.', text: `The chip answers only from ${hex(on[0], 1)}000 to ${hex(on[0], 1)}FFF. Each word has exactly one address.` }
    : { title: `${plural(free, 'bit')} ignored: the chip shows up ${on.length} times.`, text: `Its first word answers at ${on.slice(0, 3).map((b) => `${hex(b, 1)}000`).join(', ')}${on.length > 3 ? ' and so on' : ''}. It is always the same cell.` }
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says} facts={<><span>one chip of 4K words</span><span data-good={on.length === 1 || undefined}>{plural(on.length, 'address', 'addresses')} for each word</span></>}>
      <div className="chip-desk num" ref={box} data-zoom-skip>
        <div className="ben-want" role="group" aria-label="What the chip select wants on each high address bit">
          {[...want].map((c, i) => <button key={i} type="button" data-value={c} onClick={() => { setTouched(true); setWant(want.slice(0, i) + next[c] + want.slice(i + 1)) }}><span>A{15 - i}</span> <b>{c === '-' ? 'any' : c}</b></button>)}
          <span className="ben-low">A11 to A0<br />go into the chip</span>
        </div>
        <div className="ben-map">{Array.from({ length: 16 }, (_, b) => <div key={b} data-on={on.includes(b) || undefined}><span>{hex(b, 1)}000</span><b>{on.includes(b) ? 'chip' : ''}</b></div>)}</div>
        <div className="chip-tries">{TRY.map((t) => <button key={t} type="button" aria-pressed={t === want} onClick={() => { setTouched(true); setWant(t) }}>{4 - [...t].filter((c) => c === '-').length === 1 ? 'Only A15' : `${4 - [...t].filter((c) => c === '-').length} bits`}</button>)}</div>
      </div>
    </Shell>
  )
}

function RaceView({ spec }: P) {
  const [touched, setTouched] = useState(false)
  const [v, setV] = useState(() => from(spec, 'volts', 11.3))
  const [clock, setClock] = useState(0)
  const x = racers(v, clock)
  const all = clock >= 1 && x.sar.done && x.counter.done
  const box = usePlay(touched, 900, () => { if (all) { setClock(0); setV(v === 11.3 ? 2.6 : v === 2.6 ? 6.8 : 11.3) } else setClock(clock + 1) })
  const y = (u: number) => 236 - u * 13.6
  const last = x.sar.tries.at(-1)
  const says = clock === 0 ? { title: `${v} V waits at three converters.`, text: 'Each has 16 steps of 1 V. Press “Next clock” and watch who answers first.' }
    : clock === 1 ? { title: 'The flash converter is done.', text: `Its 15 comparators all looked at once, and ${x.flash.guards.filter(Boolean).length} of them say “the input is above me”.` }
      : !x.sar.done ? { title: `At least ${last!.trial}? ${last!.keep ? 'Yes' : 'No'}.`, text: `Successive approximation has ${x.sar.hi - x.sar.lo} steps left to choose from: ${x.sar.lo} to ${x.sar.hi - 1}.` }
        : !x.counter.done ? { title: 'Successive approximation needed 4 clocks.', text: `It always does, for any input. The counter still climbs: ${x.counter.at} so far.` }
          : { title: `All three say ${x.answer}.`, text: `Flash took 1 clock with 15 comparators, successive approximation 4 with one, the counter ${x.counter.clocks} with one.` }
  const lane = (cx: number, name: string, code: number | null, inside: React.ReactNode) => (
    <g key={name}>
      <rect x={cx - 34} y={y(16)} width="68" height={y(0) - y(16)} className="ben-lane" />
      {Array.from({ length: 17 }, (_, i) => <path key={i} d={`M${cx - 34} ${y(i)}h${i % 4 ? 8 : 14}`} className="ben-rung" />)}
      {inside}
      <text x={cx} y="254">{name}</text><text x={cx} y="276" className="ben-code" data-done={code !== null || undefined}>{code === null ? '…' : bitsOf(code, 4)}</text>
    </g>)
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says} facts={<><span>clock {clock}</span><span>input {v} V</span></>}>
      <div className="chip-desk chip-two num" ref={box} data-zoom-skip>
        <svg className="ben-race" viewBox="0 0 320 284" role="img" aria-label={`After ${clock} clocks`}>
          {lane(78, 'Flash', x.flash.code, clock ? x.flash.guards.map((g, i) => <circle key={i} cx="84" cy={y(i + 1)} r="4.6" className="ben-guard" data-one={g || undefined} />) : null)}
          {lane(172, 'Halving', x.sar.code, <>{clock > 0 && <rect x="152" y={y(x.sar.hi)} width="54" height={y(x.sar.lo) - y(x.sar.hi)} className="ben-range" />}{last && !x.sar.done && <path d={`M152 ${y(last.trial)}h54`} className="ben-trial" data-keep={last.keep || undefined} />}</>)}
          {lane(266, 'Counter', x.counter.code, <rect x="246" y={y(x.counter.at)} width="54" height={y(0) - y(x.counter.at)} className="ben-climb" />)}
          <path d={`M38 ${y(v)}H306`} className="ben-input" />
          {[0, 4, 8, 12, 16].map((u) => <text key={u} x="30" y={y(u) + 4} className="ben-scale">{u}</text>)}
        </svg>
        <div className="num-side">
          <label className="num-slide ben-wide"><span>Input</span><input type="range" min="0" max="15.9" step="0.1" value={v} onChange={(e) => { setTouched(true); setV(Number(e.target.value)); setClock(0) }} /><output>{v} V</output></label>
          <div className="num-reads num-plain"><div><span>Flash</span> <b>1 clock</b></div><div><span>Halving</span> <b>4 clocks</b></div><div><span>Counter</span> <b>{plural(x.counter.clocks, 'clock')}</b></div></div>
          <div className="chip-tries"><button type="button" disabled={!clock} onClick={() => { setTouched(true); setClock(0) }}>Start again</button><button type="button" disabled={all} onClick={() => { setTouched(true); setClock(clock + 1) }}>Next clock</button></div>
        </div>
      </div>
    </Shell>
  )
}

function WaveView({ spec }: P) {
  const [touched, setTouched] = useState(false)
  const [bits, setBits] = useState(() => from(spec, 'bits', 3))
  const [n, setN] = useState(() => from(spec, 'samples', 16))
  const box = usePlay(touched, 1300, () => setBits(bits === 6 ? 1 : bits + 1))
  const r = recorded(bits, n)
  const [W, H] = [useWide(box), 210]
  const X = (t: number) => 10 + t * (W - 20), Y = (v: number) => H - 14 - v * (H - 28)
  const steps = r.codes.map((c, i) => `${i ? 'L' : 'M'}${X(i / n).toFixed(1)} ${Y(c / 2 ** bits).toFixed(1)}H${X((i + 1) / n).toFixed(1)}`).join('')
  const line = Array.from({ length: 161 }, (_, i) => `${i ? 'L' : 'M'}${X(i / 160).toFixed(1)} ${Y(sound(i / 160)).toFixed(1)}`).join('')
  const says = n < 7 ? { title: `${n} measurements in one swing.`, text: 'Everything that happens between two of them is lost. More bits cannot bring it back.' }
    : bits < 3 ? { title: `${2 ** bits} heights for a whole swing.`, text: 'However often it is measured, the copy can stand only on these heights.' }
      : { title: `${2 ** bits} heights, ${n} measurements.`, text: `At the moment of measuring, the error is never more than half a step. Between two measurements the copy simply waits.` }
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says} facts={<><span>{plural(bits, 'bit')} × {n} = {bits * n} bits for one swing</span><span>error when measured: up to {round(r.worst * 100, 1)}%</span><span>at any time: up to {round(r.far * 100, 1)}%</span></>}>
      <div className="chip-desk num" ref={box} data-zoom-skip>
        <svg className="ben-wave" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`A swing copied with ${bits} bits and ${n} measurements`}>
          {bits < 6 && Array.from({ length: 2 ** bits }, (_, i) => <path key={i} d={`M10 ${Y(i / 2 ** bits)}H${W - 10}`} className="ben-grid" />)}
          <path d={line} className="ben-real" /><path d={steps} className="ben-copy" />
          {n <= 32 && r.codes.map((_, i) => <circle key={i} cx={X(i / n)} cy={Y(sound(i / n))} r="4" className="ben-dot" />)}
        </svg>
        <div className="ben-key"><span data-real>the voltage</span><span data-copy>the copy from the numbers</span></div>
        <div className="edg-slides">
          <label className="edg-slide">Bits<input type="range" min="1" max="6" value={bits} onChange={(e) => { setTouched(true); setBits(Number(e.target.value)) }} /><output>{bits}</output></label>
          <label className="edg-slide">Samples<input type="range" min="4" max="64" step="4" value={n} onChange={(e) => { setTouched(true); setN(Number(e.target.value)) }} /><output>{n}</output></label>
        </div>
        <div className="ben-gap" />
      </div>
    </Shell>
  )
}

/** The width of the drawing inside the desk, so that letters and dots keep their shape. */
function useWide(box: React.RefObject<HTMLDivElement | null>) {
  const [w, setW] = useState(640)
  useEffect(() => { const see = new ResizeObserver(([e]) => setW(Math.max(200, Math.round(e.contentRect.width)))); see.observe(box.current!); return () => see.disconnect() }, [box])
  return w
}

const NAMES: Record<Switch, string> = { n: 'NMOS', p: 'PMOS', tg: 'Both side by side' }
function PassView({ spec }: P) {
  const [touched, setTouched] = useState(false)
  const [kind, setKind] = useState<Switch>(() => from(spec, 'switch', 'n') as Switch)
  const [bit, setBit] = useState<0 | 1>(() => from(spec, 'bit', 1) as 0 | 1)
  const [n, setN] = useState(1)
  const [asked, setDrives] = useState(false)
  const all: [Switch, 0 | 1][] = [['n', 1], ['n', 0], ['p', 0], ['p', 1], ['tg', 1], ['tg', 0]]
  const box = usePlay(touched, 2200, () => { const i = all.findIndex(([k, b]) => k === kind && b === bit); const [k, b] = all[(i + 1) % all.length]; setKind(k); setBit(b) })
  // A clean 0 (or 1) would keep the next transistor shut, so only the weak levels can be passed on as an opening voltage.
  const weak = passed(kind, bit) !== (bit ? VDD : 0)
  const drives = asked && weak
  const end = passed(kind, bit, n, drives)
  const good = end === (bit ? VDD : 0)
  const c = curve(kind, bit)
  const [W, H] = [300, 170]
  const Y = (v: number) => H - 24 - (v / VDD) * (H - 40)
  const X = (i: number) => 34 + (i / (c.length - 1)) * (W - 44)
  const says = good ? { title: `A clean ${bit}: ${volts(end)}.`, text: kind === 'tg' ? 'One of the two transistors always passes the bit in full, so the pair needs no luck.' : `${NAMES[kind]} is ${bit ? 'made for 1s: its gate stays far below the voltage it passes' : 'made for 0s: its gate stays far above the voltage it passes'}, so nothing stops it.` }
    : drives && n > 1 ? { title: `${volts(end)}: a loss at every stage.`, text: 'Each output opens the next transistor, and a weaker opening voltage passes even less. So this is never done without a real gate in between.' }
      : n > 1 ? { title: `${volts(end)}: the loss is paid once.`, text: 'All gates here have the full opening voltage. The second transistor passes the weakened level on as it is.' }
        : { title: `A weak ${bit}: only ${volts(end)}.`, text: `The closer the output gets, the less the transistor is open. At ${volts(end)} it shuts itself off, 0.7 V short.` }
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says} facts={<><span>input {bit ? '5 V' : '0 V'}</span><span data-good={good || undefined}>output {volts(end)}</span></>}
      top={<><Seg label="Switch" all={(Object.keys(NAMES) as Switch[]).map((id) => ({ id, name: NAMES[id] }))} now={kind} onPick={(v) => { setTouched(true); setKind(v) }} /><Seg label="Input" all={[{ id: 0, name: 'Pass a 0' }, { id: 1, name: 'Pass a 1' }]} now={bit} onPick={(v) => { setTouched(true); setBit(v as 0 | 1) }} /></>}>
      <div className="chip-desk chip-two num" ref={box} data-zoom-skip>
        <div className="ben-tanks">
          <div className="ben-tank"><i style={{ height: `${bit * 100}%` }} /><b>{bit ? '5 V' : '0 V'}</b><span>in</span></div>
          {Array.from({ length: n }, (_, i) => { const v = passed(kind, bit, i + 1, drives); return [
            <svg key={`s${i}`} viewBox="0 0 40 60" className="ben-mos" aria-hidden>{(kind === 'tg' ? ['n', 'p'] : [kind]).map((t, j, l) => { const y0 = l.length > 1 ? (j ? 46 : 16) : 32; return <g key={t} transform={`translate(0 ${y0})`}><path d="M0 0H11V-7M40 0H29V-7M9 -7H31" />{t === 'p' && <circle cx="20" cy="-13.5" r="2" />}<path d={`M12 -11H28M20 ${t === 'p' ? -15.5 : -11}V${l.length > 1 ? -17 : -24}`} /></g> })}</svg>,
            <div key={`t${i}`} className="ben-tank" data-weak={v !== (bit ? VDD : 0) || undefined}><i style={{ height: `${(v / VDD) * 100}%` }} /><b>{volts(v)}</b><span>{i === n - 1 ? 'out' : ''}</span></div>] })}
        </div>
        <div className="num-side">
          <svg className="ben-curve" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`The voltage behind the first switch moves to ${volts(passed(kind, bit))}`}>
            {[0, 5].map((v) => <g key={v}><path d={`M34 ${Y(v)}H${W - 10}`} className="ben-grid" /><text x="28" y={Y(v) + 4} className="ben-scale">{v} V</text></g>)}
            {!(passed(kind, bit) === (bit ? VDD : 0)) && <path d={`M34 ${Y(passed(kind, bit))}H${W - 10}`} className="ben-stop" />}
            <path d={c.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('')} className="ben-copy" />
            <text x={W / 2 + 12} y={H - 4}>behind the first switch, over time</text>
          </svg>
          <div className="chip-tries">
            <button type="button" aria-pressed={n === 1} onClick={() => { setTouched(true); setN(1); setDrives(false) }}>One</button>
            <button type="button" aria-pressed={n === 3 && !drives} onClick={() => { setTouched(true); setN(3); setDrives(false) }}>Three in a row</button>
            <button type="button" aria-pressed={drives} disabled={!weak} onClick={() => { setTouched(true); setN(3); setDrives(true) }}>Each opens the next</button>
          </div>
        </div>
      </div>
    </Shell>
  )
}

const SENT = '1011001'
const SHAKE = [0.9, -0.4, 0.6, -1, 0.3, -0.8, 1, -0.6, 0.1, -0.9, 0.7, -0.2]
function NoiseView({ spec }: P) {
  const [touched, setTouched] = useState(false)
  const [a, setA] = useState<Family>(() => from(spec, 'from', 'ttl') as Family)
  const [b, setB] = useState<Family>(() => from(spec, 'to', 'ttl') as Family)
  const [noise, setNoise] = useState(() => from(spec, 'noise', 0.3))
  const box = usePlay(touched, 700, () => setNoise(noise >= 1.5 ? 0 : round(noise + 0.1, 1)))
  const m = margins(a, b)
  const [F, T] = [FAMILIES[a], FAMILIES[b]]
  const got = [...SENT].map((x) => heard(worst(a, x, noise), b))
  const wrong = got.filter((g, i) => g !== SENT[i]).length
  const [W, H] = [useWide(box), 210]
  const Y = (v: number) => H - 26 - (v / 5) * (H - 44)
  const cell = (W - 52) / SENT.length
  const path = [...SENT].flatMap((x, i) => SHAKE.map((s, j) => { const v = Math.max(0, Math.min(5, (x === '1' ? F.OH : F.OL) + s * noise)); return `${i + j ? 'L' : 'M'}${(46 + i * cell + ((j + 0.5) / SHAKE.length) * cell).toFixed(1)} ${Y(v).toFixed(1)}` })).join('')
  const least = Math.min(m.high, m.low)
  const says = least < 0 ? { title: `A 1 leaves at ${volts(F.OH)}, but ${volts(T.IH)} is needed.`, text: 'Even on a silent wire this 1 may not be read. These two cannot be joined directly.' }
    : wrong ? { title: `${plural(wrong, 'bit')} no longer safe.`, text: `The noise of ${volts(noise)} is more than the margin of ${volts(least)}. A voltage between the two borders may be read as anything.` }
      : { title: 'Every bit arrives.', text: `The noise may grow to ${volts(least)} before the first one gets into the grey zone.` }
  const two = (label: string, now: Family, set: (f: Family) => void) => <Seg label={label} all={(['ttl', 'cmos'] as Family[]).map((id) => ({ id, name: `${label} ${FAMILIES[id].name}` }))} now={now} onPick={(v) => { setTouched(true); set(v) }} />
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says} facts={<><span>margin for a 1: {volts(m.high)}</span><span>margin for a 0: {volts(m.low)}</span><span data-good={!wrong || undefined}>{SENT.length - wrong} of {SENT.length} bits safe</span></>} top={<>{two('From', a, setA)}{two('to', b, setB)}</>}>
      <div className="chip-desk num" ref={box} data-zoom-skip>
        <svg className="ben-wave ben-noise" viewBox={`0 0 ${W} ${H}`} aria-hidden>
          {[0, 1, 2, 3, 4, 5].map((v) => <text key={v} x="38" y={Y(v) + 4} className="ben-scale">{v} V</text>)}
          <rect x="46" y={Y(5)} width={W - 52} height={Y(T.IH) - Y(5)} className="ben-one" /><rect x="46" y={Y(T.IL)} width={W - 52} height={Y(0) - Y(T.IL)} className="ben-zero" /><rect x="46" y={Y(T.IH)} width={W - 52} height={Y(T.IL) - Y(T.IH)} className="ben-none" />
          <path d={path} className="ben-copy" />
        </svg>
        <div className="ben-got" aria-label="What is read">{got.map((g, i) => <div key={i} data-bad={g !== SENT[i] || undefined}><span><i>sent</i> {SENT[i]}</span><b>{g}</b></div>)}</div>
        <div className="ben-key"><span data-one>read as 1: from {volts(T.IH)}</span><span data-none>no promise</span><span data-zero>read as 0: up to {volts(T.IL)}</span></div>
        <label className="num-slide ben-wide"><span>Noise</span><input type="range" min="0" max="2" step="0.1" value={noise} onChange={(e) => { setTouched(true); setNoise(Number(e.target.value)) }} /><output>{noise} V</output></label>
      </div>
    </Shell>
  )
}

function LoadsView({ spec }: P) {
  const [touched, setTouched] = useState(false)
  const [a, setA] = useState<Load>(() => from(spec, 'from', 'std') as Load)
  const [b, setB] = useState<Load>(() => from(spec, 'to', 'std') as Load)
  const [n, setN] = useState(() => from(spec, 'inputs', 6))
  const MOST = 24
  const box = usePlay(touched, 600, () => setN(n >= 14 ? 1 : n + 1))
  const f = fanOut(a, b)
  const [F, T] = [LOADS[a], LOADS[b]]
  const most = Math.min(f.low, f.high)
  const over = n > most
  const mA = (u: number) => (u >= 1000 ? `${round(u / 1000, 1)} mA` : `${u} µA`)
  const says = over ? { title: `${n} inputs are too many.`, text: `${n > f.low ? `For a 0 the output would have to take in ${mA(n * T.IL)}, but it promises only ${mA(F.OL)}.` : `For a 1 the output would have to give ${mA(n * T.IH)}, but it promises only ${mA(F.OH)}.`} The voltage leaves its safe range.` }
    : n === most ? { title: `${n} inputs: exactly the fan-out.`, text: f.low < f.high ? 'The 0 is the limit here. For a 1 there would be room for more.' : f.low === f.high ? 'Both currents are used up at the same number.' : 'The 1 is the limit here.' }
      : { title: `${plural(n, 'input')}: no trouble.`, text: `Each takes ${mA(T.IL)} for a 0 and ${mA(T.IH)} for a 1. The output can serve ${most} of them.` }
  const bar = (name: string, used: number, can: number) => <div className="ben-current"><span>{name}</span><div><i data-over={used > can || undefined} style={{ width: `${Math.min(100, (used / can) * 100)}%` }} /></div><b>{mA(used)} of {mA(can)}</b></div>
  const two = (label: string, now: Load, set: (f: Load) => void) => <Seg label={label} all={(['std', 'ls'] as Load[]).map((id) => ({ id, name: `${label} ${LOADS[id].name}` }))} now={now} onPick={(v) => { setTouched(true); set(v) }} />
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says} facts={<><span>for a 0: {f.low}</span><span>for a 1: {f.high}</span><span data-good={!over || undefined}>fan-out {most}</span></>} top={<>{two('From', a, setA)}{two('to', b, setB)}</>}>
      <div className="chip-desk num" ref={box} data-zoom-skip>
        <div className="ben-loads" aria-hidden>{Array.from({ length: MOST }, (_, i) => <svg key={i} viewBox="0 0 34 26" data-on={i < n || undefined} data-over={(i < n && i >= most) || undefined}><path d="M2 13H8M8 4L24 13L8 22Z" /><circle cx="27" cy="13" r="2.6" /></svg>)}</div>
        {bar('0 on the wire', n * T.IL, F.OL)}
        {bar('1 on the wire', n * T.IH, F.OH)}
        <label className="num-slide"><span>Inputs</span><input type="range" min="1" max={MOST} value={n} onChange={(e) => { setTouched(true); setN(Number(e.target.value)) }} /><output>{n}</output></label>
      </div>
    </Shell>
  )
}

const VIEWS: Record<BenchShow, (p: P) => React.ReactElement> = { cells: CellsView, leak: LeakView, banks: BanksView, map: MapView, race: RaceView, wave: WaveView, pass: PassView, noise: NoiseView, loads: LoadsView }
export function BenchFigure({ spec }: P) { const View = VIEWS[spec.show]; return <View spec={spec} /> }
