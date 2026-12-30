/* A partial order put into one line. At each place the reader takes a point that waits for nobody, and sees how many lines are left. */
import { useMemo, useState } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Pick } from '../logic/kit.tsx'
import { Hasse, type Paint } from './Hasse.tsx'
import { covers, less, nthLine, places, readOrder, ready, waysFrom } from './rules/order.ts'
import type { SetsOf } from './spec.ts'

export function LineFigure({ spec }: { spec: SetsOf<'line'> }) {
  const [touched, setTouched] = useState(false)
  const [which, setWhich] = useState(0)
  const item = spec.items[which]
  const o = useMemo(() => readOrder(item), [item])
  const at = useMemo(() => places(o, item.at), [o, item])
  const total = useMemo(() => waysFrom(o, []), [o])
  const [line, setLine] = useState<number[]>([])
  const [round, setRound] = useState(0)
  const [no, setNo] = useState<number | null>(null)
  const n = o.names.length
  const pick = (i: number) => { setWhich(i); setLine([]); setRound(0); setNo(null) }
  const box = usePlay(touched, 1100, () => { if (line.length < n) setLine(nthLine(o, round % total).slice(0, line.length + 1)); else if (round < 1 && total > 1) { setRound(total - 1); setLine([]) } else pick((which + 1) % spec.items.length) })
  const mine = (f: () => void) => { setTouched(true); f() }
  const free = ready(o, line)
  const tap = (x: number) => mine(() => { if (line.includes(x)) { setLine(line.slice(0, line.indexOf(x))); setNo(null) } else if (free.includes(x)) { setLine([...line, x]); setNo(null) } else setNo(x) })
  const N = (x: number) => o.names[x]
  const ways = free.map((x) => waysFrom(o, [...line, x]))
  const first = no === null ? [] : o.names.flatMap((_, y) => (less(o, y, no) && !line.includes(y) ? [y] : []))
  const says = no !== null ? { title: `${N(no)} has to wait.`, text: `${first.map(N).join(' and ')} must come first.` }
    : line.length === n ? { title: `${line.map(N).join(' < ')}.`, text: total === 1 ? 'It is the only line: the order was total already.' : `One of ${total} total orders that contain the partial order.` }
      : { title: free.length > 1 ? `Free to come next: ${free.map(N).join(', ')}.` : `Only ${N(free[0])} can come next.`, text: free.length > 1 ? `They lead to ${ways.join(' + ')} = ${ways.reduce((a, b) => a + b)} lines.` : `${ways[0]} ${ways[0] === 1 ? 'line' : 'lines'} from here.` }
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says}
      facts={<><span>Placed: {line.length} of {n}</span><span>Lines from here: {waysFrom(o, line)}</span><span>In all: {total}</span></>}
      top={<Pick label="Order" names={spec.items.map((i) => i.name)} now={which} onPick={(i) => mine(() => pick(i))} />}>
      <Desk box={box} two>
        <Hasse o={o} at={at} lines={covers(o).map(([a, b]) => ({ a, b, tone: line.includes(a) ? 'dim' : undefined }))} tones={Object.fromEntries(o.names.map((_, x) => [x, (no === x ? 'bad' : line.includes(x) ? 'dim' : free.includes(x) ? 'now' : undefined) as Paint | undefined]))}
          marks={Object.fromEntries(free.map((x, i) => [x, ways[i]]))} label="The partial order. Yellow points are free." say={(x) => `${N(x)}${line.includes(x) ? `, place ${line.indexOf(x) + 1}` : free.includes(x) ? `, free, ${ways[free.indexOf(x)]} lines` : ', waits'}`} onNode={tap} />
        <div className="lg-side">
          <ol className="dz-row" aria-label="The line so far">{o.names.map((_, i) => <li key={i} data-on={line[i] !== undefined || undefined}>{line[i] === undefined ? i + 1 : N(line[i])}</li>)}</ol>
          <div className="lg-note">Yellow points wait for nobody. The small number says how many lines begin with that choice.</div>
          <div className="chip-tries lg-left">
            <button type="button" disabled={!line.length} onClick={() => mine(() => { setLine(line.slice(0, -1)); setNo(null) })}>Take one back</button>
            <button type="button" disabled={!line.length} onClick={() => mine(() => { setLine([]); setNo(null) })}>Start again</button>
            {total > 1 && <button type="button" onClick={() => mine(() => { const r = (round + 1) % total; setRound(r); setLine(nthLine(o, r)); setNo(null) })}>Another whole line</button>}
          </div>
        </div>
      </Desk>
    </Shell>
  )
}
