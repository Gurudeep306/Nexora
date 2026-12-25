/*
  Prove it: ten mixed questions and two programs, all handed in together. No
  hints, and nothing says which idea a question needs. A wrong answer is told
  why it is wrong and where it is taught; the next try asks the same ideas with
  other values. Passing on the first try marks the stage's stops as known.
*/
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/sc/button'
import { Icon } from '@/components/icon/Icon'
import { ArrowRight, Check, X } from '@/components/icon/lucide'
import { AnswerField, OptionList, OptionRow } from '@/components/question/Question'
import '@/gate/ink/gate-question-ink.css'
import { parseDiagnostics } from '@/lib/diagnostics'
import { Inline } from '../../../md'
import { isDone, mark, useProgress } from '../../../progress'
import { Lines } from '../../../ui/pl/BreakItBlock'
import { CodeText } from '../../../ui/pl/Code'
import { draftKey, judge, readDraft, slipOf, writeDraft, type Verdict } from '../../../ui/pl/judge'
import { Failed } from '../../../ui/pl/MakeBlock'
import { plInfo, type PlLang } from '../langs'
import type { PackMake } from '../pack'
import { findPlTopic } from '../registry'
import { keep, readKept } from './progress'
import { ask, itemOf, knownItem, markAnswer, PASS, proveItem, topicOf, type Asked, type Checkpoint, type CheckPack, type ProveTask } from './shape'

const CodeEditor = lazy(() => import('@/components/solve/CodeEditor').then((m) => ({ default: m.CodeEditor })))

type Answer = string | number
interface Report {
  right: Record<string, ReturnType<typeof markAnswer>>
  tasks: Record<string, Verdict | null>
  score: number
  programs: number
  passed: boolean
  first: boolean
}
type State = { at: 'open' } | { at: 'judging' } | { at: 'failed'; message: string } | { at: 'done'; report: Report }

export function ProveIt({ c, pack }: { c: Checkpoint; pack: CheckPack }) {
  const { items } = useProgress()
  const { lang } = pack
  const key = `nexora:pl:prove:${c.stage}/${lang}`
  const tried = items[proveItem(c.stage)]
  // Every try asks the other form; it is fixed while this one is on screen.
  const [form, setForm] = useState<0 | 1>(() => ((tried?.attempts ?? 0) % 2) as 0 | 1)
  const asked = c.questions.map((q) => ask(q, pack.questions[q.id], form))
  const [answers, setAnswers] = useState<Record<string, Answer>>(() => {
    const kept = readKept<{ form: number; answers: Record<string, Answer> } | null>(key, null)
    return kept?.form === form ? kept.answers : {}
  })
  const [codes, setCodes] = useState<Record<string, string>>(() => Object.fromEntries(c.tasks.map((t) => [t.id, readDraft(draftKey(topicOf(c.stage), t.id, lang)) ?? pack.tasks[t.id].starter])))
  const [state, setState] = useState<State>({ at: 'open' })
  const top = useRef<HTMLDivElement>(null)
  const report = state.at === 'done' ? state.report : null
  useEffect(() => {
    if (report) top.current?.focus()
  }, [report])

  const answer = (id: string, v: Answer) => {
    const next = { ...answers, [id]: v }
    setAnswers(next)
    keep(key, { form, answers: next })
  }
  const write = (id: string, code: string) => {
    setCodes((s) => ({ ...s, [id]: code }))
    writeDraft(draftKey(topicOf(c.stage), id, lang), code === pack.tasks[id].starter ? null : code)
  }
  const given = asked.filter((a) => answers[a.id] !== undefined && String(answers[a.id]).trim() !== '').length
  const written = c.tasks.filter((t) => codes[t.id] !== pack.tasks[t.id].starter).length
  const left = asked.length - given + c.tasks.length - written

  const handIn = async () => {
    setState({ at: 'judging' })
    try {
      const tasks: Record<string, Verdict | null> = {}
      for (const t of c.tasks) tasks[t.id] = codes[t.id] === pack.tasks[t.id].starter ? null : await judge(t, codes[t.id], lang)
      const right = Object.fromEntries(asked.map((a) => [a.id, markAnswer(a, answers[a.id])]))
      const score = Object.values(right).filter((r) => r.ok).length
      const programs = Object.values(tasks).filter((v) => v?.all).length
      const passed = score >= PASS && programs === c.tasks.length
      const first = !tried
      for (const t of c.tasks) if (tasks[t.id]) mark(itemOf(c.stage, t.id), tasks[t.id]!.all ? 'correct' : 'wrong')
      mark(proveItem(c.stage), passed ? 'correct' : 'wrong')
      if (passed && first) mark(knownItem(c.stage), 'correct')
      keep(key, null)
      setState({ at: 'done', report: { right, tasks, score, programs, passed, first } })
    } catch (e) {
      setState({ at: 'failed', message: (e as Error).message })
    }
  }
  const again = () => {
    setForm((f) => (f ? 0 : 1))
    setAnswers({})
    setState({ at: 'open' })
    top.current?.scrollIntoView({ block: 'start' })
  }

  return (
    <div data-check-q="">
      <div ref={top} tabIndex={-1} className="ck-top">
        {report ? (
          <Result r={report} total={asked.length} onAgain={again} stage={c.stage} />
        ) : (
          <p className="ck-rules">
            {asked.length} questions and {c.tasks.length} programs, no hints. To pass: {PASS} questions right and both programs working. {isDone(tried) ? 'You have passed this before.' : !tried && 'Pass on the first try, and the stops of this stage are marked as known.'}
          </p>
        )}
      </div>

      <ol className="ck-qs">
        {asked.map((a, i) => (
          <li key={`${form}/${a.id}`} className="ck-q">
            <Question a={a} n={i + 1} lang={lang} value={answers[a.id]} onAnswer={(v) => answer(a.id, v)} mark={report?.right[a.id]} />
          </li>
        ))}
        {c.tasks.map((t, i) => (
          <li key={t.id} className="ck-q">
            <Program t={t} m={pack.tasks[t.id]} idiom={pack.idioms[t.id]} n={asked.length + i + 1} lang={lang} code={codes[t.id]} onChange={(code) => write(t.id, code)} report={report ? (report.tasks[t.id] ?? null) : undefined} />
          </li>
        ))}
      </ol>

      {!report && (
        <div className="ck-hand">
          <Button variant="primary" onClick={() => void handIn()} disabled={state.at === 'judging' || given + written === 0}>
            {state.at === 'judging' ? 'Checking…' : 'Hand in'}
          </Button>
          <span className="plb-quiet" role="status">
            {state.at === 'failed' ? state.message : left ? `${left} of ${asked.length + c.tasks.length} not answered yet.` : 'Everything is answered.'}
          </span>
        </div>
      )}
    </div>
  )
}

function Result({ r, total, onAgain, stage }: { r: Report; total: number; onAgain: () => void; stage: string }) {
  const built = `/learn/languages/checkpoint/${stage}`
  return (
    <section className="pm-card ck-result" aria-label="Your result">
      <h2 className="ck-result-h">
        <span className="ck-result-i" data-tone={r.passed ? 'ok' : 'err'}>
          <Icon icon={r.passed ? Check : X} size={20} />
        </span>
        {r.passed ? 'You proved it' : 'Not yet'}
      </h2>
      <p className="ck-result-p">
        {r.score} of {total} questions right, {r.programs} of 2 programs working.{' '}
        {r.passed ? r.first && 'First try: the stops of this stage are now marked as known.' : `You need ${PASS} questions and both programs. Below, each wrong answer says why, and where it is taught.`}
      </p>
      <div className="plb-actions">
        {r.passed ? (
          <>
            <Button size="sm" variant="primary" nativeButton={false} render={<Link to="/learn/languages#path" />}>
              Back to the path
            </Button>
            <Button size="sm" variant="ghost" nativeButton={false} render={<Link to={built} />}>
              Build it
            </Button>
          </>
        ) : (
          <Button size="sm" variant="primary" onClick={onAgain}>
            Try again with other values
          </Button>
        )}
      </div>
    </section>
  )
}

/** Where an idea is taught, after a wrong answer. */
function TaughtIn({ stops }: { stops: string[] }) {
  const there = stops.map(findPlTopic).filter((t) => t?.load)
  if (!there.length) return null
  return (
    <p className="ck-taught">
      Look again:{' '}
      {there.map((t) => (
        <Link key={t!.id} to={`/learn/languages/${t!.id}`}>
          {t!.title} <Icon icon={ArrowRight} size={16} />
        </Link>
      ))}
    </p>
  )
}

function Head({ n, title, ok, id }: { n: number; title: string; ok?: boolean; id: string }) {
  return (
    <div className="plb-head">
      <h2 className="ck-q-h" id={id}>
        <span className="ck-q-n">{n}</span>
        <span>
          <Inline text={title} />
        </span>
      </h2>
      {ok !== undefined && (
        <span className="ck-mark" data-tone={ok ? 'ok' : 'err'}>
          <Icon icon={ok ? Check : X} size={16} /> {ok ? 'Right' : 'Wrong'}
        </span>
      )}
    </div>
  )
}

function Question({ a, n, lang, value, onAnswer, mark: m }: { a: Asked; n: number; lang: PlLang; value?: Answer; onAnswer: (v: Answer) => void; mark?: ReturnType<typeof markAnswer> }) {
  const id = `ck-q${n}`
  return (
    <section aria-labelledby={id} className="ck-card">
      <Head n={n} title={a.q} ok={m?.ok} id={id} />
      {a.kind === 'line' && a.want && (
        <dl className="plb-example">
          <div>
            <dt>It should print</dt>
            <dd>
              <pre tabIndex={0}>{a.want.replace(/\n$/, '')}</pre>
            </dd>
          </div>
        </dl>
      )}
      {a.stdin && (
        <p className="plb-quiet">
          Input: <code>{a.stdin.trim().replace(/\n/g, ' ⏎ ')}</code>
        </p>
      )}
      {a.kind === 'line' ? (
        <Lines code={a.code} lang={lang} label={a.q} tapped={typeof value === 'number' ? value : null} wrong={m ? a.lines! : null} onTap={onAnswer} />
      ) : (
        a.code && <CodeText code={a.code} lang={lang} />
      )}
      {a.kind === 'type' && <AnswerField label="It prints" value={String(value ?? '')} onChange={(e) => onAnswer(e.target.value)} disabled={!!m} state={m ? (m.ok ? 'right' : 'wrong') : 'idle'} />}
      {a.kind === 'pick' && (
        <OptionList label={a.q}>
          {a.options!.map((o, i) => (
            <OptionRow key={i} letter={'ABCD'[i]} selected={value === i} disabled={!!m} state={m ? (i === a.answer ? 'right' : i === value ? 'wrong' : 'dim') : 'idle'} onClick={() => onAnswer(i)}>
              <Inline text={o} />
            </OptionRow>
          ))}
        </OptionList>
      )}
      {m && (
        <div className="ck-why">
          {m.reply && (
            <p>
              <Inline text={m.reply} />
            </p>
          )}
          <p>
            {!m.ok && a.kind === 'type' && (
              <>
                It prints <code>{a.out}</code>.{' '}
              </>
            )}
            <Inline text={a.why} />
          </p>
          {!m.ok && <TaughtIn stops={[a.stop]} />}
        </div>
      )}
    </section>
  )
}

/** A program to write. It can be tried on the example; the other tests run when everything is handed in. */
function Program({ t, m, idiom, n, lang, code, onChange, report }: { t: ProveTask; m: PackMake; idiom?: string; n: number; lang: PlLang; code: string; onChange: (code: string) => void; report?: Verdict | null }) {
  const id = `ck-q${n}`
  const info = plInfo(lang)
  const button = useRef<HTMLButtonElement>(null)
  const [tried, setTried] = useState<{ at: 'idle' | 'running' } | { at: 'failed'; message: string } | { at: 'done'; v: Verdict }>({ at: 'idle' })
  const example = { ...t, tests: t.tests.slice(0, 1) }
  const over = report !== undefined
  const v = over ? report : tried.at === 'done' ? tried.v : null
  const compile = v?.reply.compileError
  const bad = v && !compile ? v.passed.indexOf(false) : -1
  const slip = over && v && !v.all && !compile ? slipOf(t, lang, v.reply) : undefined
  const run = async () => {
    setTried({ at: 'running' })
    try {
      setTried({ at: 'done', v: await judge(example, code, lang) })
    } catch (e) {
      setTried({ at: 'failed', message: (e as Error).message })
    }
  }
  return (
    <section aria-labelledby={id} className="ck-card">
      <Head n={n} title={t.title} ok={over ? !!v?.all : undefined} id={id} />
      <p className="plb-say">
        <Inline text={t.task} />
      </p>
      <dl className="plb-example">
        <div>
          <dt>Input</dt>
          <dd>
            <pre tabIndex={0}>{t.tests[0].input.replace(/\n$/, '')}</pre>
          </dd>
        </div>
        <div>
          <dt>Your program prints</dt>
          <dd>
            <pre tabIndex={0}>{t.tests[0].output.replace(/\n$/, '')}</pre>
          </dd>
        </div>
      </dl>
      {over ? (
        <CodeText code={code} lang={lang} />
      ) : (
        <>
          <div
            className="plb-editor"
            onKeyDown={(e) => e.key === 'Escape' && !e.defaultPrevented && !e.currentTarget.querySelector('.suggest-widget.visible, .parameter-hints-widget.visible') && button.current?.focus()}
            style={{ blockSize: `${Math.min(420, Math.max(180, code.split('\n').length * 20 + 48))}px` }}
          >
            <Suspense fallback={<CodeText code={code} lang={lang} />}>
              <CodeEditor value={code} language={info.editor} onChange={onChange} onRunShortcut={() => void run()} onSubmitShortcut={() => void run()} diagnostics={compile ? parseDiagnostics(compile, info.judge).filter((d) => d.line > 0) : []} minimal savedLabel="Saved on this device" />
            </Suspense>
          </div>
          <p className="plb-quiet plb-leave">Press Esc to leave the editor.</p>
          <div className="plb-actions">
            <Button ref={button} size="sm" variant="secondary" onClick={() => void run()} disabled={tried.at === 'running'}>
              {tried.at === 'running' ? 'Running…' : 'Try the example'}
            </Button>
            {code !== m.starter && (
              <Button size="sm" variant="ghost" onClick={() => onChange(m.starter)}>
                Start again
              </Button>
            )}
          </div>
        </>
      )}
      <div aria-live="polite" className="plb-result">
        {!over && tried.at === 'failed' && <p className="plb-verdict" data-tone="err">{tried.message}</p>}
        {over && !v && <p className="plb-say">You left this one as it was.</p>}
        {v && (
          <p className="plb-verdict" data-tone={v.all ? 'ok' : 'err'}>
            <Icon icon={v.all ? Check : X} size={16} />{' '}
            {compile ? 'It does not compile yet.' : over ? `${v.passed.filter(Boolean).length} of ${v.passed.length} tests pass.` : v.all ? 'The example works. Other inputs are tried when you hand in.' : 'The example is not right yet.'}
          </p>
        )}
        {compile && (
          <pre className="plb-out" tabIndex={0} aria-label="What the compiler says">
            {compile}
          </pre>
        )}
        {slip && <p className="plb-say"><Inline text={slip.say} /></p>}
        {over && v?.all && idiom && <p className="plb-say"><span className="plb-strong">The {info.label} way:</span> <Inline text={idiom} /></p>}
        {bad >= 0 && <Failed test={t.tests[bad]} n={bad + 1} got={v!.reply.results[bad]} />}
      </div>
      {over && !v?.all && <TaughtIn stops={t.stops} />}
    </section>
  )
}
