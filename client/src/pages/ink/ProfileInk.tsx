/*
  The profile (owner's ask, 2026-12-20: "most premium, with no fancy things",
  and useful). Calm and plain, after GitHub's profile: the member on the left
  (a still picture, the name, the bio, people, facts and the level as one thin
  bar), the sections on the right under quiet underline tabs. No animated
  cover, no frame, no coloured tiles: neutral cards, colour only for state
  (difficulty, the heatmap) and links. Everything shown is real data, and an
  empty section on someone else's profile is left out instead of shown empty.
  On your own profile a short "Set up your profile" list says what is left.
  Research: docs/redesign/polish/research/profile.md.

  Data, in parallel: GET /api/profiles/:username (who, links, relation),
  GET /api/profile/:username/summary (pins, milestones, level text) and
  GET /api/profiles/:username/showcase (numbers, heatmap, ratings, subjects,
  timeline; src/routes/social.js).
*/
import { lazy, Suspense, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Award, CalendarDays, Camera, Check, ChevronRight, Link2, MapPin, MoreHorizontal, Pencil, Share2, Users } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { Button } from '@/components/sc/button'
import { ConfirmDialog } from '@/components/sc/confirm-dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/sc/dropdown-menu'
import { DashboardTemplate } from '@/components/page/templates'
import { ErrorRow } from '@/components/page/ErrorRow'
import { useViewport } from '@/components/shell/useViewport'
import { FollowButton } from '@/components/social/feed/People'
import { PostList, usePostList } from '@/components/social/feed/PostList'
import { ReportDialog } from '@/components/social/feed/ReportDialog'
import { errorText } from '@/components/social/feed/lib'
import type { FeedPage, ProfileResponse, Showcase } from '@/components/social/feed/types'
import { useAuth } from '@/context/AuthContext'
import { useApi } from '@/hooks/useApi'
import { api, assetUrl } from '@/lib/api'
import { avatarName, avatarSetUrl, isImageUrl, resolveAvatarId } from '@/lib/avatar'
import { LevelsDialog } from './LevelsDialog'
import { ShareProfileInk } from './ShareProfileInk'
import { Bars, DifficultySplit, Meter, RatingGraph, Stat, WeekDots, YearHeatmap } from './profile/parts'
import { JUDGE, dayText, ratingSeries } from './profile/data'
import { PinEditor, type Pin } from './profile/PinEditor'
import '@/components/social/feed/social.css'
import '@/components/social/feed/feed-ink.css'
import './profile-ink.css'

const EditProfileSheet = lazy(() => import('@/components/profile/EditProfileSheet'))

interface Summary {
  own: boolean
  access: 'full' | 'basic'
  record?: { solved: number; level: { level: number; of: number; name: string; text: string } | null; topics: { topic: string; solved: number }[]; points?: number }
  pins?: Pin[]
  maxPins?: number
  milestones?: { earned: number; latest: { id: string; name: string; earnedAt: string | null }[] }
}
type Tab = 'overview' | 'activity' | 'posts' | 'milestones'

const nf = (n: number) => n.toLocaleString('en-IN')
const initials = (s: string) =>
  s
    .split(/[\s_]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('') || '?'
const monthYear = (d: string) => new Date(d).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })
const PIN_HREF: Record<string, (id: string) => string> = {
  problem: (id) => `/solve/${encodeURIComponent(id)}`,
  set: (id) => `/problems/sets/${encodeURIComponent(id)}`,
  workshop: (id) => `/solve/custom/${encodeURIComponent(id)}`,
  video: () => '/explore',
}
const PIN_KIND: Record<string, string> = { problem: 'Solved problem', set: 'Problem set', workshop: 'Workshop problem', video: 'Video' }
const WHEN_KIND: Record<string, string> = { solved: 'Solved', post: 'Posted', achievement: 'Earned' }
const ago = (t: number) => {
  const d = Math.floor((Date.now() - t) / 86_400_000)
  return d <= 0 ? 'Today' : d === 1 ? 'Yesterday' : d < 30 ? `${d} days ago` : new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}
const hostOf = (url: string) => {
  try {
    return new URL(url).host.replace(/^www\./, '')
  } catch {
    return url
  }
}

export default function ProfileInk() {
  const { user } = useAuth()
  const me = user?.username ?? ''
  const { username: param } = useParams()
  const username = param ?? me
  const [params] = useSearchParams()
  const raw = params.get('tab')
  const tab: Tab = raw === 'activity' || raw === 'posts' || raw === 'milestones' ? raw : 'overview'
  const phone = useViewport() === 'phone'
  const [sheet, setSheet] = useState<'edit' | 'share' | 'pins' | null>(null)
  const [reporting, setReporting] = useState(false)
  const [confirmBlock, setConfirmBlock] = useState(false)
  const [said, setSaid] = useState<{ text: string; bad?: boolean } | null>(null)
  const navigate = useNavigate()
  // The sheets unmount as they close, so focus goes back by hand to the button that opened them.
  const opener = useRef<HTMLElement | null>(null)
  const open = (which: 'edit' | 'share' | 'pins') => {
    opener.current = document.activeElement as HTMLElement | null
    setSheet(which)
  }
  const close = () => {
    setSheet(null)
    window.setTimeout(() => opener.current?.focus(), 0)
  }

  const res = useApi(
    async () => {
      if (!username) return null
      const u = encodeURIComponent(username)
      const [who, sum, show] = await Promise.all([
        api.get<ProfileResponse>(`/api/profiles/${u}`),
        api.get<{ ok: true } & Summary>(`/api/profile/${u}/summary`).catch(() => null),
        api.get<{ ok: true } & Showcase>(`/api/profiles/${u}/showcase`).catch(() => null),
      ])
      return { who, sum, show }
    },
    [username],
    { cacheKey: `profile-ink:${username}` },
  )
  const load = res.refetch

  if (!username)
    return (
      <p className="pfx-quiet pfx-pad">
        <Link to="/auth" className="pfx-link">
          Sign in
        </Link>{' '}
        to see your profile.
      </p>
    )
  if (res.error && !res.data)
    return (
      <div className="pfx-pad">
        <ErrorRow message={`No member called @${username}, or the profile couldn't load.`} onRetry={load} />
      </div>
    )
  const who = res.data?.who
  if (!who) return <DashboardTemplate.Skeleton />

  const sum = res.data?.sum ?? null
  const show = res.data?.show && !res.data.show.locked ? res.data.show : null
  const p = who.profile
  const rel = who.relation
  const own = rel.self
  const name = p.display_name || p.username
  const photo = isImageUrl(p.avatar_url) ? p.avatar_url! : null
  const full = sum?.access === 'full' && !!show
  const st = show?.stats
  const lv = sum?.record?.level ?? null
  // The next level needs both points and solved problems: the bar shows the one further behind.
  const share = st?.level && st.level.xpForNext > 0 ? Math.min(st.level.xpInLevel / st.level.xpForNext, st.level.probsForNext ? (st.level.probsInLevel ?? 0) / st.level.probsForNext : 1) : null
  const blocked = rel.blockedByMe || rel.blocksMe

  const relate = async (kind: 'mute' | 'block', on: boolean) => {
    try {
      if (on) await api.put(`/api/social/${kind}/${encodeURIComponent(p.username)}`)
      else await api.delete(`/api/social/${kind}/${encodeURIComponent(p.username)}`)
      setSaid({ text: `${on ? (kind === 'mute' ? 'Muted' : 'Blocked') : kind === 'mute' ? 'Unmuted' : 'Unblocked'} @${p.username}.` })
      load()
    } catch (e) {
      setSaid({ text: errorText(e, 'That didn’t work. Try again.'), bad: true })
    }
  }

  const tabs: { id: Tab; label: string; count?: number }[] = [
    { id: 'overview', label: 'Overview' },
    ...(full
      ? ([
          { id: 'activity', label: 'Activity' },
          { id: 'posts', label: `Posts`, count: p.counts.posts || undefined },
          { id: 'milestones', label: 'Badges', count: sum?.milestones?.earned || undefined },
        ] as const)
      : []),
  ]

  const people = [
    { key: 'followers', n: p.counts.followers, label: p.counts.followers === 1 ? 'follower' : 'followers', to: `/social?tab=people&view=followers&user=${encodeURIComponent(p.username)}` },
    { key: 'following', n: p.counts.following, label: 'following', to: `/social?tab=people&view=following&user=${encodeURIComponent(p.username)}` },
  ]
  const toNext = st?.level && st.level.xpForNext > 0 ? Math.max(0, st.level.xpForNext - st.level.xpInLevel) : null
  const roleText = p.role && p.role !== 'member' ? p.team_title || `${p.role.charAt(0).toUpperCase()}${p.role.slice(1)}` : null

  /* ── The member, on the left (on top on a phone) ─────────────────────────── */
  const side = (
    <aside className="pfx-side" aria-label={`About ${name}`}>
      <div className="pfx-who">
        <div className="pfx-pic">
          <ProfilePicture name={name} username={p.username} avatar={p.avatar} photo={photo} />
          {own && (
            <button type="button" className="pfx-pic-edit" onClick={() => open('edit')} aria-label="Change your picture" title="Change your picture">
              <Icon icon={Camera} size={16} />
            </button>
          )}
        </div>
        <div className="pfx-who-text">
          <h1 className="pfx-name">{name}</h1>
          <p className="pfx-handle">
            @{p.username}
            {p.pronouns ? ` · ${p.pronouns}` : ''}
          </p>
          {roleText && <p className="pfx-role">{roleText}</p>}
        </div>
      </div>

      <div className="pfx-actions">
        {own ? (
          <>
            <Button variant="outline" className="pfx-grow" onClick={() => open('edit')}>
              <Icon icon={Pencil} size={16} /> Edit profile
            </Button>
            <Button variant="outline" size="icon" onClick={() => open('share')} aria-label="Share your profile" title="Share">
              <Icon icon={Share2} size={16} />
            </Button>
          </>
        ) : (
          <>
            {!blocked && <FollowButton username={p.username} state={rel.following} onChange={() => load()} size="md" />}
            {!blocked && (
              <Button variant="outline" className="pfx-grow" onClick={() => navigate(`/social?tab=messages&peer=${encodeURIComponent(p.username)}`)}>
                Message
              </Button>
            )}
            <Button variant="outline" size="icon" onClick={() => open('share')} aria-label={`Share @${p.username}'s profile`} title="Share">
              <Icon icon={Share2} size={16} />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label={`More for @${p.username}`} title="More" />}>
                <Icon icon={MoreHorizontal} size={20} />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => void relate('mute', !rel.muted)}>
                  {rel.muted ? 'Unmute' : 'Mute'} @{p.username}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => (rel.blockedByMe ? void relate('block', false) : setConfirmBlock(true))}>
                  {rel.blockedByMe ? 'Unblock' : 'Block'} @{p.username}
                </DropdownMenuItem>
                <DropdownMenuItem variant="destructive" onClick={() => setReporting(true)}>
                  Report profile
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        )}
      </div>
      {said && (
        <p className={said.bad ? 'pfx-said pfx-error' : 'pfx-said'} role={said.bad ? 'alert' : 'status'}>
          {said.text}
        </p>
      )}

      {p.bio ? (
        <p className="pfx-bio">{p.bio}</p>
      ) : own ? (
        <button type="button" className="pfx-bio-add" onClick={() => open('edit')}>
          Add a bio: what you're learning, your exam year, your college
        </button>
      ) : null}

      <p className="pfx-people tnum">
        <Icon icon={Users} size={16} />
        {people.map((x, i) => (
          <span key={x.key}>
            {i > 0 && <span aria-hidden="true"> · </span>}
            <Link to={x.to} className="pfx-people-link">
              <strong>{nf(x.n)}</strong> {x.label}
            </Link>
          </span>
        ))}
      </p>

      <ul className="pfx-facts">
        {p.location && (
          <li>
            <Icon icon={MapPin} size={16} /> <span>{p.location}</span>
          </li>
        )}
        {p.website && (
          <li>
            <Icon icon={Link2} size={16} />
            <a href={p.website} className="pfx-link-quiet" target="_blank" rel="noopener noreferrer me">
              {hostOf(p.website)}
            </a>
          </li>
        )}
        {(p.links ?? []).slice(0, 4).map((l) => (
          <li key={l.url}>
            <Icon icon={Link2} size={16} />
            <a href={l.url} className="pfx-link-quiet" target="_blank" rel="noopener noreferrer me">
              {l.label || hostOf(l.url)}
            </a>
          </li>
        ))}
        <li>
          <Icon icon={CalendarDays} size={16} /> <span>Joined {monthYear(p.created_at)}</span>
        </li>
      </ul>

      {lv && (
        <div className="pfx-lvl">
          <p className="pfx-lvl-top">
            <span className="pfx-lvl-name">
              Level {lv.level} · {lv.name}
            </span>
            {toNext != null && <span className="pfx-quiet-inline tnum">{nf(toNext)} XP to go</span>}
          </p>
          {share != null && <Meter value={share * 100} label={`${Math.round(share * 100)}% of the way to level ${lv.level + 1}`} />}
          <p className="pfx-lvl-foot">
            {own && sum?.record?.points != null ? <span className="pfx-quiet-inline tnum">{nf(sum.record.points)} points · </span> : null}
            <LevelsDialog current={lv.level} />
          </p>
        </div>
      )}
    </aside>
  )

  const nav = (
    <nav className="pfx-tabs" aria-label={`Sections of ${name}'s profile`}>
      {tabs.map((t) => (
        <Link key={t.id} to={`?tab=${t.id}`} className="pfx-tab" aria-current={tab === t.id ? 'page' : undefined} replace>
          {t.label}
          {t.count != null && <span className="pfx-tab-count tnum">{nf(t.count)}</span>}
        </Link>
      ))}
    </nav>
  )

  /* ── Sections ────────────────────────────────────────────────────────────── */
  const series = show ? ratingSeries(show) : []
  const rated = st?.contests.rating ?? null
  const judges = (show?.linked ?? []).filter((l) => l.rating != null)
  const topJudge = judges.slice().sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))[0]
  const pins = sum?.pins ?? []

  // Your own profile: what is left to set up, in the order it pays off. Hidden once all are done.
  const steps = own && st
    ? [
        { key: 'bio', done: !!p.bio, text: 'Add a bio', act: 'edit' as const },
        { key: 'solve', done: st.solved > 0, text: 'Solve your first problem', to: '/problems' },
        { key: 'gate', done: st.gate.attempted > 0, text: 'Answer a GATE past question', to: '/gate/pyqs' },
        { key: 'pin', done: pins.length > 0, text: 'Pin work you are proud of', act: 'pins' as const },
      ]
    : []
  const left = steps.filter((s) => !s.done).length
  const setup = left > 0 && (
    <section className="pfx-card pfx-setup" aria-labelledby="pfx-setup-h">
      <div className="pfx-section-head">
        <h2 id="pfx-setup-h" className="pfx-h">
          Set up your profile
        </h2>
        <span className="pfx-quiet-inline tnum">
          {steps.length - left} of {steps.length} done
        </span>
      </div>
      <ol className="pfx-steps">
        {steps.map((s) => {
          const inner = (
            <>
              <span className="pfx-step-mark" aria-hidden="true">
                {s.done && <Icon icon={Check} size={16} />}
              </span>
              <span className="pfx-step-text">{s.text}</span>
              {!s.done && <Icon icon={ChevronRight} size={16} className="pfx-step-go" />}
            </>
          )
          return (
            <li key={s.key} data-done={s.done ? '' : undefined}>
              {s.done ? (
                <span className="pfx-step">
                  {inner}
                  <span className="sr-only"> (done)</span>
                </span>
              ) : s.to ? (
                <Link to={s.to} className="pfx-step">
                  {inner}
                </Link>
              ) : (
                <button type="button" className="pfx-step" onClick={() => s.act && open(s.act)}>
                  {inner}
                </button>
              )}
            </li>
          )
        })}
      </ol>
    </section>
  )

  const stats = st && (
    <section className="pfx-card pfx-stats" aria-label="Key numbers">
      <Stat label="Solved" value={nf(st.solved)} sub={st.attempted > st.solved ? `${nf(st.attempted)} tried` : st.solved ? 'Every one accepted' : 'None yet'}>
        <DifficultySplit d={st.difficulty} />
      </Stat>
      <Stat label="Streak" value={`${nf(st.streak.current)} ${st.streak.current === 1 ? 'day' : 'days'}`} sub={`Best ${nf(st.streak.best)} ${st.streak.best === 1 ? 'day' : 'days'}`}>
        {show?.heatmap && <WeekDots heat={show.heatmap} />}
      </Stat>
      <Stat
        label="Contest rating"
        value={rated != null ? nf(rated) : topJudge ? nf(topJudge.rating!) : '—'}
        sub={
          rated != null
            ? `Best ${nf(st.contests.best ?? rated)} · ${nf(st.contests.rated)} rated`
            : topJudge
              ? `${JUDGE[topJudge.platform] ?? topJudge.platform}${topJudge.max_rating ? ` · best ${nf(topJudge.max_rating)}` : ''}`
              : st.contests.joined
                ? `${nf(st.contests.joined)} joined, none rated yet`
                : 'Unrated'
        }
      >
        {own && rated == null && !topJudge && (
          <Link to="/contests" className="pfx-link">
            Find a contest
          </Link>
        )}
      </Stat>
      <Stat
        label="GATE accuracy"
        value={st.gate.accuracy != null ? `${st.gate.accuracy}%` : '—'}
        sub={st.gate.attempted ? `${nf(st.gate.correct)} of ${nf(st.gate.attempted)} right${st.gate.tests ? ` · ${nf(st.gate.tests)} tests` : ''}` : 'No answers yet'}
      >
        {st.gate.accuracy != null && <Meter value={st.gate.accuracy} label={`${st.gate.accuracy}% right`} />}
      </Stat>
    </section>
  )

  const subjects = show?.subjects ?? []
  const strengths = (subjects.length > 0 || own) && (
    <section className="pfx-card" aria-labelledby="pfx-sub-h">
      <h2 id="pfx-sub-h" className="pfx-h">
        Subjects
      </h2>
      {subjects.length ? (
        <Bars
          label="Mastery by subject"
          rows={subjects.slice(0, 8).map((s) => ({ key: s.id, name: s.name, value: s.progress, max: 100, text: `${s.tier} · ${s.progress}%`, href: `/courses/${encodeURIComponent(s.id)}` }))}
        />
      ) : (
        <p className="pfx-quiet">
          Finish a lesson or answer GATE questions and your subjects show here.{' '}
          <Link to="/courses" className="pfx-link">
            Open Courses
          </Link>
        </p>
      )}
    </section>
  )

  const topics = show?.topics ?? []
  const langs = (show?.languages ?? []).filter((l) => l.accepted > 0)
  const skills = (topics.length > 0 || langs.length > 0) && (
    <section className="pfx-card" aria-labelledby="pfx-skill-h">
      <h2 id="pfx-skill-h" className="pfx-h">
        Topics
      </h2>
      {topics.length > 0 && (
        <Bars label="Problems solved by topic" rows={topics.slice(0, 6).map((t) => ({ key: t.topic, name: t.topic, value: t.solved, max: topics[0]!.solved, text: nf(t.solved) }))} />
      )}
      {langs.length > 0 && (
        <>
          <h3 className="pfx-h3">Languages</h3>
          <Bars label="Accepted runs by language" rows={langs.map((l) => ({ key: l.language, name: l.language, value: l.accepted, max: langs[0]!.accepted, text: `${nf(l.accepted)} accepted` }))} />
        </>
      )}
    </section>
  )

  const pinned = pins.length > 0 && (
    <section className="pfx-section" aria-labelledby="pfx-pin-h">
      <div className="pfx-section-head">
        <h2 id="pfx-pin-h" className="pfx-h">
          Pinned
        </h2>
        {own && (
          <button type="button" className="pfx-link" onClick={() => open('pins')}>
            Change pins
          </button>
        )}
      </div>
      <ul className="pfx-pins">
        {pins.map((x) => (
          <li key={`${x.type}:${x.id}`} className="pfx-card pfx-pin">
            <span className="pfx-pin-kind">{PIN_KIND[x.type] ?? x.type}</span>
            <Link to={PIN_HREF[x.type]?.(x.id) ?? '/'} className="pfx-pin-link">
              {x.title}
            </Link>
            {x.detail && <span className="pfx-quiet">{JUDGE[x.detail] ?? x.detail}</span>}
          </li>
        ))}
      </ul>
    </section>
  )

  const earned = sum?.milestones?.latest ?? []
  const badgeList = (list: typeof earned, wide = false) => (
    <ul className={wide ? 'pfx-badges pfx-badges-wide' : 'pfx-badges'}>
      {list.map((m) => (
        <li key={m.id} className="pfx-badge">
          <span className="pfx-badge-mark" aria-hidden="true">
            <Icon icon={Award} size={16} />
          </span>
          <span className="pfx-badge-text">
            <span className="pfx-badge-name">{m.name}</span>
            {m.earnedAt && <span className="pfx-quiet tnum">{dayText(m.earnedAt.slice(0, 10))}</span>}
          </span>
        </li>
      ))}
    </ul>
  )
  const badges = earned.length > 0 && (
    <section className="pfx-card" aria-labelledby="pfx-badge-h">
      <div className="pfx-section-head">
        <h2 id="pfx-badge-h" className="pfx-h">
          Badges
        </h2>
        <Link to="?tab=milestones" className="pfx-link" replace>
          All {nf(sum!.milestones!.earned)}
        </Link>
      </div>
      {badgeList(earned.slice(0, 5))}
    </section>
  )

  const timeline = show?.timeline ?? []
  const recent = (limit: number) => (
    <section className="pfx-card" aria-labelledby="pfx-recent-h">
      <h2 id="pfx-recent-h" className="pfx-h">
        Recent activity
      </h2>
      {timeline.length ? (
        <ol className="pfx-timeline">
          {timeline.slice(0, limit).map((t, i) => (
            <li key={`${t.kind}-${t.at}-${i}`} className="pfx-tl-row">
              <span className="pfx-tl-kind" data-kind={t.kind}>
                {WHEN_KIND[t.kind] ?? 'Did'}
              </span>
              <span className="pfx-tl-title">
                {t.link ? (
                  <Link to={t.link} className="pfx-link-quiet">
                    {t.title}
                  </Link>
                ) : (
                  t.title
                )}
                {t.meta && <span className="pfx-quiet-inline"> · {t.meta.replace(/^(codeforces|atcoder|leetcode|codechef|dmoj)\b/, (m) => JUDGE[m] ?? m)}</span>}
              </span>
              <time className="pfx-quiet-inline tnum" dateTime={new Date(t.at).toISOString()}>
                {ago(t.at)}
              </time>
            </li>
          ))}
        </ol>
      ) : (
        <p className="pfx-quiet">{own ? 'Nothing yet. Your solves, answers and posts show here.' : 'Nothing yet.'}</p>
      )}
    </section>
  )

  const heat = show?.heatmap && (
    <section className="pfx-card" aria-labelledby="pfx-heat-h">
      <h2 id="pfx-heat-h" className="pfx-h">
        Activity
      </h2>
      <YearHeatmap heat={show.heatmap} small={phone} />
    </section>
  )

  const linked = (show?.linked ?? []).length > 0 && (
    <section className="pfx-card" aria-labelledby="pfx-judge-h">
      <h2 id="pfx-judge-h" className="pfx-h">
        On other judges
      </h2>
      <ul className="pfx-judges">
        {show!.linked!.map((l) => (
          <li key={l.platform} className="pfx-judge">
            <span className="pfx-judge-name">{JUDGE[l.platform] ?? l.platform}</span>
            <span className="pfx-quiet">{l.handle}</span>
            <span className="pfx-judge-num tnum">
              {l.rating != null ? `${nf(l.rating)}${l.max_rating ? ` · best ${nf(l.max_rating)}` : ''}` : l.solved != null ? `${nf(l.solved)} solved` : ''}
              {l.rank ? ` · ${l.rank}` : ''}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
  // The rating graph only when there is a rating to draw; the stat above already says "Unrated".
  const rating = series.length > 0 && <RatingGraph series={series} own={own} />

  let body
  if (!full)
    body = (
      <div className="pfx-card">
        <p className="pfx-quiet">{blocked ? 'You can’t see this profile.' : 'This profile is private. Only the name and bio show.'}</p>
      </div>
    )
  else if (tab === 'posts') body = <UserPostsInk username={p.username} name={own ? 'you' : name} own={own} />
  else if (tab === 'milestones')
    body = (
      <section className="pfx-card" aria-labelledby="pfx-ms-h">
        <h2 id="pfx-ms-h" className="pfx-h">
          Badges earned
        </h2>
        {earned.length ? badgeList(earned, true) : <p className="pfx-quiet">No badges yet.</p>}
        {own && (
          <p className="pfx-more">
            <Link to="/milestones" className="pfx-link">
              See every milestone and what's next
            </Link>
          </p>
        )}
      </section>
    )
  else if (tab === 'activity')
    body = (
      <div className="pfx-stack">
        {heat}
        {rating}
        {recent(30)}
        {linked}
      </div>
    )
  else
    body = (
      <div className="pfx-stack">
        {setup}
        {stats}
        {pinned}
        {heat}
        {rating}
        <div className="pfx-pair">
          {recent(phone ? 5 : 8)}
          {(strengths || skills || badges || linked) && (
            <div className="pfx-stack">
              {strengths}
              {skills}
              {badges}
              {linked}
            </div>
          )}
        </div>
      </div>
    )

  return (
    <div className="tpl pfx">
      <div className="pfx-layout">
        {side}
        <div className="pfx-main">
          {nav}
          {body}
        </div>
      </div>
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
            onConfirm={() => relate('block', true)}
          />
        </>
      )}
      {own && sheet === 'pins' && <PinEditor open onClose={close} current={pins} onSaved={() => load()} />}
      <Suspense fallback={null}>
        {sheet === 'edit' && <EditProfileSheet open onClose={close} profile={p} onSaved={() => load()} />}
        {sheet === 'share' && <ShareProfileInk open onClose={close} username={p.username} name={name} photo={photo} />}
      </Suspense>
    </div>
  )
}

/** The member's own posts, newest first, as flat feed rows (GET /api/social/users/:username/posts). */
function UserPostsInk({ username, name, own }: { username: string; name: string; own: boolean }) {
  const list = usePostList((cursor) => api.get<FeedPage>(`/api/social/users/${encodeURIComponent(username)}/posts`, { query: { cursor } }), [username])
  return (
    <section className="fdi pfx-posts" aria-labelledby="pfx-posts-h">
      <div className="fdi-col">
        <h2 id="pfx-posts-h" className="pfx-h">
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

/**
 * The picture beside the name, by the same rule as every Avatar: a photo,
 * else the set avatar the member chose, else their initials on a quiet tile.
 */
function ProfilePicture({ name, username, avatar, photo }: { name: string; username: string; avatar: string | null; photo: string | null }) {
  const [failed, setFailed] = useState(false)
  const chosen = /^set:[a-z]+$/.test(avatar ?? '')
  const id = resolveAvatarId(avatar, username)
  if (photo && !failed)
    return (
      <span className="pfx-avatar">
        <img src={assetUrl(photo)} alt={`${name}'s photo`} onError={() => setFailed(true)} />
      </span>
    )
  if (chosen)
    return (
      <span className="pfx-avatar" data-set="">
        <img src={avatarSetUrl(id)} alt={`${name}'s avatar, ${avatarName(id)}`} decoding="async" draggable={false} />
      </span>
    )
  return (
    <span className="pfx-avatar pfx-initials" role="img" aria-label={name}>
      {initials(name)}
    </span>
  )
}
