/*
  The parts of a lesson page (LESSON-SPEC.md §2, UX.md §1–2): each one reads
  the lesson's text blocks, asks the progress store to record an answer, and
  shows the reason for every option. No part decides on its own whether the
  lesson is done: the store's rules do (engineering/lesson/rules.ts).
*/
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Check, CircleCheck, CircleX, Download, ExternalLink, Mic, Square, Trash2 } from 'lucide-react'
import { Button } from '@/components/sc/button'
import { Switch } from '@/components/sc/switch'
import { Textarea } from '@/components/sc/textarea'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/sc/alert-dialog'
import { Popover, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from '@/components/sc/popover'
import { cn } from '@/lib/utils'
import type { Translator } from '@/engineering/i18n/t'
import type { CheckAnswer, LessonProgress, PlacementAnswer, Reason } from '@/engineering/contracts'
import { MAX_DRILL_CHARS, requiredParts, type Lesson, type LessonStep, type Placement, type Question } from '@/engineering/lesson/rules'

import { line, type Blocks } from './text'
import glossaryEn from '../../../../../content/engineering/glossary/en.json'

const GLOSSARY: Record<string, { term: string; definition: string }> = glossaryEn

/** A word from the shared glossary (LESSON-SPEC.md §4: a term links to it the first time): its definition opens beside it. */
function GlossaryTerm({ id, children }: { id: string; children: ReactNode }) {
  const entry = GLOSSARY[id]
  if (!entry) return <>{children}</>
  return (
    <Popover>
      <PopoverTrigger className="el-term" render={<button type="button" />}>
        {children}
      </PopoverTrigger>
      <PopoverContent side="top" className="el-term-pop">
        <PopoverTitle>{entry.term}</PopoverTitle>
        <PopoverDescription>{entry.definition}</PopoverDescription>
      </PopoverContent>
    </Popover>
  )
}

/** A block's Markdown. Links leave the site in a new tab, except glossary terms (#glossary-<id>), which open their definition; nothing the text holds runs as HTML. */
export function Md({ text, className }: { text: string | undefined; className?: string }) {
  if (!text) return null
  return (
    <div className={cn('el-md', className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children }) =>
            href?.startsWith('#glossary-') ? (
              <GlossaryTerm id={href.slice('#glossary-'.length)}>{children}</GlossaryTerm>
            ) : (
              <a href={href} target="_blank" rel="noopener noreferrer">
                {children}
              </a>
            ),
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  )
}

/** "Saving…" problems: one quiet line under the part that failed. */
function Failed({ t, show }: { t: Translator; show: boolean }) {
  if (!show) return null
  return (
    <p className="el-failed" role="alert">
      {t('eng.ui.player.unavailable')}
    </p>
  )
}

/** The reason under an option once it is answered. */
export function Why({ t, blocks, id, option, right }: { t: Translator; blocks: Blocks; id: string; option: string; right: boolean }) {
  return (
    <div className={cn('el-why', right ? 'is-right' : 'is-wrong')}>
      <p className="el-why-mark">
        {right ? <CircleCheck className="size-4" aria-hidden="true" /> : <CircleX className="size-4" aria-hidden="true" />}
        {right ? t('eng.ui.predict.right') : t('eng.ui.predict.wrong')}
      </p>
      <Md text={blocks[`${id}.${option}.why`]} />
    </div>
  )
}

/**
 * Options to choose from, then the reasons. Used by predictions and the AI
 * check: picking commits (the learner commits before seeing), the chosen
 * option's reason opens under it, the others fold.
 */
function Choice({
  t,
  blocks,
  step,
  answered,
  picked,
  onPick,
  label,
}: {
  t: Translator
  blocks: Blocks
  step: LessonStep
  answered: boolean
  picked: string | null
  onPick: (option: string) => void
  label: string
}) {
  const options = step.options ?? []
  const answer = String(step.answer)
  const others = options.filter((o) => o !== picked)
  if (!answered)
    return (
      <div className="el-options" role="group" aria-label={label}>
        {options.map((o) => (
          <button key={o} type="button" className="el-option" onClick={() => onPick(o)}>
            <span className="el-option-key" aria-hidden="true">
              {o.toUpperCase()}
            </span>
            <span>{line(blocks[`${step.id}.${o}`])}</span>
          </button>
        ))}
      </div>
    )
  return (
    <div className="el-options is-answered">
      {picked && (
        <div className="el-option is-picked" data-right={picked === answer || undefined}>
          <span className="el-option-key" aria-hidden="true">
            {picked.toUpperCase()}
          </span>
          <span>{line(blocks[`${step.id}.${picked}`])}</span>
        </div>
      )}
      {picked && <Why t={t} blocks={blocks} id={step.id} option={picked} right={picked === answer} />}
      {!picked && <p className="el-note">{t('eng.ui.predict.answered')}</p>}
      <details className="el-fold" open={!picked || undefined}>
        <summary>{t('eng.ui.predict.others')}</summary>
        {others.map((o) => (
          <div key={o} className="el-other">
            <p className="el-other-text">
              <span className="el-option-key" aria-hidden="true">
                {o.toUpperCase()}
              </span>
              {line(blocks[`${step.id}.${o}`])}
            </p>
            <Why t={t} blocks={blocks} id={step.id} option={o} right={o === answer} />
          </div>
        ))}
      </details>
    </div>
  )
}

/** A prediction (LESSON-SPEC.md §2): the stage waits at the moment in question until the learner commits. */
export function PredictBox({ t, blocks, step, answered, onAnswer }: { t: Translator; blocks: Blocks; step: LessonStep; answered: boolean; onAnswer: (option: string | number) => Promise<void> }) {
  const [picked, setPicked] = useState<string | null>(null)
  const [value, setValue] = useState('')
  const [failed, setFailed] = useState(false)
  const inputId = useId()
  const send = async (option: string | number) => {
    setFailed(false)
    try {
      await onAnswer(option)
      setPicked(String(option))
    } catch {
      setFailed(true)
    }
  }
  return (
    <div className="el-box ui-solid">
      <Md text={blocks[step.id]} className="el-box-q" />
      {!answered && <p className="el-hint">{t('eng.ui.predict.choose')}</p>}
      {step.options ? (
        <Choice t={t} blocks={blocks} step={step} answered={answered} picked={picked} onPick={(o) => void send(o)} label={t('eng.ui.step.predict')} />
      ) : answered ? (
        <p className="el-note">{t('eng.ui.predict.answer-was', { answer: String(step.answer) })}</p>
      ) : (
        <form
          className="el-value"
          onSubmit={(e) => {
            e.preventDefault()
            if (value.trim()) void send(value.trim())
          }}
        >
          <label htmlFor={inputId}>{t('eng.ui.predict.value')}</label>
          <input id={inputId} value={value} onChange={(e) => setValue(e.target.value)} maxLength={200} />
          <Button type="submit" className="el-touch">
            {t('eng.ui.predict.commit')}
          </Button>
        </form>
      )}
      <Failed t={t} show={failed} />
    </div>
  )
}

/** The AI check (FEATURES.md Part C): find the mistake in the AI's answer, then see the fix and the better prompt. */
export function AiCheckBox({ t, blocks, step, answered, onAnswer }: { t: Translator; blocks: Blocks; step: LessonStep; answered: boolean; onAnswer: (answer: string) => Promise<void> }) {
  const [picked, setPicked] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)
  const send = async (o: string) => {
    setFailed(false)
    try {
      await onAnswer(o)
      setPicked(o)
    } catch {
      setFailed(true)
    }
  }
  return (
    <div className="el-box ui-solid">
      <Md text={blocks[step.id]} className="el-box-q" />
      <p className="el-box-h">{t('eng.ui.ai.where')}</p>
      <Choice t={t} blocks={blocks} step={step} answered={answered} picked={picked} onPick={(o) => void send(o)} label={t('eng.ui.ai.where')} />
      {answered && (
        <div className="el-reveal">
          <p className="el-box-h">{t('eng.ui.ai.fixed')}</p>
          <Md text={blocks[`${step.id}.answer`]} />
          <p className="el-box-h">{t('eng.ui.ai.prompt')}</p>
          <Md text={blocks[`${step.id}.prompt`]} />
        </div>
      )}
      <Failed t={t} show={failed} />
    </div>
  )
}

/** One question shaped like a lesson's check, as a radio group. */
function QuestionField({ t, blocks, q, n, total, value, onChange, reason }: { t: Translator; blocks: Blocks; q: Question; n: number; total: number; value: string | undefined; onChange: (v: string) => void; reason?: Reason }) {
  const name = useId()
  return (
    <fieldset className="el-q" disabled={!!reason}>
      <legend>
        <span className="el-q-n">{t('eng.ui.check.legend', { n, total })}</span>
        <Md text={blocks[q.id]} />
      </legend>
      <div className="el-q-options">
        {q.options.map((o) => (
          <label key={o} className={cn('el-radio', reason && o === reason.answer && 'is-answer', reason && o === reason.picked && !reason.correct && 'is-wrong')}>
            <input type="radio" name={name} value={o} checked={value === o} onChange={() => onChange(o)} />
            <span>{line(blocks[`${q.id}.${o}`])}</span>
          </label>
        ))}
      </div>
      {reason?.picked && <Why t={t} blocks={blocks} id={q.id} option={reason.picked} right={reason.correct} />}
      {reason && !reason.picked && reason.answer && <Why t={t} blocks={blocks} id={q.id} option={reason.answer} right />}
    </fieldset>
  )
}

/** Questions with a submit, used by the check and the placement check. */
function Questions({
  t,
  blocks,
  questions,
  submitLabel,
  onSubmit,
  result,
  onAgain,
  status,
}: {
  t: Translator
  blocks: Blocks
  questions: readonly Question[]
  submitLabel: string
  onSubmit: (answers: Record<string, string>) => Promise<void>
  result: { reasons: Record<string, Reason> } | null
  onAgain: () => void
  status?: ReactNode
}) {
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [empty, setEmpty] = useState(false)
  const [failed, setFailed] = useState(false)
  const [busy, setBusy] = useState(false)
  const submit = async () => {
    setFailed(false)
    if (!Object.keys(answers).length) return setEmpty(true)
    setEmpty(false)
    setBusy(true)
    try {
      await onSubmit(answers)
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }
  return (
    <form
      className="el-questions"
      onSubmit={(e) => {
        e.preventDefault()
        void submit()
      }}
    >
      {questions.map((q, i) => (
        <QuestionField key={q.id} t={t} blocks={blocks} q={q} n={i + 1} total={questions.length} value={answers[q.id]} onChange={(v) => setAnswers((a) => ({ ...a, [q.id]: v }))} reason={result?.reasons[q.id]} />
      ))}
      <div className="el-actions">
        {result ? (
          <Button
            type="button"
            variant="outline"
            className="el-touch"
            onClick={() => {
              setAnswers({})
              onAgain()
            }}
          >
            {t('eng.ui.check.again')}
          </Button>
        ) : (
          <Button type="submit" className="el-touch" disabled={busy}>
            {submitLabel}
          </Button>
        )}
        <span className="el-status" role="status">
          {empty ? t('eng.ui.check.pick-one') : status}
        </span>
      </div>
      <Failed t={t} show={failed} />
    </form>
  )
}

/** The lesson's check: any score counts toward done; the reasons are the lesson. */
export function CheckBox({
  t,
  blocks,
  lesson,
  best,
  onCheck,
  varies = false,
  onAgain,
}: {
  t: Translator
  blocks: Blocks
  lesson: Lesson
  best: number | null
  onCheck: (answers: Record<string, string>) => Promise<CheckAnswer>
  /** the check is a seeded variant: each try gets new values (VALUE.md V2) */
  varies?: boolean
  /** after a try, before the next one (a new variant) */
  onAgain?: () => void
}) {
  const [result, setResult] = useState<CheckAnswer | null>(null)
  const total = lesson.check.length
  return (
    <div className="el-box ui-solid">
      {varies && <p className="el-note">{t('eng.ui.check.variant')}</p>}
      <Questions
        t={t}
        blocks={blocks}
        questions={lesson.check}
        submitLabel={t('eng.ui.check.submit')}
        onSubmit={async (answers) => setResult(await onCheck(answers))}
        result={result}
        onAgain={() => {
          setResult(null)
          onAgain?.()
        }}
        status={result ? t('eng.ui.check.score', { correct: result.correct, total }) : best !== null ? t('eng.ui.check.best', { correct: Math.round(best * total), total }) : null}
      />
    </div>
  )
}

/** Speech to text for a drill answer, when the browser can (the site's free recognition chain). */
function useDictation(lang: string, onText: (text: string) => void) {
  const [listening, setListening] = useState(false)
  const [unsupported, setUnsupported] = useState(false)
  const handle = useRef<{ stop(): void } | null>(null)
  useEffect(() => () => handle.current?.stop(), [])
  const start = async () => {
    const { listenOnce } = await import('@/voice/speech')
    setListening(true)
    handle.current = await listenOnce({
      lang: lang === 'pseudo' ? 'en' : lang,
      continuous: true,
      onText: () => {},
      onDone: (text, error) => {
        setListening(false)
        handle.current = null
        if (error === 'unsupported') setUnsupported(true)
        if (text.trim()) onText(text.trim())
      },
    })
  }
  return { listening, unsupported, start, stop: () => handle.current?.stop() }
}

/** An interview drill (Explain-back): the learner's own words, typed or spoken, then a complete model answer. */
export function DrillBox({ t, blocks, drill, answered, lang, onAnswer }: { t: Translator; blocks: Blocks; drill: string; answered: boolean; lang: string; onAnswer: (answer: string) => Promise<void> }) {
  const [text, setText] = useState('')
  const [sent, setSent] = useState(false)
  const [again, setAgain] = useState(false)
  const [failed, setFailed] = useState(false)
  const id = useId()
  const dict = useDictation(lang, (said) => setText((x) => (x ? `${x} ${said}` : said).slice(0, MAX_DRILL_CHARS)))
  const question = line(blocks[`drill ${drill}`])
  const showModel = (answered && !again) || sent
  const send = async () => {
    setFailed(false)
    try {
      await onAnswer(text.trim())
      setSent(true)
      setAgain(false)
    } catch {
      setFailed(true)
    }
  }
  return (
    <div className="el-box ui-solid">
      <Md text={blocks[`drill ${drill}`]} className="el-box-q" />
      {showModel ? (
        <>
          {sent && (
            <p className="el-status" role="status">
              <Check className="size-4" aria-hidden="true" /> {t('eng.ui.drill.sent')}
            </p>
          )}
          <p className="el-box-h">{t('eng.ui.drill.model')}</p>
          <Md text={blocks[`drill ${drill}.model`]} />
          <div className="el-actions">
            <Button
              variant="outline"
              className="el-touch"
              onClick={() => {
                setSent(false)
                setAgain(true)
                setText('')
              }}
            >
              {t('eng.ui.drill.again')}
            </Button>
          </div>
        </>
      ) : (
        <form
          className="el-drill"
          onSubmit={(e) => {
            e.preventDefault()
            if (text.trim()) void send()
          }}
        >
          <label htmlFor={id} className="sr-only">
            {t('eng.ui.drill.label', { question })}
          </label>
          <Textarea id={id} value={text} onChange={(e) => setText(e.target.value.slice(0, MAX_DRILL_CHARS))} placeholder={t('eng.ui.drill.placeholder')} rows={5} maxLength={MAX_DRILL_CHARS} />
          <div className="el-actions">
            <Button type="submit" className="el-touch" disabled={!text.trim()}>
              {t('eng.ui.drill.send')}
            </Button>
            {dict.listening ? (
              <Button type="button" variant="outline" className="el-touch" onClick={dict.stop}>
                <Square aria-hidden="true" /> {t('eng.ui.drill.stop')}
              </Button>
            ) : (
              <Button type="button" variant="outline" className="el-touch" onClick={() => void dict.start()} disabled={dict.unsupported}>
                <Mic aria-hidden="true" /> {t('eng.ui.drill.speak')}
              </Button>
            )}
            <span className="el-status" role="status">
              {dict.listening ? t('eng.ui.drill.listening') : dict.unsupported ? t('eng.ui.drill.no-mic') : t('eng.ui.drill.count', { n: [...text].length })}
            </span>
          </div>
        </form>
      )}
      <Failed t={t} show={failed} />
    </div>
  )
}

/** The lesson's sources, with section numbers, each a link to the standard. */
export function SourcesList({ blocks, lesson }: { blocks: Blocks; lesson: Lesson }) {
  return (
    <ul className="el-sources">
      {lesson.sources.map((s) => (
        <li key={s.id}>
          <a href={s.url} target="_blank" rel="noopener noreferrer">
            {line(blocks[`source ${s.id}`]) || s.id}
            <ExternalLink className="size-3.5" aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  )
}

/** The code a step walks, line by line: each shown line with what it does. */
export function CodeSlice({ t, blocks, step, files }: { t: Translator; blocks: Blocks; step: LessonStep; files: Readonly<Record<string, string>> }) {
  const slice = step.slice
  if (!slice) return null
  const lines = (files[slice.file] ?? '').replace(/\r\n?/g, '\n').split('\n')
  const name = slice.file.split('/').pop()!
  const rows = []
  for (let n = slice.from; n <= Math.min(slice.to, lines.length); n++) rows.push({ n, code: lines[n - 1] ?? '', what: blocks[`line ${name}:${n}`] })
  return (
    <figure className="el-slice ui-solid">
      <figcaption>
        {t('eng.ui.code.title')} · <code>{name}</code>
      </figcaption>
      <ol>
        {rows.map((r) => (
          <li key={r.n}>
            <span className="el-slice-n" aria-label={t('eng.ui.code.line', { n: r.n })}>
              {r.n}
            </span>
            <code className="el-slice-code">{r.code || ' '}</code>
            <span className="el-slice-what">{line(r.what)}</span>
          </li>
        ))}
      </ol>
    </figure>
  )
}

/** The placement check (PEDAGOGY.md §4): passing gives the module's lessons their expert form. */
export function PlacementPanel({ t, blocks, placement, onSubmit, onClose }: { t: Translator; blocks: Blocks; placement: Placement; onSubmit: (answers: Record<string, string>) => Promise<PlacementAnswer>; onClose: () => void }) {
  const [result, setResult] = useState<PlacementAnswer | null>(null)
  const need = Math.ceil(placement.pass * placement.questions.length - 1e-9)
  return (
    <section className="el-box ui-solid el-placement" aria-labelledby="el-placement-h">
      <h2 id="el-placement-h" className="el-box-title">
        {t('eng.ui.placement.title')}
      </h2>
      <Md text={blocks.placement} />
      <Questions
        t={t}
        blocks={blocks}
        questions={placement.questions}
        submitLabel={t('eng.ui.placement.submit')}
        onSubmit={async (answers) => setResult(await onSubmit(answers))}
        result={result}
        onAgain={() => setResult(null)}
        status={result ? (result.passed ? t('eng.ui.placement.passed', { correct: result.correct, total: result.total }) : t('eng.ui.placement.failed', { correct: result.correct, total: result.total, need })) : null}
      />
      <div className="el-actions">
        <Button variant="ghost" className="el-touch" onClick={onClose}>
          {t('eng.ui.placement.close')}
        </Button>
      </div>
    </section>
  )
}

/** What the lesson asks for and what is done (UX.md §1's progress column). */
export function ProgressPanel({ t, lesson, progress }: { t: Translator; lesson: Lesson; progress: LessonProgress | null }) {
  const need = requiredParts(lesson)
  const p: Pick<LessonProgress, 'predictions' | 'ai' | 'check' | 'drills' | 'state'> = progress ?? { predictions: [], ai: [], check: null, drills: [], state: 'started' }
  const rows: { key: string; label: string; done: number; total: number }[] = []
  if (need.predictions.length) rows.push({ key: 'p', label: t('eng.ui.progress.predictions'), done: need.predictions.filter((s) => p.predictions.includes(s)).length, total: need.predictions.length })
  if (need.ai.length) rows.push({ key: 'a', label: t('eng.ui.progress.ai'), done: need.ai.filter((s) => p.ai.includes(s)).length, total: need.ai.length })
  if (need.check) rows.push({ key: 'c', label: t('eng.ui.progress.check'), done: p.check === null ? 0 : 1, total: 1 })
  if (need.drill) rows.push({ key: 'd', label: t('eng.ui.progress.drill'), done: p.drills.some((d) => lesson.drill.includes(d)) ? 1 : 0, total: 1 })
  const left = rows.reduce((n, r) => n + (r.total - r.done), 0)
  const done = p.state === 'done'
  return (
    <div className="el-progress">
      <p className="el-progress-h">{t('eng.ui.progress.title')}</p>
      <ul>
        {rows.map((r) => (
          <li key={r.key}>
            <span>{r.label}</span>
            <span className="el-dots" role="img" aria-label={`${r.done} / ${r.total} ${r.done === r.total ? t('eng.ui.progress.part-done') : t('eng.ui.progress.part-open')}`}>
              {Array.from({ length: r.total }, (_, i) => (
                <i key={i} data-on={i < r.done || undefined} aria-hidden="true" />
              ))}
            </span>
          </li>
        ))}
      </ul>
      <p className={cn('el-progress-state', done && 'is-done')} role="status">
        {done ? (
          <>
            <CircleCheck className="size-4" aria-hidden="true" /> {t('eng.ui.progress.done')}
          </>
        ) : (
          t('eng.ui.progress.left', { n: left })
        )}
      </p>
    </div>
  )
}

/** Export, delete and where learning is kept (RISKS.md R15). */
export function PrivacyPanel({
  t,
  where,
  canChoose,
  onChoose,
  onExport,
  onDelete,
}: {
  t: Translator
  where: 'server' | 'device'
  canChoose: boolean
  onChoose: (device: boolean) => void
  onExport: () => Promise<void>
  onDelete: () => Promise<void>
}) {
  const [status, setStatus] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)
  const switchId = useId()
  const run = async (fn: () => Promise<void>, done?: string) => {
    setFailed(false)
    setStatus(null)
    try {
      await fn()
      if (done) setStatus(done)
    } catch {
      setFailed(true)
    }
  }
  return (
    <section className="el-privacy" aria-labelledby="el-privacy-h">
      <h2 id="el-privacy-h" className="el-box-title">
        {t('eng.ui.privacy.title')}
      </h2>
      <p className="el-note">{where === 'device' ? t('eng.ui.privacy.where-device') : t('eng.ui.privacy.where-server')}</p>
      {canChoose && (
        <div className="el-switch">
          <Switch id={switchId} checked={where === 'device'} onCheckedChange={(on) => onChoose(on)} />
          <label htmlFor={switchId}>{t('eng.ui.privacy.device')}</label>
        </div>
      )}
      {canChoose && <p className="el-hint">{t('eng.ui.privacy.device-note')}</p>}
      <div className="el-actions">
        <Button variant="outline" className="el-touch" onClick={() => void run(onExport)}>
          <Download aria-hidden="true" /> {t('eng.ui.privacy.export')}
        </Button>
        <AlertDialog>
          <AlertDialogTrigger render={<Button variant="outline" className="el-touch" />}>
            <Trash2 aria-hidden="true" /> {t('eng.ui.privacy.delete')}
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{t('eng.ui.privacy.delete')}</AlertDialogTitle>
              <AlertDialogDescription>{where === 'device' ? t('eng.ui.privacy.confirm-device') : t('eng.ui.privacy.confirm-server')}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t('eng.ui.privacy.cancel')}</AlertDialogCancel>
              <AlertDialogAction variant="destructive" onClick={() => void run(onDelete, t('eng.ui.privacy.deleted'))}>
                {t('eng.ui.privacy.delete')}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <span className="el-status" role="status">
          {status}
        </span>
      </div>
      <Failed t={t} show={failed} />
    </section>
  )
}
