/*
  The console's Output tab under Nexora Ink (04-practice-gate.md §2.3.5): the
  run history, one collapsible entry per Run or Submit ("Run · 14:02 · Sample
  2 differs · 46 ms"), the latest open. Kept for the session in
  sessionStorage (last 30 per problem). Inside: stdout, then stderr or the
  compiler log, with line numbers. Compile errors and their "What it means"
  sit above, and "Analyse this run" opens the existing analysis.
*/
import { useState, type ReactNode } from 'react'
import type { RunEntry } from './runHistory'

const time = (t: number) => new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

export function InkOutput({ entries, busy, issues, analysis }: { entries: RunEntry[]; busy?: ReactNode; issues?: ReactNode; analysis?: (close: () => void) => ReactNode }) {
  const [analysing, setAnalysing] = useState<number | null>(null)
  return (
    <div className="svo">
      {busy}
      {issues}
      {!entries.length && !busy && <p className="svt-empty">Nothing run yet. Run checks the selected test (Ctrl+Enter); Submit checks them all.</p>}
      {entries.map((e, i) => (
        <details key={e.id} className="svo-entry" open={i === 0} data-tone={e.words.tone}>
          <summary>
            <span className="svo-kind">{e.kind === 'run' ? 'Run' : 'Submit'}</span>
            <span className="svo-dot" aria-hidden="true">
              ·
            </span>
            <span className="svo-time">{time(e.at)}</span>
            <span className="svo-dot" aria-hidden="true">
              ·
            </span>
            <span className="svo-title">{e.words.title}</span>
            {e.words.facts.map((f) => (
              <span key={f} className="svo-fact">
                {f}
              </span>
            ))}
          </summary>
          <div className="svo-body">
            {e.cases && e.cases.length > 0 && (
              <p className="svo-cases">
                {e.cases.filter((c) => c.passed).length} of {e.cases.length} tests passed
                {e.cases.find((c) => !c.passed) ? `; first failure: ${e.cases.find((c) => !c.passed)!.label}` : ''}.
              </p>
            )}
            <Log label={e.kind === 'submit' && e.cases?.some((c) => !c.passed) ? 'Your output on the failing test' : 'Output (stdout)'} text={e.stdout} />
            {e.stderr && <Log label="Errors (stderr)" text={e.stderr} />}
            {analysis && i === 0 && (
              <div className="svo-analyse">
                {analysing === e.id ? (
                  analysis(() => setAnalysing(null))
                ) : (
                  <button type="button" className="sv-link" onClick={() => setAnalysing(e.id)}>
                    Analyse this run
                  </button>
                )}
              </div>
            )}
          </div>
        </details>
      ))}
    </div>
  )
}

function Log({ label, text }: { label: string; text: string }) {
  const lines = text.replace(/\r/g, '').replace(/\n$/, '').split('\n')
  return (
    <figure className="svt-block svo-log">
      <figcaption>{label}</figcaption>
      {text.trim() ? (
        <pre tabIndex={0} aria-label={label}>
          {lines.map((l, i) => (
            <span key={i} className="svt-line">
              <span className="svt-ln" aria-hidden="true">
                {i + 1}
              </span>
              {l || ' '}
              {'\n'}
            </span>
          ))}
        </pre>
      ) : (
        <p className="svt-none">No output</p>
      )}
    </figure>
  )
}
