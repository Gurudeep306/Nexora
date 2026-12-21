/*
  Jobs: the small parts every Jobs page shares (docs/jobs/README.md §13.1):
  the company logo tile (a fixed tile on a neutral ground in both modes, a
  monogram while there is no logo), the two-line opening row of the feed, the
  state chips, and the Save button that writes to the tracker.
*/
import { memo, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Bookmark, BookmarkCheck, BriefcaseBusiness, ChevronRight, CalendarClock, GraduationCap, Laptop, MapPin, Wallet } from '@/components/icon/lucide'
import { initials, monogramTone } from '@/components/sc/monogram'
import { cn } from '@/lib/utils'
import { logoUrl } from './jobsApi'
import { LEVEL_LABEL, TYPE_LABEL, WORKPLACE_LABEL, closingSoon, expText, isNew, jobHref, shortAgo, type JobCard } from './jobsData'

/* ── Logo ───────────────────────────────────────────────────────────────── */

// Logos that failed once are not asked for again in this tab.
const missing = new Set<string>()

export function CompanyLogo({ id, name, size = 'md', className }: { id: string; name: string; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const [failed, setFailed] = useState(() => missing.has(id))
  return (
    <span className={cn('jb-logo', className)} data-size={size} data-tone={failed ? monogramTone(id) : undefined} aria-hidden="true">
      {failed ? (
        <span className="jb-logo-mono">{initials(name)}</span>
      ) : (
        <img
          src={logoUrl(id)}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => {
            missing.add(id)
            setFailed(true)
          }}
        />
      )}
    </span>
  )
}

/* ── Chips ──────────────────────────────────────────────────────────────── */

export type ChipTone = 'neutral' | 'ok' | 'warn' | 'err' | 'area'
export function Chip({ tone = 'neutral', children, title }: { tone?: ChipTone; children: ReactNode; title?: string }) {
  return (
    <span className="jb-chip" data-tone={tone} title={title}>
      {children}
    </span>
  )
}

/** "Closes in 3 days", "Closes today", or null. */
export function closesWords(closesAt: string | null, now = Date.now()): string | null {
  if (!closesAt) return null
  const t = Date.parse(closesAt)
  if (!Number.isFinite(t)) return null
  const days = Math.ceil((t - now) / 86400e3)
  if (days < 0) return 'Closed'
  if (days === 0) return 'Closes today'
  if (days === 1) return 'Closes tomorrow'
  return `Closes in ${days} days`
}

export const fmtDate = (iso: string | null | undefined, withYear = false) => {
  if (!iso) return ''
  const d = new Date(iso)
  if (!Number.isFinite(d.getTime())) return ''
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', ...(withYear || d.getFullYear() !== new Date().getFullYear() ? { year: 'numeric' } : {}) })
}

/** Where, in a few words: "Bengaluru, Pune +2" or "Remote". */
export function placeWords(c: Pick<JobCard, 'places' | 'placeCount' | 'workplace'>): string {
  const list = c.places.filter(Boolean)
  if (!list.length) return c.workplace === 'remote' ? 'Remote' : 'Place not stated'
  const shown = list.slice(0, 2).join(', ')
  const more = c.placeCount - Math.min(2, list.length)
  return more > 0 ? `${shown} +${more}` : shown
}

/* ── The feed row ───────────────────────────────────────────────────────── */

export interface RowProps {
  job: JobCard
  saved?: boolean
  /** Save from the row (the feed); left out where saving is not offered. */
  onSave?: (job: JobCard) => void
  index?: number
  /** On the company's own page the company name is left out. */
  hideCompany?: boolean
}

/**
 * One opening in a list: the logo, the title (a link to the opening's own
 * page, stretched over the row), the company and place, then quiet facts.
 * Save sits above the stretched link, so the row is one link and one button.
 */
/** Aggregators whose terms ask for their credit on every listing shown (Adzuna: at least 116 × 23 px, linked to its Indian site). */
export const BOARD_CREDIT: Record<string, { text: string; url: string }> = {
  adzuna: { text: 'Jobs by Adzuna', url: 'https://www.adzuna.in' },
  jooble: { text: 'Jobs by Jooble', url: 'https://in.jooble.org' },
}

export const JobRow = memo(function JobRow({ job, saved, onSave, index, hideCompany }: RowProps) {
  const fresh = isNew(job)
  const closing = closingSoon(job.closesAt)
  // The highlights a student scans for: pay, experience, type, work mode, last date.
  const hl: { key: string; icon: typeof MapPin; text: string; strong?: boolean }[] = []
  if (job.pay) hl.push({ key: 'pay', icon: Wallet, text: job.pay, strong: true })
  const exp = expText(job.exp)
  if (exp) hl.push({ key: 'exp', icon: BriefcaseBusiness, text: exp })
  else if (job.level && job.type !== 'internship' && job.level !== 'internship') hl.push({ key: 'lvl', icon: BriefcaseBusiness, text: LEVEL_LABEL[job.level] ?? job.level })
  if (job.type && job.type !== 'fulltime') hl.push({ key: 'type', icon: GraduationCap, text: TYPE_LABEL[job.type] ?? job.type })
  if (job.workplace && job.workplace !== 'onsite') hl.push({ key: 'mode', icon: Laptop, text: WORKPLACE_LABEL[job.workplace] })
  if (job.closesAt) hl.push({ key: 'by', icon: CalendarClock, text: `Apply by ${fmtDate(job.closesAt)}` })
  return (
    <div className="jb-item" data-index={index}>
      <CompanyLogo id={job.company.id} name={job.company.name} />
      <div className="jb-item-main">
        <Link className="jb-item-link" to={jobHref(job.id, job.title)}>
          <span className="jb-item-title">{job.title}</span>
        </Link>
        <p className="jb-item-sub">
          {!hideCompany && <span className="jb-item-co">{job.company.name}</span>}
          <span className="jb-item-place">
            <MapPin aria-hidden="true" />
            {placeWords(job)}
          </span>
          {BOARD_CREDIT[job.source] && (
            <a className="jb-item-credit" href={BOARD_CREDIT[job.source].url} target="_blank" rel="noopener noreferrer nofollow">
              {BOARD_CREDIT[job.source].text}
            </a>
          )}
        </p>
        {hl.length > 0 && (
          <ul className="jb-hl" aria-label="Highlights">
            {hl.map(({ key, icon: Ico, text, strong }) => (
              <li key={key} data-strong={strong || undefined}>
                <Ico aria-hidden="true" />
                {text}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="jb-item-side">
        <span className="jb-item-when">
          {closing ? <Chip tone="warn">{closesWords(job.closesAt)}</Chip> : fresh ? <Chip tone="area">New</Chip> : null}
          <span className="jb-item-age" title={`Posted ${fmtDate(job.postedAt || job.firstSeen, true)}`}>
            {shortAgo(job.postedAt || job.firstSeen)}
          </span>
        </span>
        {onSave ? (
          <button type="button" className="jb-item-save" data-on={saved || undefined} aria-pressed={!!saved} aria-label={saved ? `Saved: ${job.title}` : `Save ${job.title}`} title={saved ? 'Saved' : 'Save'} onClick={() => onSave(job)}>
            {saved ? <BookmarkCheck aria-hidden="true" /> : <Bookmark aria-hidden="true" />}
          </button>
        ) : saved ? (
          <BookmarkCheck className="jb-item-saved" aria-label="Saved" />
        ) : null}
      </div>
      <ChevronRight className="jb-item-go" aria-hidden="true" />
    </div>
  )
})

/* ── Save ───────────────────────────────────────────────────────────────── */

export function SaveButton({ saved, busy, onToggle, compact }: { saved: boolean; busy?: boolean; onToggle: () => void; compact?: boolean }) {
  const Ico = saved ? BookmarkCheck : Bookmark
  return (
    <button
      type="button"
      className="jb-save"
      data-on={saved || undefined}
      data-compact={compact || undefined}
      aria-pressed={saved}
      disabled={busy}
      onClick={onToggle}
      title={saved ? 'Saved to your tracker (s)' : 'Save to your tracker (s)'}
    >
      <Ico aria-hidden="true" />
      {!compact && <span>{saved ? 'Saved' : 'Save'}</span>}
    </button>
  )
}

/** A definition grid of facts: label muted, value primary, each with its quote when the posting gave one. */
export function Facts({ items }: { items: { label: string; value: ReactNode; quote?: string | null }[] }) {
  const shown = items.filter((x) => x.value != null && x.value !== '' && x.value !== false)
  if (!shown.length) return null
  return (
    <dl className="jb-facts">
      {shown.map((x) => (
        <div key={x.label} className="jb-fact">
          <dt>{x.label}</dt>
          <dd>
            {x.value}
            {x.quote && <q className="jb-fact-quote">{x.quote}</q>}
          </dd>
        </div>
      ))}
    </dl>
  )
}
