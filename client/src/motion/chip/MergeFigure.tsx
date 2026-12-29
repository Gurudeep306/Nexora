/* Which states of a machine are the same: the blocks split round by round, and two states can be asked until they answer differently. */
import { Fragment, useMemo, useState } from 'react'
import { answers, apart, arrowsOf, merged, rounds, tableOf, type MergeSpec, type Table } from './machine.ts'
import { StateMap } from './StateMap.tsx'
import { Seg, Shell, usePlay } from './shell.tsx'

export function MergeFigure({ spec }: { spec: MergeSpec }) {
  const [touched, setTouched] = useState(false)
  const [which, setWhich] = useState(0)
  const [own, setOwn] = useState<Table | null>(null)
  const [at, setAt] = useState(0)
  const [pair, setPair] = useState<[number, number]>([0, 1])
  const t = useMemo(() => own ?? tableOf(spec.machines[which].rows), [own, spec, which])
  const all = useMemo(() => rounds(t), [t])
  const small = useMemo(() => merged(t), [t])
  const smallMap = useMemo(() => ({ all: arrowsOf(small), names: Object.fromEntries(small.names.map((n, i) => [n, small.moore ? `${n}/${small.out[i]}` : n])) }), [small])
  // The last page is the merged machine.
  const pages = all.length + 1
  const page = Math.min(at, pages - 1)
  const done = page === pages - 1
  const p = all[Math.min(page, all.length - 1)]
  const box = usePlay(touched, 3400, () => setAt((k) => (k + 1) % pages))
  const go = (k: number) => { setTouched(true); setAt(k) }
  const change = (i: number, x: number, what: 'to' | 'out') => {
    setTouched(true)
    setAt(0)
    setOwn({ ...t,
      to: what === 'to' ? t.to.map((r, k): [number, number] => (k === i ? (x ? [r[0], (r[1] + 1) % t.names.length] : [(r[0] + 1) % t.names.length, r[1]]) : r)) : t.to,
      out: what === 'out' ? t.out.map((o, k) => (k === i ? o.slice(0, x) + (o[x] === '1' ? '0' : '1') + o.slice(x + 1) : o)) : t.out })
  }
  const blocks = [...new Set(p)].map((b) => t.names.map((_, i) => i).filter((i) => p[i] === b))
  const name = (b: number) => String(b + 1)
  const leads = (i: number) => t.to[i].map((q) => p[q])
  /** This state leads into another block than the first one of its own block: here the block will split. */
  const odd = (i: number, x: number) => leads(i)[x] !== leads(blocks[p[i]][0])[x]
  const splits = blocks.filter((b) => b.some((i) => odd(i, 0) || odd(i, 1)))
  const list = (b: number[]) => b.map((i) => t.names[i]).join(', ')
  const says = done ? { title: `${t.names.length} states become ${small.names.length}.`, text: blocks.some((b) => b.length > 1) ? `${blocks.filter((b) => b.length > 1).map((b) => b.map((i) => t.names[i]).join(' ≡ ')).join('; ')}. Each block keeps one state, and every arrow into the block goes to it.` : 'No two states are the same, so the machine was already as small as it can be.' }
    : { title: page ? `Round ${page}: ${blocks.length} blocks.` : `By the outputs alone: ${blocks.length} ${blocks.length === 1 ? 'block' : 'blocks'}.`,
        text: splits.length ? `The number after each next state is its block. In ${splits.map((b) => `{${list(b)}}`).join(' and ')} they differ (yellow), so ${splits.length > 1 ? 'these blocks split' : 'this block splits'} in the next round.` : 'Inside every block all states lead into the same blocks. Nothing splits any more, so the states of one block are equal.' }
  const [a, b] = pair[0] < t.names.length && pair[1] < t.names.length ? pair : [0, 1]
  const word = apart(t, a, b)
  const pick = (i: number) => { setTouched(true); if (i !== a && i !== b) setPair([b, i]) }

  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says}
      facts={<span>{t.moore ? 'Moore: one output for each state' : 'Mealy: the whole output row counts'}</span>}
      top={<Seg label="Machine" all={spec.machines.map((m, id) => ({ id, name: m.name }))} now={own ? null : which} onPick={(k) => { setTouched(true); setOwn(null); setWhich(k); setAt(0); setPair([0, 1]) }} />}>
      <div className="chip-desk chip-two mrg" ref={box} data-zoom-skip>
        <div className="mrg-left">
          <div className="chip-tries mrg-steps" role="group" aria-label="Rounds">
            {Array.from({ length: pages }, (_, k) => <button key={k} type="button" aria-pressed={k === page} onClick={() => go(k)}>{k === pages - 1 ? 'Merged' : k ? `Round ${k}` : 'Outputs'}</button>)}
          </div>
          <div className="chip-table mrg-table">
            <table>
              <thead><tr><th scope="col">state</th><th scope="col">x=0</th><th scope="col">x=1</th>{t.moore ? <th scope="col" className="is-out">z</th> : <><th scope="col" className="is-out">z(0)</th><th scope="col">z(1)</th></>}</tr></thead>
              <tbody>
                {blocks.map((rows, k) => (
                  <Fragment key={k}>
                    <tr className="mrg-head"><td colSpan={5}>block {name(k)}: {list(rows)}</td></tr>
                    {(done ? rows.slice(0, 1) : rows).map((i) => (
                      <tr key={i}>
                        <td><button type="button" className="mrg-state" aria-pressed={i === a || i === b} aria-label={`Compare state ${t.names[i]}`} onClick={() => pick(i)}>{t.names[i]}</button></td>
                        {[0, 1].map((x) => <td key={x} data-odd={(!done && odd(i, x)) || undefined}>{done ? t.names[blocks[leads(i)[x]][0]] : <button type="button" className="chip-cell" aria-label={`${t.names[t.to[i][x]]}${name(leads(i)[x])}: from ${t.names[i]} with ${x} to ${t.names[t.to[i][x]]} in block ${name(leads(i)[x])}. Change it.`} onClick={() => change(i, x, 'to')}>{t.names[t.to[i][x]]}<sub>{name(leads(i)[x])}</sub></button>}</td>)}
                        {[...t.out[i]].map((o, x) => <td key={x} className={x ? undefined : 'is-out'} data-one={o === '1' || undefined}>{done ? o : <button type="button" className="chip-cell" aria-label={`Output of ${t.names[i]}${t.moore ? '' : ` with ${x}`}: ${o}. Change it.`} onClick={() => change(i, x, 'out')}>{o}</button>}</td>)}
                      </tr>
                    ))}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="mrg-right">
          {done ? <StateMap states={small.names} all={smallMap.all} first={small.names[0]} now="" last={null} taken={new Set()} whole names={smallMap.names} /> : (
            <div className="mrg-pair" aria-live={touched ? 'polite' : 'off'}>
              <h4>Can anybody tell {t.names[a]} and {t.names[b]} apart?</h4>
              {word === null ? <div className="mrg-text">No. Whatever comes in, both give the same answers for ever.</div> : (
                <>
                  <div className="mrg-text">{word ? <>Yes, with {word.length === 1 ? 'one bit' : `${word.length} bits`}:</> : 'Yes, at once: their outputs differ.'}</div>
                  <div className="mrg-ask">
                    {word && <><span>send</span><b>{[...word].join(' ')}</b></>}
                    {[a, b].map((s) => { const o = answers(t, s, word); return <Fragment key={s}><span>{t.names[s]} answers</span><b>{[...o.slice(0, -1)].join(' ')} <em>{o.at(-1)}</em></b></Fragment> })}
                  </div>
                </>
              )}
              <div className="mrg-text mrg-soft">Tap two states in the table to compare them.</div>
            </div>
          )}
        </div>
      </div>
    </Shell>
  )
}
