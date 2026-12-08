/*
  The top of the Problems page (owner's ask, 2026-12: "very modern, not basic").
  Three solid boxes, after LeetCode's problem list: your progress as a ring
  with Easy / Medium / Hard bars, one problem of the day (the same for
  everyone on a date), and the platforms as tiles that filter the list. Under
  them, the commonest topics as one row of chips. Every number comes from
  GET /api/problems/summary (the catalog and your own progress); nothing is
  invented.
*/
import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, CheckCircle2 } from 'lucide-react'
import { topicLabel } from '@/lib/topics'
import { useSources } from '@/lib/sources'
import { cn } from '@/lib/utils'

export interface ProblemsSummary {
  ok: boolean
  total: number
  solved: number
  attempted: number
  platforms: { id: string; count: number }[]
  bands: Record<'easy' | 'medium' | 'hard' | 'unrated', { total: number; solved: number }>
  topics: { id: string; count: number }[]
  daily: {
    id: number
    title: string
    platform: string
    problem_id: string
    rating: number
    topics: string[]
    solve_status: string
    day: string
  } | null
}

const BANDS = [
  { id: 'easy', label: 'Easy', tone: 'var(--pp-easy)', filter: 'easy' },
  { id: 'medium', label: 'Medium', tone: 'var(--pp-medium)', filter: 'medium' },
  { id: 'hard', label: 'Hard', tone: 'var(--pp-hard)', filter: 'hard' },
] as const

const fmt = (n: number) => n.toLocaleString('en-IN')

/** A ring of the three bands' solved shares, drawn as arcs end to end. */
function Ring({ s }: { s: ProblemsSummary }) {
  const R = 46
  const C = 2 * Math.PI * R
  const rated = s.bands.easy.total + s.bands.medium.total + s.bands.hard.total || 1
  // Where each band's slice starts on the ring (its share of the rated problems).
  const slices = BANDS.map((b) => (s.bands[b.id].total / rated) * C)
  const starts = slices.map((_, k) => slices.slice(0, k).reduce((x, y) => x + y, 0))
  return (
    <div className="pp-ring">
      <svg viewBox="0 0 112 112" aria-hidden="true">
        <circle cx="56" cy="56" r={R} className="pp-ring-track" />
        {BANDS.map((b, k) => {
          // Each band owns a slice of the ring in proportion to its size; the
          // part of that slice you have solved is drawn in the band's colour.
          const done = s.bands[b.id].total ? (s.bands[b.id].solved / s.bands[b.id].total) * slices[k] : 0
          const start = starts[k]
          return done > 0 ? (
            <circle
              key={b.id}
              cx="56"
              cy="56"
              r={R}
              className="pp-ring-arc"
              style={{ stroke: b.tone }}
              strokeDasharray={`${Math.max(done, 1.5)} ${C}`}
              strokeDashoffset={-start}
            />
          ) : null
        })}
      </svg>
      <div className="pp-ring-label">
        <strong>{fmt(s.solved)}</strong>
        <span>solved</span>
      </div>
    </div>
  )
}

export function ProblemsOverview({
  summary,
  platform,
  difficulty,
  topics,
  onPlatform,
  onDifficulty,
  onTopic,
}: {
  summary: ProblemsSummary | null
  platform: string
  difficulty: string
  topics: string[]
  onPlatform: (id: string) => void
  onDifficulty: (id: string) => void
  onTopic: (id: string) => void
}) {
  const sources = useSources()
  const labelOf = (id: string) => sources.find((x) => x.id === id)?.label ?? id
  if (!summary) {
    return (
      <div className="pp-overview" aria-busy="true">
        <div className="pp-box ui-solid pp-skel" />
        <div className="pp-box ui-solid pp-skel" />
        <div className="pp-box ui-solid pp-skel" />
      </div>
    )
  }
  const d = summary.daily
  return (
    <>
      <section className="pp-overview" aria-label="Overview">
        {/* Your progress */}
        <div className="pp-box ui-solid pp-progress">
          <Ring s={summary} />
          <div className="pp-bands">
            <p className="pp-kicker">Your progress</p>
            {BANDS.map((b) => {
              const band = summary.bands[b.id]
              const pct = band.total ? (band.solved / band.total) * 100 : 0
              const on = difficulty === b.filter
              return (
                <button
                  key={b.id}
                  type="button"
                  className="pp-band"
                  aria-pressed={on}
                  onClick={() => onDifficulty(on ? 'all' : b.filter)}
                  style={{ ['--pp-tone' as string]: b.tone }}
                  title={on ? 'Show every difficulty' : `Show ${b.label.toLowerCase()} problems`}
                >
                  <span className="pp-band-head">
                    <span className="pp-band-name">{b.label}</span>
                    <span className="pp-band-count">
                      {fmt(band.solved)}
                      <span> / {fmt(band.total)}</span>
                    </span>
                  </span>
                  <span className="pp-band-bar" aria-hidden="true">
                    <span style={{ width: `${pct}%` }} />
                  </span>
                </button>
              )
            })}
            {summary.attempted > 0 && (
              <p className="pp-note">
                {fmt(summary.attempted)} tried and not solved yet ·{' '}
                <Link to="/problems?status=attempted" className="pp-link">
                  Finish them
                </Link>
              </p>
            )}
          </div>
        </div>

        {/* Problem of the day */}
        <div className="pp-box ui-solid pp-daily">
          <p className="pp-kicker">
            <CalendarDays className="size-3.5" aria-hidden="true" /> Problem of the day
          </p>
          {d ? (
            <>
              <h2 className="pp-daily-title">{d.title}</h2>
              <p className="pp-daily-meta">
                <span>{labelOf(d.platform)}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{d.problem_id}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">Rated {d.rating}</span>
              </p>
              {d.topics.length > 0 && (
                <p className="pp-daily-topics">
                  {d.topics.slice(0, 3).map((t) => (
                    <span key={t}>{topicLabel(t)}</span>
                  ))}
                </p>
              )}
              <div className="pp-daily-foot">
                {d.solve_status === 'solved' ? (
                  <span className="pp-done">
                    <CheckCircle2 className="size-4" aria-hidden="true" /> Solved today's problem
                  </span>
                ) : (
                  <span className="pp-note">A new one every day, the same for everyone.</span>
                )}
                <Link to={`/solve/${d.id}`} className="pp-go">
                  {d.solve_status === 'solved' ? 'Open' : 'Solve'} <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
            </>
          ) : (
            <p className="pp-note">No rated problems yet.</p>
          )}
        </div>

        {/* Platforms */}
        <div className="pp-box ui-solid pp-platforms">
          <p className="pp-kicker">
            {fmt(summary.total)} problems from {summary.platforms.length} judge{summary.platforms.length === 1 ? '' : 's'}
          </p>
          <div className="pp-plat-grid">
            {summary.platforms.slice(0, 6).map((p) => {
              const on = platform === p.id
              return (
                <button
                  key={p.id}
                  type="button"
                  className="pp-plat"
                  aria-pressed={on}
                  onClick={() => onPlatform(on ? 'all' : p.id)}
                  title={on ? 'Show every platform' : `Show only ${labelOf(p.id)}`}
                >
                  <span className="pp-plat-name">{labelOf(p.id)}</span>
                  <span className="pp-plat-count">
                    {fmt(p.count)} · {Math.round((p.count / (summary.total || 1)) * 100)}%
                  </span>
                  <span className="pp-plat-bar" aria-hidden="true">
                    <span style={{ width: `${(p.count / (summary.total || 1)) * 100}%` }} />
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {summary.topics.length > 0 && (
        <div className="pp-topics" role="group" aria-label="Popular topics">
          {summary.topics.map((t) => {
            const on = topics.includes(t.id)
            return (
              <button key={t.id} type="button" className={cn('pp-topic', on && 'is-on')} aria-pressed={on} onClick={() => onTopic(t.id)}>
                {topicLabel(t.id)}
                <span>{fmt(t.count)}</span>
              </button>
            )
          })}
        </div>
      )}
    </>
  )
}
