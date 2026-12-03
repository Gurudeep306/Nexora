import { lazy, Suspense, useState } from 'react'
import { Eye, Footprints, Pencil, Play, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui'
import { api, ApiError } from '@/lib/api'
import { cn } from '@/lib/utils'
import type { RunResult } from '@/components/solve/types'
import { tokenize } from '../engine/code'
import type { Lang } from '../engine/types'
import { PL_LANGS, plInfo, usePlLang, type PlLang } from '../content/languages/langs'

/*
 * A live example of the Programming Languages course (docs/languages/README.md):
 * one complete program per language, shown in the reader's language. Predict
 * the output, reveal it, edit the code, run it on the site's judge, or step
 * through it in the code visualizer (the same one as the Solve page).
 */

const CodeEditor = lazy(() => import('@/components/solve/CodeEditor').then((m) => ({ default: m.CodeEditor })))
const DryRunPanel = lazy(() => import('@/components/solve/dryrun/DryRunPanel').then((m) => ({ default: m.DryRunPanel })))

const HL: Record<PlLang, Lang | 'go' | 'rust'> = { c: 'c', cpp: 'cpp', java: 'java', python: 'python', js: 'js', go: 'go', rust: 'rust' }

function Highlighted({ code, lang }: { code: string; lang: PlLang }) {
  return (
    <pre className="py-code" tabIndex={0} aria-label={`${plInfo(lang).label} code`}>
      {code.split('\n').map((l, i) => (
        <div key={i} className="py-line">
          <span className="py-ln" aria-hidden="true">
            {i + 1}
          </span>
          <span>
            {tokenize(l, HL[lang]).map((t, k) => (
              <span key={k} className={t.k ? `tok-${t.k}` : undefined}>
                {t.t}
              </span>
            ))}
            {!l && ' '}
          </span>
        </div>
      ))}
    </pre>
  )
}

type Run = { state: 'idle' } | { state: 'running' } | { state: 'done'; res: RunResult; code: string } | { state: 'failed'; message: string }

export function LabBlock({ code: programs, out, title, note, stdin = '' }: { code: Partial<Record<PlLang, string>>; out: Partial<Record<PlLang, string>>; title?: string; note?: string; stdin?: string }) {
  const chosen = usePlLang()
  const have = PL_LANGS.filter((l) => programs[l.id])
  // The reader's language when this example has it; another can be picked here without changing the course.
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
  const [visual, setVisual] = useState(false)
  const info = plInfo(lang)
  const recorded = out[lang]

  if (!have.length) return null

  const doRun = async () => {
    setRun({ state: 'running' })
    setShown(true)
    try {
      const res = await api.post<RunResult>('/api/run', { code, input, language: info.judge }, { timeoutMs: 90000 })
      setRun({ state: 'done', res, code })
    } catch (e) {
      setRun({ state: 'failed', message: e instanceof ApiError ? e.message : 'Could not reach the code runner. Check your connection and try again.' })
    }
  }
  const switchTo = (l: PlLang) => {
    setPicked(l)
    setRun({ state: 'idle' })
    setVisual(false)
  }

  const live = run.state === 'done' && run.code === code ? run.res : null
  const liveText = live ? (live.verdict === 'OK' ? live.output : [live.output, live.stderr || live.error].filter(Boolean).join('\n')) : ''
  const same = live && live.verdict === 'OK' && recorded !== undefined && live.output.trimEnd() === recorded.trimEnd()

  return (
    <div className="py-block lab-block" role="group" aria-label={`${info.label} example: ${title ?? 'code'}`}>
      <div className="py-head">
        <span className="py-title">{title ?? info.label}</span>
        <span className="ml-auto flex flex-wrap items-center gap-1">
          <Button size="sm" variant="secondary" onClick={() => void doRun()} disabled={run.state === 'running'}>
            <Play aria-hidden="true" /> Run
          </Button>
          <Button size="sm" variant="ghost" aria-pressed={visual} onClick={() => setVisual((v) => !v)}>
            <Footprints aria-hidden="true" /> Visualize
          </Button>
          <Button size="sm" variant="ghost" aria-pressed={editing} onClick={() => setEditing((e) => !e)}>
            <Pencil aria-hidden="true" /> Edit
          </Button>
          {edited && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setEdits((e) => ({ ...e, [lang]: undefined }))
                setRun({ state: 'idle' })
              }}
            >
              <RotateCcw aria-hidden="true" /> Reset
            </Button>
          )}
        </span>
      </div>
      {have.length > 1 && (
        <div className="lab-langs" role="group" aria-label="Show this example in">
          {have.map((l) => (
            <button key={l.id} type="button" className={cn('lab-lang', l.id === lang && 'is-on')} aria-pressed={l.id === lang} onClick={() => switchTo(l.id)}>
              {l.label}
              {l.id === chosen && <span className="lab-lang-mine" title="Your language" aria-label="(your language)" />}
            </button>
          ))}
        </div>
      )}

      {editing ? (
        <div className="py-editor" style={{ height: `${Math.min(460, Math.max(160, code.split('\n').length * 20 + 48))}px` }}>
          <Suspense fallback={<Highlighted code={code} lang={lang} />}>
            <CodeEditor
              value={code}
              language={info.editor}
              onChange={(v) => setEdits((e) => ({ ...e, [lang]: v }))}
              onRunShortcut={() => void doRun()}
              onSubmitShortcut={() => void doRun()}
              minimal
              savedLabel="Not saved: Reset brings back the lesson's code"
            />
          </Suspense>
        </div>
      ) : (
        <Highlighted code={code} lang={lang} />
      )}

      {(editing || stdin) && (
        <label className="lab-input">
          <span>Input</span>
          <textarea value={input} onChange={(e) => setInput(e.target.value)} rows={Math.min(4, Math.max(1, input.split('\n').length))} spellCheck={false} />
        </label>
      )}

      {visual && (
        <div className="lab-visual">
          <Suspense fallback={<p className="py-note">Loading the visualizer…</p>}>
            <DryRunPanel code={code} language={info.judge} cases={[{ label: input ? 'This input' : 'No input', input }]} />
          </Suspense>
        </div>
      )}

      <div className="py-out" aria-live="polite">
        <p className="py-out-label">
          {run.state === 'running'
            ? 'Running…'
            : live
              ? `Your run · ${info.label}${edited ? ' · your edited code' : ''}${live.timeMs ? ` · ${live.timeMs} ms` : ''}${same ? ' · same as the lesson' : ''}`
              : run.state === 'failed'
                ? 'Could not run'
                : 'Output'}
        </p>
        {run.state === 'failed' ? (
          <pre className="py-out-text is-error">{run.message}</pre>
        ) : live ? (
          <pre className={cn('py-out-text', live.verdict !== 'OK' && 'is-error')} tabIndex={0}>
            {liveText || '(nothing printed)'}
          </pre>
        ) : shown || edited ? (
          <pre className="py-out-text" tabIndex={0}>
            {edited ? 'You changed the code: press Run to see what it prints now.' : recorded || '(nothing printed)'}
          </pre>
        ) : (
          <button type="button" className="lab-reveal" onClick={() => setShown(true)}>
            <Eye className="size-4" aria-hidden="true" />
            What will it print? Think first, then show the output.
          </button>
        )}
      </div>
      {note && <p className="py-note">{note}</p>}
    </div>
  )
}
