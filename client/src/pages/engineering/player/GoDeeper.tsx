/*
  "Go deeper" (UNIVERSITY.md §2): the optional third layer of every lesson,
  one tap away and never in the way. The formal model, the primary sources,
  and two to four problems. An answer is checked here at once with the same
  function the checker and the server use (lesson/deeper.ts), then sent to
  the server to be recorded as practice (CONTRACTS.md C7), never as proof.

  The lesson player (P08) mounts it after the lesson's last step, giving it
  the lesson's blocks, sources, run checks and engines.

  Under Nexora Ink it is 03-learn's "Go deeper" fold: a hairline above, the
  summary "Go deeper" in the interface face with its chevron, the body in the
  column, problems as flat --surface-1 blocks (gdi-* in go-deeper-ink.css).
*/
import { useId, useState } from 'react'
import { ChevronDown, CircleCheck, CircleX, ExternalLink } from 'lucide-react'
import { Button } from '@/components/sc/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/sc/collapsible'
import { Input } from '@/components/sc/input'
import { Textarea } from '@/components/sc/textarea'
import type { Translator } from '@/engineering/i18n/t'
import { useInk } from '@/lib/ink'
import { cn } from '@/lib/utils'
import './go-deeper-ink.css'
import { checkDeeper, type DeeperEngines, type DeeperProblem, type RunChecks } from '@/engineering/lesson/deeper'

export interface DeeperPart {
  sources: string[]
  problems: DeeperProblem[]
}

export interface GoDeeperProps {
  lessonId: string
  deeper: DeeperPart
  /** the lesson's text blocks in the learner's language (deeper model, deeper p1, …) */
  blocks: Readonly<Record<string, string>>
  /** the lesson's sources: id → url */
  sources: readonly { id: string; url: string }[]
  t: Translator
  /** the lesson's deeper.ts, for run checks */
  runs?: RunChecks
  engines?: DeeperEngines
  /** records the answer (the default posts to the API); tests and the prototype pass their own */
  record?: (problem: string, answer: unknown) => Promise<void>
  /** how a block's text is shown (the player passes its Markdown renderer) */
  renderText?: (text: string) => React.ReactNode
  defaultOpen?: boolean
}

const plain = (text: string) =>
  text.split(/\n{2,}/).map((p, i) => (
    <p key={i} className="text-[15px] leading-relaxed text-text-secondary">
      {p}
    </p>
  ))
const plainInk = (text: string) =>
  text.split(/\n{2,}/).map((p, i) => (
    <p key={i} className="gdi-p">
      {p}
    </p>
  ))

async function postAnswer(lessonId: string, problem: string, answer: unknown) {
  await fetch(`/api/engineering/lessons/${encodeURIComponent(lessonId)}/deeper`, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ problem, answer }),
  })
}

function Problem({ p, n, total, props }: { p: DeeperProblem; n: number; total: number; props: GoDeeperProps }) {
  const { t, blocks, lessonId } = props
  const ink = useInk()
  const render = props.renderText ?? (ink ? plainInk : plain)
  const [answer, setAnswer] = useState('')
  const [state, setState] = useState<'idle' | 'checking' | 'right' | 'wrong' | 'failed'>('idle')
  const [showModel, setShowModel] = useState(false)
  const name = useId()
  const model = blocks[`deeper ${p.id}.model`]
  const check = p.check

  async function submit() {
    setState('checking')
    const value = check?.type === 'value' && typeof check.answer === 'number' && answer.trim() !== '' ? Number(answer) : answer
    try {
      const ok = await checkDeeper(p, value, props.runs, props.engines)
      setState(ok ? 'right' : 'wrong')
      await (props.record ?? ((pr, a) => postAnswer(lessonId, pr, a)))(p.id, value).catch(() => {})
    } catch {
      setState('failed')
    }
  }

  return (
    <li className={ink ? 'gdi-problem' : 'ui-solid grid gap-3 rounded-xl bg-bg-surface p-4'}>
      <p className={ink ? 'gdi-meta' : 'flex flex-wrap items-center gap-2 text-[13px] text-text-muted'}>
        <span>{t('eng.ui.deeper.problem', { n, total })}</span>
        <span aria-hidden="true">·</span>
        <span>{t(`eng.ui.deeper.level.${p.level}`)}</span>
      </p>
      <div className={ink ? 'gdi-body' : 'grid gap-2 text-text-primary'}>{render(blocks[`deeper ${p.id}`] ?? '')}</div>
      {check && (
        <form
          className="grid gap-3"
          onSubmit={(e) => {
            e.preventDefault()
            void submit()
          }}
        >
          {check.type === 'choice' ? (
            <fieldset className="grid gap-2">
              <legend className="sr-only">{t('eng.ui.deeper.answer')}</legend>
              {check.options.map((o) => (
                <label key={o} className={ink ? 'gdi-choice' : 'flex cursor-pointer items-start gap-2 rounded-lg px-2 py-1.5 text-[15px] text-text-primary hover:bg-[color-mix(in_oklch,var(--color-text-primary)_5%,transparent)]'}>
                  <input type="radio" name={name} value={o} checked={answer === o} onChange={() => setAnswer(o)} className="mt-1" />
                  <span>{blocks[`deeper ${p.id}.${o}`] ?? o}</span>
                </label>
              ))}
            </fieldset>
          ) : check.type === 'value' ? (
            <label className={ink ? 'gdi-field' : 'grid gap-1 text-[14px] text-text-secondary'}>
              {t('eng.ui.deeper.answer')}
              <Input value={answer} onChange={(e) => setAnswer(e.target.value)} inputMode={typeof check.answer === 'number' ? 'decimal' : 'text'} className="max-w-xs" />
            </label>
          ) : (
            <label className={ink ? 'gdi-field' : 'grid gap-1 text-[14px] text-text-secondary'}>
              {t('eng.ui.deeper.answer')}
              <Textarea value={answer} onChange={(e) => setAnswer(e.target.value)} rows={8} spellCheck={false} className="font-mono text-[13px]" />
            </label>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" variant="outline" disabled={!answer || state === 'checking'}>
              {state === 'checking' ? t('eng.ui.deeper.checking') : t('eng.ui.deeper.check')}
            </Button>
            <p role="status" aria-live="polite" className={ink ? 'gdi-result' : 'flex items-center gap-1.5 text-[14px]'}>
              {state === 'right' && (
                <>
                  <CircleCheck className={ink ? 'gdi-ok' : 'size-4 text-state-success'} aria-hidden="true" />
                  <span className={ink ? undefined : 'text-text-primary'}>{t('eng.ui.deeper.right')}</span>
                </>
              )}
              {state === 'wrong' && (
                <>
                  <CircleX className={ink ? 'gdi-err' : 'size-4 text-state-error'} aria-hidden="true" />
                  <span className={ink ? undefined : 'text-text-primary'}>{t('eng.ui.deeper.wrong')}</span>
                </>
              )}
              {state === 'failed' && <span className={ink ? 'gdi-quiet' : 'text-text-secondary'}>{t('eng.ui.deeper.unavailable')}</span>}
            </p>
          </div>
        </form>
      )}
      {model && (
        <div className="grid gap-2">
          <Button type="button" variant="ghost" className="w-fit px-2" aria-expanded={showModel} onClick={() => setShowModel((v) => !v)}>
            {t('eng.ui.deeper.show-model')}
          </Button>
          {showModel && (
            <div className={ink ? 'gdi-model' : 'grid gap-2 rounded-lg bg-[color-mix(in_oklch,var(--color-text-primary)_4%,transparent)] p-3'}>
              <p className={ink ? 'gdi-meta' : 'text-[13px] font-medium text-text-muted'}>{t('eng.ui.deeper.model-answer')}</p>
              {render(model)}
            </div>
          )}
        </div>
      )}
    </li>
  )
}

export function GoDeeper(props: GoDeeperProps) {
  const { t, deeper, blocks, sources } = props
  const ink = useInk()
  const render = props.renderText ?? (ink ? plainInk : plain)
  const cited = deeper.sources.map((id) => sources.find((s) => s.id === id)).filter((s): s is { id: string; url: string } => !!s)
  return (
    <Collapsible defaultOpen={props.defaultOpen} className={ink ? 'gdi' : 'ui-solid rounded-2xl bg-bg-surface'} data-ui="go-deeper">
      <CollapsibleTrigger className={ink ? 'gdi-trigger group' : 'group flex w-full items-center justify-between gap-3 rounded-2xl px-5 py-4 text-start'}>
        <span className="grid gap-0.5">
          <span className={ink ? 'gdi-title' : 'text-[17px] font-semibold text-text-primary'}>{t('eng.ui.deeper')}</span>
          <span className={ink ? 'gdi-intro' : 'text-[14px] text-text-secondary'}>{t('eng.ui.deeper.intro')}</span>
        </span>
        <ChevronDown className={cn(ink ? 'gdi-chev' : 'size-5 shrink-0 text-text-muted', 'transition-transform group-data-[panel-open]:rotate-180 motion-reduce:transition-none')} aria-hidden="true" />
      </CollapsibleTrigger>
      <CollapsibleContent className={ink ? 'gdi-content' : 'grid gap-6 px-5 pb-5'}>
        <section className="grid gap-2" aria-labelledby={`${props.lessonId}-deeper-model`}>
          <h3 id={`${props.lessonId}-deeper-model`} className={ink ? 'gdi-h' : 'text-[15px] font-semibold text-text-primary'}>
            {t('eng.ui.deeper.model')}
          </h3>
          {render(blocks['deeper model'] ?? '')}
          {cited.length > 0 && (
            <ul className="flex flex-wrap gap-2" aria-label={t('eng.ui.deeper.read')}>
              {cited.map((s) => (
                <li key={s.id}>
                  <a href={s.url} target="_blank" rel="noreferrer" className={ink ? 'gdi-source' : 'inline-flex items-center gap-1 text-[14px] text-text-primary underline decoration-[color-mix(in_oklch,var(--color-text-primary)_30%,transparent)] underline-offset-4'}>
                    {blocks[`source ${s.id}`] ?? s.id}
                    <ExternalLink className={ink ? 'gdi-ext' : 'size-3.5 text-text-muted'} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="grid gap-3">
          <h3 className={ink ? 'gdi-h' : 'text-[15px] font-semibold text-text-primary'}>{t('eng.ui.deeper.problems')}</h3>
          <p className={ink ? 'gdi-meta' : 'text-[13px] text-text-muted'}>{t('eng.ui.deeper.practice')}</p>
          <ol className="grid gap-3">
            {deeper.problems.map((p, i) => (
              <Problem key={p.id} p={p} n={i + 1} total={deeper.problems.length} props={props} />
            ))}
          </ol>
        </section>
      </CollapsibleContent>
    </Collapsible>
  )
}
