/*
  Ranks in Courses (the Nexus folds into Courses, docs/courses/PLAN.md §2): the
  leaderboard and your title track, exactly as the Nexus page showed them
  (WebLeaderboard, TitleTrack; same data: /api/stats and the Nexus state).
*/
import { useEffect, useState } from 'react'
import { ErrorState, LoadingBlock } from '@/components/ui'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { TitleTrack } from '@/components/nexus/TitleTrack'
import { WebLeaderboard } from '@/components/nexus/WebLeaderboard'
import { cachedState, loadWeb } from '@/components/nexus/data'
import type { NexusStatsResponse, NexusWebState, RiftLevel, RiftPlayer } from '@/components/nexus/types'

/** The title track's current and next title from the unified rank (same rule as the Nexus page). */
function webTitles(stats: NexusStatsResponse | null, player: RiftPlayer, levels: RiftLevel[]): NexusStatsResponse | null {
  if (!stats || stats.allTitles.length !== levels.length) return stats
  const cur = stats.allTitles[player.level - 1]
  const next = stats.allTitles[player.level] ?? null
  if (!cur) return stats
  const solved = player.probsInLevel + (levels[player.level - 1]?.minProblems ?? 0)
  return {
    ...stats,
    title: {
      current: cur,
      next,
      xpToNext: next ? Math.max(0, next.min_xp - player.xp) : 0,
      probsToNext: next ? Math.max(0, (next.min_problems ?? 0) - solved) : 0,
    },
  }
}

export function RanksPanel() {
  const { user } = useAuth()
  const username = user?.username ?? ''
  const [state, setState] = useState<NexusWebState | null>(() => (username ? cachedState(username) : null))
  useEffect(() => {
    let live = true
    loadWeb(false)
      .then(({ state: s }) => live && setState(s))
      .catch(() => {})
    return () => {
      live = false
    }
  }, [username])
  const statsApi = useApi<NexusStatsResponse>(() => api.get<NexusStatsResponse>('/api/stats', { query: { username: username || undefined } }), [username], {
    cacheKey: `stats:${username}`,
  })
  return (
    <div className="space-y-4">
      <WebLeaderboard />
      {(statsApi.loading && !statsApi.data) || !state ? (
        <LoadingBlock rows={5} />
      ) : statsApi.error && !statsApi.data ? (
        <ErrorState message={statsApi.error} onRetry={statsApi.refetch} />
      ) : (
        <TitleTrack stats={webTitles(statsApi.data, state.player, state.riftLevels)} />
      )}
    </div>
  )
}
