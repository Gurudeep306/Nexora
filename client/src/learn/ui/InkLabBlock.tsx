import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Check, Copy, Footprints, Pencil, RotateCcw, X } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { Button } from '@/components/sc/button'
import { Segmented } from '@/components/sc/segmented'
import { api, ApiError } from '@/lib/api'
import { parseDiagnostics } from '@/lib/diagnostics'
import { compareOutput, diffSummary, showTrailing, splitLines, type OutputCompare } from '@/lib/lineDiff'
import type { RunResult } from '@/components/solve/types'
import { tokenize } from '../engine/code'
import type { Ask } from '../content/languages/pack'
import { Inline } from '../md'
import { PL_LANGS, plInfo, usePlLang, type PlLang } from '../content/languages/langs'
import './lab-ink.css'
import { setIn, Soft, softBreaks } from './pl/Code'

/*
  A lab of the programming languages course under Nexora Ink
  (docs/redesign/03-learn.md §I3): one complete program per language. Predict
  the output, edit, run it on the site's judge (⌘↵), and see exactly how your
  output differs from the lesson's: compared byte for byte, like the course's
  own verification (scripts/languages/verify.mjs).
*/

const CodeEditor = lazy(() => import('@/components/solve/CodeEditor').then((m) => ({ default: m.CodeEditor })))
const DryRunPanel = lazy(() => import('@/components/solve/dryrun/DryRunPanel').then((m) => ({ default: m.DryRunPanel })))

const RETRY_S = 5
const UNDO_MS = 6000

function Source({ line, lang }: { line: string; lang: PlLang }) {
  const breaks = softBreaks(line)
  let at = 0
  return (
    <>
      {tokenize(line, lang).map((t, k) => {
        const start = at
        at += t.t.length
        return (
          <span key={k} className={t.k ? `tok-${t.k}` : undefined}>
            <Soft text={t.t} from={start} breaks={breaks} />
          </span>
        )
      })}
    </>
  )
}

function Highlighted({ code, lang, marks }: { code: string; lang: PlLang; marks?: Set<number> }) {
  return (
    <pre className="lab-code" tabIndex={0} aria-label={`${plInfo(lang).label} code`}>
      {code.split('\n').map((l, i) => (
        <div key={i} className="lab-line" data-mark={marks?.has(i + 1) || undefined}>
          <span className="lab-ln" aria-hidden="true">
            {i + 1}
          </span>
          <span className="lab-src" style={setIn(l)}>
            <Source line={l} lang={lang} />
            {!l && ' '}
          </span>
        </div>
      ))}
    </pre>
  )
}

type Run =
  | { state: 'idle' }
  | { state: 'running'; retry?: boolean }
  | { state: 'busy' }
  | { state: 'done'; res: RunResult; code: string; input: string }
  | { state: 'failed'; message: string }

type View = 'expected' | 'yours' | 'diff'

export function InkLabBlock({ code: programs, out, title, note, stdin = '', ask, onGuess }: { code: Partial<Record<PlLang, string>>; out: Partial<Record<PlLang, string>>; title?: string; note?: string; stdin?: string; /** A prediction to make before the output shows (the languages course's Predict). */ ask?: Ask; onGuess?: (option: number) => void }) {
  const chosen = usePlLang()
  const have = PL_LANGS.filter((l) => programs[l.id])
  const [picked, setPicked] = useState<PlLang | null>(null)
  const lang: PlLang = picked && programs[picked] ? picked : programs[chosen] ? chosen : (have[0]?.id ?? chosen)
  const original = programs[lang] ?? ''
  const [edits, setEdits] = useState<Partial<Record<PlLang, string>>>({})
  const code = edits[lang] ?? original
  const edited = code !== original
  const [input, setInput] = useState(stdin)
  const [editing, setEditing] = useState(false)
  const [shown, setShown] = useState(false)
  const [run, setRun] = useState<Run>({ state: 'idle' })
  const [view, setView] = useState<View>('diff')
  const [visual, setVisual] = useState(false)
  const [undo, setUndo] = useState<{ lang: PlLang; code: string } | null>(null)
  const [copied, setCopied] = useState(false)
  const [ticks, setTicks] = useState(0)
  const [guess, setGuess] = useState<number | null>(null)
  const runBtn = useRef<HTMLButtonElement>(null)
  const info = plInfo(lang)
  const recorded = out[lang]

  // The running label shows only after 150 ms and counts seconds.
  useEffect(() => {
    if (run.state !== 'running') return
    const id = window.setInterval(() => setTicks((t) => t + 1), 250)
    return () => window.clearInterval(id)
  }, [run.state])
  useEffect(() => {
    if (!undo) return
    const id = window.setTimeout(() => setUndo(null), UNDO_MS)
    return () => window.clearTimeout(id)
  }, [undo])
  useEffect(() => {
    if (!copied) return
    const id = window.setTimeout(() => setCopied(false), 1500)
    return () => window.clearTimeout(id)
  }, [copied])

  if (!have.length) return null

  const doRun = async (retry = false): Promise<void> => {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setRun({ state: 'failed', message: 'Running needs a connection. Editing still works.' })
      return
    }
    setTicks(0)
    setRun({ state: 'running', retry })
    setShown(true)
    try {
      const res = await api.post<RunResult>('/api/run', { code, input, language: info.judge }, { timeoutMs: 90000 })
      setRun({ state: 'done', res, code, input })
      setView(res.verdict === 'OK' && recorded !== undefined ? 'diff' : 'yours')
    } catch (e) {
      const busy = e instanceof ApiError && (e.status === 429 || e.status === 503)
      if (busy && !retry) {
        setRun({ state: 'busy' })
        await new Promise((r) => window.setTimeout(r, RETRY_S * 1000))
        return doRun(true)
      }
      setRun({ state: 'failed', message: e instanceof ApiError ? e.message : 'Could not reach the code runner. Check your connection and try again.' })
    }
  }
  const switchTo = (l: PlLang) => {
    setPicked(l)
    setRun({ state: 'idle' })
    setVisual(false)
  }
  const reset = () => {
    setUndo({ lang, code })
    setEdits((e) => ({ ...e, [lang]: undefined }))
    setRun({ state: 'idle' })
  }
  const copy = () => {
    void navigator.clipboard?.writeText(code).then(() => setCopied(true))
  }

  const live = run.state === 'done' && run.code === code && run.input === input ? run.res : null
  const ok = live?.verdict === 'OK'
  const errText = live && !ok ? [live.stderr, live.error].filter(Boolean).join('\n') : ''
  const diags = live && live.verdict === 'CE' ? parseDiagnostics(errText, info.judge).filter((d) => d.line > 0) : []
  const compare: OutputCompare | null = live && ok && recorded !== undefined && input === stdin ? compareOutput(recorded, live.output, { finalNewline: false }) : null
  const lineCount = code.split('\n').length
  const elapsed = run.state === 'running' ? ticks * 250 : 0
  const runLabel = run.state === 'busy' ? 'Waiting…' : run.state === 'running' && elapsed >= 250 ? `Running… ${Math.floor(elapsed / 1000)} s` : 'Run'

  let status = ''
  if (run.state === 'busy') status = `The runner is busy. Trying again in ${RETRY_S} s…`
  else if (run.state === 'failed') status = run.message
  else if (live && live.verdict === 'CE') status = `It didn't compile${diags.length ? `: ${diags.length} error${diags.length === 1 ? '' : 's'}` : ''}.`
  else if (live && live.verdict === 'TLE') status = 'It ran too long and was stopped (time limit).'
  else if (live && !ok) status = `It stopped with an error${/exit(ed)? (code|status)? ?(\d+)/i.exec(errText)?.[0] ? ` (${/exit(ed)? (code|status)? ?(\d+)/i.exec(errText)?.[0]})` : ''}.`
  else if (compare) status = diffSummary(compare)
  else if (live && input !== stdin) status = 'Ran with your own input, so there is nothing to compare with.'
  else if (live) status = 'Ran.'

  const views = [
    { value: 'expected' as View, label: 'Expected' },
    { value: 'yours' as View, label: 'Yours' },
    { value: 'diff' as View, label: 'Differences' },
  ]

  return (
    <figure className="lab" aria-label={`${info.label} lab: ${title ?? 'code'}`}>
      {/* The predict beat has its own heading; a lab on its own carries its title here. */}
      <figcaption className={ask ? 'sr-only' : 'lab-head'}>
        <span className="lab-title">
          {title ?? info.label}
          {edited && <span className="lab-edited">Edited</span>}
        </span>
        {have.length > 1 && (
          <span className="lab-langs" role="group" aria-label="Show this lab in">
            {have.map((l, i) => (
              <span key={l.id}>
                {i > 0 && (
                  <span className="lab-dot" aria-hidden="true">
                    {' · '}
                  </span>
                )}
                <button type="button" className="lab-lang" aria-pressed={l.id === lang} onClick={() => switchTo(l.id)}>
                  {l.label}
                  {l.id === chosen && <span className="sr-only"> (your language)</span>}
                </button>
              </span>
            ))}
          </span>
        )}
      </figcaption>

      {editing ? (
        <div
          className="lab-editor"
          style={{ blockSize: `${Math.min(460, Math.max(160, lineCount * 20 + 48))}px` }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.stopPropagation()
              runBtn.current?.focus()
            }
          }}
        >
          <Suspense fallback={<Highlighted code={code} lang={lang} />}>
            <CodeEditor
              value={code}
              language={info.editor}
              onChange={(v) => setEdits((e) => ({ ...e, [lang]: v }))}
              onRunShortcut={() => void doRun()}
              onSubmitShortcut={() => void doRun()}
              diagnostics={diags}
              minimal
              savedLabel="Not saved: Reset brings back the lesson's code"
            />
          </Suspense>
        </div>
      ) : (
        <Highlighted code={code} lang={lang} marks={new Set(diags.map((d) => d.line))} />
      )}

      <div className="lab-tools">
        <Button ref={runBtn} variant="secondary" size="sm" onClick={() => void doRun()} disabled={run.state === 'running' || run.state === 'busy'}>
          {runLabel}
        </Button>
        <Button variant="ghost" size="sm" aria-pressed={editing} onClick={() => setEditing((v) => !v)}>
          <Icon icon={Pencil} size={16} /> {editing ? 'Done editing' : 'Edit'}
        </Button>
        {edited && (
          <Button variant="ghost" size="sm" onClick={reset}>
            <Icon icon={RotateCcw} size={16} /> Reset
          </Button>
        )}
        {undo && !edited && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setEdits((e) => ({ ...e, [undo.lang]: undo.code }))
              setUndo(null)
            }}
          >
            Undo reset
          </Button>
        )}
        <Button variant="ghost" size="sm" onClick={copy}>
          <Icon icon={copied ? Check : Copy} size={16} /> {copied ? 'Copied' : 'Copy'}
        </Button>
        <Button variant="ghost" size="sm" aria-pressed={visual} onClick={() => setVisual((v) => !v)}>
          <Icon icon={Footprints} size={16} /> Step through
        </Button>
        {editing && <span className="lab-key">⌘↵ to run · Esc leaves the editor</span>}
      </div>

      {(editing || stdin) && (
        <label className="lab-stdin">
          <span>Input</span>
          <textarea value={input} onChange={(e) => setInput(e.target.value)} rows={Math.min(4, Math.max(1, input.split('\n').length))} spellCheck={false} />
        </label>
      )}

      {visual && (
        <div className="lab-visual">
          <Suspense fallback={<p className="lab-quiet">Preparing the step-through…</p>}>
            <DryRunPanel code={code} language={info.judge} cases={[{ label: input ? 'This input' : 'No input', input }]} />
          </Suspense>
        </div>
      )}

      {ask && !edited && (
        <Predict
          ask={ask}
          guess={guess}
          onGuess={(i) => {
            setGuess(i)
            onGuess?.(i)
            setShown(true)
          }}
        />
      )}
      <div className="lab-out" hidden={!!ask && guess === null && !live && run.state === 'idle' && !edited}>
        <div className="lab-out-head">
          <span className="lab-out-label">Output</span>
          {compare && <Segmented size="sm" label="Show output" value={view} onValueChange={(v) => setView(v as View)} options={views} />}
        </div>
        <p className="lab-status" role="log" aria-live="polite" data-tone={compare ? (compare.same ? 'ok' : 'err') : live && !ok ? 'err' : run.state === 'failed' ? 'err' : undefined}>
          {status}
        </p>
        {diags.length > 0 && (
          <ul className="lab-diags">
            {diags.slice(0, 6).map((d, i) => (
              <li key={i}>
                <span className="lab-diag-line">Line {d.line}</span> {d.message}
                {d.hint && <span className="lab-quiet"> {d.hint.text}</span>}
              </li>
            ))}
          </ul>
        )}
        {live && !ok && !diags.length && errText && <pre className="lab-text">{errText}</pre>}
        {compare && view === 'diff' ? (
          compare.same ? <OutLines text={live?.output ?? ''} /> : <DiffBlock compare={compare} />
        ) : live && ok && (view === 'yours' || !compare) ? (
          <OutLines text={live.output} />
        ) : compare && view === 'expected' ? (
          <OutLines text={recorded ?? ''} />
        ) : !live && (shown || edited) && run.state !== 'running' ? (
          edited ? (
            <p className="lab-quiet">You changed the code: run it to compare with the lesson's output.</p>
          ) : (
            <OutLines text={recorded ?? ''} />
          )
        ) : ask ? null : !live && run.state === 'idle' ? (
          <button type="button" className="lab-reveal" onClick={() => setShown(true)}>
            What will it print? Think first, then show the output.
          </button>
        ) : null}
      </div>
      {note && <p className="lab-note">{note}</p>}
    </figure>
  )
}

/** "What will it print?" answered before the output shows, then the reason. */
function Predict({ ask, guess, onGuess }: { ask: Ask; guess: number | null; onGuess: (i: number) => void }) {
  const right = guess === ask.answer
  return (
    <div className="lab-ask">
      <p className="lab-ask-q">
        <Inline text={ask.q} />
      </p>
      <div role="group" aria-label="Your prediction" className="lab-ask-options">
        {ask.options.map((o, i) => (
          <button
            key={i}
            type="button"
            className="lab-ask-o"
            aria-pressed={guess === i}
            disabled={guess !== null && guess !== i && i !== ask.answer}
            data-state={guess === null ? undefined : i === ask.answer ? 'right' : guess === i ? 'wrong' : undefined}
            onClick={() => guess === null && onGuess(i)}
          >
            {guess !== null && (i === ask.answer || i === guess) && <Icon icon={i === ask.answer ? Check : X} size={16} />}
            <Inline text={o} />
          </button>
        ))}
      </div>
      <p className="lab-ask-why" role="status">
        {guess !== null && (
          <>
            <span className="lab-ask-verdict">{right ? 'Yes.' : 'Not quite.'}</span> {!right && ask.miss?.[guess] && <Inline text={ask.miss[guess]} />} <Inline text={ask.why} />
          </>
        )}
      </p>
    </div>
  )
}

function OutLines({ text }: { text: string }) {
  const lines = splitLines(text)
  if (!lines.length) return <p className="lab-quiet">(nothing printed)</p>
  return (
    <pre className="lab-text" tabIndex={0}>
      {lines.map((l, i) => (
        <div key={i} className="lab-oline">
          <span className="lab-ln" aria-hidden="true">
            {i + 1}
          </span>
          <span>{showTrailing(l) || ' '}</span>
        </div>
      ))}
    </pre>
  )
}

function DiffBlock({ compare }: { compare: OutputCompare }) {
  return (
    <>
      <pre className="lab-text lab-diff" tabIndex={0} aria-label="Differences: minus is expected, plus is yours">
        {compare.ops.map((o, i) => (
          <div key={i} className="lab-oline" data-kind={o.kind}>
            <span className="lab-sign" aria-hidden="true">
              {o.kind === 'del' ? '−' : o.kind === 'add' ? '+' : ' '}
            </span>
            <span className="sr-only">{o.kind === 'del' ? 'expected: ' : o.kind === 'add' ? 'yours: ' : ''}</span>
            <span>{showTrailing(o.text) || ' '}</span>
          </div>
        ))}
      </pre>
      {compare.newline && compare.differing > 0 && <p className="lab-quiet">{compare.newline}</p>}
    </>
  )
}
