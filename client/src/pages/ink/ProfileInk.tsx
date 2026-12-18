/*
  The Profile under Nexora Ink (docs/redesign/04-practice-gate.md §4.3): a
  calm, text-led page others can read. Header (photo or monogram, name,
  handle and role as plain text, bio, facts), tabs in the address, a flat
  Record panel, pinned rows, the activity calendar and the latest
  milestones. No cover art, crown, cartoon avatar, rank badge or coloured
  tiles (D22, D26). Points and level appear only on your own view, as one
  line, and can be hidden in Settings.

  Data: GET /api/profiles/:username (who, relation, counts: the follow, edit
  and share parts use it) and GET /api/profile/:username/summary (record,
  pins, calendar, milestones; src/routes/profile.js).
*/
import { lazy, Suspense, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/sc/button'
import { ConfirmDialog } from '@/components/sc/confirm-dialog'
import { DropdownMenuItem, DropdownMenuSeparator } from '@/components/sc/dropdown-menu'
import { PageHeader } from '@/components/page/PageHeader'
import { BookTemplate } from '@/components/page/templates'
import { FollowButton } from '@/components/social/feed/People'
import { PostList, usePostList } from '@/components/social/feed/PostList'
import { ReportDialog } from '@/components/social/feed/ReportDialog'
import { errorText } from '@/components/social/feed/lib'
import type { FeedPage, ProfileResponse } from '@/components/social/feed/types'
import { useAuth } from '@/context/AuthContext'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { LevelsDialog } from './LevelsDialog'
import { ShareProfileInk } from './ShareProfileInk'
import '@/components/social/feed/social.css'
import '@/components/social/feed/feed-ink.css'
import './profile-ink.css'

const EditProfileSheet = lazy(() => import('@/components/profile/EditProfileSheet'))

interface Summary {
  own: boolean
  access: 'full' | 'basic'
  record?: { solved: number; level: { text: string } | null; topics: { topic: string; solved: number }[]; rating: number | null; points?: number }
  pins?: { type: string; id: string; title: string; detail?: string }[]
  maxPins?: number
  calendar?: { from: string; to: string; days: { date: string; solved: number; attempted: number }[]; activeThisYear: number; year: number }
  lastWeek?: { active: number; of: number }
  milestones?: { earned: number; latest: { id: string; name: string; earnedAt: string | null }[] }
}

const initials = (s: string) =>
  s
    .split(/[\s_]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('') || '?'
/** 6 from "Level 6 of 11 · Kernel". */
const levelNo = (t: string) => Number(/Level (\d+)/.exec(t)?.[1]) || undefined
const date = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })
const day = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
const PIN_HREF: Record<string, (id: string) => string> = {
  problem: (id) => `/solve/${encodeURIComponent(id)}`,
  set: (id) => `/problems/sets/${encodeURIComponent(id)}`,
  workshop: (id) => `/solve/custom/${encodeURIComponent(id)}`,
  video: () => '/explore',
}

/** 53 weeks of days, Sunday first, oldest week first: answers per day in the ink ramp. */
function Calendar({ cal }: { cal: NonNullable<Summary['calendar']> }) {
  const weeks = useMemo(() => {
    const by = new Map(cal.days.map((d) => [d.date, d.solved + d.attempted]))
    const max = Math.max(1, ...by.values())
    const end = Date.parse(`${cal.to}T00:00:00Z`)
    const start = end - 370 * 86_400_000
    const first = start - new Date(start).getUTCDay() * 86_400_000
    const out: { date: string; level: number }[][] = []
    for (let t = first; t <= end; t += 7 * 86_400_000) {
      const w: { date: string; level: number }[] = []
      for (let i = 0; i < 7; i++) {
        const dt = t + i * 86_400_000
        if (dt > end) break
        const iso = new Date(dt).toISOString().slice(0, 10)
        const n = by.get(iso) ?? 0
        w.push({ date: iso, level: n ? Math.max(1, Math.ceil((n / max) * 4)) : 0 })
      }
      out.push(w)
    }
    return out
  }, [cal])
  return (
    <div className="pfi-cal" role="img" aria-label={`Activity: ${cal.activeThisYear} active days in ${cal.year}`}>
      {weeks.map((w, i) => (
        <span key={i} className="pfi-week">
          {w.map((d) => (
            <span key={d.date} className="pfi-day" data-level={d.level} title={d.date} />
          ))}
        </span>
      ))}
    </div>
  )
}

export default function ProfileInk() {
  const { user } = useAuth()
  const me = user?.username ?? ''
  const { username: param } = useParams()
  const username = param ?? me
  const [params, setParams] = useSearchParams()
  const tab = (params.get('tab') as 'overview' | 'posts' | 'activity' | 'milestones' | null) ?? 'overview'
  const [editing, setEditing] = useState(false)
  const [sharing, setSharing] = useState(false)
  const [reporting, setReporting] = useState(false)
  const [confirmBlock, setConfirmBlock] = useState(false)
  // Mute and block answer on the page in one line (errors inline, no toasts: 00-decisions).
  const [said, setSaid] = useState<{ text: string; bad?: boolean } | null>(null)
  const navigate = useNavigate()
  // The sheets unmount as they close, so focus goes back by hand to the button that opened them.
  const opener = useRef<HTMLElement | null>(null)
  const openSheet = (which: 'edit' | 'share') => {
    opener.current = document.activeElement as HTMLElement | null
    if (which === 'edit') setEditing(true)
    else setSharing(true)
  }
  const closeSheet = () => {
    setEditing(false)
    setSharing(false)
    window.setTimeout(() => opener.current?.focus(), 0)
  }
  const res = useApi(
    async () => {
      if (!username) return null
      const u = encodeURIComponent(username)
      const [who, sum] = await Promise.all([
        api.get<ProfileResponse>(`/api/profiles/${u}`),
        api.get<{ ok: true } & Summary>(`/api/profile/${u}/summary`).catch(() => null),
      ])
      return { who, sum }
    },
    [username],
    { cacheKey: `profile-ink:${username}` },
  )
  const load = res.refetch
  const who = res.data?.who ?? null
  const sum = res.data?.sum ?? null
  const failed = !!res.error && !res.data

  if (!username)
    return (
      <p className="pfi-quiet">
        <Link to="/auth" className="pfi-link">
          Sign in
        </Link>{' '}
        to see your profile.
      </p>
    )
  if (failed)
    return (
      <p className="pfi-quiet" role="alert">
        No member called @{username}, or the profile couldn't load.{' '}
        <button type="button" className="pfi-link" onClick={() => load()}>
          Try again
        </button>
      </p>
    )
  const relate = async (target: string, kind: 'mute' | 'block', on: boolean) => {
    try {
      if (on) await api.put(`/api/social/${kind}/${encodeURIComponent(target)}`)
      else await api.delete(`/api/social/${kind}/${encodeURIComponent(target)}`)
      setSaid({ text: `${on ? (kind === 'mute' ? 'Muted' : 'Blocked') : kind === 'mute' ? 'Unmuted' : 'Unblocked'} @${target}.` })
      load()
    } catch (e) {
      setSaid({ text: errorText(e, 'That didn’t work. Try again.'), bad: true })
    }
  }

  if (!who) return <BookTemplate.Skeleton />

  const p = who.profile
  const own = who.relation.self
  const name = p.display_name || p.username
  const photo = p.avatar_url && /^(https?:|\/uploads\/)/.test(p.avatar_url) ? p.avatar_url : null
  const full = sum?.access === 'full'
  const rec = sum?.record
  const tabs = [
    { label: 'Overview', to: '?tab=overview', current: tab === 'overview' },
    ...(full ? [{ label: 'Posts', to: '?tab=posts', current: tab === 'posts' }] : []),
    ...(full ? [{ label: 'Activity', to: '?tab=activity', current: tab === 'activity' }] : []),
    ...(full ? [{ label: 'Milestones', to: '?tab=milestones', current: tab === 'milestones' }] : []),
  ]

  const header = (
    <div className="pfi-head">
      <span className="pfi-avatar" aria-hidden="true">
        {photo ? <img src={photo} alt="" /> : initials(name)}
      </span>
      <div className="pfi-head-text">
        <PageHeader
          title={name}
          titleText={name}
          fact={
            <>
              @{p.username}
              {p.role && p.role !== 'member' ? ` · ${p.role.charAt(0).toUpperCase()}${p.role.slice(1)}` : ''}
            </>
          }
          primary={own ? undefined : !who.relation.blockedByMe && !who.relation.blocksMe ? <FollowButton username={p.username} state={who.relation.following} onChange={() => load()} size="md" /> : undefined}
          secondary={
            own ? (
              <span className="pfi-actions">
                <Button variant="outline" onClick={() => openSheet('edit')}>
                  Edit profile
                </Button>
                <Button variant="ghost" onClick={() => openSheet('share')}>
                  Share
                </Button>
              </span>
            ) : (
              <span className="pfi-actions">
                {!who.relation.blockedByMe && !who.relation.blocksMe && (
                  <Button variant="outline" onClick={() => navigate(`/social?tab=messages&peer=${encodeURIComponent(p.username)}`)}>
                    Message
                  </Button>
                )}
                <Button variant="ghost" onClick={() => openSheet('share')}>
                  Share
                </Button>
              </span>
            )
          }
          menu={
            own ? undefined : (
              <>
                <DropdownMenuItem onClick={() => void relate(p.username, 'mute', !who.relation.muted)}>
                  {who.relation.muted ? 'Unmute' : 'Mute'} @{p.username}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => (who.relation.blockedByMe ? void relate(p.username, 'block', false) : setConfirmBlock(true))}>
                  {who.relation.blockedByMe ? 'Unblock' : 'Block'} @{p.username}
                </DropdownMenuItem>
                <DropdownMenuItem variant="destructive" onClick={() => setReporting(true)}>
                  Report profile
                </DropdownMenuItem>
                <DropdownMenuSeparator />
              </>
            )
          }
        />
        {said && (
          <p className={said.bad ? 'pfi-said pfi-said-bad' : 'pfi-said'} role={said.bad ? 'alert' : 'status'}>
            {said.text}
          </p>
        )}
        {p.bio && <p className="pfi-bio">{p.bio}</p>}
        <p className="pfi-facts tnum">
          Joined {date(p.created_at)}
          {p.location ? ` · ${p.location}` : ''}
          {' · '}
          <Link to={`/social?tab=people&view=following&user=${encodeURIComponent(p.username)}`} className="pfi-link-quiet">
            {p.counts.following.toLocaleString('en-IN')} following
          </Link>
          {' · '}
          <Link to={`/social?tab=people&view=followers&user=${encodeURIComponent(p.username)}`} className="pfi-link-quiet">
            {p.counts.followers.toLocaleString('en-IN')} followers
          </Link>
        </p>
      </div>
    </div>
  )
  const head = (
    <>
      {header}
      {/* The kit's tab row (PageHeader's classes), under the whole head so the facts sit above it. */}
      <nav className="ph-tabs pfi-tabs" aria-label={`Sections of ${name}'s profile`}>
        {tabs.map((t) => (
          <Link key={t.to} to={t.to} className="ph-tab" aria-current={t.current ? 'page' : undefined}>
            {t.label}
          </Link>
        ))}
      </nav>
    </>
  )

  const rail = full && rec && (
    <section className="pfi-record" data-late={tab !== 'overview' || undefined} aria-labelledby="pfi-record-h">
      <h2 id="pfi-record-h" className="pfi-h">
        Record
      </h2>
      <dl className="pfi-dl tnum">
        <div>
          <dt>Solved</dt>
          <dd>{rec.solved.toLocaleString('en-IN')}</dd>
        </div>
        {rec.topics.length > 0 && (
          <div>
            <dt>Most solved</dt>
            <dd>{rec.topics.map((t) => `${t.topic} ${t.solved}`).join(' · ')}</dd>
          </div>
        )}
        <div>
          <dt>Active</dt>
          <dd>
            {sum?.lastWeek?.active ?? 0} of the last {sum?.lastWeek?.of ?? 7} days
          </dd>
        </div>
        {own && rec.level && (
          <div>
            <dt>Level</dt>
            <dd>
              {rec.level.text}
              {rec.points != null ? ` · ${rec.points.toLocaleString('en-IN')} points` : ''}
              <LevelsDialog current={levelNo(rec.level.text)} />
            </dd>
          </div>
        )}
      </dl>
    </section>
  )

  return (
    <BookTemplate header={head} rail={rail || undefined}>
      {!full ? (
        <p className="pfi-quiet">This profile is private.</p>
      ) : tab === 'posts' ? (
        <UserPostsInk username={p.username} name={own ? 'you' : name} own={own} />
      ) : tab === 'activity' ? (
        sum?.calendar && (
          <section aria-labelledby="pfi-act-h">
            <h2 id="pfi-act-h" className="pfi-h">
              Activity
            </h2>
            <p className="pfi-quiet tnum">
              {sum.calendar.activeThisYear} active {sum.calendar.activeThisYear === 1 ? 'day' : 'days'} in {sum.calendar.year}
            </p>
            <Calendar cal={sum.calendar} />
          </section>
        )
      ) : tab === 'milestones' ? (
        <section aria-labelledby="pfi-ms-h">
          <h2 id="pfi-ms-h" className="pfi-h">
            Milestones
          </h2>
          {sum?.milestones?.latest.length ? (
            <ul className="pfi-rows">
              {sum.milestones.latest.map((m) => (
                <li key={m.id} className="pfi-row">
                  <span>{m.name}</span>
                  <span className="pfi-quiet tnum">{m.earnedAt ? day(m.earnedAt) : ''}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="pfi-quiet">No milestones yet.</p>
          )}
          {own && (
            <Link to="/milestones" className="pfi-link">
              All milestones
            </Link>
          )}
        </section>
      ) : (
        <>
          {(sum?.pins?.length || own) && (
            <section aria-labelledby="pfi-pin-h">
              <h2 id="pfi-pin-h" className="pfi-h">
                Pinned
              </h2>
              {sum?.pins?.length ? (
                <ul className="pfi-rows">
                  {sum.pins.map((x) => (
                    <li key={`${x.type}:${x.id}`} className="pfi-row">
                      <Link to={PIN_HREF[x.type]?.(x.id) ?? '/'} className="pfi-link-quiet">
                        {x.title}
                      </Link>
                      <span className="pfi-quiet">{x.detail ?? x.type}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="pfi-quiet">Pin up to {sum?.maxPins ?? 6} problems, sets or videos you're proud of.</p>
              )}
            </section>
          )}
          {sum?.calendar && sum.calendar.days.length > 0 && (
            <section aria-labelledby="pfi-cal-h">
              <h2 id="pfi-cal-h" className="pfi-h">
                Activity
              </h2>
              <p className="pfi-quiet tnum">
                {sum.calendar.activeThisYear} active {sum.calendar.activeThisYear === 1 ? 'day' : 'days'} in {sum.calendar.year}
              </p>
              <Calendar cal={sum.calendar} />
            </section>
          )}
          {sum?.milestones && sum.milestones.earned > 0 && (
            <section aria-labelledby="pfi-ml-h">
              <h2 id="pfi-ml-h" className="pfi-h">
                Milestones
              </h2>
              <ul className="pfi-rows">
                {sum.milestones.latest.map((m) => (
                  <li key={m.id} className="pfi-row">
                    <span>{m.name}</span>
                    <span className="pfi-quiet tnum">{m.earnedAt ? day(m.earnedAt) : ''}</span>
                  </li>
                ))}
              </ul>
              <button type="button" className="pfi-link" onClick={() => setParams({ tab: 'milestones' })}>
                All milestones
              </button>
            </section>
          )}
          {!own && !sum?.pins?.length && !sum?.calendar?.days.length && !sum?.milestones?.earned && (
            <p className="pfi-quiet">
              Nothing pinned or solved yet.{' '}
              <Link to="?tab=posts" className="pfi-link">
                See {name}'s posts
              </Link>
              .
            </p>
          )}
          {own && !sum?.calendar?.days.length && (
            <p className="pfi-quiet">
              Start here:{' '}
              <Link to="/problems" className="pfi-link">
                open a problem
              </Link>
              .
            </p>
          )}
        </>
      )}
      {!own && (
        <>
          <ReportDialog open={reporting} onClose={() => setReporting(false)} contentType="profile" contentId={p.username} targetUser={p.username} />
          <ConfirmDialog
            open={confirmBlock}
            onOpenChange={setConfirmBlock}
            title={`Block @${p.username}?`}
            description="They won't be able to see your posts, follow you or message you. Any follows between you are removed."
            actionLabel="Block"
            tone="danger"
            onConfirm={() => relate(p.username, 'block', true)}
          />
        </>
      )}
      <Suspense fallback={null}>
        {editing && <EditProfileSheet open={editing} onClose={closeSheet} profile={p} onSaved={() => load()} />}
        {sharing && <ShareProfileInk open={sharing} onClose={closeSheet} username={p.username} name={name} photo={photo} />}
      </Suspense>
    </BookTemplate>
  )
}

/** The member's own posts, newest first, as flat feed rows (GET /api/social/users/:username/posts). */
function UserPostsInk({ username, name, own }: { username: string; name: string; own: boolean }) {
  const list = usePostList((cursor) => api.get<FeedPage>(`/api/social/users/${encodeURIComponent(username)}/posts`, { query: { cursor } }), [username])
  return (
    <section className="fdi pfi-posts" aria-labelledby="pfi-posts-h">
      <div className="fdi-col">
        <h2 id="pfi-posts-h" className="pfi-h">
          Posts
        </h2>
        <div role={list.items.length ? 'feed' : undefined} aria-label={list.items.length ? `Posts by ${name}` : undefined} aria-busy={list.items.length ? list.loading : undefined}>
          <PostList
            list={list}
            empty={
              <div className="fdi-empty">
                <p>{own ? 'You haven’t posted yet.' : 'No posts yet.'}</p>
                {own && <Button render={<Link to="/social?tab=feed" />}>New post</Button>}
              </div>
            }
          />
        </div>
      </div>
    </section>
  )
}
