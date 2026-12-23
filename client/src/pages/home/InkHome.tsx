/*
  Home under Nexora Ink: take the member straight back to what they were
  doing, show what is due, and show the whole site (the owner's premium brief
  of 2026-12-18; docs/redesign/polish/PROMPTS.md, research in
  docs/redesign/polish/research/home.md).

  From the top: the greeting and the date (GATE countdown); four stat cards
  (streak, level, problems solved and lesson pages read, each with its 8-week
  trend); Continue beside Today; "Everything on NexoraGuru", a tile for every
  main part of the site; Coming up (contests and live rooms); your activity and
  Pick up. Every number is real; nothing appears while its data is unknown.
*/
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '@/lib/api'
import { useApi } from '@/hooks/useApi'
import { useAuth } from '@/context/AuthContext'
import { useSite } from '@/context/SiteContext'
import type { StatsResponse } from '@/components/hub/types'
import { useNexusWeb } from '@/components/nexus/SubjectsHub'
import { isDone, useProgress } from '@/learn/progress'
import { DSA_TOPICS } from '@/learn/content/dsa/syllabus'
import { alsoInProgress, findContinue, humanize, startHere, verdictWord, type Continue } from '@/components/today/today-data'
import { PageHeader } from '@/components/page/PageHeader'
import { ErrorRow } from '@/components/page/ErrorRow'
import { IndexTemplate } from '@/components/page/templates'
import { ReadingLine } from '@/components/learn-kit'
import { AreaTile, Section, StatCard } from '@/components/ink/premium'
import { SubjectArt, hueFor } from '@/components/ink/SubjectArt'
import { Icon } from '@/components/icon/Icon'
import type { AreaHue } from '@/components/ink/areas'
import type { PlatformContest } from '@/components/contests/types'
import {
  BookOpen,
  CalendarDays,
  ChevronRight,
  CircleCheck,
  ClipboardList,
  Code,
  Compass,
  Flame,
  GraduationCap,
  History,
  NotebookPen,
  Radio,
  RotateCcw,
  Server,
  Sparkles,
  Timer,
  Trophy,
  Users,
  Flag,
  Megaphone,
  Settings,
  Activity,
  Map as MapIcon,
  ScrollText,
  LayoutDashboard,
  type LucideIcon,
} from '@/components/icon/lucide'
import { useVoiceAction } from '@/voice/actions/useVoiceAction'
import { prefetchRoute } from '@/routes'
import { whenIdle } from '@/lib/idle'
import { timeAgo } from '@/lib/utils'
import { activeLine, dateLine, daysToExam, dayKey, headline, lastWeekSum, LAUNCH, nextContests, startsLine, todayRows, weekSeries, type TodayRow } from './homeData'
import { WeekGrid } from './WeekGrid'
import { HomeSkeleton } from './HomeSkeleton'
import './home.css'
import { HUB_OPEN } from '@/pages/engineering/release'

type Stats = StatsResponse & { fetchedAt?: number }
type LiveRoom = { code: string; title: string; kind?: 'room' | 'lecture'; people?: number }

/** Today's rows as cards: each with its area's colour and glyph. */
const TODAY_LOOK: Record<TodayRow['id'], { area: AreaHue; icon: LucideIcon }> = {
  plan: { area: 'learn', icon: BookOpen },
  review: { area: 'gate', icon: RotateCcw },
  question: { area: 'gate', icon: Sparkles },
  challenge: { area: 'practice', icon: Code },
}

/** Staff only: the admin console's main places, one tap each (owner, 2026-12-19: "give me proper options for admin"). */
const ADMIN_LINKS: { to: string; title: string; line: string; icon: LucideIcon; owner?: boolean }[] = [
  { to: '/admin', title: 'Dashboard', line: 'Members and to-dos', icon: LayoutDashboard },
  { to: '/admin/users', title: 'Users', line: 'Roles, bans, reset links', icon: Users },
  { to: '/admin/moderation', title: 'Moderation', line: 'Reports to review', icon: Flag },
  { to: '/admin/announcements', title: 'Announcements', line: 'A note to everyone', icon: Megaphone },
  { to: '/admin/site', title: 'Site settings', line: 'Features, email, access', icon: Settings, owner: true },
  { to: '/admin/sitemap', title: 'Site map', line: 'Who sees each page', icon: MapIcon, owner: true },
  { to: '/admin/system', title: 'Server health', line: 'Uptime and errors', icon: Activity },
  { to: '/admin/audit', title: 'Audit log', line: 'Every staff action', icon: ScrollText },
]

const LAUNCH_ICON: Record<string, LucideIcon> = {
  courses: BookOpen,
  gate: GraduationCap,
  pyqs: ClipboardList,
  tests: Timer,
  review: RotateCcw,
  notebook: NotebookPen,
  problems: Code,
  contests: Trophy,
  engineering: Server,
  live: Radio,
  community: Users,
  explore: Compass,
}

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
  if (cl) return { done: cl.nodes.filter((n) => n.s === 2).length, total: cl.nodes.length, unit: 'lessons' }
  return { done: c.pct ?? 0, total: 100, unit: 'per cent' }
}

export default function InkHome() {
  const { user } = useAuth()
  const { isStaff, isOwner } = useSite()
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
  const contestsApi = useApi<{ contests: PlatformContest[] }>(() => api.get('/api/contests', { timeoutMs: 60000 }), [], { cacheKey: 'contests' })
  const roomsApi = useApi<{ live?: LiveRoom[] }>(() => api.get('/api/live/rooms'), [], { cacheKey: 'live:rooms' })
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

  if (!stats && statsApi.loading) return <HomeSkeleton />

  const exam = daysToExam(planApi.data?.plan?.examDate, now)
  const date = dateLine(now, exam, !online)
  const title = headline(now, user?.display_name as string | undefined, username)
  const weekPages = lastWeekSum(pagesByDay, now)
  const newMember = !cont && activity.size === 0
  const solvedWeeks = weekSeries(solvedByDay, 8, now)
  const pagesWeeks = weekSeries(pagesByDay, 8, now)
  const lvl = stats?.level
  const contests = nextContests(contestsApi.data?.contests, now, 3)
  const rooms = (roomsApi.data?.live ?? []).slice(0, 3)

  return (
    <IndexTemplate
      className="home"
      header={<PageHeader title={title} fact={<span className="home-date t-num" data-soon={date.soon || undefined}>{date.text}</span>} />}
    >
      {statsApi.error && !stats && <ErrorRow message="Couldn't load your week" onRetry={statsApi.refetch} compact />}

      <section aria-label="Your numbers" className="home-stats-row">
        <div className="pm-grid" data-cols="4">
          <StatCard label="Day streak" value={stats?.streak?.current ?? 0} note={stats?.streak ? `best ${stats.streak.best}` : 'solve or read today'} icon={Flame} area="progress" to="/achievements" />
          <StatCard
            label="Level"
            value={lvl ? `${lvl.level} · ${lvl.name}` : '1'}
            note={lvl ? `${lvl.xpInLevel} of ${lvl.xpForNext} points to the next` : 'of 11 Rift levels'}
            icon={Trophy}
            area="progress"
            to="/profile"
          />
          <StatCard label="Problems solved" value={stats?.solved ?? 0} note="per week" trend={solvedWeeks} trendLabel={`Problems solved per week, last 8 weeks: ${solvedWeeks.join(', ')}`} icon={Code} area="practice" to="/submissions" />
          <StatCard label="Lesson pages read" value={weekPages} note="this week" trend={pagesWeeks} trendLabel={`Lesson pages read per week, last 8 weeks: ${pagesWeeks.join(', ')}`} icon={BookOpen} area="learn" to="/courses" />
        </div>
      </section>

      <div className="home-lead">
        <section aria-labelledby="home-continue-h" className="home-continue-wrap" data-area="learn">
          <div className="pm-card home-continue">
            <div className="home-continue-top">
              {/* The subject's own picture when there is one to continue (or DSA to start); else the area's tile. */}
              {cont?.subjectId || (!cont && first) ? (
                <SubjectArt id={cont?.subjectId ?? 'dsa'} hue={hueFor(cont?.stream ?? 'core-cs')} size={40} className="home-art" />
              ) : (
                <AreaTile icon={BookOpen} area="learn" />
              )}
              <h2 id="home-continue-h" className="home-h2">
                {cont ? 'Continue learning' : 'Start here'}
              </h2>
              {target && (
                <span className="home-kbd" aria-label="Press C to continue">
                  <kbd>C</kbd>
                  <span aria-hidden="true">to continue</span>
                </span>
              )}
            </div>
            {cont ? (
              <ContinueCard cont={cont} counts={countsOf(cont, clusters)} />
            ) : first ? (
              <>
                <p className="home-crumb">
                  <span>DSA › {first.title}</span>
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
          </div>
        </section>

        <section aria-labelledby="home-today-h" className="home-today">
          <h2 id="home-today-h" className="home-h2">
            Today
          </h2>
          {rows.length === 0 ? (
            <p className="home-quiet">Nothing due today.</p>
          ) : (
            <ul className="home-today-list">
              {rows.map((r) => {
                const look = TODAY_LOOK[r.id]
                return (
                  <li key={r.id}>
                    <Link to={r.to} className="pm-card home-today-card" data-area={look.area} data-done={r.done || undefined}>
                      <AreaTile icon={r.done ? CircleCheck : look.icon} area={look.area} size="sm" />
                      <span className="home-today-text">
                        <span className="home-today-title">{r.title}</span>
                        <span className="home-today-facts t-num">{!online && r.online ? 'Needs a connection' : r.facts}</span>
                      </span>
                      <span className="home-today-go" aria-hidden="true"><Icon icon={ChevronRight} size={16} /></span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>

      {isStaff && (
        <Section id="home-admin" title="Admin" line="Run the site: members, reports, settings and health." action={<Link to="/admin" className="home-link">Open Admin →</Link>}>
          <ul className="pm-grid home-launch" data-cols="4">
            {ADMIN_LINKS.filter((t) => isOwner || !t.owner).map((t) => (
              <li key={t.to}>
                <Link to={t.to} className="pm-card home-tile" data-area="staff">
                  <AreaTile icon={t.icon} area="staff" />
                  <span className="home-tile-title">{t.title}</span>
                  <span className="home-tile-line">{t.line}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section id="home-all" title="Everything on NexoraGuru" line="Every part of the site, one tap away." action={<Link to="/explore" className="home-link">All features →</Link>}>
        <ul className="pm-grid home-launch" data-cols="4">
          {LAUNCH.filter((t) => HUB_OPEN || t.id !== 'engineering').map((t) => (
            <li key={t.id}>
              <Link to={t.to} className="pm-card home-tile" data-area={t.area}>
                <AreaTile icon={LAUNCH_ICON[t.id] ?? Compass} area={t.area} />
                <span className="home-tile-title">{t.title}</span>
                <span className="home-tile-line">{t.line}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      {(contests.length > 0 || rooms.length > 0) && (
        <Section id="home-soon" title="Coming up" line="Contests about to start and rooms you can join now.">
          <div className="pm-grid" data-cols="2">
            {contests.length > 0 && (
              <div className="pm-card" data-area="practice">
                <div className="home-panel-head">
                  <AreaTile icon={Trophy} area="practice" size="sm" />
                  <h3 className="home-h3">Contests</h3>
                  <Link to="/contests" className="home-link">
                    All contests →
                  </Link>
                </div>
                <ul className="home-rows">
                  {contests.map((c) => (
                    <li key={c.platform + c.name}>
                      <a href={c.url} target="_blank" rel="noreferrer" className="home-row">
                        <span className="home-row-title">{c.name}</span>
                        <span className="home-row-facts t-num">
                          {c.platform} · {startsLine(c.startTime as number, now)}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {rooms.length > 0 && (
              <div className="pm-card" data-area="live">
                <div className="home-panel-head">
                  <AreaTile icon={Radio} area="live" size="sm" />
                  <h3 className="home-h3">Live now</h3>
                  <Link to="/live" className="home-link">
                    Live →
                  </Link>
                </div>
                <ul className="home-rows">
                  {rooms.map((r) => (
                    <li key={r.code}>
                      <Link to={`/live/${r.code}`} className="home-row">
                        <span className="home-row-title">{r.title}</span>
                        <span className="home-row-facts t-num">{r.kind === 'lecture' ? 'Lecture' : 'Room'}{typeof r.people === 'number' ? ` · ${r.people} in it` : ''}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </Section>
      )}

      <div className="pm-grid home-bottom" data-cols="2">
        <section aria-labelledby="home-week-h" className="pm-card" data-area="progress">
          <div className="home-panel-head">
            <AreaTile icon={CalendarDays} area="progress" size="sm" />
            <h2 id="home-week-h" className="home-h3">
              Your activity
            </h2>
          </div>
          {newMember ? (
            <p className="home-quiet">Read a lesson or solve a problem and your days fill in here.</p>
          ) : (
            <div className="home-week">
              <WeekGrid counts={activity} now={now} />
              <p className="home-quiet t-num">{activeLine(activity, now)}</p>
            </div>
          )}
        </section>

        <section aria-labelledby="home-pick-h" className="pm-card" data-area="home">
          <div className="home-panel-head">
            <AreaTile icon={History} area="home" size="sm" />
            <h2 id="home-pick-h" className="home-h3">
              Pick up
            </h2>
          </div>
          {pickUp.length === 0 ? (
            <p className="home-quiet">Lessons you read and problems you submit show here.</p>
          ) : (
            <ul className="home-rows">
              {pickUp.map((p) => (
                <li key={p.to + p.title + p.at}>
                  <Link to={p.to} className="home-row">
                    <span className="home-row-title">{p.title}</span>
                    <span className="home-row-facts t-num">
                      {p.line} · {timeAgo(p.at)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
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
