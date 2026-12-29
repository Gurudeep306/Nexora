/* Some DRAM cells in the reader's hands (08-01): open a row, change its bits, or stop the refresh and lose them. The rule is ../rules/dram.ts. */
import { useEffect, useRef, useState } from 'react'
import { fresh, GRID, HALF_MS, lost, open, pass, PERIOD_MS, type Cells } from '../rules/dram.ts'
import { Dram, type Beat } from '../live/works/Dram.ts'
import { LiveWorks } from '../live/works/LiveWorks.tsx'
import { useFiguresPaused } from '../../figurePrefs.ts'
import { usePrefersReduced } from '../../MotionStage.tsx'
import '../beyond/kit/kit.css'
import './dram.css'

const BITS = [[1, 0, 1, 1, 0, 1], [0, 1, 1, 0, 1, 0], [1, 1, 0, 1, 0, 0], [0, 1, 0, 0, 1, 1]]
const WAIT = 40
const SAYS: Record<Exclude<Beat, 'rest'>, (row: number) => string> = {
  open: (r) => `The word line opens row ${r}. All ${GRID.cols} cells of it, never one alone.`,
  pour: () => 'Each cell pours its charge onto its bit line. Now the cells are nearly empty.',
  judge: () => 'The amplifiers decide: above the half mark was a 1, below it a 0.',
  back: () => 'And the same bits are written back, full or empty.',
}

export default function DramLab() {
  const [works, setWorks] = useState<Dram | null>(null)
  const [cells, setCells] = useState<Cells>(() => fresh(BITS))
  const [refresh, setRefresh] = useState(true)
  const [read, setRead] = useState<{ row: number; bits: number[] } | null>(null)
  const [beat, setBeat] = useState<{ row: number; beat: Beat }>({ row: 0, beat: 'rest' })
  const quiet = useFiguresPaused()
  const reduced = usePrefersReduced()
  /** Without movement time goes by only at the button. */
  const steps = !works || quiet || reduced
  const first = useRef(cells)

  useEffect(() => {
    if (!works) return
    works.tell = (row, b, bits, now) => { setBeat({ row, beat: b }); if (bits) setRead({ row, bits }); if (b === 'rest') setCells(now) }
    works.tick = setCells
  }, [works])
  useEffect(() => { if (works) works.refresh = refresh }, [works, refresh])
  const set = (c: Cells) => { setCells(c); works?.set(c) }
  const go = (row: number, write: Record<number, number> = {}) => {
    if (works) return works.read(row, write)
    const r = open(cells, row, write)
    setCells(r.cells); setRead({ row, bits: r.bits }); setBeat({ row, beat: 'rest' })
  }
  const gone = lost(cells)
  const says = beat.beat !== 'rest' ? SAYS[beat.beat](beat.row)
    : gone.length ? `${gone.length === 1 ? 'One bit is' : `${gone.length} bits are`} lost: the charge fell below the half mark, so a 1 is read as a 0. Switching the refresh on again only keeps the wrong bit.`
      : refresh ? `Every row is read and written back within ${PERIOD_MS} ms, so no cell comes near the half mark.`
        : 'Nobody refreshes now. Watch the charge sink towards the half mark.'
  return (
    <section className="lx dm" aria-label="Cells of a DRAM to work with">
      <div className="dm-asks">
        <button type="button" className="lx-btn" aria-pressed={refresh} onClick={() => setRefresh(!refresh)}>{refresh ? 'Stop the refresh' : 'Refresh again'}</button>
        {steps && <button type="button" className="lx-btn" onClick={() => set(pass(cells, WAIT, refresh))}>Wait {WAIT} ms</button>}
        <button type="button" className="lx-btn" onClick={() => { setRead(null); setBeat({ row: 0, beat: 'rest' }); set(fresh(BITS)) }}>Start again</button>
        <div>{Math.floor(cells.time)} ms gone by</div>
      </div>
      <LiveWorks<Dram>
        alt="Twenty-four memory cells as glasses of charge, with word lines, bit lines and an amplifier for each column." at={[-0.1, 1.05, 0.9]} eye={[-6.2, 9.9, 15.2]} wide={1.6}
        words={[{ key: 'word', text: 'word line' }, { key: 'bit', text: 'bit line' }, { key: 'amp', text: 'amplifiers' }, { key: 'cell', text: 'charge' }]}
        make={(world, _, small) => new Dram(world, first.current, small)} onReady={setWorks} onTap={(p) => go(Number(p.split(',')[0]))}
        flat={<div className="dm-flat">{cells.full.map((r, i) => <div key={i}>{r.map((v, k) => <i key={k} data-lost={gone.some(([a, b]) => a === i && b === k) || undefined}><i style={{ height: `${v * 100}%` }} /></i>)}</div>)}</div>}
      />
      <div className="dm-read">
        <div role="group" aria-label="Open a row">{cells.full.map((_, i) => <button key={i} type="button" className="lx-btn" onClick={() => go(i)}>Row {i}</button>)}</div>
        <div role="group" aria-label="The bits that were read last">
          <span>{read ? `Row ${read.row} reads` : 'Open a row'}</span>
          {(read?.bits ?? Array<null>(GRID.cols).fill(null)).map((b, k) => <button key={k} type="button" disabled={b === null} data-one={b === 1 || undefined} aria-label={b === null ? 'nothing read' : `Column ${k} is ${b}. Change it`} onClick={() => read && go(read.row, { [k]: 1 - read.bits[k] })}>{b ?? '·'}</button>)}
        </div>
      </div>
      <p className="lx-says" aria-live={beat.beat === 'rest' ? 'polite' : 'off'}>{says}</p>
      <div className="dm-note">Tap a bit that was read to change it: the whole row is opened and written again. Here a cell loses half of its charge in {HALF_MS} ms, and an open row is shown much slower than the 50 ns or so it takes.</div>
    </section>
  )
}
