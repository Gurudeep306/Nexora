/*
  Nexora Motion, grammars: fill the CYK table yourself. Choose a cell, then the
  variables that can make its piece. Check marks the first cell that is wrong,
  because every cell above it depends on it.
*/
import { useMemo, useState } from 'react'
import { cyk, variables } from './grammar.ts'
import { ruleRows } from './views.ts'
import { grammarOf, type GrammarSpec } from './spec.ts'

export function FillTable({ spec }: { spec: GrammarSpec }) {
  const g = useMemo(() => grammarOf(spec), [spec])
  const word = useMemo(() => [...spec.word!], [spec])
  const cells = useMemo(() => cyk(g, word), [g, word])
  const vars = variables(g)
  const n = word.length
  const [mine, setMine] = useState<Record<string, string[]>>({})
  const [open, setOpen] = useState('0.0')
  const [bad, setBad] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const key = (i: number, j: number) => `${i}.${j}`
  const pieceOf = (k: string) => {
    const [i, j] = k.split('.').map(Number)
    return word.slice(i, j + 1).join('')
  }
  const has = mine[open] ?? []
  const toggle = (v: string) => {
    setMine({ ...mine, [open]: vars.filter((x) => (x === v ? !has.includes(x) : has.includes(x))) })
    setBad(null)
    setDone(false)
  }
  const check = () => {
    const wrong = cells.find((c) => (mine[key(c.i, c.j)] ?? []).join() !== c.vars.join())
    setBad(wrong ? key(wrong.i, wrong.j) : null)
    setDone(!wrong)
    if (wrong) setOpen(key(wrong.i, wrong.j))
  }
  const want = bad ? cells.find((c) => key(c.i, c.j) === bad)! : null
  const miss = want?.vars.find((v) => !(mine[bad!] ?? []).includes(v))
  const extra = want ? (mine[bad!] ?? []).find((v) => !want.vars.includes(v)) : undefined

  return (
    <div className="am gm nm">
      <p className="am-ask">{spec.ask}</p>
      <div className="gm-stage" data-rules="">
        <dl className="gm-rules">
          {ruleRows(g).map((r) => (
            <div key={r.lhs}>
              <dt>{r.lhs}</dt>
              <dd>
                {r.alts.map((a, i) => (
                  <span key={a.text}>
                    {i > 0 && <i>|</i>}
                    <b>{a.text}</b>
                  </span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
        <div className="gm-pyramid" style={{ '--n': n } as React.CSSProperties}>
          {[...Array(n).keys()].reverse().map((d) => (
            <div key={d}>
              {[...Array(n - d).keys()].map((i) => {
                const k = key(i, i + d)
                const vs = mine[k] ?? []
                return (
                  <button key={k} type="button" className="gm-slot" data-empty={!vs.length || undefined} data-open={k === open || undefined} data-wrong={k === bad || undefined} aria-pressed={k === open} aria-label={`Piece ${pieceOf(k)}: ${vs.join(', ') || 'no variable'}`} onClick={() => setOpen(k)}>
                    {vs.join(',') || '–'}
                  </button>
                )
              })}
            </div>
          ))}
          <div aria-hidden="true">
            {word.map((c, i) => (
              <span key={i} className="gm-letter">
                {c}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="gm-pick" role="group" aria-label={`Variables for the piece ${pieceOf(open)}`}>
        <span>
          Who can make <b className="gm-mono">{pieceOf(open)}</b>?
        </span>
        <span className="am-seg">
          {vars.map((v) => (
            <button key={v} type="button" className="gm-mono" aria-pressed={has.includes(v)} onClick={() => toggle(v)}>
              {v}
            </button>
          ))}
        </span>
      </div>
      <div className="am-actions">
        <button type="button" className="am-btn am-btn-main" onClick={check}>
          Check
        </button>
        <button
          type="button"
          className="am-btn"
          onClick={() => {
            setMine({})
            setBad(null)
            setDone(false)
            setOpen('0.0')
          }}
        >
          Clear
        </button>
      </div>
      <div aria-live="polite">
        {bad && want && (
          <div className="am-result" data-ok="false">
            <span>
              <b>Look at the piece {pieceOf(bad)}.</b>{' '}
              {miss ? `${miss} can make it: ${reason(want, miss, word)}.` : `${extra} cannot make it. No rule for ${extra} fits any cut.`}
            </span>
          </div>
        )}
        {done && (
          <div className="am-result" data-ok="true">
            <span>
              <b>Every cell is right.</b> The top cell {cells[cells.length - 1].vars.includes(g.start) ? `holds ${g.start}, so ${spec.word} is generated.` : `has no ${g.start}, so ${spec.word} is not generated.`}
            </span>
          </div>
        )}
        {!bad && !done && spec.clue && <p className="am-language">Hint: {spec.clue}</p>}
      </div>
    </div>
  )
}

function reason(c: { i: number; j: number; joins: { split: number; left: string; right: string; head: string }[] }, v: string, word: string[]): string {
  const j = c.joins.find((x) => x.head === v)
  return j ? `cut it as ${word.slice(c.i, j.split + 1).join('')} and ${word.slice(j.split + 1, c.j + 1).join('')}, and use ${v} → ${j.left}${j.right}` : `use ${v} → ${word[c.i]}`
}
