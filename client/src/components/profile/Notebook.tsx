import type { ReactNode } from 'react'
import { langName } from '@/lib/langNames'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import { CheckCircle2, Flame, GraduationCap, Sparkles, Trophy } from 'lucide-react'
import { Icon } from '@/components/icon/Icon'
import { AnimatedNumber } from '@/components/ui/AnimatedNumber'
import { Sparkline } from '@/components/ui/Sparkline'
import { cn, timeAgo } from '@/lib/utils'
import type { Achievement, Showcase } from '@/components/social/feed/types'
import { lastDays } from './notebook-data'
import { achievementIcon } from './Showcase'
import './notebook.css'

type Stats = NonNullable<Showcase['stats']>
type Day = NonNullable<Showcase['heatmap']>[number]
const EASE = [0.16, 1, 0.3, 1] as const

/** Crisp geometric level chip (replaces legacy dashed wax seal). */
export function RankSeal({ level, name }: { level: number; name: string }) {
  return (
    <span className="pf-level-pill" title={`Level ${level} · ${name}`}>
      <span className="pf-level-num">{level}</span>
      <span>{name}</span>
    </span>
  )
}

function KpiCard({
  label,
  value,
  sub,
  icon,
  spark,
}: {
  label: string
  value: ReactNode
  sub?: ReactNode
  icon: ReactNode
  spark?: number[]
}) {
  const flat = !spark || spark.every((v) => v === 0)
  return (
    <div className="pf-kpi">
      <div className="pf-kpi-top">
        <span className="pf-kpi-label">{label}</span>
        <span className="pf-kpi-icon" aria-hidden="true">
          {icon}
        </span>
      </div>
      <div className="pf-kpi-val">{value}</div>
      <div className="pf-kpi-foot">
        {sub && <span className="pf-kpi-sub">{sub}</span>}
        {!flat && <Sparkline values={spark!} width={76} height={20} className="pf-kpi-spark" />}
      </div>
    </div>
  )
}

/** 4-card Bento KPI row with 30-day sparklines. */
export function Colophon({ s, days, today }: { s: Stats; days?: Day[]; today: Date }) {
  const n = (v: number) => <AnimatedNumber value={v} />
  const gateSub = s.gate.attempted
    ? `${s.gate.correct}/${s.gate.attempted} GATE · ${s.gate.tests} ${s.gate.tests === 1 ? 'mock' : 'mocks'}`
    : s.contests.joined
      ? `${s.contests.joined} ${s.contests.joined === 1 ? 'contest' : 'contests'}`
      : 'No GATE or contest attempts'

  return (
    <section className="pf-kpi-grid" aria-label="Key metrics">
      <KpiCard
        label="Total XP"
        value={n(s.xp)}
        sub={`Lv ${s.level.level} · ${s.level.name}`}
        icon={<Sparkles className="size-3.5" />}
        spark={lastDays(days, 30, (d) => d.xp, today)}
      />
      <KpiCard
        label="Problems Solved"
        value={n(s.solved)}
        sub={`${s.attempted.toLocaleString()} attempted`}
        icon={<CheckCircle2 className="size-3.5" />}
        spark={lastDays(days, 30, (d) => d.solved, today)}
      />
      <KpiCard
        label="Active Streak"
        value={
          <>
            {n(s.streak.current)}
            <span className="pf-kpi-unit">days</span>
          </>
        }
        sub={`Best ${s.streak.best}d`}
        icon={<Flame className="size-3.5" />}
        spark={lastDays(days, 30, (d) => (d.count > 0 ? 1 : 0), today)}
      />
      <KpiCard
        label={s.gate.accuracy != null ? 'GATE Accuracy' : 'Contest Rating'}
        value={s.gate.accuracy != null ? `${s.gate.accuracy}%` : (s.contests.rating ?? '—')}
        sub={gateSub}
        icon={s.gate.accuracy != null ? <GraduationCap className="size-3.5" /> : <Trophy className="size-3.5" />}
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
        <div>
          <p className="pf-panel-kicker">{kicker}</p>
          <h2 className="pf-panel-title">{title}</h2>
        </div>
        {action}
      </header>
      {children}
    </section>
  )
}

/** Segmented stacked difficulty bar + breakdown rows. */
export function DifficultyMultiples({ d }: { d: Stats['difficulty'] }) {
  const still = useReducedMotion()
  const rows = [
    { k: 'Easy', v: d.easy, tone: 'easy' },
    { k: 'Medium', v: d.medium, tone: 'medium' },
    { k: 'Hard', v: d.hard, tone: 'hard' },
  ]
  const total = d.easy + d.medium + d.hard
  const max = Math.max(1, ...rows.map((r) => r.v))
  return (
    <div>
      {total > 0 && (
        <div className="pf-diff-bar" aria-hidden="true">
          {rows.map((r) =>
            r.v > 0 ? (
              <span key={r.k} className={cn('pf-diff-seg', `is-${r.tone}`)} style={{ width: `${(r.v / total) * 100}%` }} />
            ) : null,
          )}
        </div>
      )}
      <ul className="pf-bars">
        {rows.map((r) => {
          const pct = total > 0 ? Math.round((r.v / total) * 100) : 0
          return (
            <li key={r.k} className="pf-bar-row">
              <span className="pf-bar-name">
                <span className={cn('pf-bar-dot', `is-${r.tone}`)} aria-hidden="true" />
                {r.k}
              </span>
              <span className="pf-bar-num">
                {r.v.toLocaleString()} {total > 0 ? `(${pct}%)` : ''}
              </span>
              <span className="pf-bar-track" aria-hidden="true">
                <motion.span
                  className={cn('pf-bar-fill', `is-${r.tone}`)}
                  initial={{ scaleX: still ? r.v / max : 0 }}
                  whileInView={{ scaleX: r.v / max }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.65, ease: EASE }}
                />
              </span>
            </li>
          )
        })}
      </ul>
      {d.unrated > 0 && <p className="pf-note mt-3">+{d.unrated.toLocaleString()} unrated problems solved.</p>}
    </div>
  )
}

/** Topic mastery bars. */
export function TopicBars({ topics }: { topics: { topic: string; solved: number }[] }) {
  const still = useReducedMotion()
  if (!topics.length) return <p className="pf-note">Solve problems to track your strongest topics here.</p>
  const max = Math.max(...topics.map((t) => t.solved))
  return (
    <ul className="pf-bars">
      {topics.slice(0, 8).map((t) => (
        <li key={t.topic} className="pf-bar-row">
          <span className="pf-bar-name">{t.topic}</span>
          <span className="pf-bar-num">{t.solved}</span>
          <span className="pf-bar-track" aria-hidden="true">
            <motion.span
              className="pf-bar-fill"
              initial={{ scaleX: still ? t.solved / max : 0 }}
              whileInView={{ scaleX: t.solved / max }}
              viewport={{ once: true }}
              transition={{ duration: 0.65, ease: EASE }}
            />
          </span>
        </li>
      ))}
    </ul>
  )
}

/** Language stack bars. */
export function LanguageList({ langs }: { langs: NonNullable<Showcase['languages']> }) {
  if (!langs.length) return <p className="pf-note">No submissions recorded yet.</p>
  const total = langs.reduce((a, l) => a + l.submissions, 0) || 1
  return (
    <ul className="pf-bars">
      {langs.slice(0, 6).map((l) => {
        const pct = Math.round((l.submissions / total) * 100)
        return (
          <li key={l.language} className="pf-bar-row">
            <span className="pf-bar-name">{langName(l.language)}</span>
            <span className="pf-bar-num">
              {l.submissions} · {pct}%
            </span>
            <span className="pf-bar-track" aria-hidden="true">
              <span className="pf-bar-fill" style={{ transform: `scaleX(${pct / 100})` }} />
            </span>
          </li>
        )
      })}
    </ul>
  )
}

/** Rectangular milestone tile (replaces circular wax seal). */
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

/** Compact Milestones Bento card. */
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
        <p className="pf-note">Solve your first problem to unlock your first milestone.</p>
      )}
    </Folio>
  )
}

const JUDGE: Record<string, { name: string; url: (h: string) => string }> = {
  codeforces: { name: 'Codeforces', url: (h) => `https://codeforces.com/profile/${encodeURIComponent(h)}` },
  atcoder: { name: 'AtCoder', url: (h) => `https://atcoder.jp/users/${encodeURIComponent(h)}` },
  leetcode: { name: 'LeetCode', url: (h) => `https://leetcode.com/u/${encodeURIComponent(h)}/` },
}

/** Connected Platforms card for the Identity Sidebar. */
export function Bridge({ linked, isSelf }: { linked: NonNullable<Showcase['linked']>; isSelf: boolean }) {
  if (!linked.length && !isSelf) return null
  return (
    <Folio kicker="Integrations" title="Connected Judges" className="p-4">
      {linked.length ? (
        <ul className="pf-judges">
          {linked.map((l) => {
            const j = JUDGE[l.platform] ?? { name: l.platform, url: () => '#' }
            return (
              <li key={l.platform} className="pf-judge-row">
                <div className="pf-judge-left">
                  <span className="pf-judge-name">{j.name}</span>
                  <a className="pf-judge-handle" href={j.url(l.handle)} target="_blank" rel="noopener noreferrer">
                    @{l.handle}
                  </a>
                </div>
                <div className="pf-judge-right">
                  {l.rating != null && <div>{l.rating} rating</div>}
                  {l.solved != null && <div>{l.solved.toLocaleString()} solved</div>}
                </div>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="pf-note">
          No judges linked yet.{' '}
          <Link to="/settings?tab=platform" className="text-accent-brand hover:underline">
            Connect Codeforces, AtCoder or LeetCode
          </Link>
          .
        </p>
      )}
    </Folio>
  )
}
