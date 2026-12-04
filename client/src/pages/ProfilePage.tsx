import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Ban, CalendarDays, Flag, Link2, Lock, MapPin, MessageSquare, MoreHorizontal, PenLine, QrCode, VolumeX } from 'lucide-react'
import { Avatar, Button, Card, ConfirmDialog, EmptyState, ErrorState, Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger, Modal, RankGlyph, Skeleton, useToast } from '@/components/ui'
import { UserBadges } from '@/components/shared/UserBadges'
import { useAuth } from '@/context/AuthContext'
import { useAgentPageContext } from '@/context/AgentContext'
import { api } from '@/lib/api'
import { cn, formatDate } from '@/lib/utils'
import { ActivityHeatmap } from '@/components/profile/ActivityHeatmap'
import { ACCENTS } from '@/components/profile/covers'
import { BadgeCard, Timeline } from '@/components/profile/Showcase'
import { RankCard } from '@/components/profile/RankCard'
import { Bridge, Colophon, DifficultyMultiples, Folio, LanguageList, RankSeal, Seal, Shelf, TopicBars } from '@/components/profile/Notebook'
import { calendarSentence, usePersonJsonLd } from '@/components/profile/notebook-data'
import { PostCard } from '@/components/social/feed/PostCard'
import { FeedEmpty, PostList, usePostList } from '@/components/social/feed/PostList'
import { FollowButton, UserRow } from '@/components/social/feed/People'
import { ReportDialog } from '@/components/social/feed/ReportDialog'
import { RichText } from '@/components/social/feed/RichText'
import { errorText, useSocialPerms } from '@/components/social/feed/lib'
import type { FeedPage, Post, ProfileResponse, Showcase, SocialUser } from '@/components/social/feed/types'
import { postPath } from '@/components/social/feed/types'
import '@/components/social/feed/social.css'

const EditProfileSheet = lazy(() => import('@/components/profile/EditProfileSheet'))
const ShareProfileDialog = lazy(() => import('@/components/profile/ShareProfileDialog'))

type TabId = 'overview' | 'posts' | 'replies' | 'media' | 'achievements'

export default function ProfilePage() {
  const { user } = useAuth()
  const me = user?.username ?? ''
  const { username: param } = useParams()
  const username = param ?? me
  const isSelf = username.toLowerCase() === me.toLowerCase()
  useAgentPageContext({ label: isSelf ? 'Your profile' : `Profile · ${username}` })
  const { socialOn } = useSocialPerms()

  const [data, setData] = useState<ProfileResponse | null>(null)
  const [show, setShow] = useState<Showcase | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [tab, setTab] = useState<TabId>('overview')
  const [achFilter, setAchFilter] = useState<'all' | 'earned' | 'progress'>('all')
  usePersonJsonLd(data?.profile, !!param && !!data && !data.locked && !show?.locked && !data.relation.blocksMe && data.profile.visibility !== 'followers')

  const load = useCallback(async () => {
    setError(null)
    try {
      const [p, s] = await Promise.all([
        api.get<ProfileResponse>(`/api/profiles/${encodeURIComponent(username)}`),
        api.get<Showcase>(`/api/profiles/${encodeURIComponent(username)}/showcase`).catch(() => ({ locked: true }) as Showcase),
      ])
      setData(p)
      setShow(s)
    } catch (e) {
      setError(errorText(e, 'Profile not found'))
    }
  }, [username])
  useEffect(() => {
    setData(null)
    setShow(null)
    setTab('overview')
    void load()
  }, [load])

  if (error) {
    return (
      <Card className="mx-auto max-w-xl">
        <EmptyState icon="profile" title="This profile doesn't exist" description={error} action={<Link to="/social" className="text-sm text-accent-brand hover:underline">Find people in Community</Link>} />
      </Card>
    )
  }
  if (!data) return <ProfileSkeleton />

  const locked = data.locked || !!show?.locked
  const blocked = data.relation.blocksMe || data.relation.blockedByMe
  const unlockedCount = show?.achievements?.filter((a) => a.unlocked_at).length ?? 0
  const tabs: { id: TabId; label: string; count?: number }[] = [
    { id: 'overview', label: 'Overview' },
    ...(socialOn
      ? ([
          { id: 'posts', label: 'Posts', count: data.profile.counts.posts },
          { id: 'replies', label: 'Replies' },
          { id: 'media', label: 'Media' },
        ] as const)
      : []),
    { id: 'achievements', label: 'Achievements', count: unlockedCount || undefined },
  ]

  const filteredAchievements = (show?.achievements ?? []).filter((a) => {
    if (achFilter === 'earned') return !!a.unlocked_at
    if (achFilter === 'progress') return !a.unlocked_at
    return true
  })

  return (
    <div className="pf-shell mx-auto max-w-7xl">
      <aside className="pf-sidebar" aria-label="Profile identity and rank">
        <ProfileIdentityCard data={data} stats={show?.stats} days={show?.heatmap} isSelf={isSelf} onChanged={load} />
        {!blocked && !locked && show?.stats && <RankCard s={show.stats} />}
        {!blocked && !locked && <Bridge linked={show?.linked ?? []} isSelf={isSelf} />}
      </aside>

      <div className="pf-workspace">
        {blocked ? (
          <Card>
            <EmptyState
              icon="shield"
              title={data.relation.blockedByMe ? `You blocked @${data.profile.username}` : 'This profile is unavailable'}
              description={data.relation.blockedByMe ? 'Unblock them from the ⋯ menu to see their posts again.' : "You can't view this account's posts."}
            />
          </Card>
        ) : locked ? (
          <Card>
            <EmptyState icon="lock" title="These posts are protected" description={`Only approved followers can see @${data.profile.username}'s posts and stats. Send a follow request to ask.`} />
          </Card>
        ) : (
          <>
            <div role="tablist" aria-label="Profile sections" className="pf-tabs sticky top-14 z-20">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={tab === t.id}
                  onClick={() => setTab(t.id)}
                  className={cn('pf-tab', tab === t.id && 'is-active')}
                >
                  <span>{t.label}</span>
                  {t.count != null && <span className="pf-tab-badge">{t.count}</span>}
                </button>
              ))}
            </div>
            <AnimatePresence mode="wait">
              <motion.div key={tab} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.14 }}>
                {tab === 'overview' && show && <Overview show={show} onAll={() => setTab('achievements')} />}
                {(tab === 'posts' || tab === 'media') && <UserPosts username={data.profile.username} tab={tab} pinned={show?.pinned} />}
                {tab === 'replies' && <UserReplies username={data.profile.username} />}
                {tab === 'achievements' && show?.achievements && (
                  <Folio kicker="Milestones" title={`${unlockedCount} of ${show.achievements.length} unlocked`}>
                    <div className="pf-filter-row" role="group" aria-label="Filter achievements">
                      {(
                        [
                          ['all', `All (${show.achievements.length})`],
                          ['earned', `Unlocked (${unlockedCount})`],
                          ['progress', `In Progress (${show.achievements.length - unlockedCount})`],
                        ] as const
                      ).map(([id, label]) => (
                        <button key={id} type="button" className={cn('pf-filter-btn', achFilter === id && 'is-on')} onClick={() => setAchFilter(id)}>
                          {label}
                        </button>
                      ))}
                    </div>
                    <div className="pf-milestones">
                      {filteredAchievements.map((a) => (
                        <Seal key={a.id} a={a} />
                      ))}
                    </div>
                  </Folio>
                )}
              </motion.div>
            </AnimatePresence>
          </>
        )}
      </div>
    </div>
  )
}

function ProfileSkeleton() {
  return (
    <div className="pf-shell mx-auto max-w-7xl" aria-busy="true" aria-label="Loading profile">
      <div className="space-y-4">
        <Skeleton className="h-80 w-full rounded-xl" />
        <Skeleton className="h-44 w-full rounded-xl" />
      </div>
      <div className="space-y-4">
        <Skeleton className="h-11 w-full rounded-lg" />
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-48 w-full rounded-xl" />
      </div>
    </div>
  )
}

function ProfileIdentityCard({
  data,
  stats,
  days,
  isSelf,
  onChanged,
}: {
  data: ProfileResponse
  stats?: Showcase['stats']
  days?: Showcase['heatmap']
  isSelf: boolean
  onChanged: () => void
}) {
  const { profile: p, relation } = data
  const toast = useToast()
  const navigate = useNavigate()
  const { socialOn } = useSocialPerms()
  const [params, setParams] = useSearchParams()
  const [editing, setEditingState] = useState(() => isSelf && params.get('edit') === '1')
  const setEditing = (open: boolean) => {
    setEditingState(open)
    if (!open && params.has('edit')) {
      const next = new URLSearchParams(params)
      next.delete('edit')
      setParams(next, { replace: true })
    }
  }
  const [sharing, setSharing] = useState(false)
  const [people, setPeople] = useState<null | 'followers' | 'following'>(null)
  const [reporting, setReporting] = useState(false)
  const [confirmBlock, setConfirmBlock] = useState(false)
  const name = p.display_name || p.username
  const accent = ACCENTS[p.accent]?.color ?? ACCENTS.brand.color
  const uploadedCover = p.cover?.startsWith('/uploads/') ? p.cover : null

  const relate = async (kind: 'mute' | 'block', on: boolean) => {
    try {
      if (on) await api.put(`/api/social/${kind}/${encodeURIComponent(p.username)}`)
      else await api.delete(`/api/social/${kind}/${encodeURIComponent(p.username)}`)
      toast.success(`${on ? (kind === 'mute' ? 'Muted' : 'Blocked') : kind === 'mute' ? 'Unmuted' : 'Unblocked'} @${p.username}`)
      onChanged()
    } catch (e) {
      toast.error('Something went wrong', errorText(e))
    }
    setConfirmBlock(false)
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="pf-id-card"
      aria-label={`${name}'s profile`}
    >
      <div
        className="pf-id-banner"
        style={
          uploadedCover
            ? { backgroundImage: `url(${uploadedCover})`, backgroundSize: 'cover', backgroundPosition: 'center' }
            : {
                backgroundImage: `radial-gradient(ellipse 75% 110% at 15% 0%, color-mix(in oklab, ${accent} 18%, transparent), transparent 65%), radial-gradient(circle at 1px 1px, color-mix(in oklab, var(--color-text-muted) 20%, transparent) 1px, transparent 0)`,
                backgroundSize: '100% 100%, 16px 16px',
              }
        }
      />
      <div className="pf-id-body">
        <div className="pf-id-avatar-row">
          <div className="pf-id-avatar-frame">
            <Avatar seed={p.username} avatar={p.avatar} src={p.avatar_url} name={name} size="3xl" ring={false} className="[&_img]:size-[76px] [&_img]:rounded-[9px]" online={p.status === 'online'} />
            {stats && <RankGlyph level={stats.level.level} size={24} className="absolute -right-1.5 -bottom-1.5" />}
          </div>
          <span className="pf-status-pill">
            <span className={cn('pf-status-dot', p.status === 'online' && 'is-online')} aria-hidden="true" />
            {p.status === 'online' ? 'Online' : 'Offline'}
          </span>
        </div>

        <div className="mt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <h1 className="font-display text-lg font-semibold tracking-tight text-text-primary">{name}</h1>
            <UserBadges username={p.username} role={p.role} verified={p.verified} variant="full" />
            {p.team_title && <span className="pf-team">{p.team_title}</span>}
          </div>
          <p className="mt-0.5 flex flex-wrap items-center gap-1.5 font-mono text-xs text-text-muted">
            <span>@{p.username}</span>
            {p.pronouns && <span className="font-sans">· {p.pronouns}</span>}
            {relation.followsMe && <span className="rounded border border-border bg-bg-surface-2 px-1.5 py-0.5 font-sans text-[10.5px] font-medium text-text-secondary">Follows you</span>}
            {p.visibility === 'followers' && (
              <span className="inline-flex items-center gap-1 font-sans text-xs">
                <Lock className="size-3" /> Private
              </span>
            )}
          </p>
          {stats && (
            <div className="mt-2.5">
              <RankSeal level={stats.level.level} name={stats.level.name} />
            </div>
          )}
        </div>

        {p.bio ? (
          <RichText text={p.bio} className="mt-3 space-y-1 text-[13.5px] leading-relaxed text-text-secondary" />
        ) : (
          isSelf && (
            <button type="button" onClick={() => setEditing(true)} className="mt-3 cursor-pointer text-xs text-text-muted hover:text-text-primary hover:underline">
              + Add a bio — share what you are building or studying
            </button>
          )
        )}

        <div className="mt-3.5 grid gap-1.5 text-[12.5px] text-text-secondary">
          {p.location && (
            <span className="inline-flex items-center gap-2">
              <MapPin className="size-3.5 shrink-0 text-text-muted" /> {p.location}
            </span>
          )}
          {p.website && (
            <a href={p.website} target="_blank" rel="noopener noreferrer nofollow ugc" className="inline-flex items-center gap-2 truncate hover:underline" style={{ color: accent }}>
              <Link2 className="size-3.5 shrink-0" /> {p.website.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}
            </a>
          )}
          {p.links.map((l) => (
            <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer nofollow ugc" className="inline-flex items-center gap-2 truncate hover:underline" style={{ color: accent }}>
              <Link2 className="size-3.5 shrink-0" /> {l.label || l.url.replace(/^https?:\/\//, '')}
            </a>
          ))}
          <span className="inline-flex items-center gap-2 text-text-muted">
            <CalendarDays className="size-3.5 shrink-0" /> Joined {formatDate(p.created_at)}
          </span>
        </div>

        <div className="pf-stat-strip">
          {socialOn ? (
            <>
              <button type="button" className="pf-stat-cell" onClick={() => setPeople('following')} disabled={data.locked}>
                <span className="pf-stat-num">{p.counts.following}</span>
                <span className="pf-stat-lbl">Following</span>
              </button>
              <button type="button" className="pf-stat-cell" onClick={() => setPeople('followers')} disabled={data.locked}>
                <span className="pf-stat-num">{p.counts.followers}</span>
                <span className="pf-stat-lbl">Followers</span>
              </button>
              <div className="pf-stat-cell">
                <span className="pf-stat-num">{p.counts.friends}</span>
                <span className="pf-stat-lbl">Friends</span>
              </div>
            </>
          ) : (
            <div className="pf-stat-cell col-span-3">
              <span className="pf-stat-num">{p.counts.friends}</span>
              <span className="pf-stat-lbl">Friends</span>
            </div>
          )}
        </div>

        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          {isSelf ? (
            <>
              <Button size="sm" className="flex-1 rounded-md" onClick={() => setEditing(true)}>
                <PenLine /> Edit profile
              </Button>
              <Button variant="subtle" size="sm" className="rounded-md" onClick={() => setSharing(true)}>
                <QrCode /> Share
              </Button>
            </>
          ) : (
            <>
              {socialOn && !relation.blockedByMe && !relation.blocksMe && <FollowButton username={p.username} state={relation.following} onChange={onChanged} size="md" />}
              {!relation.blockedByMe && !relation.blocksMe && (
                <Button variant="subtle" size="sm" className="flex-1 rounded-md" onClick={() => navigate(`/social?tab=messages&peer=${encodeURIComponent(p.username)}`)}>
                  <MessageSquare /> Message
                </Button>
              )}
              <Button variant="subtle" size="icon-sm" className="rounded-md" aria-label="Share profile" onClick={() => setSharing(true)}>
                <QrCode />
              </Button>
              <Menu>
                <MenuTrigger asChild>
                  <Button variant="subtle" size="icon-sm" className="rounded-md" aria-label="More options">
                    <MoreHorizontal />
                  </Button>
                </MenuTrigger>
                <MenuContent>
                  <MenuItem icon={<Link2 />} onSelect={() => void navigator.clipboard?.writeText(`${window.location.origin}/u/${p.username}`).then(() => toast.success('Link copied'))}>
                    Copy profile link
                  </MenuItem>
                  <MenuSeparator />
                  <MenuItem icon={<VolumeX />} onSelect={() => void relate('mute', !relation.muted)}>
                    {relation.muted ? 'Unmute' : 'Mute'} @{p.username}
                  </MenuItem>
                  <MenuItem icon={<Ban />} onSelect={() => (relation.blockedByMe ? void relate('block', false) : setConfirmBlock(true))}>
                    {relation.blockedByMe ? 'Unblock' : 'Block'} @{p.username}
                  </MenuItem>
                  <MenuItem icon={<Flag />} danger onSelect={() => setReporting(true)}>
                    Report profile
                  </MenuItem>
                </MenuContent>
              </Menu>
            </>
          )}
        </div>
      </div>

      <Suspense fallback={null}>
        {editing && <EditProfileSheet open={editing} onClose={() => setEditing(false)} profile={p} onSaved={onChanged} />}
        {sharing && <ShareProfileDialog open={sharing} onClose={() => setSharing(false)} profile={p} stats={stats} days={days} />}
      </Suspense>
      <PeopleModal username={p.username} list={people} onClose={() => setPeople(null)} />
      <ReportDialog open={reporting} onClose={() => setReporting(false)} contentType="profile" contentId={p.username} targetUser={p.username} />
      <ConfirmDialog
        open={confirmBlock}
        onClose={() => setConfirmBlock(false)}
        onConfirm={() => void relate('block', true)}
        title={`Block @${p.username}?`}
        message="They won't be able to see your posts, follow you or interact with you. Any follows between you are removed."
        confirmLabel="Block"
        danger
      />
    </motion.section>
  )
}

function PeopleModal({ username, list, onClose }: { username: string; list: null | 'followers' | 'following'; onClose: () => void }) {
  const [users, setUsers] = useState<(SocialUser & { i_follow?: boolean; bio?: string })[] | null>(null)
  const { me } = useSocialPerms()
  useEffect(() => {
    if (!list) return
    setUsers(null)
    api
      .get<{ users: (SocialUser & { i_follow?: boolean; bio?: string })[] }>(`/api/social/users/${encodeURIComponent(username)}/${list}`)
      .then((r) => setUsers(r.users))
      .catch(() => setUsers([]))
  }, [username, list])
  return (
    <Modal open={!!list} onClose={onClose} title={list === 'followers' ? 'Followers' : 'Following'} size="sm">
      {!users ? (
        <div className="space-y-2">
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
        </div>
      ) : !users.length ? (
        <p className="py-6 text-center text-sm text-text-muted">{list === 'followers' ? 'No followers yet.' : 'Not following anyone yet.'}</p>
      ) : (
        <div className="-mx-2">
          {users.map((u) => (
            <UserRow key={u.username} u={u} sub={u.bio || `@${u.username}`} right={u.username !== me ? <FollowButton username={u.username} state={u.i_follow ? 'accepted' : null} /> : undefined} />
          ))}
        </div>
      )}
    </Modal>
  )
}

const TIMELINE_SHOWN = 8

function Overview({ show, onAll }: { show: Showcase; onAll: () => void }) {
  const s = show.stats
  const [pinned, setPinned] = useState(show.pinned ?? [])
  useEffect(() => setPinned(show.pinned ?? []), [show.pinned])
  const [today] = useState(() => {
    const d = new Date()
    d.setUTCHours(0, 0, 0, 0)
    return d
  })
  const sentence = calendarSentence(show.heatmap, s?.streak.best ?? 0)
  const [allActivity, setAllActivity] = useState(false)

  return (
    <div className="space-y-4">
      {pinned.length > 0 && (
        <section aria-label="Pinned" className="space-y-3">
          {pinned.map((p, i) =>
            p.type === 'post' ? (
              <PostCard
                key={`p${p.post.id}`}
                post={p.post}
                pinned
                onChange={(np: Post) => setPinned((cur) => cur.map((x, j) => (j === i ? { type: 'post', post: np } : x)))}
                onRemove={() => setPinned((cur) => cur.filter((_, j) => j !== i))}
              />
            ) : (
              <div key={`a${p.achievement.id}`} className="pf-panel flex items-center gap-4">
                <div className="w-28 shrink-0">
                  <BadgeCard a={p.achievement} compact />
                </div>
                <div>
                  <p className="pf-panel-kicker">Pinned Milestone</p>
                  <p className="mt-0.5 font-display text-base font-semibold tracking-tight text-text-primary">{p.achievement.title}</p>
                  <p className="mt-0.5 text-sm text-text-secondary">{p.achievement.description}</p>
                </div>
              </div>
            ),
          )}
        </section>
      )}

      {s && <Colophon s={s} days={show.heatmap} today={today} />}

      {show.heatmap && (
        <Folio kicker="Consistency" title="Practice Heatmap">
          <ActivityHeatmap days={show.heatmap} />
          <p className="pf-calendar-line">{sentence ?? 'Every day you solve a problem or answer a GATE question fills a square.'}</p>
        </Folio>
      )}

      <div className="pf-bento-row">
        {s && (
          <Folio kicker="Distribution" title="Problems by Difficulty">
            <DifficultyMultiples d={s.difficulty} />
          </Folio>
        )}
        <Folio kicker="Stack" title="Languages">
          <LanguageList langs={show.languages ?? []} />
        </Folio>
      </div>

      <div className="pf-bento-row">
        <Folio kicker="Mastery" title="Top Topics">
          <TopicBars topics={show.topics ?? []} />
        </Folio>
        <Shelf achievements={show.achievements ?? []} onAll={onAll} />
      </div>

      <Folio
        kicker="Activity"
        title="Recent Timeline"
        action={
          (show.timeline?.length ?? 0) > TIMELINE_SHOWN ? (
            <button type="button" className="pf-panel-action" onClick={() => setAllActivity((v) => !v)} aria-expanded={allActivity}>
              {allActivity ? 'Show fewer' : `Show all ${show.timeline!.length}`}
            </button>
          ) : undefined
        }
      >
        <Timeline items={allActivity ? (show.timeline ?? []) : (show.timeline ?? []).slice(0, TIMELINE_SHOWN)} />
      </Folio>
    </div>
  )
}

function UserPosts({ username, tab, pinned }: { username: string; tab: 'posts' | 'media'; pinned?: Showcase['pinned'] }) {
  const list = usePostList((cursor) => api.get<FeedPage>(`/api/social/users/${encodeURIComponent(username)}/posts`, { query: { tab, cursor } }), [username, tab])
  const pinnedIds = new Set((pinned ?? []).flatMap((p) => (p.type === 'post' ? [p.post.id] : [])))
  return (
    <PostList
      list={list}
      pinnedIds={pinnedIds}
      empty={<FeedEmpty title={tab === 'media' ? 'No media yet' : 'No posts yet'} description={tab === 'media' ? 'Images and code snippets show up here.' : 'When they post, it shows up here.'} />}
    />
  )
}

interface ReplyRow {
  id: number
  post_id: number
  body: string
  created_at: number
  post_body: string
  post_author: string
  like_count: number
}
function UserReplies({ username }: { username: string }) {
  const [rows, setRows] = useState<ReplyRow[] | null>(null)
  const [err, setErr] = useState<string | null>(null)
  useEffect(() => {
    api
      .get<{ replies: ReplyRow[] }>(`/api/social/users/${encodeURIComponent(username)}/posts`, { query: { tab: 'replies' } })
      .then((r) => setRows(r.replies ?? []))
      .catch((e) => setErr(errorText(e)))
  }, [username])
  if (err) return <ErrorState message={err} />
  if (!rows) return <Skeleton className="h-24 w-full rounded-xl" />
  if (!rows.length) return <Card><FeedEmpty title="No replies yet" description="Comments on posts show up here." /></Card>
  return (
    <ul className="space-y-3">
      {rows.map((r) => (
        <li key={r.id}>
          <Link to={postPath(r.post_id)} className="pf-panel block transition-colors hover:border-border-strong">
            <p className="line-clamp-2 border-l-2 border-border pl-3 text-xs text-text-muted">
              Replying to @{r.post_author}: {r.post_body}
            </p>
            <RichText text={r.body} className="mt-2 space-y-1 text-sm text-text-primary" />
          </Link>
        </li>
      ))}
    </ul>
  )
}
