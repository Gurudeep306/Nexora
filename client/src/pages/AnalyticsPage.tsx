import { useInk } from '@/lib/ink'
import AnalyticsInk from './ink/AnalyticsInk'
import { useState } from 'react'
import { RefreshCw } from 'lucide-react'
import {
  Button,
  ErrorState,
  LoadingBlock,
  PageHeader,
  StatCard,
} from '@/components/ui'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { formatNumber } from '@/lib/utils'
import { useChartColors } from '@/components/analytics/chartTheme'
import {
  DifficultyDistChart,
  HourDistChart,
  LangUsageChart,
  PlatformDonut,
  RatingClimbChart,
  SolveSpeedChart,
  VerdictDonut,
  VerdictTrendChart,
  WeeklyProgressChart,
} from '@/components/analytics/Charts'
import { WeaknessPanel } from '@/components/analytics/WeaknessPanel'
import { BestsPanel, NextLevelCard } from '@/components/analytics/BestsPanel'
import { TagRadar } from '@/components/analytics/SkillCharts'
import { FirstSolvesTimeline } from '@/components/analytics/InsightLists'
import type { PerformanceResponse, WeaknessResponse } from '@/components/analytics/types'
import { Icon } from '@/components/icon/Icon'
import { weekSentence } from '@/components/analytics/sentences'

// Solid boxes, never outlined (owner's choice, 2026-12).
const KPI_CARD_CLS = 'rounded-[10px]'

/** Nexora Ink (04 §4.2) or today's look, by the site switch. */
export default function AnalyticsPage() {
  return useInk() ? <AnalyticsInk /> : <AnalyticsOld />
}

function AnalyticsOld() {
  const c = useChartColors()
  const [today] = useState(() => new Date())
  const { data, loading, error, refetch } = useApi(
    () =>
      Promise.all([
        api.get<PerformanceResponse>('/api/performance'),
        api.get<WeaknessResponse>('/api/weakness-analysis').catch(() => null),
      ]).then(([perf, weakness]) => ({ perf, weakness })),
    [],
    { cacheKey: 'analytics' },
  )

  if (loading && !data) {
    return (
      <div className="an-page">
        <PageHeader icon="analytics" eyebrow="The Ledger" title="Analytics" subtitle="Your record of solves, accuracy and pace." />
        <LoadingBlock rows={8} />
      </div>
    )
  }
  if (error || !data) {
    return (
      <div className="an-page">
        <PageHeader icon="analytics" eyebrow="The Ledger" title="Analytics" subtitle="Your record of solves, accuracy and pace." />
        <ErrorState message={error ?? 'Failed to load analytics'} onRetry={refetch} />
      </div>
    )
  }

  const { perf, weakness } = data
  const hasAnyData = perf.submissions > 0 || perf.solved > 0
  const sevenDaySolves = perf.streak.lastWeek.reduce((s, d) => s + d.solved, 0)

  return (
    <div className="an-page [&_.card]:rounded-[10px] [&_.recharts-cartesian-grid_line]:stroke-[var(--hairline)]">
      <PageHeader
        icon="analytics"
        eyebrow="The Ledger"
        title="Analytics"
        subtitle={weekSentence(perf.weeklyProgress, today) ?? 'Your record of solves, accuracy and pace, drawn from every judged submission.'}
        actions={
          <Button variant="outline" size="sm" className="rounded-[6px]" onClick={refetch} aria-label="Refresh analytics">
            <RefreshCw className="size-3.5" />
            Refresh
          </Button>
        }
      />

      {!hasAnyData && (
        <div className="an-empty mb-4 rounded-[10px] ui-solid bg-bg-surface px-4 py-3 text-xs text-text-secondary">
          Nothing judged yet. Solve a problem and these charts fill in.
        </div>
      )}

      <h2 className="sr-only">Your numbers</h2>
      {/* headline stats */}
      <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <StatCard
          className={KPI_CARD_CLS}
          label="Solved"
          value={formatNumber(perf.solved)}
          icon="target"
          sub={<span className="tabular-nums">{formatNumber(perf.total)} in library</span>}
        />
        <StatCard
          className={KPI_CARD_CLS}
          label="Total XP"
          value={formatNumber(perf.totalXp)}
          icon="bolt"
          accent="gold"
          sub={<span className="tabular-nums">LVL {perf.level.level} · {perf.level.name}</span>}
        />
        <StatCard
          className={KPI_CARD_CLS}
          label="Accuracy"
          value={`${perf.accuracy}%`}
          icon="crosshair"
          accent="success"
          sub={<span className="tabular-nums">{formatNumber(perf.submissions)} submissions</span>}
        />
        <StatCard
          className={KPI_CARD_CLS}
          label="Streak"
          value={`${perf.streak.current}d`}
          icon="flame"
          accent="warning"
          sub={<span className="tabular-nums">best {perf.streak.best}d</span>}
        />
        <StatCard
          className={KPI_CARD_CLS}
          label="Consistency"
          value={`${Math.min(100, Math.round(perf.consistencyScore))}%`}
          icon="activity"
          accent="cyan"
          sub="last 30 days"
        />
        <StatCard
          className={KPI_CARD_CLS}
          label="Daily Pace"
          value={formatNumber(Math.round(perf.avgDailyXp))}
          icon="analytics"
          accent="accent"
          sub={<span className="tabular-nums">XP/day · {perf.avgDailySolves.toFixed(1)} solves/day</span>}
        />
      </div>

      {/* main charts */}
      <div className="mb-4 grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <RatingClimbChart data={perf.ratingClimb} c={c} />
        <NextLevelCard perf={perf} />
      </div>

      <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <WeeklyProgressChart data={perf.weeklyProgress} c={c} />
        <DifficultyDistChart data={perf.ratingDist} c={c} />
        <SolveSpeedChart data={perf.solveSpeed} c={c} />
      </div>

      <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <PlatformDonut data={perf.platformDist} c={c} />
        <VerdictDonut data={perf.verdicts} c={c} />
        <LangUsageChart data={perf.langUsage} c={c} />
      </div>

      {perf.verdictTrend && (
        <div className="mb-4">
          <VerdictTrendChart data={perf.verdictTrend} c={c} />
        </div>
      )}

      <div className="mb-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
        <HourDistChart data={perf.hourDist} c={c} />
        <div className="flex flex-col">
          <div className="flex h-full flex-col rounded-[10px] ui-solid bg-bg-surface">
            <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
              <h3 data-ui="card-title" className="font-display text-[15px] font-semibold tracking-[-0.025em] text-text-primary">
                Today
              </h3>
              <span className="font-mono text-[11px] text-text-muted tabular-nums">
                {sevenDaySolves} / 7d
              </span>
            </div>
            <div className="grid flex-1 grid-cols-3 divide-x divide-border px-2 py-5 text-center">
              <div className="px-3">
                <p className="an-today-num font-display text-3xl font-semibold tracking-[-0.025em] text-state-success tabular-nums">
                  {perf.todayStats.solved}
                </p>
                <p className="mt-1.5 text-[12px] font-medium text-text-muted">Solved</p>
              </div>
              <div className="px-3">
                <p className="an-today-num font-display text-3xl font-semibold tracking-[-0.025em] text-state-warning tabular-nums">
                  {perf.todayStats.attempted}
                </p>
                <p className="mt-1.5 text-[12px] font-medium text-text-muted">Attempted</p>
              </div>
              <div className="px-3">
                <p className="an-today-num font-display text-3xl font-semibold tracking-[-0.025em] text-accent-brand tabular-nums">
                  {formatNumber(perf.todayStats.xp)}
                </p>
                <p className="mt-1.5 text-[12px] font-medium text-text-muted">XP Earned</p>
              </div>
            </div>
            {/* last 7 days at a glance */}
            <div className="flex items-end justify-between gap-1.5 px-5 pb-4" aria-label="Solves over the last 7 days">
              {(() => {
                const days = perf.streak.lastWeek.slice(-7)
                const max = Math.max(1, ...days.map((d) => d.solved))
                return days.map((d) => (
                  <div key={d.date} className="flex flex-1 flex-col items-center gap-1.5" title={`${d.date}: ${d.solved} solved`}>
                    <div className="flex h-14 w-full items-end">
                      <div
                        className={d.solved > 0 ? 'an-day-bar w-full rounded-t-[3px] bg-accent-brand' : 'w-full rounded-t-[2px] bg-bg-surface-2'}
                        style={{ height: d.solved > 0 ? `${Math.max(12, (d.solved / max) * 100)}%` : '3px' }}
                      />
                    </div>
                    <span className="font-mono text-[10px] text-text-muted uppercase tabular-nums">
                      {new Date(`${d.date}T00:00:00`).toLocaleDateString(undefined, { weekday: 'narrow' })}
                    </span>
                  </div>
                ))
              })()}
            </div>
            <div className="flex items-center gap-2 border-t border-border px-5 py-3 text-xs text-text-secondary tabular-nums">
              <Icon name="sparkles" className="an-today-icon size-3.5 text-state-gold" aria-hidden="true" />
              {perf.todayStats.solved === 0 && perf.todayStats.attempted === 0
                ? 'Nothing logged today yet. One solve keeps the streak alive.'
                : `${sevenDaySolves} solves in the last 7 days`}
            </div>
          </div>
        </div>
      </div>

      {/* tag mastery + first-blood timeline */}
      <div className="mb-6 grid grid-cols-1 gap-4 xl:grid-cols-2">
        <TagRadar data={perf.tagAnalysis} />
        <FirstSolvesTimeline firstSolves={perf.firstSolves} />
      </div>

      {/* weakness intel */}
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="an-section font-display text-[18px] font-semibold tracking-[-0.025em] text-text-primary">
          Where to improve
        </h2>
      </div>
      <div className="mb-6">
        {weakness ? (
          <WeaknessPanel data={weakness} />
        ) : (
          <div className="rounded-[10px] ui-solid bg-bg-surface px-5 py-4 text-xs text-text-secondary">
            Weakness analysis isn't available right now.
          </div>
        )}
      </div>

      {/* personal bests */}
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="an-section font-display text-[18px] font-semibold tracking-[-0.025em] text-text-primary">
          Personal bests
        </h2>
      </div>
      <BestsPanel perf={perf} />
    </div>
  )
}
