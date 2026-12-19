/*
  The console's Tests tab under Nexora Ink (04-practice-gate.md §2.3.5): a
  vertical case list (samples, your tests, then "Your input") with each
  case's state after a run or a submit, and the chosen case's Input,
  Expected and Your output side by side. A failed case marks its first
  differing line. The footer adds tests (one, many pasted, or .in/.out files)
  and opens Generate tests (the existing AI tests panel).
*/
import { useMemo, useRef, useState, type ReactNode } from 'react'
import { Icon } from '@/components/icon/Icon'
import { Check, Plus, Trash2, X } from '@/components/icon/lucide'
import { Button } from '@/components/sc/button'
import { Textarea } from '@/components/sc/textarea'
import { pairTestFiles, parsePastedTests } from '@/components/solve/TestcaseDeck'
import { firstMismatch } from '@/components/solve/compare'
import type { Testcase } from '@/components/solve/types'
import type { CaseStatus } from './verdictWords'

type NewCase = { label: string; input: string; expected_output: string }

export interface CaseResult {
  status: CaseStatus
  timeMs?: number
  actual?: string
  stderr?: string
}

export interface InkTestsProps {
  testcases: Testcase[]
  /** -1 = Your input. */
  selected: number
  onSelect: (i: number) => void
  customInput: string
  onCustomInput: (v: string) => void
  onAdd: (tc: NewCase) => Promise<boolean>
  onAddMany: (tcs: NewCase[]) => Promise<number>
  onDelete: (id: number) => Promise<void>
  /** Results by case index; index -1 is Your input. */
  results: Map<number, CaseResult>
  onRunCase: (i: number) => void
  onDryRunCase: (i: number) => void
  /** Generate tests (the AI tests panel), shown in place of the cases. */
  generate?: ReactNode
  /** A status line about tests being made in the background. */
  notice?: ReactNode
}

export function InkTests(p: InkTestsProps) {
  const [mode, setMode] = useState<null | 'add' | 'paste' | 'generate'>(null)
  const [failedOnly, setFailedOnly] = useState(false)
  const shown = useMemo(
    () => p.testcases.map((t, i) => ({ t, i })).filter(({ i }) => !failedOnly || p.results.get(i)?.status === 'fail'),
    [p.testcases, p.results, failedOnly],
  )

  if (mode === 'generate' && p.generate) {
    return (
      <div className="svt-generate">
        <div className="svt-generate-head">
          <span>Generate tests</span>
          <button type="button" className="sv-link" onClick={() => setMode(null)}>
            Back to the tests
          </button>
        </div>
        {p.generate}
      </div>
    )
  }

  return (
    <div className="svt">
      <div className="svt-list">
        {p.testcases.length > 10 && (
          <label className="svt-filter">
            <input type="checkbox" checked={failedOnly} onChange={(e) => setFailedOnly(e.target.checked)} /> Failed only
          </label>
        )}
        <ul aria-label="Test cases">
          {shown.map(({ t, i }) => (
            <CaseRow key={t.id ?? `n${i}`} label={t.label || `Test ${i + 1}`} active={p.selected === i} result={p.results.get(i)} onSelect={() => p.onSelect(i)} />
          ))}
          <CaseRow label="Your input" active={p.selected === -1} result={p.results.get(-1)} onSelect={() => p.onSelect(-1)} />
        </ul>
        <div className="svt-list-foot">
          <button type="button" className="sv-link" onClick={() => setMode(mode === 'add' ? null : 'add')} aria-expanded={mode === 'add'}>
            <Icon icon={Plus} size={16} aria-hidden="true" /> Add test
          </button>
          {p.generate && (
            <button type="button" className="sv-link" onClick={() => setMode('generate')}>
              Generate tests
            </button>
          )}
        </div>
      </div>
      <div className="svt-detail">
        {p.notice}
        {mode === 'add' || mode === 'paste' ? (
          <AddForm mode={mode} onMode={setMode} count={p.testcases.length} onAdd={p.onAdd} onAddMany={p.onAddMany} />
        ) : p.selected === -1 ? (
          <CustomCase value={p.customInput} onChange={p.onCustomInput} result={p.results.get(-1)} onRun={() => p.onRunCase(-1)} onDryRun={() => p.onDryRunCase(-1)} />
        ) : p.testcases[p.selected] ? (
          <CaseDetail
            tc={p.testcases[p.selected]}
            result={p.results.get(p.selected)}
            onRun={() => p.onRunCase(p.selected)}
            onDryRun={() => p.onDryRunCase(p.selected)}
            onDelete={p.testcases[p.selected].id != null ? () => void p.onDelete(p.testcases[p.selected].id as number) : undefined}
          />
        ) : (
          <p className="svt-empty">No tests yet. Add one, or run on your own input.</p>
        )}
      </div>
    </div>
  )
}

function CaseRow({ label, active, result, onSelect }: { label: string; active: boolean; result?: CaseResult; onSelect: () => void }) {
  const status = result?.status ?? 'none'
  const word = status === 'pass' ? 'passed' : status === 'fail' ? 'failed' : status === 'run' ? 'ran' : 'not run yet'
  return (
    <li>
      <button type="button" className="svt-case" aria-current={active || undefined} onClick={onSelect}>
        <StatusGlyph status={status} />
        <span className="svt-case-label">{label}</span>
        <span className="sr-only">, {word}</span>
        {result?.timeMs != null && <span className="svt-case-ms">{Math.round(result.timeMs)} ms</span>}
      </button>
    </li>
  )
}

function StatusGlyph({ status }: { status: CaseStatus }) {
  if (status === 'pass') return <Icon icon={Check} size={16} className="svt-glyph" data-s="pass" aria-hidden="true" />
  if (status === 'fail') return <Icon icon={X} size={16} className="svt-glyph" data-s="fail" aria-hidden="true" />
  return <span className="svt-glyph svt-ring" data-s={status} aria-hidden="true" />
}

function Block({ label, text, mark }: { label: string; text: string | undefined; mark?: number }) {
  const lines = (text ?? '').replace(/\r/g, '').replace(/\n$/, '').split('\n')
  const empty = !text || !text.trim()
  return (
    <figure className="svt-block">
      <figcaption>{label}</figcaption>
      {empty ? (
        <p className="svt-none">{label === 'Your output' ? 'No output' : 'Empty'}</p>
      ) : (
        <pre tabIndex={0} aria-label={label}>
          {lines.map((l, i) => (
            <span key={i} className="svt-line" data-mark={mark === i + 1 || undefined}>
              <span className="svt-ln" aria-hidden="true">
                {i + 1}
              </span>
              {l || ' '}
              {'\n'}
            </span>
          ))}
        </pre>
      )}
    </figure>
  )
}

function CaseDetail({ tc, result, onRun, onDryRun, onDelete }: { tc: Testcase; result?: CaseResult; onRun: () => void; onDryRun: () => void; onDelete?: () => void }) {
  const at = result?.status === 'fail' && result.actual != null ? firstMismatch(tc.expected_output ?? '', result.actual) : null
  return (
    <div className="svt-case-detail">
      <div className="svt-actions">
        <button type="button" className="sv-link" onClick={onRun}>
          Run this
        </button>
        <button type="button" className="sv-link" onClick={onDryRun}>
          Dry run this
        </button>
        <button type="button" className="sv-link" onClick={() => void navigator.clipboard?.writeText(tc.input)}>
          Copy input
        </button>
        {onDelete && (
          <button type="button" className="sv-link sv-link-quiet" onClick={onDelete} aria-label={`Delete ${tc.label || 'this test'}`}>
            <Icon icon={Trash2} size={16} aria-hidden="true" /> Delete
          </button>
        )}
      </div>
      {at && (
        <p className="svt-diff-note" role="note">
          First difference on line {at.line}: expected <code>{at.expected}</code>, yours <code>{at.actual}</code>.
        </p>
      )}
      <div className="svt-cols">
        <Block label="Input" text={tc.input} />
        <Block label="Expected" text={tc.expected_output} mark={at?.line} />
        {result?.actual != null && <Block label="Your output" text={result.actual} mark={at?.line} />}
      </div>
      {result?.stderr && <Block label="Errors (stderr)" text={result.stderr} />}
    </div>
  )
}

function CustomCase({ value, onChange, result, onRun, onDryRun }: { value: string; onChange: (v: string) => void; result?: CaseResult; onRun: () => void; onDryRun: () => void }) {
  return (
    <div className="svt-case-detail">
      <div className="svt-actions">
        <button type="button" className="sv-link" onClick={onRun} disabled={!value.trim()}>
          Run this
        </button>
        <button type="button" className="sv-link" onClick={onDryRun} disabled={!value.trim()}>
          Dry run this
        </button>
      </div>
      <div className="svt-cols">
        <label className="svt-block">
          <span className="svt-cap">Your input</span>
          <Textarea value={value} onChange={(e) => onChange(e.target.value)} placeholder="Type any input, then Run" className="svt-input" />
        </label>
        {result?.actual != null && <Block label="Your output" text={result.actual} />}
      </div>
      {result?.stderr && <Block label="Errors (stderr)" text={result.stderr} />}
    </div>
  )
}

function AddForm({ mode, onMode, count, onAdd, onAddMany }: { mode: 'add' | 'paste'; onMode: (m: null | 'add' | 'paste') => void; count: number; onAdd: (tc: NewCase) => Promise<boolean>; onAddMany: (tcs: NewCase[]) => Promise<number> }) {
  const [input, setInput] = useState('')
  const [expected, setExpected] = useState('')
  const [pasted, setPasted] = useState('')
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)
  const many = async (cases: NewCase[], from: string) => {
    if (!cases.length) {
      setNote(`No tests found in ${from}.`)
      return
    }
    setBusy(true)
    const n = await onAddMany(cases)
    setBusy(false)
    setNote(n ? `Added ${n} test${n === 1 ? '' : 's'}.` : 'Those tests are already here.')
    if (n) onMode(null)
  }
  return (
    <div className="svt-add">
      <div className="svt-actions">
        <button type="button" className="sv-link" aria-pressed={mode === 'add'} onClick={() => onMode('add')}>
          One test
        </button>
        <button type="button" className="sv-link" aria-pressed={mode === 'paste'} onClick={() => onMode('paste')}>
          Paste many
        </button>
        <button type="button" className="sv-link" onClick={() => fileRef.current?.click()}>
          Import .in and .out files
        </button>
        <input
          ref={fileRef}
          type="file"
          multiple
          hidden
          accept=".in,.out,.ans,.a,.txt,.inp,.ok,.input,.output,.expected,text/plain"
          onChange={async (e) => {
            const list = e.target.files
            if (!list) return
            const files = await Promise.all([...list].filter((f) => f.size <= 2 * 1024 * 1024).map(async (f) => ({ name: f.name, text: await f.text() })))
            await many(pairTestFiles(files), 'those files')
            e.target.value = ''
          }}
        />
        <button type="button" className="sv-link sv-link-quiet" onClick={() => onMode(null)}>
          Cancel
        </button>
      </div>
      {mode === 'add' ? (
        <div className="svt-cols">
          <label className="svt-block">
            <span className="svt-cap">Input</span>
            <Textarea value={input} onChange={(e) => setInput(e.target.value)} className="svt-input" />
          </label>
          <label className="svt-block">
            <span className="svt-cap">Expected output</span>
            <Textarea value={expected} onChange={(e) => setExpected(e.target.value)} className="svt-input" />
          </label>
        </div>
      ) : (
        <label className="svt-block">
          <span className="svt-cap">Separate tests with a line of ===, and each input from its expected output with a line of ---.</span>
          <Textarea value={pasted} onChange={(e) => setPasted(e.target.value)} placeholder={'3\n1 2 3\n---\n6\n===\n1\n5\n---\n5'} className="svt-input" />
        </label>
      )}
      <div className="svt-actions">
        {mode === 'add' ? (
          <Button
            size="sm"
            variant="secondary"
            disabled={busy || !input.trim()}
            onClick={async () => {
              setBusy(true)
              const ok = await onAdd({ label: `Your test ${count + 1}`, input, expected_output: expected })
              setBusy(false)
              if (ok) onMode(null)
            }}
          >
            Add the test
          </Button>
        ) : (
          <Button size="sm" variant="secondary" disabled={busy || !pasted.trim()} onClick={() => void many(parsePastedTests(pasted), 'the pasted text')}>
            Add {parsePastedTests(pasted).length || ''} tests
          </Button>
        )}
        {note && (
          <span className="svt-note" role="status">
            {note}
          </span>
        )}
      </div>
    </div>
  )
}
