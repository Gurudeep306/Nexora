/*
  Nexora Motion, decide: make it yourself. Five small tasks, each with an exact
  check that answers with a case the student got wrong, never just "wrong".
*/
import { useState } from 'react'
import { agrees, behave, clash, diagonal, PARTS, rowsOf, shortlex, wrongCase, type Part, type Tile } from './rules.ts'
import type { DecideSpec, FillRow } from './spec.ts'

type MakeSpec = Extract<DecideSpec, { ask: string }>

export function Maker({ spec }: { spec: MakeSpec }) {
  return (
    <div className="am nm">
      <p className="am-ask">{spec.ask}</p>
      {spec.make === 'diagonal' && <Diagonal />}
      {spec.make === 'judge' && <Judge />}
      {spec.make === 'order' && <Order />}
      {spec.make === 'fill' && <Fill cols={spec.cols} options={spec.options} rows={spec.rows} />}
      {spec.make === 'lay' && <Lay tiles={spec.tiles} />}
      {spec.hint && <p className="am-language">Hint: {spec.hint}</p>}
    </div>
  )
}

function Result({ ok, children }: { ok?: boolean; children: React.ReactNode }) {
  return (
    <div className="am-result" data-ok={ok === undefined ? undefined : String(ok)}>
      <span>{children}</span>
    </div>
  )
}

const nth = (i: number) => String.fromCharCode(0x2081 + i)

/** Four languages the student sets. Whatever they do, D is none of them. */
function Diagonal() {
  const words = shortlex(['a', 'b'], 4)
  const [rows, setRows] = useState([[true, true, true, true], [false, true, false, true], [true, false, false, false], [false, false, true, true]])
  const d = diagonal(rows)
  const flip = (i: number, j: number) => setRows(rows.map((r, k) => (k === i ? r.map((v, l) => (l === j ? !v : v)) : r)))
  // The row that comes closest: the student's best try.
  const same = rows.map((r) => r.filter((v, j) => v === d[j]).length)
  const best = same.indexOf(Math.max(...same))
  return (
    <>
      <table className="dc-grid">
        <caption className="sr-only">Four languages and the diagonal language D. Press a cell to put a string in or take it out.</caption>
        <thead>
          <tr>
            <th scope="col">Language</th>
            {words.map((w) => (
              <th key={w} scope="col">{w || 'ε'}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              <th scope="row">L{nth(i)}</th>
              {r.map((v, j) => (
                <td key={j}>
                  <button type="button" className="am-cellbtn" data-on={v || undefined} data-empty={!v || undefined} data-wrong={i === j || undefined} aria-pressed={v} aria-label={`${words[j] || 'The empty string'} is in L${i + 1}`} onClick={() => flip(i, j)}>
                    {v ? '✓' : '·'}
                  </button>
                </td>
              ))}
            </tr>
          ))}
          <tr data-out="">
            <th scope="row">D</th>
            {d.map((v, j) => (
              <td key={j}>
                <span className="dc-out">{v ? '✓' : '·'}</span>
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      <div aria-live="polite">
        <Result>
          <b>D is not in the list.</b> The closest row is L{nth(best)}: it agrees with D on {same[best]} of 4 strings, but never on <code>{words[best] || 'ε'}</code>.
        </Result>
      </div>
    </>
  )
}

/** Be H. M₁ halts and M₂ loops on its own code; D does the opposite of what the student says about D. */
function Judge() {
  const [says, setSays] = useState<(boolean | null)[]>([null, null, null])
  const [checked, setChecked] = useState(false)
  const names = ['M₁: halts at once', 'M₂: moves right for ever', 'D: asks you, then does the opposite']
  const truth = [true, false, says[2] === null ? null : !says[2]]
  const word = (v: boolean | null) => (v === null ? '·' : v ? 'halts' : 'loops')
  const gap = says.includes(null)
  const wrong = says.findIndex((v, i) => v !== truth[i])
  return (
    <>
      <table className="dc-grid">
        <caption className="sr-only">Your answers. Press a cell to change between halts and loops.</caption>
        <thead>
          <tr>
            <th scope="col">Machine, on its own code</th>
            <th scope="col">You say</th>
            <th scope="col">It does</th>
          </tr>
        </thead>
        <tbody>
          {names.map((n, i) => (
            <tr key={n}>
              <th scope="row">{n}</th>
              <td>
                <button
                  type="button"
                  className="am-cellbtn"
                  data-empty={says[i] === null || undefined}
                  data-say={checked && !gap ? (says[i] === truth[i] ? 'good' : 'bad') : undefined}
                  aria-label={`${n.split(':')[0]}: you say ${says[i] === null ? 'nothing yet' : word(says[i])}. Press to change.`}
                  onClick={() => {
                    setSays(says.map((v, j) => (j === i ? !v : v)))
                    setChecked(false)
                  }}
                >
                  {word(says[i])}
                </button>
              </td>
              <td>
                <span className="dc-out">{checked && !gap ? word(truth[i]) : '?'}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="am-actions">
        <button type="button" className="am-btn am-btn-main" onClick={() => setChecked(true)}>
          Check
        </button>
      </div>
      <div aria-live="polite">
        {checked && gap && <Result>Answer for all three machines first.</Result>}
        {checked && !gap && (
          <Result ok={false}>
            {wrong < 2 ? (
              <>
                <b>Not yet.</b> {names[wrong].split(':')[0]} {word(truth[wrong])}: read what it does.
              </>
            ) : (
              <>
                <b>Right about M₁ and M₂, wrong about D.</b> You said {word(says[2])}, so D {word(truth[2])}. Change your answer and D changes too. No judge can win this row.
              </>
            )}
          </Result>
        )}
      </div>
    </>
  )
}

const SLOTS = 3
/** Put the parts of N in order, so that N accepts every x exactly when M halts on w. */
function Order() {
  const [parts, setParts] = useState<Part[]>([])
  const [checked, setChecked] = useState(false)
  const bad = wrongCase(parts)
  const set = (p: Part[]) => {
    setParts(p)
    setChecked(false)
  }
  return (
    <>
      <div className="dc-picks" role="group" aria-label="Parts">
        {(Object.keys(PARTS) as Part[]).map((p) => (
          <button key={p} type="button" className="am-btn" disabled={parts.length >= SLOTS} onClick={() => set([...parts, p])}>
            {PARTS[p]}
          </button>
        ))}
      </div>
      <ol className="dc-order" aria-label="Your machine N">
        {Array.from({ length: SLOTS }, (_, i) => (
          <li key={i} data-empty={!parts[i] || undefined}>
            <b>{i + 1}</b>
            {parts[i] ? PARTS[parts[i]] : 'empty'}
          </li>
        ))}
      </ol>
      <div className="am-actions">
        <button type="button" className="am-btn am-btn-main" disabled={!parts.length} onClick={() => setChecked(true)}>
          Check
        </button>
        <button type="button" className="am-btn" disabled={!parts.length} onClick={() => set(parts.slice(0, -1))}>
          Take the last one off
        </button>
      </div>
      <div aria-live="polite">
        {checked &&
          (bad ? (
            <Result ok={false}>
              <b>Not yet.</b> Take an M that {bad.w ? 'halts' : 'loops'} on w{parts.includes('runx') ? ` and ${bad.x ? 'halts' : 'loops'} on x` : ''}. Your N {bad.does === 'accepts' ? 'accepts x' : bad.does === 'rejects' ? 'stops without accepting x' : 'loops on x'}, but it should {bad.w ? 'accept every x' : 'accept nothing'}.
            </Result>
          ) : (
            <Result ok>
              <b>Correct in every case.</b> M halts on w: N {behave(parts, true, true)} every x. M loops on w: N {behave(parts, false, true)} on every x.
            </Result>
          ))}
      </div>
    </>
  )
}

function Fill({ cols, options, rows }: { cols: string[]; options: string[]; rows: FillRow[] }) {
  const [mine, setMine] = useState<(number | null)[][]>(rows.map((r) => r.cells.map(() => null)))
  const [checked, setChecked] = useState(false)
  const cells = rows.flatMap((r, i) => r.cells.map((right, j) => ({ i, j, right, got: mine[i][j] })))
  const gaps = cells.filter((c) => c.got === null).length
  const wrong = cells.filter((c) => c.got !== null && c.got !== c.right)
  const first = wrong[0]
  return (
    <>
      <table className="dc-grid">
        <caption className="sr-only">Press a cell to change its answer.</caption>
        <thead>
          <tr>
            <th scope="col">Question</th>
            {cols.map((c) => (
              <th key={c} scope="col">{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.q}>
              <th scope="row">{r.q}</th>
              {r.cells.map((right, j) => {
                const got = mine[i][j]
                return (
                  <td key={j}>
                    <button
                      type="button"
                      className="am-cellbtn"
                      data-empty={got === null || undefined}
                      data-say={checked && got !== null ? (got === right ? 'good' : 'bad') : undefined}
                      data-wrong={(checked && first?.i === i && first.j === j) || undefined}
                      aria-label={`${r.q}, ${cols[j]}: ${got === null ? 'no answer yet' : options[got]}. Press to change.`}
                      onClick={() => {
                        setMine(mine.map((m, k) => (k === i ? m.map((v, l) => (l === j ? ((v ?? -1) + 1) % options.length : v)) : m)))
                        setChecked(false)
                      }}
                    >
                      {got === null ? '·' : options[got]}
                    </button>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="am-actions">
        <button type="button" className="am-btn am-btn-main" onClick={() => setChecked(true)}>
          Check
        </button>
        <button
          type="button"
          className="am-btn"
          onClick={() => {
            setMine(rows.map((r) => r.cells.map(() => null)))
            setChecked(false)
          }}
        >
          Clear
        </button>
      </div>
      <div aria-live="polite">
        {checked &&
          (first ? (
            <Result ok={false}>
              <b>{wrong.length === 1 ? 'One is wrong.' : `${wrong.length} are wrong.`}</b> {rows[first.i].q}, {cols[first.j]}: {options[first.right]}. {rows[first.i].say}
            </Result>
          ) : gaps ? (
            <Result>
              <b>{gaps === cells.length ? 'Fill in a cell first.' : 'Right so far.'}</b> {gaps} still to fill.
            </Result>
          ) : (
            <Result ok>
              <b>All {cells.length} correct.</b> Now say the reason of each one aloud.
            </Result>
          ))}
      </div>
    </>
  )
}

const LONGEST = 8
function Lay({ tiles }: { tiles: Tile[] }) {
  const [seq, setSeq] = useState<number[]>([])
  const rows = rowsOf(tiles, seq)
  const bad = clash(rows)
  const won = seq.length > 0 && rows[0] === rows[1]
  const lead = rows[0].length - rows[1].length
  return (
    <>
      <div className="dc-picks" role="group" aria-label="Tiles">
        {tiles.map(([t, b], i) => (
          <button key={i} type="button" className="dc-tile" disabled={won || bad >= 0 || seq.length >= LONGEST} onClick={() => setSeq([...seq, i])}>
            <span className="sr-only">Lay tile {i + 1}, top </span>
            <b>{t}</b>
            <span className="sr-only">, bottom </span>
            <b>{b}</b>
          </button>
        ))}
      </div>
      <div className="dc-rows" role="group" aria-label={`Top: ${rows[0] || 'empty'}. Bottom: ${rows[1] || 'empty'}.`}>
        {rows.map((r, k) => (
          <div key={k} className="dc-row" aria-hidden="true">
            <span>{k ? 'Bottom' : 'Top'}</span>
            {[...r].map((c, i) => (
              <i key={i} data-bad={i === bad || undefined}>
                {c}
              </i>
            ))}
          </div>
        ))}
      </div>
      <div className="am-actions">
        <button type="button" className="am-btn" disabled={!seq.length} onClick={() => setSeq(seq.slice(0, -1))}>
          Take the last one off
        </button>
        <button type="button" className="am-btn" disabled={!seq.length} onClick={() => setSeq([])}>
          Start again
        </button>
      </div>
      <div aria-live="polite">
        {won ? (
          <Result ok>
            <b>A match.</b> Tiles {seq.map((i) => i + 1).join(', ')} spell <code>{rows[0]}</code> in both rows.
          </Result>
        ) : bad >= 0 ? (
          <Result ok={false}>
            <b>Stuck.</b> Letter {bad + 1} differs, and no later tile can repair it. Take the last tile off.
          </Result>
        ) : (
          seq.length > 0 &&
          agrees(rows) && (
            <Result>
              {lead > 0 ? 'The top' : 'The bottom'} is ahead by <code>{(lead > 0 ? rows[0] : rows[1]).slice(-Math.abs(lead))}</code>.{seq.length >= LONGEST ? ' That is 8 tiles: a shorter match exists.' : ''}
            </Result>
          )
        )}
      </div>
    </>
  )
}
