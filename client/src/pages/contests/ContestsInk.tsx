/*
  Nexora Ink: Contests (/contests), docs/redesign/04-practice-gate.md §2.5.1.

  Template "Index": the header with "New contest" and "Join with a code", the
  tabs Live · Upcoming · Past · Yours as links (?tab=), a judge filter
  (?platform=), then one quiet list grouped by day in the member's own time
  zone with sticky day headers. Times are words that tick each minute
  ("Starts in 3 h 12 m", "Live · ends in 1 h 14 m"); the exact time is in the
  tooltip. Upcoming rows carry a bell (a Web Push 30 minutes before, kept on
  the server) and a menu with "Add to calendar"; live rows "Join"; past rows
  "Results". No mono, no outlined live box.
*/
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { PageHeader } from '@/components/page/PageHeader'
import { IndexTemplate } from '@/components/page/templates'
import { Button } from '@/components/sc/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/sc/dropdown-menu'
import { EmptyState } from '@/components/sc/empty-state'
import { NativeSelect, NativeSelectOption } from '@/components/sc/native-select'
import { Icon } from '@/components/icon/Icon'
import { ArrowUpRight, Bell, BellRing, Ellipsis, Medal, TrendingUp, Trophy } from '@/components/icon/lucide'
import { useAuth } from '@/context/AuthContext'
import { useApi } from '@/hooks/useApi'
import { StatCard } from '@/components/ink/premium'
import type { Showcase } from '@/components/social/feed/types'
import { api } from '@/lib/api'
import { enablePush, pushSupported } from '@/lib/push'
import { contestIcs } from '@/components/contests/contestUtils'
import { PHASE_LABEL, contestUrl, timingLine, type ContestSummary } from '@/components/contests/hosted/api'
import { JoinCodeDialog } from './JoinCodeDialog'
import {
  TABS,
  TAB_LABEL,
  absoluteTime,
  bucketAt,
  clockTime,
  contestKey,
  dateBlock,
  durationWords,
  failedLine,
  groupByDay,
  pickTab,
  platformLabel,
  tabCounts,
  whenLine,
  type JudgeContest,
  type Tab,
} from './contestsLogic'
import './contests-ink.css'

interface Feed {
  contests: JudgeContest[]
  failed?: string[]
}
interface Mine {
  hosting: ContestSummary[]
  joined: ContestSummary[]
}

const PERSON_STATE = { not_started: 'Not started', running: 'Your time is running', finished: 'Done', missed: 'Missed' } as const
const zone = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone
  } catch {
    return undefined
  }
}

/** The clock, a tick each minute on the minute (times are words, so seconds never show). */
function useMinute(): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    let id: ReturnType<typeof setInterval> | undefined
    const first = setTimeout(() => {
      setNow(Date.now())
      id = setInterval(() => setNow(Date.now()), 60_000)
    }, 60_000 - (Date.now() % 60_000))
    return () => {
      clearTimeout(first)
      if (id) clearInterval(id)
    }
  }, [])
  return now
}

function saveIcs(c: JudgeContest) {
  const ics = contestIcs({ ...c, phase: c.phase ?? '' })
  if (!ics) return
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `${c.name.replace(/[^\w-]+/g, '-').slice(0, 60) || 'contest'}.ics`
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

const typing = (t: EventTarget | null) => {
  const el = t as HTMLElement | null
  return !!el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))
}

export default function ContestsInk() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const now = useMinute()
  const tz = useMemo(() => zone(), [])
  const [joinOpen, setJoinOpen] = useState(false)
  const [note, setNote] = useState<string | null>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const feed = useApi<Feed>(() => api.get('/api/contests', { timeoutMs: 60000 }), [])
  const mine = useApi<Mine>(() => api.get('/api/hosted/mine'), [user?.username], { skip: !user })
  const saved = useApi<{ keys: string[] }>(() => api.get('/api/contests/reminders'), [user?.username], { skip: !user })
  // The bells the member turned on or off here, over what the server said.
  const [bells, setBells] = useState<Record<string, boolean>>({})
  const savedKeys = useMemo(() => new Set(saved.data?.keys ?? []), [saved.data])
  const bellOn = (k: string | null) => !!k && (bells[k] ?? savedKeys.has(k))

  const contests = useMemo(() => feed.data?.contests ?? [], [feed.data])
  const platforms = useMemo(() => [...new Set(contests.map((c) => c.platform.toLowerCase()))].sort(), [contests])
  const platform = platforms.includes(String(params.get('platform'))) ? String(params.get('platform')) : ''
  const shown = useMemo(() => (platform ? contests.filter((c) => c.platform.toLowerCase() === platform) : contests), [contests, platform])
  const yoursCount = (mine.data?.hosting.length ?? 0) + (mine.data?.joined.length ?? 0)
  const counts = useMemo(() => tabCounts(shown, now, yoursCount), [shown, now, yoursCount])
  const tab = pickTab(params.get('tab'), counts)

  // Revalidate every minute while something is live.
  const refetch = feed.refetch
  useEffect(() => {
    if (!counts.live) return
    const id = setInterval(refetch, 60_000)
    return () => clearInterval(id)
  }, [counts.live, refetch])

  const tabHref = (t: Tab) => {
    const p = new URLSearchParams(params)
    p.set('tab', t)
    return `/contests?${p.toString()}`
  }
  const tabs = TABS.filter((t) => t !== 'live' || counts.live > 0).map((t) => ({
    label: t === 'past' ? TAB_LABEL[t] : `${TAB_LABEL[t]} ${counts[t]}`,
    to: tabHref(t),
    current: t === tab,
  }))

  const toggleBell = useCallback(
    async (c: JudgeContest) => {
      const key = contestKey(c.platform, c.startTime)
      if (!key) return
      if (!user) {
        navigate('/auth?next=/contests')
        return
      }
      const on = !(bells[key] ?? savedKeys.has(key))
      setBells((b) => ({ ...b, [key]: on }))
      setNote(null)
      try {
        if (on) {
          // The alert reaches this device only if it has push turned on. The
          // browser asks only from a tap, so ask before anything is awaited.
          const asking = pushSupported() ? enablePush().catch(() => 'off' as const) : Promise.resolve('unsupported' as const)
          await api.post(`/api/contests/${key}/reminder`, { name: c.name, platform: c.platform, startTime: c.startTime, url: c.url ?? '' })
          const state = await asking
          setNote(
            state === 'on'
              ? `We'll remind you 30 minutes before ${c.name}.`
              : `Reminder saved, but this browser won't show alerts. Use "Add to calendar" in the row's menu as well.`,
          )
        } else {
          await api.delete(`/api/contests/${key}/reminder`)
          setNote(`Reminder for ${c.name} turned off.`)
        }
      } catch (e) {
        setBells((b) => ({ ...b, [key]: !on }))
        setNote(e instanceof Error ? e.message : "Couldn't change the reminder")
      }
    },
    [bells, savedKeys, user, navigate],
  )

  // Keys: j/k move between rows, n new contest, J join with a code.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || typing(e.target)) return
      if (e.key === 'n') {
        e.preventDefault()
        navigate(user ? '/contests/new' : '/auth?next=/contests/new')
      } else if (e.key === 'J') {
        e.preventDefault()
        setJoinOpen(true)
      } else if (e.key === 'j' || e.key === 'k') {
        const rows = [...(listRef.current?.querySelectorAll<HTMLElement>('[data-row-main]') ?? [])]
        if (!rows.length) return
        e.preventDefault()
        const at = rows.indexOf(document.activeElement as HTMLElement)
        const next = at < 0 ? 0 : Math.min(rows.length - 1, Math.max(0, at + (e.key === 'j' ? 1 : -1)))
        rows[next].focus()
        rows[next].scrollIntoView({ block: 'nearest' })
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navigate, user])

  const list = shown.filter((c) => tab !== 'yours' && bucketAt(c, now) === tab)
  const groups = groupByDay(list, now, tz, tab === 'past')
  const failed = failedLine(feed.data?.failed)
  const fact = feed.data ? [counts.live ? `${counts.live} live` : null, `${counts.upcoming} upcoming`].filter(Boolean).join(' · ') : undefined

  const row = (c: JudgeContest, i: number) => {
    const b = bucketAt(c, now)
    const key = contestKey(c.platform, c.startTime)
    const on = bellOn(key)
    const date = c.startTime != null ? dateBlock(c.startTime, tz) : null
    const meta = [platformLabel(c.platform), durationWords(c.durationSeconds), c.startTime != null ? clockTime(c.startTime, tz) : null].filter(Boolean).join(' · ')
    const title = c.startTime != null ? absoluteTime(c.startTime, tz) : undefined
    return (
      <li key={`${c.platform}-${c.name}-${c.startTime ?? i}`} className="ico-row" data-bucket={b}>
        <span className="ico-date" aria-hidden="true">
          {date ? (
            <>
              <span className="ico-day">{date.day}</span>
              <span className="ico-wday">{date.weekday}</span>
            </>
          ) : (
            <span className="ico-wday">TBA</span>
          )}
        </span>
        <span className="ico-main">
          {c.url ? (
            <a className="ico-name" href={c.url} target="_blank" rel="noopener noreferrer" data-row-main>
              {b === 'live' && <span className="ico-dot" aria-hidden="true" />}
              {c.name}
              <span className="sr-only"> on {platformLabel(c.platform)} (opens in a new tab)</span>
            </a>
          ) : (
            <span className="ico-name" tabIndex={0} data-row-main>
              {b === 'live' && <span className="ico-dot" aria-hidden="true" />}
              {c.name}
            </span>
          )}
          <span className="ico-meta">{meta}</span>
        </span>
        <span className="ico-when" title={title} data-live={b === 'live' || undefined}>
          {whenLine(c, now)}
          {title && <span className="sr-only">, {title}</span>}
        </span>
        <span className="ico-actions">
          {b === 'upcoming' && key && (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-pressed={user ? on : undefined}
              aria-label={user ? `Remind me about ${c.name}` : 'Sign in to get reminders'}
              title={user ? (on ? 'Reminder on: 30 minutes before' : 'Remind me 30 minutes before') : 'Sign in to get reminders'}
              data-on={on || undefined}
              onClick={() => void toggleBell(c)}
            >
              <Icon icon={on ? BellRing : Bell} size={16} />
            </Button>
          )}
          {b === 'live' && c.url && (
            <Button variant="secondary" size="sm" render={<a href={c.url} target="_blank" rel="noopener noreferrer" />}>
              Join <Icon icon={ArrowUpRight} size={16} />
              <span className="sr-only"> {c.name} (opens in a new tab)</span>
            </Button>
          )}
          {b === 'past' && c.url && (
            <Button variant="ghost" size="sm" render={<a href={c.url} target="_blank" rel="noopener noreferrer" />}>
              Results <Icon icon={ArrowUpRight} size={16} />
              <span className="sr-only"> of {c.name} (opens in a new tab)</span>
            </Button>
          )}
          {b === 'upcoming' && c.startTime != null && (
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`More for ${c.name}`} />}>
                <Icon icon={Ellipsis} size={16} />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => saveIcs(c)}>Add to calendar (.ics)</DropdownMenuItem>
                {c.url && (
                  <DropdownMenuItem render={<a href={c.url} target="_blank" rel="noopener noreferrer" />}>
                    Open on {platformLabel(c.platform)} ↗
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </span>
      </li>
    )
  }

  const hostedRow = (c: ContestSummary, hosting: boolean) => (
    <li key={`${hosting ? 'h' : 'j'}-${c.id}`} className="ico-row" data-kind="hosted">
      <span className="ico-main">
        <Link className="ico-name" to={hosting && c.status === 'draft' ? `/contests/${c.id}/edit` : contestUrl(c.code)} data-row-main>
          {c.phase === 'live' && <span className="ico-dot" aria-hidden="true" />}
          {c.title}
        </Link>
        <span className="ico-meta">
          {[timingLine(c), hosting ? `${c.items ?? 0} question${c.items === 1 ? '' : 's'} · ${c.people ?? 0} joined` : c.mine ? PERSON_STATE[c.mine] : null].filter(Boolean).join(' · ')}
        </span>
      </span>
      <span className="ico-when" data-live={c.phase === 'live' || undefined}>
        {PHASE_LABEL[c.phase]}
      </span>
      <span className="ico-actions">
        {hosting && c.status !== 'draft' && (
          <Button variant="ghost" size="sm" render={<Link to={`/contests/${c.id}/results`} />}>
            Marks<span className="sr-only"> for {c.title}</span>
          </Button>
        )}
      </span>
    </li>
  )

  const judgeList = () => {
    if (feed.loading && !feed.data) {
      return (
        <ul className="ico-list" aria-busy="true" aria-label="Loading contests">
          {Array.from({ length: 6 }, (_, i) => (
            <li key={i} className="ico-row ico-skel" />
          ))}
        </ul>
      )
    }
    if (feed.error && !feed.data) {
      return (
        <div className="ico-none" role="alert">
          <p>Couldn't load the contest list. The judges' lists can be slow; try again in a moment.</p>
          <Button variant="secondary" onClick={feed.refetch}>
            Try again
          </Button>
        </div>
      )
    }
    if (!groups.length) {
      return (
        <EmptyState
          align="start"
          glyphSize={20}
          title={tab === 'past' ? 'No past contests in the list' : 'Nothing scheduled yet'}
          description={platform ? `Nothing from ${platformLabel(platform)} here. Try all judges.` : 'Judges announce rounds a few days ahead. Check back soon, or host your own.'}
        />
      )
    }
    return groups.map((g) => (
      <section key={g.key} className="ico-day-group" aria-labelledby={`ico-d-${g.key}`}>
        <h2 id={`ico-d-${g.key}`} className="ico-day-head">
          {g.label}
        </h2>
        <ul className="ico-list">{g.items.map(row)}</ul>
      </section>
    ))
  }

  const yoursList = () => {
    if (!user) {
      return (
        <EmptyState
          align="start"
          glyphSize={20}
          title="Sign in to host or join"
          description="Make a contest with coding problems and GATE questions, or join one with the code someone shared."
          action={
            <Button variant="secondary" render={<Link to="/auth?next=/contests?tab=yours" />}>
              Sign in
            </Button>
          }
        />
      )
    }
    if (mine.loading && !mine.data) return <ul className="ico-list" aria-busy="true" aria-label="Loading your contests"><li className="ico-row ico-skel" /><li className="ico-row ico-skel" /></ul>
    if (mine.error && !mine.data) return <p className="ico-quiet" role="alert">{mine.error}</p>
    const hosting = mine.data?.hosting ?? []
    const joined = mine.data?.joined ?? []
    if (!hosting.length && !joined.length) {
      return (
        <EmptyState
          align="start"
          glyphSize={20}
          title="No contests of yours yet"
          description="Make one for friends or a class, or join one with its code."
          action={
            <Button variant="secondary" onClick={() => setJoinOpen(true)}>
              Join with a code
            </Button>
          }
        />
      )
    }
    return (
      <>
        {hosting.length > 0 && (
          <section className="ico-day-group" aria-labelledby="ico-host">
            <h2 id="ico-host" className="ico-day-head">You host</h2>
            <ul className="ico-list">{hosting.map((c) => hostedRow(c, true))}</ul>
          </section>
        )}
        {joined.length > 0 && (
          <section className="ico-day-group" aria-labelledby="ico-joined">
            <h2 id="ico-joined" className="ico-day-head">You joined</h2>
            <ul className="ico-list">{joined.map((c) => hostedRow(c, false))}</ul>
          </section>
        )}
      </>
    )
  }

  return (
    <IndexTemplate
      header={
        <PageHeader
          title="Contests"
          fact={fact}
          tabs={tabs}
          primary={
            <Button render={<Link to={user ? '/contests/new' : '/auth?next=/contests/new'} />} title="New contest (n)">
              New contest
            </Button>
          }
          secondary={
            <Button variant="secondary" onClick={() => setJoinOpen(true)} title="Join with a code (Shift J)">
              Join with a code
            </Button>
          }
        />
      }
      toolbar={
        tab !== 'yours' && platforms.length > 1 ? (
          <div className="ico-toolbar">
            <label className="ico-filter">
              <span className="sr-only">Judge</span>
              <NativeSelect
                value={platform}
                onChange={(e) => {
                  const p = new URLSearchParams(params)
                  if (e.target.value) p.set('platform', e.target.value)
                  else p.delete('platform')
                  setParams(p, { replace: true })
                }}
              >
                <NativeSelectOption value="">All judges</NativeSelectOption>
                {platforms.map((p) => (
                  <NativeSelectOption key={p} value={p}>
                    {platformLabel(p)}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </label>
            {failed && <p className="ico-quiet">{failed}</p>}
          </div>
        ) : failed && tab !== 'yours' ? (
          <p className="ico-quiet">{failed}</p>
        ) : undefined
      }
    >
      {user && <Record username={user.username} />}
      <div ref={listRef} className="ico-body">
        <p className="ico-note" role="status">
          {note}
        </p>
        {tab === 'yours' ? yoursList() : judgeList()}
      </div>
      <JoinCodeDialog open={joinOpen} onOpenChange={setJoinOpen} signedIn={!!user} />
    </IndexTemplate>
  )
}

/**
 * Your contest record at a glance (lane P-B; docs/redesign/polish/research/contests.md):
 * the NexoraGuru rating after your rated contests (with its line), how many you have
 * joined, and your best place, from your profile's data (GET /api/profiles/:u/showcase).
 */
function Record({ username }: { username: string }) {
  const { data } = useApi(() => api.get<Showcase>(`/api/profiles/${encodeURIComponent(username)}/showcase`), [username], { cacheKey: `showcase:${username}` })
  const st = data?.stats?.contests
  const hist = data?.ratingHistory ?? []
  if (!st || !st.joined) return null
  const best = hist.length ? Math.min(...hist.map((h) => h.place)) : null
  return (
    <section className="ico-record" aria-label="Your contest record">
      <StatCard
        label="Your rating"
        value={st.rating ?? 'Unrated'}
        icon={TrendingUp}
        area="practice"
        trend={hist.length > 1 ? hist.map((h) => h.rating) : undefined}
        trendLabel="Rating after each rated contest"
        note={st.rating != null ? `best ${(st.best ?? st.rating).toLocaleString('en-IN')}` : 'after a contest with 2 or more people'}
        to={`/u/${encodeURIComponent(username)}?tab=activity`}
      />
      <StatCard label="Contests" value={st.joined} icon={Trophy} area="practice" note={`${st.rated} rated`} />
      <StatCard label="Best place" value={best ? `#${best}` : '—'} icon={Medal} area="practice" note={best ? `in ${hist.find((h) => h.place === best)?.title ?? 'a contest'}` : 'none rated yet'} />
    </section>
  )
}
