import { lazy, Suspense, useState } from 'react'
import { Eye, Footprints, Loader2, Pencil, Play, RotateCcw, X } from 'lucide-react'
import { Button } from '@/components/ui'
import { api, ApiError } from '@/lib/api'
import { cn } from '@/lib/utils'
import type { RunResult } from '@/components/solve/types'
import { tokenize } from '../engine/code'
import type { Lang } from '../engine/types'
import { PL_LANGS, plInfo, usePlLang, type PlLang } from '../content/languages/langs'
import { useInk } from '@/lib/ink'
import { InkLabBlock } from './InkLabBlock'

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
          <span className="py-ln select-none tabular-nums" aria-hidden="true">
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

type LabProps = { code: Partial<Record<PlLang, string>>; out: Partial<Record<PlLang, string>>; title?: string; note?: string; stdin?: string }

/** Nexora Ink draws the lab with the output diff (03-learn §I3); members keep this one until the flip. */
export function LabBlock(props: LabProps) {
  const ink = useInk()
  return ink ? <InkLabBlock {...props} /> : <ClassicLabBlock {...props} />
}

function ClassicLabBlock({ code: programs, out, title, note, stdin = '' }: LabProps) {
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
  const lineCount = code.split('\n').length

  return (
    <div
      className="py-block lab-block overflow-hidden rounded-[12px] ui-solid bg-bg-surface"
      role="group"
      aria-label={`${info.label} example: ${title ?? 'code'}`}
    >
      <div className="py-head flex flex-wrap items-center gap-2 border-b border-border bg-bg-surface-2/70 px-3.5 py-2">
        <span className="flex min-w-0 items-center gap-2">
          <span className="py-title truncate text-[13px] font-semibold text-text-primary">{title ?? info.label}</span>
          {title && (
            <span className="rounded-[5px] ui-solid bg-bg-surface px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-text-muted">
              {info.label}
            </span>
          )}
          {edited && (
            <span className="rounded-[5px] border border-accent-brand/35 bg-accent-brand/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-accent-brand">
              Edited
            </span>
          )}
        </span>
        <span className="ml-auto flex flex-wrap items-center gap-1.5">
          <Button
            size="sm"
            variant="primary"
            className="!h-7 !rounded-[6px] !px-2.5 !text-[12px]"
            onClick={() => void doRun()}
            disabled={run.state === 'running'}
          >
            {run.state === 'running' ? <Loader2 className="size-3.5 animate-spin" aria-hidden="true" /> : <Play className="size-3.5" aria-hidden="true" />}
            {run.state === 'running' ? 'Running…' : 'Run'}
          </Button>
          <Button
            size="sm"
            variant="outline"
            aria-pressed={visual}
            className={cn(
              '!h-7 !rounded-[6px] !px-2.5 !text-[12px]',
              visual && '!border-accent-brand/50 !bg-accent-brand/10 !text-accent-brand',
            )}
            onClick={() => setVisual((v) => !v)}
          >
            <Footprints className="size-3.5" aria-hidden="true" /> Visualize
          </Button>
          <Button
            size="sm"
            variant="ghost"
            aria-pressed={editing}
            className={cn(
              '!h-7 !rounded-[6px] !px-2.5 !text-[12px]',
              editing && '!bg-bg-surface-3 !text-text-primary',
            )}
            onClick={() => setEditing((e) => !e)}
          >
            <Pencil className="size-3.5" aria-hidden="true" /> Edit
          </Button>
          {edited && (
            <Button
              size="sm"
              variant="ghost"
              className="!h-7 !rounded-[6px] !px-2 !text-[12px]"
              onClick={() => {
                setEdits((e) => ({ ...e, [lang]: undefined }))
                setRun({ state: 'idle' })
              }}
            >
              <RotateCcw className="size-3.5" aria-hidden="true" /> Reset
            </Button>
          )}
        </span>
      </div>
      {have.length > 1 && (
        <div className="lab-langs" role="group" aria-label="Show this example in">
          {have.map((l) => (
            <button
              key={l.id}
              type="button"
              className={cn('lab-lang !rounded-[6px]', l.id === lang && 'is-on')}
              aria-pressed={l.id === lang}
              onClick={() => switchTo(l.id)}
            >
              {l.label}
              {l.id === chosen && <span className="lab-lang-mine" title="Your language" aria-label="(your language)" />}
            </button>
          ))}
        </div>
      )}

      {editing ? (
        <div className="py-editor" style={{ height: `${Math.min(460, Math.max(160, lineCount * 20 + 48))}px` }}>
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
        <div className="lab-visual border-t border-border bg-bg-app/50 p-3">
          <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-border pb-2">
            <span className="flex items-center gap-1.5 text-[12px] font-medium text-text-secondary">
              <Footprints className="size-3.5 text-accent-brand" aria-hidden="true" />
              Step-by-step execution
            </span>
            <Button
              size="sm"
              variant="ghost"
              className="!h-6 !rounded-[6px] !px-2 !text-[11.5px] text-text-muted hover:text-text-primary"
              onClick={() => setVisual(false)}
              aria-label="Close visualizer"
            >
              <X className="size-3.5" aria-hidden="true" /> Close
            </Button>
          </div>
          <Suspense
            fallback={
              <div className="flex min-h-[7rem] items-center justify-center gap-2 rounded-[8px] ui-solid bg-bg-surface text-[13px] text-text-muted">
                <Loader2 className="size-4 animate-spin text-accent-brand" aria-hidden="true" />
                Preparing interactive trace…
              </div>
            }
          >
            <DryRunPanel code={code} language={info.judge} cases={[{ label: input ? 'This input' : 'No input', input }]} />
          </Suspense>
        </div>
      )}

      <div className="py-out border-t border-border bg-bg-surface-2/40" aria-live="polite">
        <p className="py-out-label flex flex-wrap items-center gap-1.5 tabular-nums">
          <span
            className={cn(
              'inline-block size-1.5 rounded-full',
              run.state === 'running'
                ? 'animate-pulse bg-accent-brand'
                : run.state === 'failed' || (live && live.verdict !== 'OK')
                  ? 'bg-state-error'
                  : live
                    ? 'bg-state-success'
                    : 'bg-text-muted/60',
            )}
            aria-hidden="true"
          />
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
          <button
            type="button"
            className="lab-reveal !rounded-[8px] border border-dashed border-border-strong bg-bg-surface transition-colors hover:border-accent-brand/60 hover:bg-bg-surface-2"
            onClick={() => setShown(true)}
          >
            <Eye className="size-4 shrink-0 text-accent-brand" aria-hidden="true" />
            <span>What will it print? Think first, then reveal the output.</span>
          </button>
        )}
      </div>
      {note && <p className="py-note">{note}</p>}
    </div>
  )
}
