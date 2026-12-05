import { useState, type ReactNode } from 'react'
import { langName } from '@/lib/langNames'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import { Check, CheckCircle2, Flame, GraduationCap, Sparkles, Trophy } from 'lucide-react'
import { Icon } from '@/components/icon/Icon'
import { AnimatedNumber } from '@/components/ui/AnimatedNumber'
import { Sparkline } from '@/components/ui/Sparkline'
import { cn, timeAgo } from '@/lib/utils'
import type { Achievement, Showcase } from '@/components/social/feed/types'
import { lastDays } from './notebook-data'
import { achievementIcon, TopicRadar } from './Showcase'
import './notebook.css'

type Stats = NonNullable<Showcase['stats']>
type Day = NonNullable<Showcase['heatmap']>[number]
const EASE = [0.16, 1, 0.3, 1] as const

const LANG_COLORS = [
  'var(--color-accent-brand)',
  'var(--color-state-info)',
  'var(--color-state-success)',
  'var(--color-state-warning)',
  'var(--color-state-error)',
  'var(--color-text-muted)',
]

/** Crisp geometric rank badge (exported for compatibility). */
export function RankSeal({ level, name }: { level: number; name: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-bg-app px-2 py-0.5 text-xs font-semibold text-text-primary" title={`Level ${level} · ${name}`}>
      <span className="rounded bg-accent-brand px-1.5 py-0.5 font-mono text-[10.5px] font-bold text-on-accent-brand tabular-nums">L{level}</span>
      <span>{name}</span>
    </span>
  )
}

function handleSpotlight(e: React.PointerEvent<HTMLElement>) {
  if (e.pointerType !== 'mouse') return
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
}

function KpiCard({
  label,
  value,
  sub,
  icon,
  tone,
  spark,
}: {
  label: string
  value: ReactNode
  sub?: ReactNode
  icon: ReactNode
  tone: 'brand' | 'emerald' | 'amber' | 'info'
  spark?: number[]
}) {
  const flat = !spark || spark.every((v) => v === 0)
  return (
    <div className="pf-kpi pf-spotlight" onPointerMove={handleSpotlight}>
      <div className="pf-kpi-top">
        <span className="pf-kicker">{label}</span>
        <span className={cn('pf-kpi-icon', `is-${tone}`)} aria-hidden="true">
          {icon}
        </span>
      </div>
      <div className="pf-kpi-val">{value}</div>
      <div className="pf-kpi-foot">
        {sub && <span className="pf-kpi-sub">{sub}</span>}
        {!flat && <Sparkline values={spark!} width={82} height={22} className="pf-kpi-spark" />}
      </div>
    </div>
  )
}

/** 4-card Tonal Bento KPI strip with 30-day sparklines. */
export function Colophon({ s, days, today }: { s: Stats; days?: Day[]; today: Date }) {
  const n = (v: number) => <AnimatedNumber value={v} />
  const gateSub = s.gate.attempted
    ? `${s.gate.correct}/${s.gate.attempted} GATE · ${s.gate.tests} ${s.gate.tests === 1 ? 'mock' : 'mocks'}`
    : s.contests.joined
      ? `${s.contests.joined} ${s.contests.joined === 1 ? 'contest' : 'contests'} joined`
      : 'Ready for first test'

  return (
    <section className="pf-kpi-grid" aria-label="Key performance metrics">
      <KpiCard
        label="Total XP"
        value={n(s.xp)}
        sub={`Level ${s.level.level} · ${s.level.name}`}
        icon={<Sparkles className="size-4" />}
        tone="brand"
        spark={lastDays(days, 30, (d) => d.xp, today)}
      />
      <KpiCard
        label="Problems solved"
        value={n(s.solved)}
        sub={`${s.attempted.toLocaleString()} attempted`}
        icon={<CheckCircle2 className="size-4" />}
        tone="emerald"
        spark={lastDays(days, 30, (d) => d.solved, today)}
      />
      <KpiCard
        label="Current streak"
        value={
          <>
            {n(s.streak.current)}
            <span className="pf-kpi-unit">days</span>
          </>
        }
        sub={`Longest run ${s.streak.best}d`}
        icon={<Flame className="size-4" />}
        tone="amber"
        spark={lastDays(days, 30, (d) => (d.count > 0 ? 1 : 0), today)}
      />
      <KpiCard
        label={s.gate.accuracy != null ? 'GATE accuracy' : 'Contest rating'}
        value={s.gate.accuracy != null ? `${s.gate.accuracy}%` : (s.contests.rating ?? '—')}
        sub={gateSub}
        icon={s.gate.accuracy != null ? <GraduationCap className="size-4" /> : <Trophy className="size-4" />}
        tone="info"
        spark={lastDays(days, 30, (d) => d.gate, today)}
      />
    </section>
  )
}

/** Modular Bento card panel with crisp header. */
export function Folio({
  kicker,
  title,
  action,
  children,
  className,
}: {
  kicker: string
  title: string
  action?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section className={cn('pf-panel', className)} aria-label={title}>
      <header className="pf-panel-head">
        <div className="min-w-0">
          <p className="pf-kicker">{kicker}</p>
          <h2 className="pf-panel-title">{title}</h2>
        </div>
        {action}
      </header>
      <div className="flex flex-1 flex-col justify-between">{children}</div>
    </section>
  )
}

/** LeetCode-style SVG Donut Ring + Breakdown Rows. */
export function DifficultyMultiples({ d }: { d: Stats['difficulty'] }) {
  const [hoverTone, setHoverTone] = useState<string | null>(null)
  const rows = [
    { k: 'Easy', v: d.easy, color: 'var(--color-state-success)' },
    { k: 'Medium', v: d.medium, color: 'var(--color-state-warning)' },
    { k: 'Hard', v: d.hard, color: 'var(--color-state-error)' },
  ]
  const ratedTotal = d.easy + d.medium + d.hard
  const totalDisplay = ratedTotal + d.unrated
  const activeRow = rows.find((r) => r.k === hoverTone)

  const R = 42
  const C = 2 * Math.PI * R
  let acc = 0

  return (
    <div className="pf-donut-wrap">
      <div className="pf-donut-box">
        <svg viewBox="0 0 104 104" className="size-full -rotate-90" role="img" aria-label={`Difficulty breakdown: Easy ${d.easy}, Medium ${d.medium}, Hard ${d.hard}`}>
          <circle cx="52" cy="52" r={R} fill="none" stroke="var(--color-bg-surface-2)" strokeWidth="10" />
          {ratedTotal > 0 &&
            rows.map((r) => {
              if (!r.v) return null
              const len = (r.v / ratedTotal) * C
              const gap = ratedTotal === r.v ? 0 : 2
              const el = (
                <circle
                  key={r.k}
                  cx="52"
                  cy="52"
                  r={R}
                  fill="none"
                  stroke={r.color}
                  strokeWidth={hoverTone === r.k ? 12 : 10}
                  strokeDasharray={`${Math.max(1, len - gap)} ${C}`}
                  strokeDashoffset={-acc}
                  strokeLinecap="round"
                  className="transition-all duration-150 cursor-pointer"
                  onMouseEnter={() => setHoverTone(r.k)}
                  onMouseLeave={() => setHoverTone(null)}
                />
              )
              acc += len
              return el
            })}
        </svg>
        <div className="pf-donut-center pointer-events-none">
          <span className="pf-donut-total">{activeRow ? activeRow.v : totalDisplay}</span>
          <span className="pf-donut-lbl">{activeRow ? activeRow.k : 'Solved'}</span>
        </div>
      </div>

      <ul className="pf-bars">
        {rows.map((r) => {
          const pct = ratedTotal > 0 ? Math.round((r.v / ratedTotal) * 100) : 0
          return (
            <li
              key={r.k}
              className="pf-bar-row cursor-default"
              onMouseEnter={() => setHoverTone(r.k)}
              onMouseLeave={() => setHoverTone(null)}
            >
              <span className="pf-bar-name">
                <span className="pf-bar-dot" style={{ background: r.color }} aria-hidden="true" />
                {r.k}
              </span>
              <span className="pf-bar-num">
                {r.v.toLocaleString()} {ratedTotal > 0 ? `· ${pct}%` : ''}
              </span>
              <span className="pf-bar-track" aria-hidden="true">
                <span className="pf-bar-fill" style={{ width: `${pct}%`, background: r.color }} />
              </span>
            </li>
          )
        })}
        {d.unrated > 0 && (
          <li className="pf-note pt-1">+{d.unrated.toLocaleString()} unrated problems solved</li>
        )}
      </ul>
    </div>
  )
}

/** Topic mastery with interactive Radar | Bars toggle (Radar by default when >= 3 topics). */
export function TopicBars({ topics }: { topics: { topic: string; solved: number }[] }) {
  const still = useReducedMotion()
  const [view, setView] = useState<'radar' | 'bars'>('radar')
  if (!topics.length) return <p className="pf-note py-4">Solve tagged problems to map your strengths across algorithms and subjects.</p>

  const canRadar = topics.length >= 3
  const showRadar = canRadar && view === 'radar'
  const top = topics.slice(0, 7)
  const max = Math.max(...top.map((t) => t.solved))

  return (
    <div className="space-y-3">
      {canRadar && (
        <div className="flex justify-end">
          <div className="pf-seg" role="group" aria-label="Topic chart mode">
            <button type="button" className={cn(view === 'radar' && 'is-on')} onClick={() => setView('radar')}>
              Radar
            </button>
            <button type="button" className={cn(view === 'bars' && 'is-on')} onClick={() => setView('bars')}>
              Bars
            </button>
          </div>
        </div>
      )}

      {showRadar ? (
        <TopicRadar topics={top.slice(0, 6)} />
      ) : (
        <ul className="pf-bars">
          {top.map((t) => (
            <li key={t.topic} className="pf-bar-row">
              <span className="pf-bar-name capitalize">{t.topic}</span>
              <span className="pf-bar-num">{t.solved}</span>
              <span className="pf-bar-track" aria-hidden="true">
                <motion.span
                  className="pf-bar-fill"
                  initial={{ scaleX: still ? t.solved / max : 0 }}
                  whileInView={{ scaleX: t.solved / max }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, ease: EASE }}
                />
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** GitHub-style multi-color stacked bar + ranked language shares. */
export function LanguageList({ langs }: { langs: NonNullable<Showcase['languages']> }) {
  if (!langs.length) return <p className="pf-note py-4">Submit solutions in any language to populate your stack profile.</p>
  const top = langs.slice(0, 6)
  const total = top.reduce((a, l) => a + l.submissions, 0) || 1
  return (
    <div>
      <div className="pf-stack-bar" aria-hidden="true">
        {top.map((l, idx) => (
          <span key={l.language} style={{ width: `${(l.submissions / total) * 100}%`, background: LANG_COLORS[idx % LANG_COLORS.length] }} />
        ))}
      </div>
      <ul className="pf-bars">
        {top.map((l, idx) => {
          const pct = Math.round((l.submissions / total) * 100)
          const color = LANG_COLORS[idx % LANG_COLORS.length]
          return (
            <li key={l.language} className="pf-bar-row">
              <span className="pf-bar-name">
                <span className="pf-bar-dot" style={{ background: color }} aria-hidden="true" />
                {langName(l.language)}
              </span>
              <span className="pf-bar-num">
                {l.submissions} · {pct}%
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/** Rectangular milestone tile with tonal earned indicator or progress meter. */
export function Seal({ a }: { a: Achievement; size?: number }) {
  const earned = !!a.unlocked_at
  const pct = a.target > 0 ? Math.min(100, Math.round((a.progress / a.target) * 100)) : 0
  return (
    <figure className={cn('pf-milestone', earned ? 'is-earned' : 'is-locked')} title={`${a.title} — ${a.description}`}>
      <span className="pf-milestone-icon" aria-hidden="true">
        <Icon name={achievementIcon(a)} className="size-4" />
      </span>
      <figcaption className="pf-milestone-body">
        <span className="pf-milestone-name">{a.title}</span>
        {a.description && <span className="pf-milestone-desc">{a.description}</span>}
        <span className="pf-milestone-meta">
          {earned ? `Unlocked ${timeAgo(a.unlocked_at!)}` : `${Math.min(a.progress, a.target)} / ${a.target} (${pct}%)`}
        </span>
        {!earned && a.target > 0 && (
          <span className="pf-milestone-bar" aria-hidden="true">
            <span style={{ width: `${pct}%` }} />
          </span>
        )}
      </figcaption>
    </figure>
  )
}

/** Milestones Bento preview card. */
export function Shelf({ achievements, onAll }: { achievements: Achievement[]; onAll?: () => void }) {
  const earned = achievements.filter((a) => a.unlocked_at)
  const next = achievements
    .filter((a) => !a.unlocked_at)
    .sort((x, y) => y.progress / Math.max(1, y.target) - x.progress / Math.max(1, x.target))
  const shown = [...earned.slice(0, 4), ...next.slice(0, Math.max(0, 4 - earned.length))].slice(0, 4)
  return (
    <Folio
      kicker="Milestones"
      title={`${earned.length} of ${achievements.length} unlocked`}
      className="pf-span-5"
      action={
        onAll && achievements.length > 0 ? (
          <button type="button" className="pf-panel-action" onClick={onAll}>
            View all →
          </button>
        ) : undefined
      }
    >
      {shown.length ? (
        <div className="pf-milestones">
          {shown.map((a) => (
            <Seal key={a.id} a={a} />
          ))}
        </div>
      ) : (
        <p className="pf-note py-4">Solve your first problem to unlock your first milestone.</p>
      )}
    </Folio>
  )
}

const JUDGE: Record<string, { name: string; url: (h: string) => string }> = {
  codeforces: { name: 'Codeforces', url: (h) => `https://codeforces.com/profile/${encodeURIComponent(h)}` },
  atcoder: { name: 'AtCoder', url: (h) => `https://atcoder.jp/users/${encodeURIComponent(h)}` },
  leetcode: { name: 'LeetCode', url: (h) => `https://leetcode.com/u/${encodeURIComponent(h)}/` },
}

/** Connected Competitive Judge Cards. */
export function Bridge({ linked, isSelf }: { linked: NonNullable<Showcase['linked']>; isSelf: boolean }) {
  if (!linked.length && !isSelf) return null
  return (
    <Folio kicker="Integrations" title="Connected Judges">
      {linked.length ? (
        <ul className="pf-judges">
          {linked.map((l) => {
            const j = JUDGE[l.platform] ?? { name: l.platform, url: () => '#' }
            return (
              <li key={l.platform} className="pf-judge-card">
                <div className="pf-judge-top">
                  <span className="pf-judge-name">{j.name}</span>
                  <span className="pf-judge-verified">
                    <Check className="size-3" aria-hidden="true" />
                    Verified
                  </span>
                </div>
                <a className="pf-judge-handle" href={j.url(l.handle)} target="_blank" rel="noopener noreferrer">
                  @{l.handle}
                </a>
                {(l.rating != null || l.solved != null) && (
                  <div className="pf-judge-stats">
                    {l.rating != null && (
                      <span>
                        {l.rating} rating{l.max_rating != null && l.max_rating !== l.rating ? ` (peak ${l.max_rating})` : ''}
                      </span>
                    )}
                    {l.solved != null && <span>{l.solved.toLocaleString()} solved</span>}
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      ) : (
        <div className="rounded-lg border border-dashed border-border bg-bg-app p-4 text-center">
          <p className="pf-note mb-2.5">Sync your Codeforces, AtCoder, or LeetCode rating and solves.</p>
          <Link
            to="/settings?tab=platform"
            className="inline-flex items-center gap-1 rounded-md border border-border bg-bg-surface px-3 py-1.5 text-xs font-semibold text-accent-brand no-underline transition-colors hover:border-accent-brand"
          >
            Connect Judges →
          </Link>
        </div>
      )}
    </Folio>
  )
}
