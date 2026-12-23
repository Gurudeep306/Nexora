import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { Check, Lightbulb, X } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { Button } from '@/components/sc/button'
import { api, ApiError } from '@/lib/api'
import { parseDiagnostics } from '@/lib/diagnostics'
import { loadSolutions } from '../../content/languages/registry'
import { isNotHere, type PackMake } from '../../content/languages/pack'
import { plInfo, type PlLang } from '../../content/languages/langs'
import { isDone, mark, qKey, useProgress } from '../../progress'
import { Inline } from '../../md'
import type { Block, Slip } from '../../types'
import { CodeText } from './Code'
import { Done } from './ArrangeBlock'
import { Beat, FromPack, getPack, useAnswered, useTopicPack } from './packs'
import { savePassed, usePassed } from './passed'
import { TargetPick, useTarget } from './target'

const CodeEditor = lazy(() => import('@/components/solve/CodeEditor').then((m) => ({ default: m.CodeEditor })))

type Make = Extract<Block, { t: 'make' }>
interface JudgeReply {
  verdict: string
  compileError?: string | null
  results: { input: string; expected: string; actual: string; stderr?: string; verdict: string; passed: boolean }[]
}

/**
 * A small program to write. It runs on the site's judge against every test;
 * three hints open one at a time, and a solution is downloaded only when the
 * student asks to see it. The draft stays on this device.
 */
export function MakeBlock(b: Make) {
  if (b.translate) return <Translate b={b} />
  return (
    <FromPack pick={(p) => p.makes[b.id]} title={b.title} height={420}>
      {(m, pack, topic) => <MakeTask key={pack.lang} b={b} m={m} lang={pack.lang} topic={topic} />}
    </FromPack>
  )
}

/** The same task in the reader's next language: their own language's program to read, an editor for the other one. */
function Translate({ b }: { b: Make }) {
  return (
    <FromPack pick={(p) => p.makes[b.id]} title={b.title} height={420}>
      {(_, pack, topic) => <TranslateTask key={pack.lang} b={b} mine={pack.lang} topic={topic} />}
    </FromPack>
  )
}

function TranslateTask({ b, mine, topic }: { b: Make; mine: PlLang; topic: string }) {
  const { langs } = useTopicPack()!
  const [to, pick] = useTarget(mine, langs)
  const [got, setGot] = useState<{ to: PlLang; m: PackMake; source: string } | null>(null)
  const [failed, setFailed] = useState(false)
  const [tries, setTries] = useState(0)
  useEffect(() => {
    let live = true
    Promise.all([getPack(topic, to), loadSolutions(topic, mine)]).then(
      ([p, own]) => {
        const m = p.makes[b.id]
        if (!live || !m || isNotHere(m)) return
        setFailed(false)
        setGot({ to, m, source: own[b.id] })
      },
      () => live && setFailed(true),
    )
    return () => {
      live = false
    }
  }, [topic, to, mine, b.id, tries])
  const head = (
    <>
      <TargetPick mine={mine} langs={langs} to={to} pick={pick} />
      {got && (
        <figure className="plb-side">
          <figcaption>Your {plInfo(mine).label} program</figcaption>
          <CodeText code={got.source} lang={mine} />
        </figure>
      )}
    </>
  )
  if (got?.to === to) return <MakeTask key={to} b={b} m={got.m} lang={to} topic={topic} head={head} />
  return (
    <Beat title={b.title} say={<Inline text={b.task} />} kind="make">
      {failed ? (
        <p className="plb-quiet" role="alert">
          {plInfo(to).label} did not load.{' '}
          <button type="button" className="plb-link" onClick={() => setTries((n) => n + 1)}>
            Try again
          </button>
        </p>
      ) : (
        <div className="plb-wait" style={{ blockSize: 420 }} aria-busy="true" aria-label={`Loading ${plInfo(to).label}`} />
      )}
    </Beat>
  )
}

const draftKey = (topic: string, id: string, lang: PlLang) => `nexora:pl:draft:${topic}/${id}/${lang}`
function readDraft(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
function writeDraft(key: string, code: string | null) {
  try {
    if (code === null) localStorage.removeItem(key)
    else localStorage.setItem(key, code)
  } catch {
    /* the draft lasts for this visit */
  }
}

const tidy = (s: string, exact?: boolean) =>
  exact
    ? s.replace(/\n+$/, '')
    : s
        .split('\n')
        .map((l) => l.trimEnd())
        .join('\n')
        .trim()

/** The known mistake that prints exactly what this program printed, on every test. */
function slipOf(b: Make, lang: PlLang, reply: JudgeReply): Slip | undefined {
  return b.slips?.find(
    (s) =>
      (!s.langs || s.langs.includes(lang)) &&
      b.tests.every((_, i) => {
        const r = reply.results[i]
        const out = s.out[i]
        if (!r) return false
        const ended = r.verdict === 'AC' || r.verdict === 'WA'
        return out === null ? r.verdict === 'TLE' : ended && tidy(r.actual, b.exact) === tidy(out, b.exact)
      }),
  )
}

type State = { at: 'idle' } | { at: 'running' } | { at: 'failed'; message: string } | { at: 'done'; reply: JudgeReply; passed: boolean[] }

function MakeTask({ b, m, lang, topic, head }: { b: Make; m: PackMake; lang: PlLang; topic: string; head?: ReactNode }) {
  const { items } = useProgress()
  const answered = useAnswered()
  const item = qKey(`${topic}/${b.id}`)
  const key = draftKey(topic, b.id, lang)
  // A project's next step goes on from the student's own program, once that has passed.
  const own = usePassed(topic, b.from, lang)
  const [ours, setOurs] = useState(false)
  const start = (!ours && own) || m.starter
  const [draft, setDraft] = useState(() => readDraft(key))
  const code = draft ?? start
  const [state, setState] = useState<State>({ at: 'idle' })
  const [hints, setHints] = useState(0)
  const [solution, setSolution] = useState<string | null>(null)
  const [solutionFailed, setSolutionFailed] = useState(false)
  const info = plInfo(lang)
  const runButton = useRef<HTMLButtonElement>(null)
  const change = (v: string) => {
    const next = v === start ? null : v
    setDraft(next)
    writeDraft(key, next)
  }

  const run = async () => {
    if (navigator.onLine === false) return setState({ at: 'failed', message: 'Running needs a connection. Your code is kept.' })
    setState({ at: 'running' })
    try {
      const reply = await api.post<JudgeReply>('/api/judge', { code, language: info.judge, testcases: b.tests }, { timeoutMs: 90000 })
      const passed = b.tests.map((t, i) => {
        const r = reply.results[i]
        return !!r && (r.verdict === 'AC' || r.verdict === 'WA') && tidy(r.actual, b.exact) === tidy(t.output, b.exact)
      })
      setState({ at: 'done', reply, passed })
      const ok = !reply.compileError && passed.every(Boolean)
      if (ok) savePassed(topic, b.id, lang, code)
      if (ok || !isDone(items[item])) mark(item, ok ? 'correct' : 'wrong')
      // Running the program they were given is a look, not a try.
      if (ok || code !== m.starter) answered('make', b.id, ok, { pick: reply.compileError ? 'compile' : slipOf(b, lang, reply)?.id })
    } catch (e) {
      const busy = e instanceof ApiError && (e.status === 429 || e.status === 503)
      setState({ at: 'failed', message: busy ? 'The runner is busy. Wait a moment, then run it again.' : e instanceof ApiError ? e.message : 'Could not reach the code runner. Check your connection and try again.' })
    }
  }
  const show = () =>
    loadSolutions(topic, lang).then(
      (s) => {
        setSolution(s[b.id] ?? null)
        setSolutionFailed(!s[b.id])
      },
      () => setSolutionFailed(true),
    )

  const done = state.at === 'done' ? state : null
  const all = !!done && !done.reply.compileError && done.passed.every(Boolean)
  const compile = done?.reply.compileError
  const lines = code.split('\n').length
  const slip = done && !compile && !all ? slipOf(b, lang, done.reply) : undefined
  const bad = done && !compile ? done.passed.findIndex((p) => !p) : -1

  return (
    <Beat title={b.title} say={<Inline text={b.task} />} kind="make" aside={isDone(items[item]) ? <Done /> : undefined}>
      <div className="plb-card">
        {head}
        <dl className="plb-example">
          {b.tests[0].input && (
            <div>
              <dt>Input</dt>
              <dd>
                <pre tabIndex={0}>{b.tests[0].input.replace(/\n$/, '')}</pre>
              </dd>
            </div>
          )}
          <div>
            <dt>{b.tests[0].input ? 'Your program prints' : 'It should print'}</dt>
            <dd>
              <pre tabIndex={0}>{b.tests[0].output.replace(/\n$/, '')}</pre>
            </dd>
          </div>
        </dl>
        {b.from && draft === null && (
          <p className="plb-quiet">
            {!own ? (
              'You go on from our program. Pass the step before, and it will be your own.'
            ) : (
              <>
                You go on from {ours ? 'our' : 'your own'} program.{' '}
                <button type="button" className="plb-link" onClick={() => setOurs(!ours)}>
                  {ours ? 'Use my own instead' : 'Use ours instead'}
                </button>
              </>
            )}
          </p>
        )}
        {/* Tab types a tab in here, so Esc is the way out for the keyboard; an Esc that closes the editor's own list stays there. */}
        <div className="plb-editor" onKeyDown={(e) => e.key === 'Escape' && !e.defaultPrevented && !e.currentTarget.querySelector('.suggest-widget.visible, .parameter-hints-widget.visible') && runButton.current?.focus()} style={{ blockSize: `${Math.min(420, Math.max(180, lines * 20 + 48))}px` }}>
          <Suspense fallback={<CodeText code={code} lang={lang} />}>
            <CodeEditor value={code} language={info.editor} onChange={change} onRunShortcut={() => void run()} onSubmitShortcut={() => void run()} diagnostics={compile ? parseDiagnostics(compile, info.judge).filter((d) => d.line > 0) : []} minimal savedLabel="Saved on this device" />
          </Suspense>
        </div>
        <p className="plb-quiet plb-leave">Press Esc to leave the editor.</p>
        <div className="plb-actions">
          <Button ref={runButton} size="sm" onClick={() => void run()} disabled={state.at === 'running'}>
            {state.at === 'running' ? 'Running…' : `Run ${b.tests.length} test${b.tests.length === 1 ? '' : 's'}`}
          </Button>
          {hints < 3 && (
            <Button size="sm" variant="ghost" onClick={() => setHints((h) => h + 1)}>
              <Icon icon={Lightbulb} size={16} /> Hint {hints + 1} of 3
            </Button>
          )}
          {(hints === 3 || all) && solution === null && (
            <Button size="sm" variant="ghost" onClick={() => void show()}>
              Show a solution
            </Button>
          )}
          {draft !== null && (
            <Button size="sm" variant="ghost" onClick={() => change(start)}>
              Start again
            </Button>
          )}
        </div>
        {hints > 0 && (
          <ol className="plb-hints">
            {b.hints.slice(0, hints).map((h, i) => (
              <li key={i}>
                <Inline text={h} />
              </li>
            ))}
          </ol>
        )}
        <div aria-live="polite" className="plb-result">
          {state.at === 'failed' && <p className="plb-verdict" data-tone="err">{state.message}</p>}
          {done && (
            <p className="plb-verdict" data-tone={all ? 'ok' : 'err'}>
              <Icon icon={all ? Check : X} size={16} /> {all ? 'Every test passes.' : compile ? 'It does not compile yet.' : `${done.passed.filter(Boolean).length} of ${done.passed.length} tests pass.`}
            </p>
          )}
          {compile && (
            <pre className="plb-out" tabIndex={0} aria-label="What the compiler says">
              {compile}
            </pre>
          )}
          {slip && <p className="plb-say"><Inline text={slip.say} /></p>}
          {all && m.idiom && <p className="plb-say"><span className="plb-strong">The {info.label} way:</span> <Inline text={m.idiom} /></p>}
          {bad >= 0 && <Failed test={b.tests[bad]} n={bad + 1} got={done!.reply.results[bad]} />}
        </div>
        {solution && (
          <div className="plb-solution">
            <p className="plb-strong">One way to write it</p>
            <CodeText code={solution} lang={lang} />
          </div>
        )}
        {solutionFailed && (
          <p className="plb-quiet" role="alert">
            The solution did not load.{' '}
            <button type="button" className="plb-link" onClick={() => void show()}>
              Try again
            </button>
          </p>
        )}
      </div>
    </Beat>
  )
}

function Failed({ test, n, got }: { test: { input: string; output: string }; n: number; got?: JudgeReply['results'][number] }) {
  const stopped = !got || (got.verdict !== 'WA' && got.verdict !== 'AC')
  return (
    <dl className="plb-example" aria-label={`Test ${n}`}>
      {test.input && (
        <div>
          <dt>Test {n} input</dt>
          <dd>
            <pre tabIndex={0}>{test.input.replace(/\n$/, '')}</pre>
          </dd>
        </div>
      )}
      <div>
        <dt>Should print</dt>
        <dd>
          <pre tabIndex={0}>{test.output.replace(/\n$/, '')}</pre>
        </dd>
      </div>
      <div>
        <dt>{stopped ? (got?.verdict === 'TLE' ? 'Ran out of time' : 'Stopped with an error') : 'Yours prints'}</dt>
        <dd>
          <pre tabIndex={0}>{(stopped ? got?.stderr || got?.actual : got.actual)?.replace(/\n$/, '') || '(nothing)'}</pre>
        </dd>
      </div>
    </dl>
  )
}
