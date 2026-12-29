/*
  Four drives that work as one: pull some out, and the word is worked out from the others (docs/gate/coa/BEYOND.md, 16-04).
  The rules are in ../rules/safe.ts. Each drive that is out is cut from a second picture, taken by the same camera.
*/
import { useEffect, useRef, useState } from 'react'
import { RotateCcw } from '@/components/icon/lucide'
import { useFiguresPaused } from '../../../figurePrefs.ts'
import { useInView } from '../../../inView.ts'
import { usePrefersReduced } from '../../../MotionStage.tsx'
import { Pick } from '../kit/Controls.tsx'
import { OnChip, spot } from '../kit/OnChip.tsx'
import { DRIVES, STRIPES, WORD, fullBay, insert, piece, pull, readWord, room, written, type Level } from '../rules/safe.ts'
import './safe.css'

const ALL = [0, 1, 2, 3]
/** The piece of the picture that belongs to one drive, from the back of the case to the table in front. */
const STRIPS = ALL.map((d) => {
  const x = (d - 1.5) * 2.34
  const at = (u: number, z: number, h: number) => spot('bay', x + u, z, h).map((n) => `${n.toFixed(2)}%`).join(' ')
  return `polygon(${at(-1.17, -3, 1)}, ${at(1.17, -3, 1)}, ${at(1.17, 5.6, 0.2)}, ${at(-1.17, 5.6, 0.2)})`
})
const SHOW = [1, 1, 3, 0]
const LEVELS: [Level, string][] = [[0, '0'], [1, '1'], [5, '5'], [6, '6']]
const WHAT: Record<Level, string> = {
  0: 'RAID 0: the pieces lie on all four in turn. Fast, and nothing is spare.',
  1: 'RAID 1: drive 2 is a copy of drive 1, and drive 4 of drive 3.',
  5: 'RAID 5: in each row, one chip holds P, the XOR of the others.',
  6: 'RAID 6: in each row there are two different sums, P and Q.',
}
/** The letter or the name of the sum on a chip; nothing where the word has ended. */
const holds = (level: Level, d: number, r: number) => {
  const p = piece(level, d, r)
  return !p ? '' : 'i' in p ? WORD[p.i] ?? '' : p.kind
}
const bits = (n: number) => n.toString(2).padStart(8, '0')
const list = (ds: number[]) => (ds.length === 1 ? `drive ${ds[0] + 1}` : `drives ${ds.map((d) => d + 1).join(' and ')}`)

export default function DrivesLab() {
  const root = useRef<HTMLElement>(null)
  const [level, setLevel] = useState<Level>(5)
  const [bay, setBay] = useState(fullBay)
  const [acts, setActs] = useState(0)
  const [touched, setTouched] = useState(false)
  const [last, setLast] = useState<{ d: number; into: boolean; ok: boolean } | null>(null)
  const [picked, setPicked] = useState<number | null>(null)
  const { seen, on } = useInView(root)
  const quiet = useFiguresPaused()
  const reduced = usePrefersReduced()
  const touch = (d: number) => {
    const into = !bay.inside[d]
    const next = into ? insert(level, bay, d) : pull(level, bay, d)
    setBay(next)
    setLast({ d, into, ok: next.good[d] })
  }
  const auto = seen && on && !touched && !quiet && !reduced && acts < SHOW.length
  useEffect(() => {
    if (!auto) return
    const id = setTimeout(() => { touch(SHOW[acts]); setActs(acts + 1) }, acts ? 3600 : 1800)
    return () => clearTimeout(id)
  })
  const again = (l = level) => { setLevel(l); setBay(fullBay()); setLast(null); setPicked(null); setTouched(true) }
  const word = readWord(level, bay)
  const out = ALL.filter((d) => !bay.inside[d])
  const worked = word.findIndex((w) => w.worked && w.byte !== null)
  const gone = word.filter((w) => w.byte === null).length
  const show = picked ?? (worked < 0 ? null : worked)
  const w = show === null ? null : word[show]
  const marks: Record<string, string> = {}
  for (const d of ALL) for (let r = 0; r < STRIPES; r++) {
    if (bay.inside[d] && bay.good[d]) marks[`d${d}r${r}`] = holds(level, d, r)
  }
  const sums = ALL.flatMap((d) => Array.from({ length: STRIPES }, (_, r) => [d, r])).filter(([d, r]) => bay.good[d] && ['P', 'Q', 'copy'].includes(piece(level, d, r)?.kind ?? '')).map(([d, r]) => `d${d}r${r}`)
  const others = w ? ALL.filter((d) => d !== w.d && bay.good[d] && piece(level, d, w.r)?.kind !== 'Q') : []
  return (
    <section className="lx" ref={root} aria-label="Four drives that work as one">
      <div className="lx-asks"><Pick label="RAID" value={level} onPick={again} options={LEVELS} /></div>
      <OnChip scene="bay" names={{}} lit={w && w.byte !== null ? [...(bay.inside[w.d] ? [`d${w.d}r${w.r}`] : []), ...(w.worked ? (level === 1 ? [`d${w.d ^ 1}r${w.r}`] : ALL.filter((d) => bay.good[d]).map((d) => `d${d}r${w.r}`)) : [])] : []} warm={w ? [] : sums} marks={marks} out={out.map((d) => `d${d}`)}
        onTap={(id) => { setTouched(true); touch(Number(id[1])) }} alt={`A metal case with four drives, each with four chips. ${out.length ? `Pulled out: ${list(out)}.` : 'All are pushed in.'}`}>
        {ALL.map((d) => <img key={d} className="sf-out" src="/coa/safe/bay-out.webp" alt="" style={{ clipPath: STRIPS[d], opacity: bay.inside[d] ? 0 : 1 }} />)}
      </OnChip>
      <div className="sf-drives">{ALL.map((d) => <button key={d} type="button" className="lx-btn" data-out={!bay.inside[d] || undefined} onClick={() => { setTouched(true); setPicked(null); touch(d) }}>{bay.inside[d] ? `Pull out ${d + 1}` : `New drive ${d + 1}`}</button>)}</div>
      <p className="lx-says" aria-live={auto ? 'off' : 'polite'}>
        {!last ? WHAT[level]
          : last.into ? (last.ok ? <><b>A new, empty drive {last.d + 1}.</b> {level === 1 ? 'It is filled from its twin.' : 'It is filled again: each of its pieces is worked out from the three others.'} {out.length ? '' : 'Now one more may fail.'}</> : <><b>A new drive {last.d + 1}, and it stays empty.</b> The others do not know enough to fill it.</>)
            : gone ? <><b>{gone === 1 ? 'One letter is' : `${gone} letters are`} lost for good.</b> {level === 0 ? 'Nobody else knew what was on this drive.' : level === 1 ? 'The original and its copy are both gone.' : `Without ${list(ALL.filter((d) => !bay.good[d]))} too much is unknown.`}</>
              : <><b>Drive {last.d + 1} is gone, and the word can still be read.</b> {level === 1 ? 'Its twin has every piece.' : 'The missing letters are worked out while you read.'}</>}
      </p>
      <div className="sf-word"><span>What the computer reads. Tap a letter:</span>
        {word.map((q, i) => <button key={i} type="button" data-worked={(q.worked && q.byte !== null) || undefined} data-gone={q.byte === null || undefined} aria-pressed={show === i} aria-label={q.byte === null ? `Letter ${i + 1}, lost` : `${WORD[i]}${q.worked ? ', worked out' : ''}`} onClick={() => { setTouched(true); setPicked(picked === i ? null : i) }}>{q.byte === null ? '?' : String.fromCharCode(q.byte)}</button>)}
      </div>
      {w && show !== null && (
        <div className="sf-sum">
          {w.byte === null ? <><b>?</b><code>????????</code><span>on drive {w.d + 1}, and nobody can tell</span></>
            : !w.worked ? <><b>{WORD[show]}</b><code>{bits(w.byte)}</code><span>read from drive {w.d + 1}</span></>
              : level === 1 ? <><b>{WORD[show]}</b><code>{bits(w.byte)}</code><span>read from the copy on drive {(w.d ^ 1) + 1}</span></>
                : ALL.filter((d) => !bay.good[d]).length > 1 ? <><b>{WORD[show]}</b><code>{bits(w.byte)}</code><span>two pieces are missing, so both sums are needed: {others.length ? 'P and Q together' : 'Q'}</span></>
                  : <>{others.map((d) => [<b key={`n${d}`}>{holds(level, d, w.r) || 'empty'}</b>, <code key={`b${d}`}>{bits(written(level, d, w.r))}</code>, <span key={`s${d}`}>drive {d + 1}</span>])}<b>{WORD[show]}</b><code>{bits(w.byte)}</code><span>1 where the number of 1s above is odd</span></>}
        </div>
      )}
      <div className="sf-foot"><span>Room for data: <b>{(room(level) / (DRIVES * STRIPES)) * 100}%</b> of what you bought</span><button type="button" className="lx-btn" onClick={() => again()}><RotateCcw size={16} strokeWidth={1.5} aria-hidden="true" /> Start again</button></div>
    </section>
  )
}
