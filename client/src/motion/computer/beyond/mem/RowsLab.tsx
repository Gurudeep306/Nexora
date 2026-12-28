/* One bank of a memory chip answers reads (docs/gate/coa/BEYOND.md, 16-01). The rule is `serve` in ../rules/storage.ts. */
import { useMemo, useRef, useState } from 'react'
import { Pick, PlayBar } from '../kit/Controls.tsx'
import { OnChip, type Token } from '../kit/OnChip.tsx'
import { ROWS } from '../kit/scenes.ts'
import { useSteps } from '../kit/useSteps.ts'
import { DRAM, serve } from '../rules/storage.ts'
import '../gpu/rivals.css'

const WAYS = { same: ['eight from one row', [2, 2, 2, 2, 2, 2, 2, 2]], each: ['each from another row', [0, 1, 2, 3, 4, 5, 6, 7]], pair: ['two rows in turn', [1, 5, 1, 5, 1, 5, 1, 5]] } as const
type Way = keyof typeof WAYS | 'own'
const MOST = 12
const total = (rows: readonly number[]) => serve(rows.map((row) => ({ row }))).total
const LONGEST = total(WAYS.each[1])

export default function RowsLab() {
  const root = useRef<HTMLElement>(null)
  const [way, setWay] = useState<Way>('same')
  const [own, setOwn] = useState<number[]>([])
  const rows: readonly number[] = way === 'own' ? own : WAYS[way][1]
  const run = useMemo(() => serve(rows.map((row) => ({ row }))), [rows])
  const steps = useSteps(root, run.commands.length, 700)
  const now = steps.at ? run.commands[steps.at - 1] : null
  // Which row lies in the buffer after this command.
  const open = now ? (now.act === 'close' ? null : now.row) : null
  const got = run.commands.slice(0, steps.at).filter((c) => c.act === 'read').length
  const token: Token = { id: 'data', name: '64', on: now?.act === 'read' ? 'out' : now?.act === 'open' ? 'buffer' : null, tone: now?.act === 'read' ? 'done' : 'now', off: [55, 98] }
  const tap = (id: string) => {
    if (!/^r\d/.test(id)) return
    const next = [...(way === 'own' ? own : []), Number(id.slice(1))].slice(-MOST)
    setOwn(next)
    setWay('own')
    steps.own()
  }
  return (
    <section className="lx" ref={root} aria-label="Reads in one bank of a memory chip">
      <div className="lx-asks">
        <Pick label="Eight reads" value={way} onPick={(v) => { setWay(v); steps.restart() }} options={[...Object.entries(WAYS).map(([k, [name]]) => [k as Way, name] as const), ...(own.length ? [['own', 'my own'] as const] : [])]} />
      </div>
      <OnChip scene="bank" names={{ buffer: 'Row buffer', out: 'To the processor', r0: 'Row 1', [`r${ROWS - 1}`]: `Row ${ROWS}`, ...(open !== null ? { [`r${open}`]: `Row ${open + 1} is open` } : {}) }} pins={{ buffer: [-0.8, 0], out: [-0.74, 0], r0: [-0.88, 0], [`r${ROWS - 1}`]: [-0.88, 0], ...(open !== null ? { [`r${open}`]: [-0.7, 0] as [number, number] } : {}) }}
        lit={open !== null ? [`r${open}`, 'buffer', ...(now?.act === 'read' ? ['choose', 'out'] : ['pick'])] : []} warm={now?.act === 'close' ? [`r${now.row}`, 'buffer'] : []} tokens={[token]} onTap={tap}
        alt="One bank of a memory chip from above: eight broad rows of cells, below them the row buffer, the selection of a column and the way out." />
      <PlayBar steps={steps} last={run.commands.length} unit="Command" />
      <p className="lx-says" aria-live={steps.playing ? 'off' : 'polite'}>
        {!now ? `${rows.length} reads of 64 bytes wait. ${way === 'own' ? 'Your own order: tap more rows, or let it run.' : 'Tap rows on the chip to give your own order.'}`
          : <><b>{now.to} ns.</b> {now.act === 'open' ? `Row ${now.row + 1} is opened: all its cells pour into the row buffer at once.` : now.act === 'close' ? `Another row is wanted. First row ${now.row + 1} goes back into its cells, because opening it has emptied them.` : `Read ${got}: 64 bytes leave the buffer. The row stays open.`}{steps.at === run.commands.length ? ` All ${rows.length} are done.` : ''}</>}
      </p>
      <div className="rv">
        {Object.entries(WAYS).map(([k, [name, r]]) => <div key={k} data-here={k === way || undefined}><span>{name}</span><i><i style={{ width: `${(total(r) / LONGEST) * 100}%` }} /></i><b>{total(r)} ns</b></div>)}
        {way === 'own' && <div data-here=""><span>my own, {own.length} reads</span><i><i style={{ width: `${Math.min(100, (run.total / LONGEST) * 100)}%` }} /></i><b>{run.total} ns</b></div>}
      </div>
      <p className="lx-says" data-small="">Counted with {DRAM.read} ns for each command. Real chips take 10 to 20.</p>
    </section>
  )
}
