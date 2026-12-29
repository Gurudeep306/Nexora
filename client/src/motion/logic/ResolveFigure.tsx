/* Clauses as cards: tap two that clash about one letter and they become one. The empty card proves the contradiction. */
import { useMemo, useState } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Own, Pick } from './kit.tsx'
import { clashes, flip, letters, read, refute, resolve, same, world, write, type Clause, type Line } from './rules/clauses.ts'
import type { Of } from './spec.ts'

export function ResolveFigure({ spec }: { spec: Of<'resolve'> }) {
  const [touched, setTouched] = useState(false)
  const [which, setWhich] = useState(0)
  const [start, setStart] = useState<Clause[]>(() => spec.items[0].clauses.map(read))
  const [made, setMade] = useState<Line[]>([])
  const [sel, setSel] = useState<number | null>(null)
  const [note, setNote] = useState<{ title: string; text: string } | null>(null)
  const lines: Line[] = [...start.map((c) => ({ c })), ...made]
  const way = useMemo(() => refute(start), [start])
  const model = useMemo(() => world(start), [start])
  const won = lines.at(-1)!.c.length === 0
  const mine = (f: () => void) => { setTouched(true); f() }
  const reset = (cs = start) => { setStart(cs); setMade([]); setSel(null); setNote(null) }
  const add = (c: Clause, i: number, j: number) => {
    const on = clashes(lines[i].c, lines[j].c)[0].replace('¬', '')
    setMade([...made, { c, from: [i, j] }])
    setSel(null)
    setNote(c.length ? { title: `${write(lines[i].c)} and ${write(lines[j].c)} give ${write(c)}.`, text: `Either ${on} is true or it is false, and each time one of the two cards still has to be kept by its other letters.` } : { title: 'The empty clause □.', text: `${write(lines[i].c)} and ${write(lines[j].c)} ask for opposite things, so nothing can satisfy all the cards.` })
  }
  const tap = (i: number) => {
    if (won) return
    if (sel === null || sel === i) { setSel(sel === i ? null : i); setNote(null); return }
    const [a, b] = [lines[sel].c, lines[i].c]
    const n = clashes(a, b).length
    const c = resolve(a, b)
    const old = c && lines.findIndex((l) => same(l.c, c))
    if (c && old! < 0) { add(c, sel, i); return }
    setSel(i)
    setNote(c ? { title: `That is card ${old! + 1} again.`, text: 'Nothing new. Try another pair.' }
      : n ? { title: 'They clash about two letters.', text: 'Only one letter can go in a step. Removing one leaves the other with its opposite on the same card, which is always true and says nothing.' }
        : { title: 'They do not clash.', text: 'One card needs a letter, the other the same letter with ¬.' })
  }
  const step = () => {
    const next = way?.find((l) => l.from && !lines.some((x) => same(x.c, l.c)))
    if (!next) return
    const [i, j] = next.from!.map((k) => lines.findIndex((x) => same(x.c, way![k].c)))
    add(next.c, i, j)
  }
  const box = usePlay(touched, 2600, () => {
    if (way && !won) { step(); return }
    const next = (which + 1) % spec.items.length
    setWhich(next)
    reset(spec.items[next].clauses.map(read))
  })
  const from = made.at(-1)?.from
  const item = start.length && spec.items[which]
  const says = note ?? (sel !== null ? { title: `Card ${sel + 1}: ${write(lines[sel].c)}.`, text: `Now a card with ${lines[sel].c.map(flip).join(' or ')} on it.` } : { title: 'Tap two cards that clash about one letter.', text: (item && item.about) || 'The aim is the empty card □.' })
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says}
      facts={<><span>{made.length} {made.length === 1 ? 'step' : 'steps'}</span>{won && <span data-good>□ reached: the cards contradict each other</span>}</>}
      top={<>
        <Pick label="Cards" names={spec.items.map((i) => i.name)} now={which} onPick={(i) => mine(() => { setWhich(i); reset(spec.items[i].clauses.map(read)) })} />
        <Own hint="Another card: p ∨ ¬q" label="Another clause" button="Add" keys={['¬', '∨']} max={24} use={(t) => {
          const c = read(t)
          if (start.some((x) => same(x, c))) throw new Error('This card is already there.')
          if (start.length >= 8 || letters([...start, c]).length > 5) throw new Error('At most 8 cards and 5 letters.')
          mine(() => reset([...start, c]))
        }} />
      </>}>
      <Desk box={box}>
        <div className="lg-cards">
          {lines.map((l, i) => (
            <button key={i} type="button" data-made={i >= start.length || undefined} data-empty={!l.c.length || undefined} data-from={(sel === null && from?.includes(i)) || undefined} data-fit={(sel !== null && sel !== i && resolve(lines[sel].c, l.c) !== null) || undefined} aria-pressed={sel === i} onClick={() => mine(() => tap(i))}>
              <small>{i + 1}{l.from && ` from ${l.from[0] + 1}, ${l.from[1] + 1}`}</small>{write(l.c)}
            </button>
          ))}
        </div>
        <div className="chip-keys">
          <button type="button" disabled={won || !way} onClick={() => mine(step)}>Next step</button>
          <button type="button" disabled={!made.length} onClick={() => mine(() => reset())}>Start again</button>
        </div>
        <div className="chip-tries">{!way && <button type="button" onClick={() => mine(() => { setSel(null); setNote({ title: 'These cards never reach □.', text: `This world keeps all of them: ${Object.entries(model!).map(([k, v]) => `${k} ${v ? 'true' : 'false'}`).join(', ')}.` }) })}>Can □ be reached at all?</button>}</div>
      </Desk>
    </Shell>
  )
}
