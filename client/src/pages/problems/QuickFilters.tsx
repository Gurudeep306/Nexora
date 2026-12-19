/*
  Problems: how far you are per difficulty, and the filters people use most,
  always in view (lane P-B; docs/redesign/polish/research/practice.md). After
  LeetCode's topic chips and progress ring and the shadcn/ui data table's
  faceted toolbar (MIT). Every chip writes the same address the Filter
  popover writes, so the two never disagree. Bands follow 04 §2.1 (D27):
  easy below 1200, medium 1200–1899, hard 1900 and up (src/difficulty.js).
*/
import { Link } from 'react-router-dom'
import type { ProblemsSummary } from '@/components/problems/ProblemsOverview'
import { topicLabel } from '@/lib/topics'
import type { ProblemFilters, StatusFilter } from './problemsLogic'

const nf = (n: number) => n.toLocaleString('en-IN')

/** Each band as the filter's rating range (ratings are in hundreds). */
const BAND_RANGE = {
  easy: { min: null, max: 1100, label: 'Easy', sub: 'below 1200' },
  medium: { min: 1200, max: 1800, label: 'Medium', sub: '1200–1899' },
  hard: { min: 1900, max: null, label: 'Hard', sub: '1900 and up' },
} as const
type Band = keyof typeof BAND_RANGE
const BANDS: Band[] = ['easy', 'medium', 'hard']

const STATUSES: { id: StatusFilter; label: string }[] = [
  { id: '', label: 'All' },
  { id: 'unsolved', label: 'Not tried' },
  { id: 'attempted', label: 'Tried' },
  { id: 'solved', label: 'Solved' },
]

const bandOf = (f: ProblemFilters): Band | null => BANDS.find((b) => BAND_RANGE[b].min === f.min && BAND_RANGE[b].max === f.max) ?? null

/** Solved of total per band, each a link to that band (signed in only). */
export function BandStrip({ s }: { s: ProblemsSummary }) {
  return (
    <ul className="ipq-bands" aria-label="Solved by difficulty">
      {BANDS.map((b) => {
        const x = s.bands[b]
        const share = x.total ? Math.round((x.solved / x.total) * 100) : 0
        const r = BAND_RANGE[b]
        const to = `/problems?${new URLSearchParams([...(r.min != null ? [['min', String(r.min)]] : []), ...(r.max != null ? [['max', String(r.max)]] : [])]).toString()}`
        return (
          <li key={b}>
            <Link to={to} className="ipq-band" data-band={b}>
              <span className="ipq-band-top">
                <span className="ipq-band-name">{BAND_RANGE[b].label}</span>
                <span className="ipq-band-n tnum">
                  {nf(x.solved)} <span className="ipq-of">of {nf(x.total)}</span>
                </span>
              </span>
              <span className="ipq-bar" aria-hidden="true">
                <span style={{ inlineSize: `${x.solved ? Math.max(2, share) : 0}%` }} />
              </span>
              <span className="ipq-band-sub tnum">
                {share}% · {BAND_RANGE[b].sub}
              </span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

/** The quick filters: status, difficulty and the most common topics, as toggles. */
export function QuickFilters({ f, s, signedIn, onApply }: { f: ProblemFilters; s: ProblemsSummary | null; signedIn: boolean; onApply: (next: ProblemFilters) => void }) {
  const band = bandOf(f)
  const topics = (s?.topics ?? []).slice(0, 8)
  return (
    <div className="ipq" role="group" aria-label="Quick filters">
      {signedIn && (
        <div className="ipq-row" role="group" aria-label="Status">
          {STATUSES.map((x) => (
            <button key={x.id || 'all'} type="button" className="ipq-chip" aria-pressed={f.status === x.id} onClick={() => onApply({ ...f, status: x.id })}>
              {x.label}
            </button>
          ))}
        </div>
      )}
      <div className="ipq-row" role="group" aria-label="Difficulty">
        {BANDS.map((b) => (
          <button
            key={b}
            type="button"
            className="ipq-chip"
            data-band={b}
            aria-pressed={band === b}
            onClick={() => onApply(band === b ? { ...f, min: null, max: null } : { ...f, min: BAND_RANGE[b].min, max: BAND_RANGE[b].max })}
          >
            <span className="ipq-dot" aria-hidden="true" />
            {BAND_RANGE[b].label}
            {s && <span className="ipq-count tnum">{nf(s.bands[b].total)}</span>}
          </button>
        ))}
      </div>
      {topics.length > 0 && (
        <div className="ipq-row" role="group" aria-label="Topics">
          {topics.map((t) => {
            const on = f.topics.includes(t.id)
            return (
              <button key={t.id} type="button" className="ipq-chip" aria-pressed={on} onClick={() => onApply({ ...f, topics: on ? f.topics.filter((x) => x !== t.id) : [...f.topics, t.id] })}>
                {topicLabel(t.id)}
                <span className="ipq-count tnum">{nf(t.count)}</span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
