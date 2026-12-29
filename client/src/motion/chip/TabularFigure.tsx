/* The tabular method by hand: tap two rows to merge them, then pay for the rows that cover every 1. */
import { useMemo, useState } from 'react'
import { best, cubeCells, literals, missed, valueNext, wanted } from './kmap.ts'
import { Seg, Shell, usePlay } from './shell.tsx'
import { chartRows, chartSays, columns, dashes, merge, term, ticked, weight, type TabularSpec } from './tabular.ts'

const SIZE = ['Single rows', 'Pairs', 'Fours', 'Eights', 'Sixteen']
export function TabularFigure({ spec }: { spec: TabularSpec }) {
  const [touched, setTouched] = useState(false)
  const [which, setWhich] = useState(0)
  const [own, setOwn] = useState<string | null>(null)
  const cells = own ?? spec.lists[which].cells
  const all = useMemo(() => columns(cells), [cells])
  const rest = useMemo(() => all.slice(1).flat(), [all])
  const [view, setView] = useState<'merge' | 'chart'>(spec.chart ? 'chart' : 'merge')
  const [made, setMade] = useState<string[]>([])
  const [hand, setHand] = useState<string | null>(null)
  const [note, setNote] = useState<{ title: string; text: string } | null>(null)
  const [taken, setTaken] = useState<string[]>([])
  const rows = useMemo(() => chartRows(cells), [cells])
  const ones = wanted(cells, '1')

  const finished = { title: 'Finished: nothing merges any more.', text: `The ${rows.length} rows without a tick are the prime implicants. Now the chart decides which of them are needed.` }
  const join = (a: string, b: string) => {
    const r = merge(a, b)
    setHand(null)
    if ('why' in r) { setNote({ title: `${a} and ${b} do not merge.`, text: r.why }); return }
    const at = [...r.row].findIndex((c, i) => c !== a[i])
    setNote({ title: `${a} and ${b} make ${r.row}.`, text: made.includes(r.row) ? 'This row was there already. It is written only once.' : `Only ${'ABCD'[at]} differs, so ${'ABCD'[at]} drops out. Both rows get a tick: the new one holds them.` })
    if (!made.includes(r.row)) setMade([...made, r.row])
  }
  const box = usePlay(touched, 1900, () => {
    if (view === 'merge') {
      const next = rest.find((x) => !made.includes(x.row))
      if (next) join(next.of![0], next.of![1])
      else if (!note?.title.startsWith('Finished')) setNote(finished)
      else { setView('chart'); setTaken([]) }
      return
    }
    const min = best(cells, '1').covers[0]
    const next = min.find((r) => !taken.includes(r))
    if (next) setTaken([...taken, next])
    else { setTaken([]); if (!spec.chart) { setView('merge'); setMade([]); setNote(null) } }
  })
  const tap = (r: string) => {
    setTouched(true)
    if (hand === r) { setHand(null); return }
    if (hand && dashes(hand) === dashes(r)) { join(hand, r); return }
    setHand(r)
    setNote({ title: `${r}: ${cubeCells(r).length > 1 ? 'rows' : 'row'} ${cubeCells(r).join(', ')}, with ${weight(r)} ${weight(r) === 1 ? 'one' : 'ones'} in it.`, text: 'A partner has one 1 more or one less, so it stands in a neighbouring block. Tap it.' })
  }
  const fresh = (c: string | null, k = which) => { setTouched(true); setOwn(c); setWhich(k); setMade([]); setHand(null); setNote(null); setTaken([]) }
  const complete = rest.every((x) => made.includes(x.row))
  const says = view === 'chart' ? chartSays(cells, taken) : note ?? (complete ? finished : { title: 'The rows are sorted by their number of 1s.', text: 'Tap two rows that differ in one place only.' })
  const left = new Set(missed(cells, '1', taken))
  const deep = view === 'merge' ? all.map((c, k) => (k ? c.filter((x) => made.includes(x.row)) : c)) : []

  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says}
      facts={view === 'merge' ? <><span>{made.length} of {rest.length} merged rows found</span><span data-good={complete || undefined}>{complete ? `${rows.length} prime implicants` : 'Not finished'}</span></> : <><span>{taken.length} {taken.length === 1 ? 'row' : 'rows'}, {taken.reduce((s, r) => s + literals(r), 0)} literals</span><span data-good={!left.size || undefined}>{ones.length - left.size} of {ones.length} columns covered</span></>}
      top={<>
        <Seg label="Function" all={spec.lists.map((l, id) => ({ id, name: l.name }))} now={own ? null : which} onPick={(k) => fresh(null, k)} />
        <Seg label="Step" all={[{ id: 'merge', name: 'Merge the rows' }, { id: 'chart', name: 'Choose in the chart' }]} now={view} onPick={(v) => { setTouched(true); setView(v); setHand(null) }} />
      </>}>
      <div className="chip-desk tabu" ref={box} data-zoom-skip>
        <div className="tab-list" role="group" aria-label="The list. Tap a number to change its value.">
          {[...cells].map((v, m) => <button key={m} type="button" data-v={v} onClick={() => fresh(cells.slice(0, m) + valueNext[v as '0'] + cells.slice(m + 1))}><i>{m}</i><span className="sr-only"> is </span><b>{v}</b></button>)}
        </div>
        {view === 'merge' ? (
          <div className="tab-cols">
            {deep.map((col, k) => (k === 0 || all[k]) && (
              <div key={k} className="tab-col">
                <h4>{SIZE[k]}</h4>
                {!col.length && <div className="tab-none">none yet</div>}
                {col.map((x, i) => (
                  <button key={x.row} type="button" className="tab-row" aria-pressed={hand === x.row} data-block={(i > 0 && weight(col[i - 1].row) !== weight(x.row)) || undefined} data-far={(hand && dashes(hand) === k && hand !== x.row && Math.abs(weight(hand) - weight(x.row)) !== 1) || undefined} data-prime={(complete && !ticked(x.row, made)) || undefined}
                    onClick={() => tap(x.row)}>
                    <b>{x.row.replaceAll('-', '–')}</b><i className="sr-only"> rows </i><span>{cubeCells(x.row).length > 4 ? `${cubeCells(x.row).length} rows` : cubeCells(x.row).join(' ')}</span><em>{ticked(x.row, made) ? <><i className="sr-only"> ticked </i>✓</> : complete ? term(x.row) : ''}</em>
                  </button>
                ))}
              </div>
            ))}
          </div>
        ) : (
          <div className="chip-table tab-chart">
            <table>
              <thead><tr><th scope="col">row</th>{ones.map((m) => <th key={m} scope="col" data-done={!left.has(m) || undefined}>{m}</th>)}</tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r} data-now={taken.includes(r) || undefined} onClick={() => { setTouched(true); setTaken(taken.includes(r) ? taken.filter((x) => x !== r) : [...taken, r]) }}>
                    <td><button type="button" aria-pressed={taken.includes(r)}>{term(r)}</button></td>
                    {ones.map((m) => { const on = cubeCells(r).includes(m); return <td key={m} data-done={!left.has(m) || undefined} data-only={(on && rows.filter((q) => cubeCells(q).includes(m)).length === 1) || undefined}>{on ? '●' : ''}</td> })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="chip-tries">
          {view === 'merge' ? <>
            <button type="button" disabled={!made.length} onClick={() => { setTouched(true); setMade([]); setHand(null); setNote(null) }}>Start again</button>
            <button type="button" disabled={complete} onClick={() => { setTouched(true); const k = all.findIndex((c) => c.some((x) => x.of && !made.includes(x.row))); setHand(null); setNote({ title: `All ${SIZE[k].toLowerCase()} are found.`, text: `${all[k].length} new ${all[k].length === 1 ? 'row' : 'rows'}. In the column before, whatever has no tick found no partner.` }); setMade([...new Set([...made, ...all[k].map((x) => x.row)])]) }}>Finish this column</button>
          </> : <button type="button" disabled={!taken.length} onClick={() => { setTouched(true); setTaken([]) }}>Start again</button>}
        </div>
      </div>
    </Shell>
  )
}
