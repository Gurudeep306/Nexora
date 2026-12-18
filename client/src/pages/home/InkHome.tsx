/*
  Home under Nexora Ink (docs/redesign/03-learn.md §B1): take the member
  straight back to what they were doing, then show what is due, as facts.
  One calm column: the greeting and the date, the Continue card (the page's
  one solid surface), Today, Your week, Pick up. No chips, quests, XP or
  flames; nothing moves but the page's own fade.

  Members see the old Home until the flip: HubPage picks this with useInk().
*/
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '@/lib/api'
import { useApi } from '@/hooks/useApi'
import { useAuth } from '@/context/AuthContext'
import type { StatsResponse } from '@/components/hub/types'
import { useNexusWeb } from '@/components/nexus/SubjectsHub'
import { isDone, useProgress } from '@/learn/progress'
import { DSA_TOPICS } from '@/learn/content/dsa/syllabus'
import { alsoInProgress, findContinue, humanize, startHere, verdictWord, type Continue } from '@/components/today/today-data'
import { PageHeader } from '@/components/page/PageHeader'
import { ErrorRow } from '@/components/page/ErrorRow'
import { IndexTemplate } from '@/components/page/templates'
import { Card } from '@/components/sc/card'
import { IndexRow, ReadingLine, useRowKeys } from '@/components/learn-kit'
import { useVoiceAction } from '@/voice/actions/useVoiceAction'
import { prefetchRoute } from '@/routes'
import { whenIdle } from '@/lib/idle'
import { timeAgo } from '@/lib/utils'
import { activeLine, dateLine, daysToExam, dayKey, headline, lastWeekSum, todayRows } from './homeData'
import { WeekGrid } from './WeekGrid'
import { HomeSkeleton } from './HomeSkeleton'
import './home.css'

type Stats = StatsResponse & { fetchedAt?: number }

function useOnline(): boolean {
  const [on, setOn] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine))
  useEffect(() => {
    const up = () => setOn(true)
    const down = () => setOn(false)
    window.addEventListener('online', up)
    window.addEventListener('offline', down)
    return () => {
      window.removeEventListener('online', up)
      window.removeEventListener('offline', down)
    }
  }, [])
  return on
}

function typing(t: EventTarget | null): boolean {
  const el = t as HTMLElement | null
  return !!el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))
}

/** Progress of a Continue target as counts: pages of a DSA chapter, or skills of a subject. */
function countsOf(c: Continue, clusters: ReturnType<typeof useNexusWeb>['clusters']): { done: number; total: number; unit: string } {
  if (c.page) return { done: c.page.read, total: c.page.of, unit: 'pages' }
  const cl = clusters?.find((x) => x.name === c.subject)
  if (cl) return { done: cl.nodes.filter((n) => n.s === 2).length, total: cl.nodes.length, unit: 'skills' }
  return { done: c.pct ?? 0, total: 100, unit: 'per cent' }
}

export default function InkHome() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const online = useOnline()
  const username = user?.username ?? ''

  const statsApi = useApi<Stats>(
    () => api.get<StatsResponse>('/api/stats', { query: { username: username || undefined } }).then((r) => ({ ...r, fetchedAt: Date.now() })),
    [username],
    { cacheKey: `stats:${username}` },
  )
  const reviewApi = useApi<{ dueCount: number }>(() => api.get('/api/gate/me/review', { query: { limit: 1 } }), [], { cacheKey: 'gate:me:review:count' })
  const dailyApi = useApi<{ questionId: string; solvedToday?: boolean }>(() => api.get('/api/gate/daily'), [], { cacheKey: 'gate:daily' })
  const planApi = useApi<{ plan: { examDate?: string | null } | null }>(() => api.get('/api/gate/me/plan'), [], { cacheKey: 'gate:me:plan' })
  const { clusters } = useNexusWeb()
  const { items } = useProgress()
  const [now] = useState(() => new Date())
  const stats = statsApi.data

  const cont = useMemo(() => findContinue(items, clusters), [items, clusters])
  const also = useMemo(() => alsoInProgress(items, clusters, cont), [items, clusters, cont])
  const first = useMemo(() => startHere()[0] ?? null, [])
  const target = cont?.to ?? first?.to ?? null

  // Pages read per day (learn progress) and problems solved per day (stats).
  const pagesByDay = useMemo(() => {
    const m = new Map<string, number>()
    for (const [k, v] of Object.entries(items)) {
      if (!k.startsWith('page:') || !isDone(v) || !v.doneAt) continue
      const d = dayKey(new Date(v.doneAt))
      m.set(d, (m.get(d) ?? 0) + 1)
    }
    return m
  }, [items])
  const solvedByDay = useMemo(() => new Map((stats?.heatmap ?? []).map((h) => [h.date, h.problems_solved])), [stats])
  const activity = useMemo(() => {
    const m = new Map(pagesByDay)
    for (const [d, n] of solvedByDay) m.set(d, (m.get(d) ?? 0) + n)
    return m
  }, [pagesByDay, solvedByDay])

  const challenge = stats?.dailyChallenges?.find((c) => !c.completed) ?? stats?.dailyChallenges?.[0] ?? null
  const rows = todayRows({
    next: cont ? { title: cont.title, to: cont.to } : first ? { title: first.title, to: first.to } : null,
    reviewDue: reviewApi.data ? reviewApi.data.dueCount : null,
    daily: dailyApi.data ?? null,
    challenge: challenge ? { title: challenge.title, to: `/solve/${challenge.problem_rowid}`, completed: !!challenge.completed } : null,
    // The next lesson is the Continue card itself; Today lists what is due beside it.
  }).filter((r) => r.id !== 'plan')

  const pickUp = useMemo(() => {
    const out: { at: number; title: string; line: string; to: string }[] = []
    for (const s of stats?.recent ?? []) {
      const at = Date.parse(s.submitted_at)
      if (!at) continue
      out.push({ at, title: s.title, line: `${verdictWord(s.verdict).word}${s.language ? ` · ${s.language}` : ''}`, to: '/submissions' })
    }
    for (const [k, v] of Object.entries(items)) {
      if (!k.startsWith('page:') || !isDone(v) || !v.doneAt) continue
      const [topic, page] = k.slice(5).split('/')
      const t = DSA_TOPICS.find((x) => x.id === topic)
      out.push({ at: Date.parse(v.doneAt), title: humanize(page ?? ''), line: t ? `Lesson page · ${t.title}` : 'Lesson page', to: `/courses/dsa/${topic}/${page}` })
    }
    const seen = new Set<string>()
    return out
      .sort((a, b) => b.at - a.at)
      .filter((x) => (seen.has(x.to + x.title) ? false : (seen.add(x.to + x.title), true)))
      .slice(0, 4)
  }, [stats, items])

  // c continues; the most likely next click is fetched while the page is idle.
  useEffect(() => {
    if (!target) return
    const stop = whenIdle(() => prefetchRoute(target))
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'c' || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || typing(e.target)) return
      e.preventDefault()
      navigate(target)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      stop()
      window.removeEventListener('keydown', onKey)
    }
  }, [target, navigate])

  useVoiceAction(target ? { id: 'home.continue', title: 'Continue reading', group: 'Home', hint: 'c', say: { en: ['continue reading', 'continue where i left', 'wahi se padho'], hi: ['जहाँ छोड़ा था वहीं से पढ़ो'] }, risk: 'safe', keys: ['c'], run: () => navigate(target) } : null)
  useVoiceAction({ id: 'home.review', title: 'Open review queue', group: 'Home', say: { en: ['open review queue', 'open the review queue'], hi: ['रिव्यू कतार खोलो'] }, risk: 'safe', run: () => navigate('/gate/review') })
  useVoiceAction({ id: 'home.daily', title: "Today's question", group: 'Home', say: { en: ["today's question", 'question of the day'], hi: ['आज का सवाल'] }, risk: 'safe', run: () => navigate('/gate/daily') })

  const todayRef = useRef<HTMLOListElement>(null)
  useRowKeys(todayRef)

  if (!stats && statsApi.loading) return <HomeSkeleton />

  const exam = daysToExam(planApi.data?.plan?.examDate, now)
  const date = dateLine(now, exam, !online)
  const title = headline(now, user?.display_name as string | undefined, username)
  const weekPages = lastWeekSum(pagesByDay, now)
  const weekSolved = lastWeekSum(solvedByDay, now)
  const newMember = !cont && activity.size === 0

  return (
    <IndexTemplate
      className="home"
      header={<PageHeader title={title} fact={<span className="home-date t-num" data-soon={date.soon || undefined}>{date.text}</span>} />}
    >
      {statsApi.error && !stats && <ErrorRow message="Couldn't load your week" onRetry={statsApi.refetch} compact />}

      <section aria-labelledby="home-continue-h" className="home-section">
        <h2 id="home-continue-h" className="sr-only">
          Continue
        </h2>
        <Card className="home-continue">
          {cont ? (
            <ContinueCard cont={cont} counts={countsOf(cont, clusters)} />
          ) : first ? (
            <>
              <p className="home-crumb">
                <span>Start here · DSA › {first.title}</span>
              </p>
              {first.blurb && <p className="home-continue-line">{first.blurb}</p>}
              <ReadingLine done={0} total={first.pages} unit="pages" next={first.title} to={first.to} />
            </>
          ) : (
            <p className="home-continue-line">Your first lesson will appear here.</p>
          )}
          {also.length > 0 && (
            <p className="home-also t-sm">
              Also in progress:{' '}
              {also.slice(0, 2).map((a, i) => (
                <span key={a.to}>
                  {i > 0 && ' · '}
                  <Link to={a.to}>
                    {a.subject === 'Data Structures & Algorithms' ? 'DSA' : a.subject} › {a.title}
                  </Link>
                  <span className="t-num"> ({a.page ? `${a.page.read} of ${a.page.of}` : `${a.pct ?? 0}%`})</span>
                </span>
              ))}
              {also.length > 2 && (
                <>
                  {' · '}
                  <Link to="/courses?status=going">All in progress →</Link>
                </>
              )}
            </p>
          )}
        </Card>
      </section>

      <section aria-labelledby="home-today-h" className="home-section">
        <h2 id="home-today-h" className="home-h2">
          Today
        </h2>
        {rows.length === 0 ? (
          <p className="home-quiet">Nothing due today.</p>
        ) : (
          <ol className="lk-index" ref={todayRef}>
            {rows.map((r) => (
              <IndexRow key={r.id} title={r.title} to={r.to} facts={!online && r.online ? 'Needs a connection' : r.facts} state={r.done ? 'done' : 'none'} className={r.done ? 'home-done' : undefined} />
            ))}
          </ol>
        )}
      </section>

      <section aria-labelledby="home-week-h" className="home-section">
        <h2 id="home-week-h" className="home-h2">
          Your week
        </h2>
        {newMember ? (
          <p className="home-quiet">Your activity will appear here.</p>
        ) : (
          <div className="home-week">
            <div>
              <WeekGrid counts={activity} now={now} />
              <p className="home-quiet t-num">{activeLine(activity, now)}</p>
            </div>
            <dl className="home-stats t-num">
              <div>
                <dt>Pages read, last 7 days</dt>
                <dd>{weekPages}</dd>
              </div>
              <div>
                <dt>Problems solved, last 7 days</dt>
                <dd>{weekSolved}</dd>
              </div>
              {stats && stats.submissions > 0 && (
                <div>
                  <dt>Accepted, all time</dt>
                  <dd>{Math.round(stats.accuracy)}%</dd>
                </div>
              )}
            </dl>
          </div>
        )}
      </section>

      {pickUp.length > 0 && (
        <section aria-labelledby="home-pick-h" className="home-section">
          <h2 id="home-pick-h" className="home-h2">
            Pick up
          </h2>
          <ol className="lk-index">
            {pickUp.map((p) => (
              <IndexRow key={p.to + p.title + p.at} title={p.title} line={p.line} to={p.to} facts={timeAgo(p.at)} />
            ))}
          </ol>
        </section>
      )}
    </IndexTemplate>
  )
}

function ContinueCard({ cont, counts }: { cont: Continue; counts: { done: number; total: number; unit: string } }) {
  const short = cont.subject === 'Data Structures & Algorithms' ? 'DSA' : cont.subject
  return (
    <>
      <p className="home-crumb">
        <span>
          {short} › {cont.title}
        </span>
        {cont.page && cont.page.of > 0 && (
          <span className="t-num home-crumb-fact">
            Page {Math.min(cont.page.read + 1, cont.page.of)} of {cont.page.of}
          </span>
        )}
      </p>
      {/* A DSA target is a chapter (its next page is opened there); a subject's is the next skill. */}
      <ReadingLine done={counts.done} total={counts.total} unit={counts.unit} next={cont.page ? undefined : cont.title} to={cont.to} />
    </>
  )
}
