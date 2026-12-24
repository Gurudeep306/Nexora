import { useMemo, useState, type ReactNode } from 'react'
import { Play, Shuffle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { parsed } from './code'
import { CodeLines, FramePlayer } from './FramePlayer'
import { LANGS, type Algorithm, type Frame, type Inputs, type Lang } from './types'
import type { PlLang } from '../content/languages/langs'
import { codeAt, codeVersions, fillInputs } from '../content/languages/pack'
import { whatIfInputs } from '@/voice/scene/resolve'
import type { WhatIf } from '@/voice/scene/parse'
import { MirrorRun } from '@/voice/mirror/MirrorRun'

const LANG_KEY = 'nexora:learn-lang'

function readLang(): Lang {
  try {
    const v = localStorage.getItem(LANG_KEY) as Lang | null
    if (v && LANGS.some((l) => l.id === v)) return v
  } catch {
    /* ignore */
  }
  return 'pseudo'
}

/** Parse the learner's text inputs into typed values, with friendly errors. */
function parseInputs(algo: Algorithm, raw: Record<string, string>): { inputs?: Inputs; error?: string } {
  const out: Inputs = {}
  for (const f of algo.inputs) {
    const text = (raw[f.name] ?? f.default).trim()
    if (f.type === 'array') {
      const parts = text.split(/[\s,]+/).filter(Boolean)
      const nums = parts.map(Number)
      if (!parts.length) return { error: `${f.label}: enter at least one number.` }
      if (nums.some((n) => !Number.isFinite(n))) return { error: `${f.label}: use numbers separated by spaces or commas.` }
      if (f.maxLen && nums.length > f.maxLen) return { error: `${f.label}: at most ${f.maxLen} values keep the animation readable.` }
      if (f.min != null && nums.some((n) => n < f.min!)) return { error: `${f.label}: values must be at least ${f.min}.` }
      if (f.max != null && nums.some((n) => n > f.max!)) return { error: `${f.label}: values must be at most ${f.max}.` }
      out[f.name] = nums
    } else if (f.type === 'number') {
      const n = Number(text)
      if (text === '' || !Number.isFinite(n)) return { error: `${f.label} must be a number.` }
      if (f.min != null && n < f.min) return { error: `${f.label} must be at least ${f.min}.` }
      if (f.max != null && n > f.max) return { error: `${f.label} must be at most ${f.max}.` }
      out[f.name] = n
    } else out[f.name] = text
  }
  return { inputs: out }
}

export function CodePanel({ algo, lang, step, src = algo.code[lang as Lang] ?? algo.code.pseudo ?? '', room }: { algo: Algorithm; lang: Lang | PlLang; step: string; src?: string; room?: number }) {
  const { lines, steps } = parsed(src)
  // Named after its animation: a lesson with several players must not have several regions all called "Code".
  return <CodeLines lines={lines} hot={new Set(steps.get(step) ?? [])} off={new Set(steps.get(`!${step}`) ?? [])} lang={lang} layoutKey={algo.id} label={`Code: ${algo.title}`} room={room} />
}

/**
 * The player every lesson uses. The algorithm is run once on the input to
 * record its frames; the player then steps through them, drawing each data
 * structure, lighting the code line (in whichever language is chosen) and
 * narrating what happens. Play, pause, step, scrub, change speed, open the
 * step log, go full screen, or change the input and run it again.
 */
export function VizPlayer({
  algo,
  className,
  initial,
  syncTo,
  own,
  onAnswer,
  ask,
}: {
  algo: Algorithm
  className?: string
  initial?: Record<string, string>
  /** Pause and predict: stop on the nth frame with this step id (1-based) and show a question. */
  ask?: { at: string; nth?: number; render: (resume: () => void) => ReactNode }[]
  /** Scroll-sync: a position 0–1 through the steps, set by the text beside the figure (null: off). */
  syncTo?: number | null
  /** The languages course: the reader's language and this animation's code in it. The steps are recorded for that language, and there are no code tabs. */
  own?: { lang: PlLang; code: string; words: Record<string, string> }
  /** The question the animation stops for was answered. */
  onAnswer?: (right: boolean) => void
}) {
  const defaults = useMemo(() => Object.fromEntries(algo.inputs.map((f) => [f.name, initial?.[f.name] ?? f.default])), [algo, initial])
  const [draft, setDraft] = useState<Record<string, string>>(defaults)
  const [applied, setApplied] = useState<Record<string, string>>(defaults)
  const [lang, setLangState] = useState<Lang>(readLang)

  const ownLang = own?.lang
  const parsedInputs = useMemo(() => parseInputs(algo, applied).inputs ?? null, [algo, applied])
  // The code and the words beside the picture follow the input too: {=n}.
  const filled = parsedInputs ?? parseInputs(algo, defaults).inputs ?? {}
  const wordsKey = own && JSON.stringify(Object.fromEntries(Object.entries(own.words).map(([k, w]) => [k, fillInputs(w, filled)])))
  const words = useMemo(() => (wordsKey ? (JSON.parse(wordsKey) as Record<string, string>) : undefined), [wordsKey])
  const { frames, error } = useMemo((): { frames: Frame[]; error?: string } => {
    const p = parseInputs(algo, applied)
    if (!p.inputs) return { frames: [], error: p.error }
    try {
      return { frames: algo.run(p.inputs, ownLang, words) }
    } catch (e) {
      return { frames: [], error: e instanceof Error ? e.message : 'Could not run this input.' }
    }
  }, [algo, applied, ownLang, words])

  // Each question's frame: the nth time the run reaches its step (skipped when this input never does).
  const stops = useMemo(() => {
    const out: { frame: number; render: (resume: () => void) => ReactNode }[] = []
    for (const a of ask ?? []) {
      let seen = 0
      const i = frames.findIndex((f) => f.step === a.at && ++seen === (a.nth ?? 1))
      if (i >= 0 && !out.some((o) => o.frame === i)) out.push({ frame: i, render: a.render })
    }
    return out
  }, [ask, frames])

  const setLang = (l: Lang) => {
    setLangState(l)
    try {
      localStorage.setItem(LANG_KEY, l)
    } catch {
      /* ignore */
    }
  }
  const codeLang = algo.code[lang] ? lang : 'pseudo'
  // Code that changes with the picture keeps the room of its longest version, so nothing under it moves.
  const versions = own ? codeVersions(own.code) : []
  const room = versions.length > 1 ? Math.max(...versions.map((v) => parsed(v.code).lines.length)) : undefined

  const header = (
    <form
      className={cn('flex flex-wrap items-end gap-2', own ? 'mb-3' : 'mt-3')}
      onSubmit={(e) => {
        e.preventDefault()
        setApplied({ ...draft })
      }}
    >
      {algo.inputs.map((f) => {
        // Lists and text get the room they need; a single number stays a small box.
        const wide = f.type === 'array' || f.type === 'string'
        return (
        <label key={f.name} className={cn('flex min-w-0 flex-col gap-1', wide && 'flex-1 basis-48')}>
          <span className="vzi-field-label">{f.label}</span>
          <input
            value={draft[f.name] ?? ''}
            onChange={(e) => setDraft((d) => ({ ...d, [f.name]: e.target.value }))}
            title={f.hint}
            spellCheck={false}
            inputMode={f.type === 'string' ? 'text' : 'numeric'}
            className={cn('vzi-input', f.type === 'array' ? 'w-full' : f.type === 'string' ? own ? 'w-44' : 'w-full' : 'w-20')}
          />
        </label>
        )
      })}
      <div className="flex gap-2">
        {/* Ink: Run is a secondary button; the lesson keeps its one primary (03-learn §G2). */}
        <button type="submit" className="vzi-btn">
          <Play className="size-3.5" /> Run
        </button>
        {algo.random && (
          <button
            type="button"
            onClick={() => {
              const r = algo.random!()
              setDraft(r)
              setApplied(r)
            }}
            className="vzi-btn vzi-btn-quiet"
            title="Random input"
          >
            <Shuffle className="size-3.5" /> Random
          </button>
        )}
      </div>
    </form>
  )

  const codeTabs = own ? undefined : (
    <div className="viz-tabs flex min-w-0 gap-0.5 overflow-x-auto rounded-lg p-0.5 [scrollbar-width:none]">
      {LANGS.filter((l) => algo.code[l.id]).map((l) => (
        <button
          key={l.id}
          type="button"
          onClick={() => setLang(l.id)}
          aria-pressed={codeLang === l.id}
          className="vzi-tab"
        >
          {l.label}
        </button>
      ))}
    </div>
  )

  return (
    <FramePlayer
      id={algo.id}
      title={algo.title}
      blurb={algo.blurb}
      frames={frames}
      error={error}
      header={own ? undefined : header}
      compact={!!own}
      codeTabs={codeTabs}
      code={(frame) => <CodePanel algo={algo} lang={own?.lang ?? codeLang} step={frame?.step ?? ''} src={own && fillInputs(codeAt(own.code, frame ? frames.slice(0, frames.indexOf(frame) + 1).map((f) => f.step) : []), filled)} room={room} />}
      legend={algo.legend}
      resetKey={applied}
      syncTo={syncTo}
      className={className}
      onAnswer={onAnswer}
      after={
        (own ? algo.inputs.length > 0 : frames.length > 0) ? (
          <>
            {own && algo.inputs.length > 0 && header}
            {frames.length > 0 && (!own || algo.approach) && <MirrorRun sceneId={algo.id} title={algo.title} inputs={parsedInputs} frames={frames} />}
          </>
        ) : undefined
      }
      stops={stops.length ? stops : undefined}
      onWhatIf={(input: WhatIf) => {
        const r = whatIfInputs(algo.inputs, applied, input)
        if ('error' in r) return r
        // Try it first: an input this algorithm can't take is explained, not applied.
        const p = parseInputs(algo, r.raw)
        if (!p.inputs) return { error: `That input doesn’t work here — ${p.error}` }
        try {
          if (!algo.run(p.inputs, ownLang, words).length) return { error: 'That input gives nothing to show.' }
        } catch (e) {
          return { error: `That input doesn’t work here — ${e instanceof Error ? e.message : 'it can’t run'}` }
        }
        setDraft(r.raw)
        setApplied(r.raw)
        return { say: r.say }
      }}
    />
  )
}

/** Re-exported for the pages that draw a single structure. */
