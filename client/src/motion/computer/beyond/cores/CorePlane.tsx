/*
  A plane of magnetic rings to read and write (docs/gate/coa/BEYOND.md, 13-04). Half the current on a row, half on a
  column: only the ring where they cross turns over. The rules are in ../rules/memory.ts.
*/
import { useEffect, useState } from 'react'
import { readCore } from '../rules/memory.ts'
import './cores.css'

type Bit = 0 | 1
type Job = 'read' | '1' | '0'
const START: Bit[][] = [[1, 0, 1, 1], [0, 1, 0, 0], [1, 1, 0, 1], [0, 0, 1, 0]]
interface Now { row: number; col: number; phase: 'half' | 'back' | 'done'; job: Job; found: Bit }

export default function CorePlane() {
  const [plane, setPlane] = useState(START)
  const [job, setJob] = useState<Job>('read')
  const [back, setBack] = useState(true)
  const [now, setNow] = useState<Now | null>(null)
  const [said, setSaid] = useState('Each ring is one bit. Tap any ring to read it.')

  const pick = (row: number, col: number) => {
    const read = readCore(plane, row, col)
    setNow({ row, col, phase: 'half', job, found: read.value })
    const where = `Row ${row + 1} and column ${col + 1} each carry half the current. Only the ring where they cross feels enough to turn over.`
    if (job === 'read') {
      setPlane(read.after as Bit[][])
      setSaid(`${where} ${read.flipped ? 'It held 1, so it turned over to 0. That gave a pulse on the sense wire: the answer is 1.' : 'It held 0 already, so nothing turned over and no pulse came: the answer is 0.'}`)
    } else {
      setPlane(plane.map((r, i) => r.map((v, j) => (i === row && j === col ? (Number(job) as Bit) : v))))
      setSaid(`${where} Now it holds ${job}. The other rings on the two wires feel only half and stay as they were.`)
    }
  }

  useEffect(() => {
    if (!now || now.phase === 'done') return
    const id = setTimeout(() => {
      if (now.phase === 'half' && now.job === 'read' && now.found === 1 && back) {
        setPlane((p) => p.map((r, i) => r.map((v, j) => (i === now.row && j === now.col ? 1 : v))))
        setSaid('The answer was 1, but reading has wiped it out. So the machine writes the 1 back at once.')
        return setNow({ ...now, phase: 'back' })
      }
      if (now.phase === 'half' && now.job === 'read' && now.found === 1) setSaid('The answer was 1, and the ring holds 0 now. Read it again: the 1 is gone.')
      setNow({ ...now, phase: 'done' })
    }, now.phase === 'half' ? 3200 : 1800)
    return () => clearTimeout(id)
  }, [now, back])

  const live = now && now.phase !== 'done' ? now : null
  return (
    <section className="cp" aria-label="A plane of sixteen magnetic rings">
      <div className="cp-ask">
        <div className="cp-jobs" role="group" aria-label="What to do with a ring">
          {([['read', 'Read'], ['1', 'Write 1'], ['0', 'Write 0']] as const).map(([k, label]) => <button key={k} type="button" aria-pressed={job === k} onClick={() => setJob(k)}>{label}</button>)}
        </div>
        <label><input type="checkbox" checked={back} onChange={(e) => setBack(e.target.checked)} /> Write back after a read</label>
      </div>
      <div className="cp-plane">
        {plane.flatMap((r, i) => r.map((v, j) => {
          const [onRow, onCol] = [live?.row === i, live?.col === j]
          return (
            <button key={`${i}${j}`} type="button" data-row={onRow || undefined} data-col={onCol || undefined} data-hit={(onRow && onCol) || undefined} data-v={v} onClick={() => pick(i, j)} aria-label={`Ring in row ${i + 1}, column ${j + 1}, holds ${v}`}>
              <svg viewBox="0 0 80 80" aria-hidden="true">
                <path className="cp-wire cp-r" d="M0 40H80" />
                <path className="cp-wire cp-c" d="M40 0V80" />
                <ellipse cx="40" cy="40" rx="21" ry="13" transform="rotate(-45 40 40)" />
                <path className="cp-turn" d={v ? 'M24 23 L34 21 L30 30' : 'M56 57 L46 59 L50 50'} />
                <text x="66" y="70">{v}</text>
              </svg>
            </button>
          )
        }))}
      </div>
      <p className="cp-says" aria-live="polite">{said}</p>
      <p className="cp-word">
        Sense wire: <b>{live ? (live.job === 'read' ? (live.phase === 'half' ? (live.found ? 'a pulse, so 1' : 'no pulse, so 0') : 'quiet') : 'not used for writing') : 'quiet'}</b>
      </p>
    </section>
  )
}
