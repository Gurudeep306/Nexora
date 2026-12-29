/*
  Three cores, one number, and the copies that must never disagree (docs/gate/coa/BEYOND.md, 14-05). The states and
  messages come from the rules in ../rules/memory.ts; the reader sends the reads and writes.
*/
import { useEffect, useRef, useState } from 'react'
import { RotateCcw } from '@/components/icon/lucide'
import { useFiguresPaused } from '../../../figurePrefs.ts'
import { useInView } from '../../../inView.ts'
import { usePrefersReduced } from '../../../MotionStage.tsx'
import { OnChip, type Token } from '../kit/OnChip.tsx'
import { access, fresh, type Told } from '../rules/memory.ts'
import './shared-line.css'

const PARTS = ['core', 'core2', 'core3']
const STATE = { M: ['Changed', 'Mine alone, and newer than the shared memory.'], E: ['Only one', 'Mine alone, the same as the shared memory.'], S: ['Shared', 'Others have it too. Reading is free, writing is not.'], I: ['No copy', 'Whatever stood here is not valid any more.'] } as const
const START = 5
interface Act { core: number; write?: number }
const SHOW: Act[] = [{ core: 0 }, { core: 1 }, { core: 0, write: 6 }, { core: 1 }, { core: 2, write: 7 }]

const tell = (a: Act, t: Told): string => {
  const who = `Core ${a.core + 1}`
  const parts: string[] = []
  if (a.write === undefined) {
    parts.push(t.from === 'own cache' ? `${who} finds its own copy, so nobody is asked. It reads ${t.value}.` : t.from === 'memory' ? `${who} has no copy, and nobody else has one. The number ${t.value} comes from the shared cache.` : `${who} has no copy, but another core has. It gets ${t.value}, and both share it now.`)
  } else {
    parts.push(t.bus.includes('invalidate') ? `${who} wants to write, but there are other copies. It says: throw yours away. Then it writes ${a.write}.` : t.bus.includes('read to own') ? `${who} asks for the number and for sole ownership. All other copies are thrown away, then it writes ${a.write}.` : `${who} is the only one with this number. It writes ${a.write} without a word to anybody.`)
  }
  if (t.bus.includes('write back')) parts.push('The changed value is written back first, or it would be lost.')
  return parts.join(' ')
}

export default function SharedLine() {
  const root = useRef<HTMLElement>(null)
  const [acts, setActs] = useState<Act[]>([])
  const [touched, setTouched] = useState(false)
  const { seen, on } = useInView(root)
  const quiet = useFiguresPaused()
  const reduced = usePrefersReduced()
  let state = fresh(PARTS.length, START)
  let told: Told | null = null
  let messages = 0
  for (const a of acts) { told = access(state, a); state = told.after; messages += told.bus.length }
  const auto = seen && on && !touched && !quiet && !reduced && acts.length < SHOW.length
  useEffect(() => {
    if (!auto) return
    const id = setTimeout(() => setActs(SHOW.slice(0, acts.length + 1)), acts.length ? 3400 : 900)
    return () => clearTimeout(id)
  }, [auto, acts])
  const act = (a: Act) => { setTouched(true); setActs((l) => [...l, a]) }
  const newest = Math.max(START, ...acts.map((a) => a.write ?? START))
  const now = acts.at(-1)
  const tokens: Token[] = [
    { id: 'mem', name: String(state.memory), on: 'l2', tone: state.states.includes('M') ? 'bad' : 'done' },
    ...PARTS.map((p, i): Token => ({ id: p, name: state.states[i] === 'I' ? '' : String(state.values[i]), on: state.states[i] === 'I' ? null : p, off: [25 + i * 8, 53], tone: state.states[i] === 'M' ? 'now' : state.states[i] === 'E' ? 'done' : 'wait' })),
  ]
  return (
    <section className="lx sl" ref={root} aria-label="One number in the caches of three cores">
      <OnChip scene="chip" names={{ core: 'Core 1', core2: 'Core 2', core3: 'Core 3', l2: 'Shared cache' }} lit={told && now ? [PARTS[now.core], ...(told.bus.length ? ['l2'] : []), ...(told.bus.some((b) => b !== 'read') ? PARTS.filter((_, i) => i !== now.core) : [])] : []} tokens={tokens} alt="The floor of a processor chip. Four large cores stand at the upper left, with the cache that they share below them." />
      <div className="sl-cores">
        {PARTS.map((p, i) => {
          const s = state.states[i]
          return (
            <div key={p} data-now={now?.core === i || undefined}>
              <p><b>Core {i + 1}</b><span data-state={s}>{STATE[s][0]}{s !== 'I' && `: ${state.values[i]}`}</span></p>
              <small>{STATE[s][1]}</small>
              <div>
                <button type="button" className="lx-btn" aria-label={`Read with core ${i + 1}`} onClick={() => act({ core: i })}>Read</button>
                <button type="button" className="lx-btn" aria-label={`Write ${newest + 1} with core ${i + 1}`} onClick={() => act({ core: i, write: newest + 1 })}>Write {newest + 1}</button>
              </div>
            </div>
          )
        })}
      </div>
      <p className="lx-says" aria-live={auto ? 'off' : 'polite'}>{told && now ? tell(now, told) : `The number ${START} lies in the shared cache. No core has a copy yet. Let one of them read it.`}</p>
      <div className="sl-foot"><span>Messages between the cores: <b>{messages}</b></span><button type="button" className="lx-btn" onClick={() => { setTouched(true); setActs([]) }}><RotateCcw size={16} strokeWidth={1.5} aria-hidden="true" /> Start again</button></div>
    </section>
  )
}
