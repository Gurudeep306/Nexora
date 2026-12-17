import { useInk } from '@/lib/ink'
import ProfileInk from './ink/ProfileInk'
import { lazy, Suspense, useCallback, useEffect, useState, type CSSProperties } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Ban, CalendarDays, Flag, Link2, Lock, MapPin, MessageSquare, MoreHorizontal, PenLine, QrCode, VolumeX } from 'lucide-react'
import { Avatar, Button, Card, ConfirmDialog, EmptyState, ErrorState, Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger, Modal, Skeleton, useToast } from '@/components/ui'
import { UserBadges } from '@/components/shared/UserBadges'
import { useAuth } from '@/context/AuthContext'
import { useAgentPageContext } from '@/context/AgentContext'
import { api } from '@/lib/api'
import { cn, formatDate } from '@/lib/utils'
import { ActivityHeatmap } from '@/components/profile/ActivityHeatmap'
import { ACCENTS, CoverArt, coverId } from '@/components/profile/covers'
import { BadgeCard, Timeline } from '@/components/profile/Showcase'
import { RankCard } from '@/components/profile/RankCard'
import { LearningCard } from '@/components/profile/LearningCard'
import { Bridge, Colophon, DifficultyMultiples, Folio, LanguageList, Seal, Shelf, TopicBars } from '@/components/profile/Notebook'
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
import '@/components/profile/notebook.css'
import { FeatureFx } from '@/components/effects/FeatureFx'

const EditProfileSheet = lazy(() => import('@/components/profile/EditProfileSheet'))
const ShareProfileDialog = lazy(() => import('@/components/profile/ShareProfileDialog'))

type TabId = 'overview' | 'posts' | 'replies' | 'media' | 'achievements'

/** Nexora Ink (04 §4.3) or today's look, by the site switch. */
export default function ProfilePage() {
  return useInk() ? <ProfileInk /> : <ProfileOld />
}

function ProfileOld() {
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
  const totalAch = show?.achievements?.length ?? 0
  const achPct = totalAch ? Math.round((unlockedCount / totalAch) * 100) : 0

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

  const showRankHero = !blocked && !locked && !!show?.stats

  return (
    <div className="pf-page">
      <div className={cn(showRankHero && 'pf-hero-grid')}>
        <ProfileHeroCard data={data} stats={show?.stats} days={show?.heatmap} isSelf={isSelf} onChanged={load} />
        {showRankHero && show?.stats && <RankCard s={show.stats} />}
      </div>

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
          <div className="pf-tabs-wrap">
            <div role="tablist" aria-label="Profile sections" className="pf-tabs">
              {tabs.map((t) => {
                const active = tab === t.id
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setTab(t.id)}
                    className={cn('pf-tab', active && 'is-active')}
                  >
                    {active && (
                      <motion.span
                        layoutId="pf-active-tab"
                        className="pf-tab-bg"
                        transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                      />
                    )}
                    <span>{t.label}</span>
                    {t.count != null && <span className="pf-tab-badge">{t.count}</span>}
                  </button>
                )
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div key={tab} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.14 }}>
              {tab === 'overview' && show && <Overview show={show} isSelf={isSelf} onAll={() => setTab('achievements')} />}
              {(tab === 'posts' || tab === 'media') && (
                <div className="mx-auto max-w-3xl">
                  <UserPosts username={data.profile.username} tab={tab} pinned={show?.pinned} />
                </div>
              )}
              {tab === 'replies' && (
                <div className="mx-auto max-w-3xl">
                  <UserReplies username={data.profile.username} />
                </div>
              )}
              {tab === 'achievements' && show?.achievements && (
                <section className="pf-panel" aria-label="Achievements">
                  <div className="pf-ach-header">
                    <div className="min-w-[14rem] flex-1">
                      <p className="pf-kicker">Milestone Progression</p>
                      <h2 className="pf-panel-title">
                        {unlockedCount} of {totalAch} unlocked · {achPct}%
                      </h2>
                      <div className="mt-2 h-1.5 w-full max-w-sm overflow-hidden rounded-full bg-bg-surface-2">
                        <div className="h-full rounded-full bg-accent-brand" style={{ width: `${achPct}%` }} />
                      </div>
                    </div>
                    <div className="pf-filter-row" role="group" aria-label="Filter achievements">
                      {(
                        [
                          ['all', `All (${totalAch})`],
                          ['earned', `Unlocked (${unlockedCount})`],
                          ['progress', `In Progress (${totalAch - unlockedCount})`],
                        ] as const
                      ).map(([id, label]) => (
                        <button key={id} type="button" className={cn('pf-filter-btn', achFilter === id && 'is-on')} onClick={() => setAchFilter(id)}>
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="pf-milestones">
                    {filteredAchievements.map((a) => (
                      <Seal key={a.id} a={a} />
                    ))}
                  </div>
                </section>
              )}
            </motion.div>
          </AnimatePresence>
        </>
      )}
    </div>
  )
}

function ProfileSkeleton() {
  return (
    <div className="pf-page" aria-busy="true" aria-label="Loading profile">
      <div className="pf-hero-grid">
        <Skeleton className="h-72 w-full rounded-[14px]" />
        <Skeleton className="h-72 w-full rounded-[14px]" />
      </div>
      <Skeleton className="h-11 w-96 rounded-[10px]" />
      <div className="pf-kpi-grid">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-32 rounded-[14px]" />
        ))}
      </div>
      <div className="pf-bento-12">
        <Skeleton className="pf-span-8 h-52 rounded-[14px]" />
        <Skeleton className="pf-span-4 h-52 rounded-[14px]" />
      </div>
    </div>
  )
}

function ProfileHeroCard({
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
  const showCover = !!p.cover && (p.cover.startsWith('/uploads/') || coverId(p.cover) !== 'plain')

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

  const onSpot = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      onPointerMove={onSpot}
      style={{ '--pf-accent': accent } as CSSProperties}
      className="pf-hero-card pf-spotlight has-sprinkles overflow-hidden"
      aria-label={`${name}'s profile`}
    >
      <FeatureFx meteors={3} />
      <div>
        <div className="pf-banner">
          {/* The cover chosen in Edit profile: a drawn scene or an uploaded
              image (CoverArt draws both, the same as the editor's preview). */}
          {showCover && <CoverArt cover={p.cover!} seed={p.username} accent={p.accent} className="!absolute inset-0" />}
          <div className="pf-banner-scrim" />
        </div>

        <div className="pf-hero-body">
          <div className="pf-hero-top">
            <div className="pf-avatar-frame">
              <Avatar seed={p.username} avatar={p.avatar} src={p.avatar_url} name={name} size="3xl" ring={false} className="pf-avatar" />
            </div>
            <div className="pf-hero-actions">
              <span className="pf-status-pill">
                <span className={cn('pf-status-dot', p.status === 'online' && 'is-online')} aria-hidden="true" />
                {p.status === 'online' ? 'Online' : 'Offline'}
              </span>
              {isSelf ? (
                <>
                  <Button variant="subtle" size="sm" className="rounded-md" onClick={() => setSharing(true)}>
                    <QrCode /> Share
                  </Button>
                  <Button size="sm" className="rounded-md" onClick={() => setEditing(true)}>
                    <PenLine /> Edit profile
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="subtle" size="icon-sm" className="rounded-md" aria-label="Share profile" onClick={() => setSharing(true)}>
                    <QrCode />
                  </Button>
                  {!relation.blockedByMe && !relation.blocksMe && (
                    <Button variant="subtle" size="sm" className="rounded-md" onClick={() => navigate(`/social?tab=messages&peer=${encodeURIComponent(p.username)}`)}>
                      <MessageSquare /> Message
                    </Button>
                  )}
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
                  {socialOn && !relation.blockedByMe && !relation.blocksMe && <FollowButton username={p.username} state={relation.following} onChange={onChanged} size="md" />}
                </>
              )}
            </div>
          </div>

          <div className="mt-4">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="pf-display-name">{name}</h1>
              <UserBadges username={p.username} role={p.role} verified={p.verified} variant="full" />
              {p.team_title && <span className="pf-team">{p.team_title}</span>}
            </div>
            <p className="mt-1 flex flex-wrap items-center gap-2 font-mono text-xs text-text-muted">
              <span>@{p.username}</span>
              {p.pronouns && <span className="font-sans">· {p.pronouns}</span>}
              {relation.followsMe && <span className="rounded ui-solid bg-bg-surface-2 px-1.5 py-0.5 font-sans text-[10.5px] font-medium text-text-secondary">Follows you</span>}
              {p.visibility === 'followers' && (
                <span className="inline-flex items-center gap-1 font-sans text-xs">
                  <Lock className="size-3" /> Private
                </span>
              )}
            </p>

            {p.bio ? (
              <RichText text={p.bio} className="mt-3 max-w-2xl space-y-1 text-[14px] leading-relaxed text-text-secondary" />
            ) : (
              isSelf && (
                <button type="button" onClick={() => setEditing(true)} className="mt-3 cursor-pointer text-xs text-text-muted hover:text-text-primary hover:underline">
                  + Add a bio — tell people what you are building or studying
                </button>
              )
            )}

            <div className="pf-meta-row">
              {p.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-3.5 text-text-muted" /> {p.location}
                </span>
              )}
              {p.website && (
                <a href={p.website} target="_blank" rel="noopener noreferrer nofollow ugc" className="pf-meta-link">
                  <Link2 className="size-3.5" /> {p.website.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}
                </a>
              )}
              {p.links.map((l) => (
                <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer nofollow ugc" className="pf-meta-link">
                  <Link2 className="size-3.5" /> {l.label || l.url.replace(/^https?:\/\//, '')}
                </a>
              ))}
              <span className="inline-flex items-center gap-1.5 text-text-muted">
                <CalendarDays className="size-3.5" /> Joined {formatDate(p.created_at)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="pf-hero-strip">
        {socialOn && (
          <>
            <button type="button" className="pf-strip-cell" onClick={() => setPeople('following')} disabled={data.locked}>
              <strong>{p.counts.following}</strong> Following
            </button>
            <button type="button" className="pf-strip-cell" onClick={() => setPeople('followers')} disabled={data.locked}>
              <strong>{p.counts.followers}</strong> {p.counts.followers === 1 ? 'Follower' : 'Followers'}
            </button>
            <div className="pf-strip-cell">
              <strong>{p.counts.posts}</strong> Posts
            </div>
          </>
        )}
        <div className="pf-strip-cell">
          <strong>{p.counts.friends}</strong> Friends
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

function Overview({ show, isSelf, onAll }: { show: Showcase; isSelf: boolean; onAll: () => void }) {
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
  const hasBridge = (show.linked?.length ?? 0) > 0 || isSelf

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
              <div key={`a${p.achievement.id}`} className="pf-panel flex flex-row items-center gap-4">
                <div className="w-28 shrink-0">
                  <BadgeCard a={p.achievement} compact />
                </div>
                <div>
                  <p className="pf-kicker">Pinned Milestone</p>
                  <p className="mt-0.5 font-display text-base font-semibold tracking-tight text-text-primary">{p.achievement.title}</p>
                  <p className="mt-0.5 text-sm text-text-secondary">{p.achievement.description}</p>
                </div>
              </div>
            ),
          )}
        </section>
      )}

      {s && <Colophon s={s} days={show.heatmap} today={today} />}

      {/* Row 2: 8:4 Activity Heatmap + Difficulty Donut */}
      <div className="pf-bento-12">
        {show.heatmap && (
          <Folio
            kicker="Consistency"
            title="Practice activity"
            className={s ? 'pf-span-8' : 'col-span-full'}
            action={sentence ? <span className="hidden rounded-md ui-solid bg-bg-app px-2.5 py-1 font-mono text-[11px] text-text-secondary sm:inline-block">{sentence}</span> : undefined}
          >
            <ActivityHeatmap days={show.heatmap} />
          </Folio>
        )}
        {s && (
          <Folio kicker="Breakdown" title="Solved by difficulty" className={show.heatmap ? 'pf-span-4' : 'col-span-full'}>
            <DifficultyMultiples d={s.difficulty} />
          </Folio>
        )}
      </div>

      {/* Your own learning: courses under way and lessons finished (from Courses). */}
      {isSelf && (
        <div className="pf-bento-12">
          <LearningCard className="col-span-full" />
        </div>
      )}

      {/* Row 3: 5:4:3 Topic Radar/Bars + Language Stack + Connected Judges */}
      <div className="pf-bento-12">
        <Folio kicker="Mastery" title="Top topics" className={hasBridge ? 'pf-span-5' : 'pf-span-7'}>
          <TopicBars topics={show.topics ?? []} />
        </Folio>
        <Folio kicker="Stack" title="Languages" className={hasBridge ? 'pf-span-4' : 'pf-span-5'}>
          <LanguageList langs={show.languages ?? []} />
        </Folio>
        {hasBridge && (
          <div className="pf-span-3 flex flex-col">
            <Bridge linked={show.linked ?? []} isSelf={isSelf} />
          </div>
        )}
      </div>

      {/* Row 4: 5:7 Milestones + Linear Activity Feed */}
      <div className="pf-bento-12">
        <Shelf achievements={show.achievements ?? []} onAll={onAll} />
        <Folio
          kicker="Activity Log"
          title="Recent activity"
          className="pf-span-7"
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
