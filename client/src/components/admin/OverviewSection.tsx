import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react'
import { Avatar } from '@/components/ui'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { formatNumber } from '@/lib/utils'
import { UserBadges } from '@/components/shared/UserBadges'
import { LoadingBlock } from '@/components/ui/EmptyState'
import { Failed, RolePill, TrendChart } from './kit'
import { ago, delta } from './format'
import { siteWeather } from './desk'
import type { Overview } from './types'
import { DbBudget } from './DbUsageCard'

const sum = (a: number[]) => a.reduce((s, v) => s + v, 0)

/* The console's dashboard (layout after Shadcn Admin's dashboard and shadcn's
   dashboard-01 block, MIT): stat cards with their week-on-week change, two
   30-day charts, the site's health and the latest activity. Every number is
   live from /api/admin/overview; nothing is invented. */

function Trend({ value }: { value: number | null }) {
  if (value === null || value === 0)
    return (
      <span className="ac-trend" data-trend="flat">
        <Minus className="size-3" aria-hidden="true" /> {value === null ? 'new' : '0%'}
      </span>
    )
  const up = value > 0
  const I = up ? ArrowUpRight : ArrowDownRight
  return (
    <span className="ac-trend" data-trend={up ? 'up' : 'down'} aria-label={`${up ? 'Up' : 'Down'} ${Math.abs(value)}% on the week before`}>
      <I className="size-3" aria-hidden="true" /> {Math.abs(value)}%
    </span>
  )
}

function Stat({ label, value, series, foot }: { label: string; value: number; series?: number[]; foot: string }) {
  return (
    <div className="ac-card ui-solid">
      <div className="ac-card-label">
        <span>{label}</span>
        {series && <Trend value={delta(series)} />}
      </div>
      <div className="ac-card-value">{formatNumber(value)}</div>
      <div className="ac-card-foot">{foot}</div>
    </div>
  )
}

export function OverviewSection({ onOpenUser, onGo }: { onOpenUser: (username: string) => void; onGo?: (id: string) => void }) {
  const { data, loading, error, refetch } = useApi(() => api.get<Overview>('/api/admin/overview'), [], { cacheKey: 'admin:overview' })
  if (loading && !data) return <LoadingBlock rows={6} />
  if (error || !data) return <Failed message={error ?? 'Could not load the dashboard'} onRetry={refetch} />
  const { totals: t, series: s, days } = data
  const weather = siteWeather(t)

  return (
    <div className="space-y-4">
      <div className="ac-stats" role="group" aria-label="Last 30 days">
        <Stat label="Users" value={t.users} series={s.signups} foot={`${formatNumber(t.signups7)} joined this week`} />
        <Stat label="Daily active" value={t.dau} series={s.dau} foot={`${formatNumber(t.wau)} active this week`} />
        <Stat label="Submissions" value={t.submissions} series={s.submissions} foot="Code judged, last 30 days" />
        <Stat label="GATE attempts" value={t.gate_attempts} series={s.gate} foot="Questions answered, last 30 days" />
      </div>

      <div className="ac-grid-2">
        <section className="ac-card ui-solid" aria-labelledby="ov-signups">
          <h2 id="ov-signups" className="ac-panel-title">
            Sign-ups and daily active
          </h2>
          <p className="ac-panel-sub">
            {formatNumber(sum(s.signups))} new accounts and up to {formatNumber(Math.max(0, ...s.dau))} people a day, last 30 days.
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <div>
              <p className="ac-mini-label">Sign-ups</p>
              <TrendChart series={s.signups} days={days} unit="sign-ups" height={170} />
            </div>
            <div>
              <p className="ac-mini-label">Daily active</p>
              <TrendChart series={s.dau} days={days} unit="active users" height={170} />
            </div>
          </div>
        </section>

        <section className="ac-card ui-solid" aria-labelledby="ov-health">
          <div className="flex items-center justify-between gap-2">
            <h2 id="ov-health" className="ac-panel-title">
              Site health
            </h2>
            <span className="ac-health" data-weather={weather.word.toLowerCase()}>
              <i aria-hidden="true" /> {weather.word === 'Clear' ? 'All good' : weather.word === 'Cloudy' ? 'Needs a look' : 'Trouble'}
            </span>
          </div>
          <p className="ac-panel-sub">{weather.line}</p>
          <dl className="ac-kv">
            <div>
              <dt>Server errors · 24 h</dt>
              <dd>{formatNumber(t.errors24h)}</dd>
            </div>
            <div>
              <dt>Open reports</dt>
              <dd>
                {t.open_reports > 0 && onGo ? (
                  <button type="button" className="ac-link" onClick={() => onGo('moderation')}>
                    {formatNumber(t.open_reports)} · review
                  </button>
                ) : (
                  formatNumber(t.open_reports)
                )}
              </dd>
            </div>
            <div>
              <dt>Banned or suspended</dt>
              <dd>{formatNumber(t.banned)}</dd>
            </div>
            <div>
              <dt>AI tutor · 7 days</dt>
              <dd>
                {formatNumber(t.ai_users7)} people · {formatNumber(t.ai_tokens)} tokens
              </dd>
            </div>
          </dl>
          <div className="mt-3">
            <DbBudget />
          </div>
        </section>
      </div>

      <div className="ac-grid-2">
        <section className="ac-card ui-solid" aria-labelledby="ov-recent">
          <div className="flex items-center justify-between gap-2">
            <h2 id="ov-recent" className="ac-panel-title">
              Recent sign-ups
            </h2>
            {onGo && (
              <button type="button" className="ac-link" onClick={() => onGo('users')}>
                All users
              </button>
            )}
          </div>
          {data.recentSignups.length === 0 ? (
            <p className="ac-panel-sub mt-2">No one has joined yet. New accounts appear here.</p>
          ) : (
            <ul className="ac-rows">
              {data.recentSignups.map((u) => (
                <li key={u.username}>
                  <button type="button" onClick={() => onOpenUser(u.username)} className="ac-row">
                    <Avatar seed={u.username} avatar={u.avatar} src={u.avatar_url} name={u.display_name || u.username} size="sm" />
                    <span className="min-w-0 flex-1">
                      <span className="ac-row-name">
                        <span className="truncate">{u.display_name || u.username}</span>
                        <UserBadges username={u.username} role={u.role} verified={u.verified} size={14} />
                      </span>
                      <span className="ac-row-sub">@{u.username}</span>
                    </span>
                    {u.role !== 'member' && <RolePill role={u.role} />}
                    <span className="ac-row-time">{ago(u.created_at)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="ac-card ui-solid" aria-labelledby="ov-online">
          <h2 id="ov-online" className="ac-panel-title">
            Online now
          </h2>
          <p className="ac-panel-sub">{data.online ? `${data.online.length} signed in right now` : 'Live presence is unavailable'}</p>
          {!!data.online?.length && (
            <ul className="ac-rows">
              {data.online.slice(0, 12).map((u) => (
                <li key={u}>
                  <button type="button" onClick={() => onOpenUser(u)} className="ac-row">
                    <span className="ac-live" aria-hidden="true" />
                    <Avatar seed={u} name={u} size="xs" />
                    <span className="ac-row-sub ac-row-sub--ink">@{u}</span>
                    <UserBadges username={u} size={12} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
