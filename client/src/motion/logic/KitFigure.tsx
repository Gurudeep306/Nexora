/* A kit of connectives and all sixteen functions of p and q: what the kit can build lights up round by round. */
import { useMemo, useState } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Pick } from './kit.tsx'
import { grow, OPS, trapped, type OpId } from './rules/kit.ts'
import type { Of } from './spec.ts'

const COLS = Array.from({ length: 16 }, (_, i) => (15 - i).toString(2).padStart(4, '0'))
const NAMES: Record<string, string> = { '1111': 'always true', '0000': 'always false', '1100': 'p', '1010': 'q', '0011': '¬p', '0101': '¬q', '1000': 'p ∧ q', '1110': 'p ∨ q', '1011': 'p → q', '1101': 'q → p', '1001': 'p ↔ q', '0110': 'p ⊕ q', '0111': 'p ↑ q', '0001': 'p ↓ q', '0100': 'p ∧ ¬q', '0010': '¬p ∧ q' }
const WORLDS = ['p and q true', 'only p true', 'only q true', 'both false']
export function KitFigure({ spec }: { spec: Of<'kit'> }) {
  const [touched, setTouched] = useState(false)
  const [which, setWhich] = useState(0)
  const [kit, setKit] = useState<OpId[]>(spec.items[0].kit)
  const [round, setRound] = useState(0)
  const [tile, setTile] = useState<string | null>(null)
  const made = useMemo(() => new Map(grow(kit).map((m) => [m.col, m])), [kit])
  const last = Math.max(...[...made.values()].map((m) => m.round))
  const now = Math.min(round, last)
  const mine = (f: () => void) => { setTouched(true); f() }
  const box = usePlay(touched, 1500, () => {
    if (now < last) { setRound(now + 1); return }
    const next = (which + 1) % spec.items.length
    setWhich(next); setKit(spec.items[next].kit); setRound(0)
  })
  const lit = [...made.values()].filter((m) => m.round <= now)
  const stuck = trapped(kit)
  const done = now === last
  const seen = tile ? made.get(tile) : undefined
  const signs = OPS.filter((o) => kit.includes(o.id)).map((o) => o.sign).join(', ')
  const says = tile ? (seen && seen.round <= now ? { title: `${NAMES[tile]} can be built.`, text: seen.round ? `One way with this kit: ${seen.text}` : 'It is one of the two letters, so it is there from the start.' } : { title: `${NAMES[tile]} is not built ${done ? 'and never will be' : 'yet'}.`, text: done ? stuck[0]?.says ?? '' : 'Build another round.' })
    : !kit.length ? { title: 'The kit is empty.', text: 'Only p and q themselves are there. Put a connective in.' }
      : !done ? { title: now ? `Round ${now}: ${lit.length} of 16.` : 'Start: only p and q.', text: 'In each round the kit is used on everything that is already there.' }
        : lit.length === 16 ? { title: `{${signs}} is complete.`, text: `All sixteen functions of p and q are built after ${last} rounds. With them every truth table can be written, whatever its size.` }
          : { title: `{${signs}} is stuck at ${lit.length} of 16.`, text: `${stuck[0].says} Combining such pieces gives only more of the same kind, so no number of rounds helps.` }
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says}
      facts={<><span>Round {now} of {last}</span><span>{lit.length} of 16 built</span>{done && <span data-good={lit.length === 16 || undefined}>{lit.length === 16 ? 'Functionally complete' : `Not complete: this kit ${stuck[0]?.name ?? 'is empty'}`}</span>}</>}
      top={<Pick label="Kit" names={spec.items.map((i) => i.name)} now={kit === spec.items[which].kit ? which : -1} onPick={(i) => mine(() => { setWhich(i); setKit(spec.items[i].kit); setRound(0); setTile(null) })} />}>
      <Desk box={box}>
        <div className="lg-kit" role="group" aria-label="Connectives in the kit">
          {OPS.map((o) => <button key={o.id} type="button" aria-pressed={kit.includes(o.id)} aria-label={`${o.sign} (${o.id === 'T' ? 'always true' : o.id === 'F' ? 'always false' : o.id})`} onClick={() => mine(() => { setKit(OPS.map((x) => x.id).filter((x) => (x === o.id ? !kit.includes(x) : kit.includes(x)))); setRound(0); setTile(null) })}>{o.sign}</button>)}
        </div>
        <div className="lg-tiles">
          {COLS.map((c) => {
            const m = made.get(c)
            const on = !!m && m.round <= now
            return (
              <button key={c} type="button" data-on={on || undefined} data-new={(on && m.round === now && now > 0) || undefined} data-never={(done && !on) || undefined} aria-pressed={tile === c} aria-label={`${NAMES[c]}: ${on ? 'built' : 'not built'}`} onClick={() => mine(() => setTile(tile === c ? null : c))}>
                <span className="lg-four" aria-hidden="true">{[...c].map((x, i) => <i key={i} data-one={x === '1' || undefined} title={WORLDS[i]} />)}</span>
                {NAMES[c]}
              </button>
            )
          })}
        </div>
        <div className="chip-keys">
          <button type="button" disabled={done} onClick={() => mine(() => { setTile(null); setRound(now + 1) })}>Build a round</button>
          <button type="button" disabled={done} onClick={() => mine(() => { setTile(null); setRound(last) })}>All rounds</button>
        </div>
        <div className="lg-note lg-mid">The four lamps on a tile: p and q true, only p, only q, neither.</div>
      </Desk>
    </Shell>
  )
}
