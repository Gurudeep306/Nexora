/*
  "Ask about this" under the lesson's stage (P09; FEATURES.md Part D;
  CONTRACTS.md C8), and the stage's voice actions.

  A question is answered from the run's own record first (the Why chain,
  engineering/ask/record.ts), with no AI. Anything else goes to Guru through
  POST /api/engineering/ask, which uses free providers only, keeps the
  learner's code as fenced data, never gives away an answer to a part not yet
  answered, and keeps only a daily count. Spoken questions arrive here too
  (voice/ask/active.ts); the stage's voice actions are in stageVoice.ts.

  The field is prompt-kit's PromptInput (components/sc/prompt-input.tsx, MIT),
  drawn as a solid box.
*/
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { ArrowUp } from 'lucide-react'
import { Button } from '@/components/sc/button'
import { PromptInput, PromptInputActions, PromptInputTextarea } from '@/components/sc/prompt-input'
import { api, ApiError } from '@/lib/api'
import { useInk } from '@/lib/ink'
import { registerAsker, touchAsker } from '@/voice/ask/active'
import type { Translator } from '@/engineering/i18n/t'
import type { AskAnswer, EngineEvent } from '@/engineering/contracts'
import type { StageApi } from '@/engineering/views/Stage'
import type { Rules } from '@/engineering/views/why/chain'
import { answerFromRecord } from '@/engineering/ask/record'
import { buildSnapshot, MAX_QUESTION } from '@/engineering/ask/snapshot'
import rulesJson from '../../../../../content/engineering/rules.json'

const RULES = rulesJson as unknown as Rules

type Answer =
  | { kind: 'record'; asked: string; lines: string[]; why: boolean }
  | { kind: 'guru'; text: string; left?: number }
  | { kind: 'note'; id: string; values?: Record<string, string | number> }

export interface StageAskProps {
  t: Translator
  lang: string
  lesson: string
  stage: StageApi | null
  events: readonly EngineEvent[]
  files: Readonly<Record<string, string>>
  /** Guru may be asked (signed in, on a published lesson); else the record answers alone. */
  guru: 'yes' | 'sign-in' | 'preview'
  /** The stage's accessible title, for the mic's answer card. */
  title: string
}

export function StageAsk({ t, lang, lesson, stage, events, files, guru, title }: StageAskProps) {
  const ink = useInk()
  const [question, setQuestion] = useState('')
  const [busy, setBusy] = useState(false)
  const [answer, setAnswer] = useState<Answer | null>(null)
  const id = useId()
  const box = useRef<HTMLDivElement | null>(null)

  /** One question, typed or spoken: the record first, then Guru. Returns the answer as one line for the mic. */
  const ask = useCallback(
    async (q: string): Promise<string | null> => {
      const words = q.trim().slice(0, MAX_QUESTION)
      if (!words || !stage) return null
      touchAsker(id)
      const seq = stage.asking()
      const rec = answerFromRecord(t, words, events, seq, files, RULES)
      if (rec) {
        const why = rec.lines.length > 1 || !rec.lines.includes(rec.asked)
        setAnswer({ kind: 'record', asked: rec.asked, lines: rec.lines, why })
        return why ? `${rec.asked}. ${t('eng.ui.ask.because')}: ${rec.lines.join('; ')}` : rec.lines.join('. ')
      }
      if (guru !== 'yes') {
        const note = guru === 'preview' ? 'eng.ui.ask.preview' : 'eng.ui.ask.sign-in'
        setAnswer({ kind: 'note', id: note })
        return t(note)
      }
      setBusy(true)
      try {
        const snapshot = buildSnapshot({ lesson, step: stage.step(), lang, question: words, events, seq, files, rules: RULES })
        const r = await api.post<AskAnswer>('/api/engineering/ask', snapshot)
        if ('answer' in r && r.answer) {
          setAnswer({ kind: 'guru', text: r.answer, left: r.left })
          return r.answer
        }
        const note = ('notice' in r && r.notice) || 'eng.ui.ask.unavailable'
        setAnswer({ kind: 'note', id: note })
        return t(note)
      } catch (e) {
        const data = e instanceof ApiError ? (e.data as { error?: string; limit?: number } | undefined) : undefined
        const note = data?.error === 'eng.ui.ask.share' ? 'eng.ui.ask.share' : data?.error === 'eng.ui.ask.bad' ? 'eng.ui.ask.bad' : 'eng.ui.ask.failed'
        const values = note === 'eng.ui.ask.share' ? { limit: Number(data?.limit) || 0 } : undefined
        setAnswer({ kind: 'note', id: note, values })
        return t(note, values)
      } finally {
        setBusy(false)
      }
    },
    [stage, t, events, files, guru, lesson, lang, id],
  )

  // Spoken questions about the stage come here first (the mic's non-command sentences).
  useEffect(() => {
    if (!stage) return
    return registerAsker({ id, title, el: () => box.current ?? stage.el(), ask })
  }, [id, title, stage, ask])

  const submit = () => {
    if (busy || !question.trim()) return
    void ask(question)
    setQuestion('')
  }

  return (
    <div ref={box} className="el-ask" role="group" aria-labelledby={`${id}-h`}>
      <p id={`${id}-h`} className="el-ask-h">
        {t('eng.ui.ask.title')}
      </p>
      <PromptInput className={ink ? 'el-ask-field' : 'el-ask-field ui-solid'} value={question} onValueChange={setQuestion} onSubmit={submit} isLoading={busy} maxHeight={160}>
        <label htmlFor={`${id}-q`} className="sr-only">
          {t('eng.ui.ask.label')}
        </label>
        <PromptInputTextarea id={`${id}-q`} className={ink ? 'el-ask-input' : 'text-text-primary placeholder:text-text-muted'} placeholder={t('eng.ui.ask.placeholder')} maxLength={MAX_QUESTION} />
        <PromptInputActions className="el-ask-actions">
          <span className="el-ask-note">{t('eng.ui.ask.hint')}</span>
          <Button type="button" size="icon" className="el-ask-send" onClick={submit} disabled={busy || !question.trim()} aria-label={t('eng.ui.ask.send')} title={t('eng.ui.ask.send')}>
            <ArrowUp aria-hidden="true" />
          </Button>
        </PromptInputActions>
      </PromptInput>
      <div className="el-ask-out" role="status" aria-live="polite" aria-busy={busy || undefined}>
        {busy && <p className="el-ask-busy">{t('eng.ui.ask.thinking')}</p>}
        {!busy && answer?.kind === 'record' && (
          <div className="el-ask-answer">
            <p className="el-ask-kicker">{t('eng.ui.ask.from-record')}</p>
            {answer.why ? (
              <>
                <p className="el-ask-text">{answer.asked}</p>
                <p className="el-ask-sub">{t('eng.ui.ask.because')}</p>
                <ol className="el-ask-chain">
                  {answer.lines.map((l, i) => (
                    <li key={i}>{l}</li>
                  ))}
                </ol>
              </>
            ) : (
              answer.lines.map((l, i) => (
                <p key={i} className="el-ask-text">
                  {l}
                </p>
              ))
            )}
          </div>
        )}
        {!busy && answer?.kind === 'guru' && (
          <div className="el-ask-answer">
            <p className="el-ask-kicker">{t('eng.ui.ask.from-guru')}</p>
            <p className="el-ask-text">{answer.text}</p>
            {answer.left !== undefined && <p className="el-ask-sub">{t('eng.ui.ask.left', { n: answer.left })}</p>}
          </div>
        )}
        {!busy && answer?.kind === 'note' && <p className="el-ask-text">{t(answer.id, answer.values)}</p>}
      </div>
    </div>
  )
}
