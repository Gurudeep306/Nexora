/*
  Tests under Nexora Ink (docs/redesign/04-practice-gate.md §3.4): start a
  timed test, sit a past paper as a mock, see your tests. Rows, not tiles;
  a row's own action is its primary (Resume outranks Sit). The papers list
  that used to be /gate/cbt lives here (#papers). Keys: b builds, f starts
  a full paper.
*/
import { PageLoading } from '@/components/page/Loading'
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { tinykeys } from 'tinykeys'
import { Button } from '@/components/sc/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/sc/table'
import { ErrorRow } from '@/components/page/ErrorRow'
import { isTyping } from '@/components/shell/keys/keymap'
import { useShell } from '@/components/shell/shellStore'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { GATE_ROUTES, gateApi, type GateTest, type TestConfig } from '@/gate/api'
import { OFFICIAL_MOCK_URL } from '@/gate/examSchedule'
import { GateFrame } from '@/gate/ink/GateFrame'
import { PredictedMocks } from './PredictedMocks'
import { TestBuilderSheet } from '@/gate/ink/TestBuilderSheet'
import { useGateExam } from '@/gate/shell/examStore'
import { createTest, listTests } from '@/gate/tests/testsData'
import type { GateMeta, GatePaper } from '@/gate/types'
import './tests-ink.css'

const day = (t: number) => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
const clock = (ms: number) => {
  const s = Math.max(0, Math.round(ms / 1000))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  return `${h}:${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}
const mins = (ms: number) => `${Math.max(1, Math.round(ms / 60000))} min`
const score = (n: number) => (Math.round(n * 100) / 100).toLocaleString('en-IN')
const paperName = (p: GatePaper) => `${p.exam === 'IT' ? 'IT' : p.exam}${p.set ? ` · Set ${p.set}` : ''}`

export default function GateTestsInk() {
  const navigate = useNavigate()
  const [, setParams] = useSearchParams()
  const [exam] = useGateExam()
  const { account } = useShell()
  const meta = useApi<GateMeta>(() => api.get<GateMeta>('/api/gate/meta'), [], { cacheKey: 'gate:meta' })
  const history = useApi(listTests, [], { cacheKey: 'gate:tests:history' })
  const mine = useApi(() => gateApi.myPapers().catch(() => null), [], { cacheKey: 'gate:me:papers' })

  const subjects = useMemo(
    () =>
      Object.entries(meta.data?.subjects?.[exam] ?? {})
        .filter(([id]) => id !== 'legacy')
        .map(([id, s]) => {
          const have = meta.data?.counts.forTests?.[exam]
          return { id, name: s.name, topics: Object.keys(s.topics).filter((t) => !have || have[`${id}/${t}`]).length, questions: have?.[id] }
        }),
    [meta.data, exam],
  )
  // Papers of the chosen exam (IT papers sit under CSE), newest first, grouped by year.
  const byYear = useMemo(() => {
    const ps = (meta.data?.papers ?? []).filter((p) => (exam === 'DA' ? p.exam === 'DA' : p.exam !== 'DA'))
    const m = new Map<number, GatePaper[]>()
    for (const p of ps.sort((a, b) => b.year - a.year || a.exam.localeCompare(b.exam) || (a.set ?? 0) - (b.set ?? 0))) m.set(p.year, [...(m.get(p.year) ?? []), p])
    return [...m.entries()]
  }, [meta.data, exam])
  const stats = useMemo(() => new Map((mine.data?.papers ?? []).map((p) => [p.paperId, p])), [mine.data])
  const open = useMemo(() => new Map((mine.data?.open ?? []).map((o) => [o.paperId, o])), [mine.data])

  const [busy, setBusy] = useState<string | null>(null)
  const [failed, setFailed] = useState<{ key: string; message: string } | null>(null)
  const start = async (key: string, c: TestConfig) => {
    setBusy(key)
    setFailed(null)
    try {
      const t = await createTest(c)
      navigate(GATE_ROUTES.test(t.id))
    } catch (e) {
      setFailed({ key, message: e instanceof Error ? e.message : "The test couldn't be built." })
      setBusy(null)
    }
  }
  const STARTS: { key: string; name: string; line: string; config: () => TestConfig }[] = [
    { key: 'full', name: 'Full paper', line: '65 questions · 3 h · GATE pattern', config: () => ({ title: 'Full mock', exam, count: 65, durationMin: 180, negativeMarking: true, focus: 'any' }) },
    { key: 'quick', name: 'Quick', line: '15 questions · 30 min', config: () => ({ title: 'Quick 30', exam, count: 15, durationMin: 30, negativeMarking: true, focus: 'unseen' }) },
  ]
  const build = (subject?: string) => setParams((p) => new URLSearchParams([...p, ['build', '1'], ...(subject ? [['subjects', subject]] : [])]), { replace: false })

  useEffect(() => {
    if (!account.singleKeys) return
    const guard = (run: () => void) => (e: KeyboardEvent) => {
      if (isTyping(e.target) || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return
      e.preventDefault()
      run()
    }
    return tinykeys(window, {
      b: guard(() => setParams((p) => new URLSearchParams([...p, ['build', '1']]))),
      f: guard(() => document.getElementById('tsi-start-full')?.click()),
    })
  }, [account.singleKeys, setParams])

  const tests = history.data ?? []
  const done = tests.filter((t): t is GateTest & { result: NonNullable<GateTest['result']> } => !!t.result)
  const pending = tests.filter((t) => !t.result)

  return (
    <GateFrame
      title="Tests"
      fact="Timed tests in the exam console, with a full report after."
      primary={
        <Button onClick={() => build()} aria-keyshortcuts="b">
          Build a mock
        </Button>
      }
    >
      <div className="tsi">
        <section aria-labelledby="tsi-start-h">
          <h2 id="tsi-start-h" className="tsi-h">
            Start a test
          </h2>
          <ul className="tsi-rows">
            {pending.map((t) => (
              <li key={t.id} className="tsi-row">
                <span className="tsi-name">{t.title}</span>
                <span className="tsi-line tnum">
                  {t.questionIds.length} questions · {t.config.durationMin} min · started {day(t.createdAt)}
                </span>
                <Button render={<Link to={GATE_ROUTES.test(t.id)} />}>Resume</Button>
              </li>
            ))}
            {STARTS.map((s) => (
              <li key={s.key} className="tsi-row">
                <span className="tsi-name">{s.name}</span>
                <span className="tsi-line tnum">
                  {s.line}
                </span>
                <Button id={`tsi-start-${s.key}`} variant="outline" disabled={busy !== null} onClick={() => void start(s.key, s.config())} aria-keyshortcuts={s.key === 'full' ? 'f' : undefined}>
                  {busy === s.key ? 'Building…' : 'Start'}
                </Button>
                {failed?.key === s.key && <ErrorRow compact message={failed.message} onRetry={() => start(s.key, s.config())} />}
              </li>
            ))}
          </ul>
          <p className="tsi-quiet">
            Your mistakes, weak topics, saved questions and questions you haven't tried are in{' '}
            <button type="button" className="tsi-link" onClick={() => build()}>
              Build a mock
            </button>{' '}
            under Filters.
          </p>
        </section>

        {exam !== 'DA' && !!meta.data?.mocks?.length && <PredictedMocks papers={meta.data.mocks} stats={stats} open={open} />}

        {subjects.length > 0 && (
          <section aria-labelledby="tsi-subjects-h">
            <h2 id="tsi-subjects-h" className="tsi-h">
              Mock by subject
            </h2>
            <p className="tsi-quiet">Pick a subject, then its topics, the marks and the time.</p>
            <ul className="tsi-subjects">
              {subjects.map((s) => (
                <li key={s.id}>
                  <button type="button" className="tsi-subject" onClick={() => build(s.id)}>
                    <span className="tsi-name">{s.name}</span>
                    <span className="tsi-line tnum">
                      {s.topics} topics{s.questions ? ` · ${s.questions.toLocaleString('en-IN')} questions` : ''}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section id="papers" aria-labelledby="tsi-papers-h">
          <div className="tsi-head">
            <h2 id="tsi-papers-h" className="tsi-h">
              Past papers as mock tests
            </h2>
            <a href={OFFICIAL_MOCK_URL} target="_blank" rel="noreferrer" className="tsi-link">
              Official GATE 2027 mock ↗
            </a>
          </div>
          <p className="tsi-quiet">The official mock on gate2027.iitm.ac.in shows the real exam's screens; it does not grade answers. Ours do.</p>
          {meta.error && !meta.data ? (
            <ErrorRow message="The papers couldn't load." onRetry={meta.refetch} />
          ) : !meta.data ? (
            <PageLoading label="Loading the papers" />
          ) : (
            // One card per year (the sweep, 2026-12-19: a card per paper made 5,700 px of near-identical rows):
            // the year, the question count, and a button per set; a paper you started shows Resume instead.
            <ul className="tsi-years">
              {byYear.map(([year, papers]) => (
                <li key={year} className="tsi-ycard" aria-labelledby={`tsi-y-${year}`}>
                  <h3 id={`tsi-y-${year}`} className="tsi-ycard-year tnum">
                    {year}
                  </h3>
                  <p className="tsi-ycard-line tnum">
                    {new Set(papers.map((p) => p.exam)).size > 1
                      ? `${papers.map((p) => paperName(p)).join(' and ')} papers`
                      : `${papers.length > 1 ? `${papers.length} sets · ` : ''}${papers[0]?.count} questions${papers.length > 1 ? ' each' : ''}`}
                  </p>
                  {papers.some((p) => stats.get(p.id)) && (
                    <p className="tsi-ycard-best tnum">
                      {papers
                        .filter((p) => stats.get(p.id))
                        .map((p) => `${p.set ? `Set ${p.set}: ` : ''}best ${score(stats.get(p.id)!.best.score)} / 100`)
                        .join(' · ')}
                    </p>
                  )}
                  <div className="tsi-ycard-acts">
                    {papers.map((p, _i, all) => {
                      // A year with both CSE and IT papers names the exam on each button.
                      const mixed = new Set(all.map((x) => x.exam)).size > 1
                      const o = open.get(p.id)
                      const left = o && mine.data ? o.endsAt - mine.data.now : 0
                      const label = mixed ? paperName(p) : p.set ? `Set ${p.set}` : 'Sit'
                      return o ? (
                        // A sitting left open is secondary too: the page keeps one primary, "Build a mock".
                        <Button key={p.id} size="sm" variant="secondary" data-open render={<Link to={`${GATE_ROUTES.cbt}/${encodeURIComponent(p.id)}`} />}>
                          {o.overdue || left <= 0 ? 'Finish' : `Resume ${label === 'Sit' ? '' : label} · ${clock(left)}`}
                        </Button>
                      ) : (
                        <Button key={p.id} size="sm" variant="secondary" render={<Link to={`${GATE_ROUTES.cbt}/${encodeURIComponent(p.id)}`} />} aria-label={`Sit GATE ${p.exam} ${p.year}${p.set ? ` Set ${p.set}` : ''}`}>
                          {label}
                        </Button>
                      )
                    })}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {done.length > 0 && (
          <section aria-labelledby="tsi-mine-h">
            <h2 id="tsi-mine-h" className="tsi-h">
              Your tests
            </h2>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Test</TableHead>
                  <TableHead className="tsi-num">Score</TableHead>
                  <TableHead className="tsi-num tsi-wide">Right</TableHead>
                  <TableHead className="tsi-num tsi-wide">Time</TableHead>
                  <TableHead>
                    <span className="sr-only">Report</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {done.slice(0, 30).map((t) => {
                  const r = t.result
                  const tried = r.correct + r.wrong
                  return (
                    <TableRow key={t.id}>
                      <TableCell className="tnum">{day(t.submittedAt ?? t.createdAt)}</TableCell>
                      <TableCell>{t.title}</TableCell>
                      <TableCell className="tsi-num">
                        {score(r.score)} / {score(r.maxScore)}
                      </TableCell>
                      <TableCell className="tsi-num tsi-wide">{tried ? `${Math.round((r.correct / tried) * 100)}%` : '–'}</TableCell>
                      <TableCell className="tsi-num tsi-wide">{mins(r.timeMs)}</TableCell>
                      <TableCell>
                        <Link to={GATE_ROUTES.test(t.id)} className="tsi-link" aria-label={`Report for ${t.title}, ${day(t.submittedAt ?? t.createdAt)}`}>
                          Report
                        </Link>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </section>
        )}
      </div>
      <TestBuilderSheet meta={meta.data ?? null} exam={exam} />
    </GateFrame>
  )
}
