/*
  Nexora Motion under Ink: the code panel and the variables strip
  (docs/redesign/03 §G4, research/12 §3.3).

  Code: the current line is an 8% ink band with a 2px accent bar in the
  gutter (the bar is ink when an item on the stage holds the frame's one
  accent); the line that just ran keeps a 4% band (Python Tutor's next /
  just-ran pair, made monochrome). Line numbers only when the step sentence
  cites a line. On a phone the panel shows a four-line window that keeps the
  current line in the middle, with "Show all code".

  Variables: `name = value` pairs in mono, names in the index grey, values in
  ink; a value that changed this step is underlined for that step.
*/
import { useState } from 'react'

export interface CodePanelProps {
  lang: string
  lines: string[]
  /** 1-based current line. */
  line?: number
  /** 1-based line that ran in the step before. */
  ran?: number
  /** The step sentence names a line: show numbers. */
  numbers?: boolean
  /** An item on the stage holds the accent this frame: the gutter bar is ink. */
  accentTaken?: boolean
}

/** Phone window (03 §G4): four lines around the current one. */
const WINDOW = 4

export function CodePanel({ lang, lines, line, ran, numbers, accentTaken }: CodePanelProps) {
  const [all, setAll] = useState(false)
  const cur = line ? line - 1 : -1
  const from = Math.max(0, Math.min(lines.length - WINDOW, cur - 1))
  const windowed = !all && lines.length > WINDOW + 1
  return (
    <div className="fig-code" data-windowed={windowed || undefined} data-accent-taken={accentTaken || undefined}>
      <pre aria-label={`${lang} code`} tabIndex={0}>
        {lines.map((l, i) => (
          <span
            key={i}
            className="fig-code-line"
            data-on={i === cur || undefined}
            data-ran={(ran !== undefined && ran - 1 === i && i !== cur) || undefined}
            data-out={(windowed && (i < from || i >= from + WINDOW)) || undefined}
            aria-current={i === cur ? 'step' : undefined}
          >
            {numbers && <span className="fig-code-num">{i + 1}</span>}
            {l || ' '}
          </span>
        ))}
      </pre>
      {lines.length > WINDOW + 1 && (
        <button type="button" className="fig-text-btn fig-code-all" onClick={() => setAll((a) => !a)} aria-expanded={all}>
          {all ? 'Show less code' : 'Show all code'}
        </button>
      )}
    </div>
  )
}

export function VarsStrip({ vars, before }: { vars: Record<string, string | number>; before?: Record<string, string | number> }) {
  const entries = Object.entries(vars)
  if (!entries.length) return null
  return (
    <dl className="fig-vars" aria-label="Variables">
      {entries.map(([k, v]) => (
        <div key={k} className="fig-var" data-changed={(before !== undefined && before[k] !== v) || undefined}>
          <dt>{k}</dt>
          <dd>{String(v)}</dd>
        </div>
      ))}
    </dl>
  )
}
