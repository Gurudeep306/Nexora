/*
  Tests under Nexora Ink (docs/redesign/04-practice-gate.md §3.4): carry on
  with a test, start one, sit a predicted mock or a past paper, and open the
  report of any you finished. "Build a mock" is the page's one primary. The
  papers list that used to be /gate/cbt lives here (#papers). Keys: b builds, f starts
  a full paper.
*/
import { PageLoading } from '@/components/page/Loading'
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { tinykeys } from 'tinykeys'
import { Button } from '@/components/sc/button'
import { ErrorRow } from '@/components/page/ErrorRow'
import { isTyping } from '@/components/shell/keys/keymap'
import { useShell } from '@/components/shell/shellStore'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { GATE_ROUTES, gateApi, type TestConfig } from '@/gate/api'
import { OFFICIAL_MOCK_URL } from '@/gate/examSchedule'
import { SubjectArt } from '@/components/ink/SubjectArt'
import { Icon } from '@/components/icon/Icon'
import { FileText, SlidersHorizontal, Timer } from '@/components/icon/lucide'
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
const score = (n: number) => (Math.round(n * 100) / 100).toLocaleString('en-IN')
/** Years on show before "Show older papers": the pattern of today's exam. */
const RECENT = 8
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
  const STARTS: { key: string; icon: typeof FileText; name: string; line: string; config: () => TestConfig }[] = [
    { key: 'full', icon: FileText, name: 'Full paper', line: '65 questions in 3 hours, in the GATE pattern.', config: () => ({ title: 'Full mock', exam, count: 65, durationMin: 180, negativeMarking: true, focus: 'any' }) },
    { key: 'quick', icon: Timer, name: 'Quick test', line: '15 questions in 30 minutes, ones you haven\'t tried.', config: () => ({ title: 'Quick 30', exam, count: 15, durationMin: 30, negativeMarking: true, focus: 'unseen' }) },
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

  const tests = useMemo(() => history.data ?? [], [history.data])
  const pending = tests.filter((t) => !t.result)
  const [all, setAll] = useState(false)
  const [older, setOlder] = useState(false)
  const years = older ? byYear : byYear.slice(0, RECENT)
  const titleOf = useMemo(() => {
    const m = new Map<string, string>()
    for (const p of meta.data?.papers ?? []) m.set(p.id, `GATE ${p.exam} ${p.year}${p.set ? ` Set ${p.set}` : ''}`)
    for (const p of meta.data?.mocks ?? []) m.set(p.id, p.title)
    return m
  }, [meta.data])
  // Whole papers left open: a paper's own clock keeps running, so they stand first.
  const sittings = (mine.data?.open ?? []).filter((o) => titleOf.has(o.paperId))
  // Built tests and whole papers in one list, newest first.
  const done = useMemo(() => {
    const built = tests.flatMap((t) => (t.result ? [{ id: t.id, title: t.title, at: t.submittedAt ?? t.createdAt, score: t.result.score, max: t.result.maxScore }] : []))
    const whole = (mine.data?.papers ?? []).flatMap((p) => {
      const title = titleOf.get(p.paperId)
      if (!title) return []
      const sat = p.best.attemptId === p.last.attemptId ? [p.last] : [p.last, p.best]
      return sat.map((a) => ({ id: a.attemptId, title, at: a.submittedAt, score: a.score, max: 100 }))
    })
    return [...built, ...whole].sort((a, b) => b.at - a.at)
  }, [tests, mine.data, titleOf])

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
        {pending.length + sittings.length > 0 && (
          <section aria-labelledby="tsi-open-h">
            <h2 id="tsi-open-h" className="tsi-h">
              Carry on
            </h2>
            <ul className="pm-card tsi-rows">
              {sittings.map((o) => {
                const left = o.endsAt - mine.data!.now
                return (
                  <li key={o.attemptId} className="tsi-row">
                    <span className="tsi-name">{titleOf.get(o.paperId)}</span>
                    <span className="tsi-line tnum">{o.overdue || left <= 0 ? 'Time is over. Open it to get your marks.' : `${clock(left)} left`}</span>
                    <Button variant="secondary" render={<Link to={`${GATE_ROUTES.cbt}/${encodeURIComponent(o.paperId)}`} />} aria-label={`${o.overdue || left <= 0 ? 'Finish' : 'Resume'} ${titleOf.get(o.paperId)}`}>
                      {o.overdue || left <= 0 ? 'Finish' : 'Resume'}
                    </Button>
                  </li>
                )
              })}
              {pending.map((t) => (
                <li key={t.id} className="tsi-row">
                  <span className="tsi-name">{t.title}</span>
                  <span className="tsi-line tnum">
                    {t.questionIds.length} questions · {t.config.durationMin} min · started {day(t.createdAt)}
                  </span>
                  <Button variant="secondary" render={<Link to={GATE_ROUTES.test(t.id)} />} aria-label={`Resume ${t.title}`}>
                    Resume
                  </Button>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section aria-labelledby="tsi-start-h">
          <h2 id="tsi-start-h" className="tsi-h">
            Start a test
          </h2>
          <ul className="tsi-starts">
            {STARTS.map((s) => (
              <li key={s.key}>
                <button type="button" id={`tsi-start-${s.key}`} className="tsi-start" disabled={busy !== null} onClick={() => void start(s.key, s.config())} aria-keyshortcuts={s.key === 'full' ? 'f' : undefined}>
                  <span className="tsi-start-i" aria-hidden="true">
                    <Icon icon={s.icon} size={20} />
                  </span>
                  <span className="tsi-name">{busy === s.key ? 'Building…' : s.name}</span>
                  <span className="tsi-line tnum">{s.line}</span>
                </button>
                {failed?.key === s.key && <ErrorRow compact message={failed.message} onRetry={() => start(s.key, s.config())} />}
              </li>
            ))}
            <li>
              <button type="button" className="tsi-start" onClick={() => build()}>
                <span className="tsi-start-i" aria-hidden="true">
                  <Icon icon={SlidersHorizontal} size={20} />
                </span>
                <span className="tsi-name">Your own mix</span>
                <span className="tsi-line">Any topics, marks and time. Or only your mistakes and saved questions.</span>
              </button>
            </li>
          </ul>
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
                    <SubjectArt id={s.id} hue="amber" size={44} />
                    <span className="tsi-subject-text">
                      <span className="tsi-name">{s.name}</span>
                      <span className="tsi-line tnum">
                        {s.topics} topics{s.questions ? ` · ${s.questions.toLocaleString('en-IN')} questions` : ''}
                      </span>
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
            <>
            <ul className="tsi-years" id="tsi-years">
              {years.map(([year, papers]) => (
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
                        .map((p) => `${p.set ? `Set ${p.set}: ` : ''}best ${score(stats.get(p.id)!.best.score)}`)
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
            {byYear.length > RECENT && (
              <Button variant="secondary" className="tsi-more" aria-expanded={older} aria-controls="tsi-years" onClick={() => setOlder((v) => !v)}>
                {older ? 'Show recent papers only' : `Show older papers (${byYear.at(-1)![0]} to ${byYear[RECENT]![0]})`}
              </Button>
            )}
            </>
          )}
        </section>

        {done.length > 0 && (
          <section aria-labelledby="tsi-mine-h">
            <h2 id="tsi-mine-h" className="tsi-h">
              Your tests
            </h2>
            <ul className="pm-card tsi-rows">
              {done.slice(0, all ? undefined : 10).map((t) => (
                <li key={t.id}>
                  <Link to={GATE_ROUTES.test(t.id)} className="tsi-row tsi-done" aria-label={`Report for ${t.title}, ${day(t.at)}, ${score(t.score)} of ${score(t.max)}`}>
                    <span className="tsi-name">{t.title}</span>
                    <span className="tsi-line tnum">{day(t.at)}</span>
                    <span className="tsi-done-n tnum">
                      <strong>{score(t.score)}</strong> / {score(t.max)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            {done.length > 10 && (
              <Button variant="secondary" className="tsi-more" aria-expanded={all} onClick={() => setAll((v) => !v)}>
                {all ? 'Show the last 10' : `Show all ${done.length}`}
              </Button>
            )}
          </section>
        )}
      </div>
      <TestBuilderSheet meta={meta.data ?? null} exam={exam} />
    </GateFrame>
  )
}
