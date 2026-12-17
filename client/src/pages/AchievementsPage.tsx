import { Navigate, useLocation } from 'react-router-dom'
import { useMemo, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import {
  Button,
  EmptyState,
  ErrorState,
  LoadingBlock,
  PageHeader,
  StatCard,
  Tabs,
} from '@/components/ui'
import { useApi } from '@/hooks/useApi'
import { useInk } from '@/lib/ink'
import MilestonesInk from './ink/MilestonesInk'
import { api } from '@/lib/api'
import { useSessionUser } from '@/components/profile/useSessionUser'
import { AchievementCard } from '@/components/achievements/AchievementCard'
import { CATEGORY_LABELS, type AchievementRow } from '@/components/achievements/achievementMeta'
import { SealCard } from '@/components/achievements/SealCard'
import { useTheme } from '@/context/ThemeContext'
import { isJournalKit } from '@/theme/styles'

interface StatsResponse {
  ok: boolean
  achievements: AchievementRow[]
}

type StatusFilter = 'all' | 'earned' | 'locked'

/** Nexora Ink (04 §4.1, Milestones) or today's look, by the site switch. */
export default function AchievementsPage() {
  const ink = useInk()
  const { pathname, search } = useLocation()
  // Under Ink the page is Milestones (04 §4.1): the old address opens the new one.
  if (ink && pathname.startsWith('/achievements')) return <Navigate to={`/milestones${search}`} replace />
  return ink ? <MilestonesInk /> : <AchievementsOld />
}

function AchievementsOld() {
  const { username } = useSessionUser()
  const [status, setStatus] = useState<StatusFilter>('all')
  const [category, setCategory] = useState('all')
  const journal = isJournalKit(useTheme().shown.style)

  const { data, loading, error, refetch } = useApi(
    () => api.get<StatsResponse>('/api/stats', { query: username ? { username } : undefined }),
    [username],
    { cacheKey: `stats:${username}` },
  )

  const achievements = data?.achievements ?? []
  const earned = achievements.filter((a) => a.unlocked_at)
  const categories = useMemo(() => {
    const set = new Set(achievements.map((a) => a.category))
    return ['all', ...Array.from(set)]
  }, [achievements])
  const filtered = useMemo(() => {
    return achievements.filter((a) => {
      if (status === 'earned' && !a.unlocked_at) return false
      if (status === 'locked' && a.unlocked_at) return false
      if (category !== 'all' && a.category !== category) return false
      return true
    })
  }, [achievements, status, category])

  const earnedXp = useMemo(() => earned.reduce((s, a) => s + a.xp_reward, 0), [earned])
  const inProgress = useMemo(() => achievements.filter((a) => !a.unlocked_at && a.progress > 0).length, [achievements])
  const completion = useMemo(() => achievements.length ? Math.round((earned.length / achievements.length) * 100) : 0, [earned, achievements.length])

  return (
    <div className="space-y-5">
      <PageHeader
        icon="achievements"
        eyebrow="Milestones"
        title="Achievements"
        subtitle={earned.length ? `${earned.length} of ${achievements.length} achievements unlocked. Each card tracks live progress.` : 'Milestones earned by solving problems, keeping streaks, and climbing ratings.'}
        actions={
          <Button variant="outline" size="sm" className="rounded-md" onClick={refetch} aria-label="Refresh achievements">
            <RefreshCw className="size-3.5" />
            Refresh
          </Button>
        }
      />

      <h2 className="sr-only">Summary</h2>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard label="Unlocked" value={earned.length} icon="medal" accent="success" sub={`of ${achievements.length} · ${completion}%`} />
        <StatCard label="Trophy XP" value={earnedXp.toLocaleString()} icon="award" accent="accent" sub="earned from achievements" />
        <StatCard label="In Progress" value={inProgress} icon="lock" accent="warning" sub="partially complete" />
        <StatCard
          label="Categories"
          value={categories.length - 1}
          icon="award"
          accent="secondary"
          sub="milestones, streaks, rating…"
        />
      </div>

      {loading ? (
        <LoadingBlock rows={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] ui-solid bg-bg-surface px-3 py-2.5">
            <Tabs
              variant="pills"
              items={[
                { id: 'all', label: 'All', badge: achievements.length },
                { id: 'earned', label: 'Earned', badge: earned.length },
                { id: 'locked', label: 'Locked', badge: achievements.length - earned.length },
              ]}
              active={status}
              onChange={(id) => setStatus(id as StatusFilter)}
            />
            <Tabs
              variant="pills"
              items={categories.map((c) => ({
                id: c,
                label: c === 'all' ? 'All categories' : (CATEGORY_LABELS[c] ?? c),
              }))}
              active={category}
              onChange={setCategory}
            />
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon="award"
              title="No achievements here"
              description="Try a different filter, or solve something to earn a new one."
            />
          ) : journal ? (
            <div className="ac-groups">
              {groups(filtered).map(([cat, list]) => (
                <section key={cat} aria-labelledby={`ac-${cat}`}>
                  <header className="ac-group-head">
                    <h2 id={`ac-${cat}`} className="ac-group-title">
                      {CATEGORY_LABELS[cat] ?? cat}
                    </h2>
                    <span className="ac-group-count">
                      {list.filter((a) => a.unlocked_at).length} / {list.length}
                    </span>
                  </header>
                  <div className="ac-seals">
                    {list.map((a) => (
                      <SealCard key={a.id} a={a} />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          ) : (
            <>
              <h2 className="sr-only">Achievements</h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
                {filtered.map((a, i) => (
                  <AchievementCard key={a.id} achievement={a} index={i} />
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}

/** Achievements grouped by category, earned first inside each group. */
function groups(list: AchievementRow[]): [string, AchievementRow[]][] {
  const by = new Map<string, AchievementRow[]>()
  for (const a of list) by.set(a.category, [...(by.get(a.category) ?? []), a])
  return [...by.entries()].map(([k, v]) => [k, v.slice().sort((x, y) => Number(!!y.unlocked_at) - Number(!!x.unlocked_at))])
}
