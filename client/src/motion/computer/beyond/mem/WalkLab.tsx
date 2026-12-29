/* The numbers of a matrix are added up in three orders (docs/gate/coa/BEYOND.md, 16-02). The rule is `walk` in ../rules/storage.ts. */
import { useEffect, useMemo, useRef, useState } from 'react'
import { Pick, PlayBar } from '../kit/Controls.tsx'
import { OnChip, type Token } from '../kit/OnChip.tsx'
import { useSteps } from '../kit/useSteps.ts'
import { LINE, LINES, walk, type Order } from '../rules/storage.ts'
import '../gpu/rivals.css'
import './mem.css'

const N = 16
const NAMES: Record<Order, string> = { rows: 'row by row', columns: 'column by column', tiles: 'in tiles of 8 × 8' }
const ORDERS = Object.keys(NAMES) as Order[]
const micro = (pj: number) => `${(pj / 1e6).toFixed(2)} µJ`

export default function WalkLab() {
  const root = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [order, setOrder] = useState<Order>('columns')
  const runs = useMemo(() => Object.fromEntries(ORDERS.map((o) => [o, walk(N, o)])) as Record<Order, ReturnType<typeof walk>>, [])
  const run = runs[order]
  const steps = useSteps(root, run.length, 90)
  const now = steps.at ? run[steps.at - 1] : null
  const most = Math.max(...ORDERS.map((o) => runs[o].at(-1)!.joule))
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d')
    if (!ctx) return
    const S = 20
    ctx.fillStyle = '#0c0e12'
    ctx.fillRect(0, 0, N * S, N * S)
    const done = new Set(run.slice(0, steps.at).map((v) => v.row * N + v.col))
    for (let i = 0; i < N * N; i++) {
      const [x, y] = [(i % N) * S, Math.floor(i / N) * S]
      const near = now?.cache.includes(Math.floor(i / LINE))
      const here = now && now.row * N + now.col === i
      ctx.fillStyle = here ? '#ffffff' : near ? (done.has(i) ? '#3d8fe0' : '#1f4f82') : done.has(i) ? '#3b404a' : '#1b1e25'
      ctx.fillRect(x + 1.5, y + 1.5, S - 3, S - 3)
    }
  }, [run, steps.at, now])
  const token: Token = { id: 'line', name: String(LINE), on: now ? (now.fetched ? 'ram1' : 'chip') : null, tone: now?.fetched ? 'bad' : 'done', off: [80, 40] }
  return (
    <section className="lx" ref={root} aria-label={`A matrix of ${N} by ${N} numbers, ${NAMES[order]}`}>
      <div className="lx-asks"><Pick label="Add all numbers" value={order} onPick={(v) => { setOrder(v); steps.restart() }} options={ORDERS.map((o) => [o, NAMES[o]] as const)} /></div>
      <div className="mw">
        <OnChip scene="package" names={{ chip: 'Processor and its cache', ram1: 'Main memory' }} pins={{ chip: [0, 1.25], ram1: [0, -0.7] }} lit={now ? [now.fetched ? 'ram1' : 'chip'] : []} tokens={[token]} alt="The processor chip on its carrier, and two black memory chips right beside it." />
        <figure className="mw-grid">
          <canvas ref={canvas} width={N * 20} height={N * 20} role="img" aria-label={now ? `Number in row ${now.row + 1}, column ${now.col + 1}. ${now.cache.length} lines are in the cache.` : 'The matrix, nothing read yet.'} />
          <figcaption>The matrix. Blue: in the cache now</figcaption>
        </figure>
      </div>
      <PlayBar steps={steps} last={run.length} unit="Number" />
      <p className="lx-says" aria-live={steps.playing ? 'off' : 'polite'}>
        {!now ? `${N * N} numbers, row after row in memory. The memory always sends ${LINE} neighbours, a line. The cache keeps ${LINES} lines.`
          : <><b>{now.fetches} {now.fetches === 1 ? 'line' : 'lines'} fetched, {micro(now.joule)}.</b> {now.fetched ? 'This number was not on the chip. Its line comes from the main memory, and that is the expensive part.' : 'The number is on the chip already, because a neighbour was needed before.'}</>}
      </p>
      <div className="rv mw-rv">
        {ORDERS.map((o) => { const e = runs[o].at(-1)!; return <div key={o} data-here={o === order || undefined}><span>{NAMES[o]}</span><i><i style={{ width: `${(e.joule / most) * 100}%` }} /></i><b>{e.fetches} lines, {micro(e.joule)}</b></div> })}
      </div>
    </section>
  )
}
