/* Cantor's diagonal: whatever list of 0-1 rows the reader writes, turning over the diagonal gives a row that is not on it. */
import { useState } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Pick } from '../logic/kit.tsx'
import { flipped } from './rules/infinite.ts'
import type { SetsOf } from './spec.ts'

export function DiagonalFigure({ spec }: { spec: SetsOf<'diagonal'> }) {
  const [touched, setTouched] = useState(false)
  const [which, setWhich] = useState(0)
  const [rows, setRows] = useState(spec.items[0].rows)
  const [look, setLook] = useState<number | null>(null)
  const [added, setAdded] = useState(0)
  const n = rows.length
  const item = spec.items[which]
  const pick = (i: number) => { setWhich(i); setRows(spec.items[i].rows); setLook(null); setAdded(0) }
  const box = usePlay(touched, 1300, () => { if (look === null) setLook(0); else if (look < n - 1) setLook(look + 1); else pick((which + 1) % spec.items.length) })
  const mine = (f: () => void) => { setTouched(true); f() }
  const free = flipped(rows)
  const add = () => { setRows([free, ...rows].slice(0, n)); setAdded(added + 1); setLook(null) }
  const subsets = item.subsets
  const member = (r: string) => `{${[...r].flatMap((c, i) => (c === '1' ? [i + 1] : [])).join(', ')}${r.includes('1') ? ', …' : '…'}}`
  const says = look !== null ? { title: `It is not row ${look + 1}.`, text: `At place ${look + 1} row ${look + 1} has ${rows[look][look]} and the new row has ${free[look]}. One different place is enough.` }
    : added && rows[0] !== free ? { title: 'The list grew, and it still misses one.', text: 'The old new row now stands at the top. But the diagonal has moved, and turning it over gives another row that is not on the list.' }
      : { title: 'Turn over every place on the diagonal.', text: subsets ? 'Row k is a subset of ℕ: place j is 1 when j is in it. The new row is the set of all k that are not in their own subset.' : 'The row below differs from every row above. Change the list as you like and check.' }
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says}
      facts={<><span>Rows checked: {look === null ? 0 : look + 1} of {n}</span>{added > 0 && <span>Rows you added: {added}</span>}</>}
      top={<Pick label="List" names={spec.items.map((i) => i.name)} now={which} onPick={(i) => mine(() => pick(i))} />}>
      <Desk box={box}>
        <div className="dz-diag">
          {rows.map((r, i) => (
            <div key={i} data-look={look === i || undefined}>
              <button type="button" className="dz-no" aria-label={`Row ${i + 1}: compare with the new row`} onClick={() => mine(() => setLook(look === i ? null : i))}>{i + 1}</button>
              {[...r].map((c, j) => <button key={j} type="button" data-on={c === '1' || undefined} data-diag={i === j || undefined} aria-label={`${c}: row ${i + 1}, place ${j + 1}. Turn it over`} onClick={() => mine(() => { setRows(rows.map((x, k) => (k === i ? x.slice(0, j) + (c === '1' ? '0' : '1') + x.slice(j + 1) : x))); setLook(null) })}>{c}</button>)}
              <i>…</i>
            </div>
          ))}
          <div className="dz-new">
            <span className="dz-no">new</span>
            {[...free].map((c, j) => <b key={j} data-on={c === '1' || undefined} data-look={look === j || undefined}>{c}</b>)}
            <i>…</i>
          </div>
        </div>
        {subsets && <div className="lg-note lg-mid">The new set is {member(free)}</div>}
        <div className="chip-keys"><button type="button" onClick={() => mine(add)}>Put the new row on the list</button><button type="button" onClick={() => mine(() => setLook(look === null || look === n - 1 ? 0 : look + 1))}>Compare the next row</button></div>
      </Desk>
    </Shell>
  )
}
