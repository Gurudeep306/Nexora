/*
  Jobs: the small parts every Jobs page shares (docs/jobs/README.md §13.1):
  the company logo tile (a fixed tile on a neutral ground in both modes, a
  monogram while there is no logo), the two-line opening row of the feed, the
  state chips, and the Save button that writes to the tracker.
*/
import { memo, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Bookmark, BookmarkCheck, BriefcaseBusiness, CalendarClock, Check, EyeOff, GraduationCap, Laptop, MapPin, Wallet } from '@/components/icon/lucide'
import { initials, monogramTone } from '@/components/sc/monogram'
import { cn } from '@/lib/utils'
import { logoUrl } from './jobsApi'
import { prefetchOpening, rememberCard } from './device'
import { LEVEL_LABEL, TRACK_LABEL, TYPE_LABEL, WORKPLACE_LABEL, closingSoon, expText, isNew, jobHref, shortAgo, type JobCard, type TrackState } from './jobsData'

/* ── Logo ───────────────────────────────────────────────────────────────── */

// What each company's logo turned out to be in this tab: once known, it draws at once.
const known = new Map<string, 'ok' | 'none'>()

/**
 * The initials are drawn first and the logo covers them when it has arrived,
 * so a tile is never empty, broken or a white flash on dark.
 */
export function CompanyLogo({ id, name, size = 'md', className }: { id: string; name: string; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  return <LogoTile key={id} id={id} name={name} size={size} className={className} />
}

function LogoTile({ id, name, size, className }: { id: string; name: string; size: 'sm' | 'md' | 'lg'; className?: string }) {
  const [state, setState] = useState<'wait' | 'ok' | 'none'>(() => known.get(id) ?? 'wait')
  const settle = (to: 'ok' | 'none') => {
    known.set(id, to)
    setState(to)
  }
  return (
    <span className={cn('jb-logo', className)} data-size={size} data-state={state} data-tone={state === 'ok' ? undefined : monogramTone(id)} aria-hidden="true">
      {state !== 'ok' && <span className="jb-logo-mono">{initials(name)}</span>}
      {state !== 'none' && <img src={logoUrl(id)} alt="" loading="lazy" decoding="async" onLoad={(e) => settle(e.currentTarget.naturalWidth ? 'ok' : 'none')} onError={() => settle('none')} />}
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
  if (t < now) return 'Closed'
  // Counted in calendar days: at 11 pm, a last date tomorrow evening is "tomorrow".
  const midnight = (ms: number) => new Date(ms).setHours(0, 0, 0, 0)
  const days = Math.round((midnight(t) - midnight(now)) / 86400e3)
  if (days === 0) return 'Closes today'
  if (days === 1) return 'Closes tomorrow'
  return `Closes in ${days} days`
}

// Made once: a formatter per date cost the feed's first draw about 15 ms.
const DAY = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' })
const DAY_YEAR = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
export const fmtDate = (iso: string | null | undefined, withYear = false) => {
  if (!iso) return ''
  const d = new Date(iso)
  if (!Number.isFinite(d.getTime())) return ''
  return (withYear || d.getFullYear() !== new Date().getFullYear() ? DAY_YEAR : DAY).format(d)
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
  /** Where it stands in the member's tracker. */
  track?: TrackState | null
  /** Save from the row; left out where saving is not offered. */
  onSave?: (job: JobCard) => void
  /** Not interested: the row leaves this list (with Undo). */
  onHide?: (job: JobCard) => void
  /** Opened before on this device: shown quieter. */
  seen?: boolean
  /** How many of its skills the member knows (0: not said). */
  match?: number
  index?: number
  /** On the company's own page the company name is left out. */
  hideCompany?: boolean
}

/** Aggregators whose terms ask for their credit on every listing shown (Adzuna: at least 116 × 23 px, linked to its Indian site). */
export const BOARD_CREDIT: Record<string, { text: string; url: string }> = {
  adzuna: { text: 'Jobs by Adzuna', url: 'https://www.adzuna.in' },
  jooble: { text: 'Jobs by Jooble', url: 'https://in.jooble.org' },
}

const SKILLS_SHOWN = 4

/**
 * One opening in a list: the logo, the title (a link to the opening's own
 * page, stretched over the row), the company and place, then the facts a
 * student scans for and the first skills it asks for. Save and Hide sit above
 * the stretched link. The page starts loading when the pointer rests on the
 * row, so it opens at once.
 */
export const JobRow = memo(function JobRow({ job, track, onSave, onHide, seen, match = 0, index, hideCompany }: RowProps) {
  const fresh = isNew(job)
  const closing = closingSoon(job.closesAt)
  const saved = !!track
  // The highlights a student scans for: pay, experience, type, work mode, last date.
  const hl: { key: string; icon: typeof MapPin; text: string; strong?: boolean }[] = []
  if (job.pay) hl.push({ key: 'pay', icon: Wallet, text: job.pay, strong: true })
  if (job.type && job.type !== 'fulltime') hl.push({ key: 'type', icon: GraduationCap, text: TYPE_LABEL[job.type] ?? job.type })
  const exp = expText(job.exp)
  if (exp) hl.push({ key: 'exp', icon: BriefcaseBusiness, text: exp })
  else if (job.level && job.type !== 'internship' && job.level !== 'internship') hl.push({ key: 'lvl', icon: BriefcaseBusiness, text: LEVEL_LABEL[job.level] ?? job.level })
  if (job.workplace && job.workplace !== 'onsite' && !job.places.some((p) => p.toLowerCase().includes(job.workplace as string))) hl.push({ key: 'mode', icon: Laptop, text: WORKPLACE_LABEL[job.workplace] })
  if (job.closesAt && !closing) hl.push({ key: 'by', icon: CalendarClock, text: `Apply by ${fmtDate(job.closesAt)}` })
  const timer = useRef<number | undefined>(undefined)
  const warm = () => {
    rememberCard(job)
    prefetchOpening(job.id)
  }
  return (
    <div
      className="jb-item"
      data-index={index}
      data-seen={seen || undefined}
      onPointerEnter={(e) => {
        if (e.pointerType !== 'mouse') return
        timer.current = window.setTimeout(warm, 90)
      }}
      onPointerLeave={() => window.clearTimeout(timer.current)}
    >
      <CompanyLogo id={job.company.id} name={job.company.name} />
      <div className="jb-item-main">
        <Link className="jb-item-link" to={jobHref(job.id, job.title)} onClick={() => rememberCard(job)} onTouchStart={warm} onFocus={() => rememberCard(job)}>
          <span className="jb-item-title">{job.title}</span>
          {seen && <span className="sr-only"> (viewed)</span>}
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
        {(hl.length > 0 || match > 0) && (
          <ul className="jb-hl" aria-label="Highlights">
            {hl.map(({ key, icon: Ico, text, strong }) => (
              <li key={key} data-strong={strong || undefined}>
                <Ico aria-hidden="true" />
                {text}
              </li>
            ))}
            {match > 0 && (
              <li data-match>
                <Check aria-hidden="true" />
                {match === 1 ? '1 of your skills' : `${match} of your skills`}
              </li>
            )}
          </ul>
        )}
        {job.skills.length > 0 && (
          <p className="jb-item-skills">
            <span className="sr-only">Skills: </span>
            {job.skills.slice(0, SKILLS_SHOWN).join(' · ')}
            {job.skills.length > SKILLS_SHOWN && ` +${job.skills.length - SKILLS_SHOWN}`}
          </p>
        )}
      </div>
      <div className="jb-item-side">
        <span className="jb-item-when">
          {track && track !== 'saved' ? <Chip tone="ok">{TRACK_LABEL[track]}</Chip> : closing ? <Chip tone="warn">{closesWords(job.closesAt)}</Chip> : fresh ? <Chip tone="area">New</Chip> : null}
          <span className="jb-item-age" title={`${job.postedAt ? 'Posted' : 'First seen'} ${fmtDate(job.postedAt || job.firstSeen, true)}`}>
            {shortAgo(job.postedAt || job.firstSeen)}
          </span>
        </span>
        <span className="jb-item-acts">
          {onHide && (
            <button type="button" className="jb-item-save jb-item-hide" aria-label={`Not interested in ${job.title}`} title="Not interested (x)" onClick={() => onHide(job)}>
              <EyeOff aria-hidden="true" />
            </button>
          )}
          {onSave ? (
            <button type="button" className="jb-item-save" data-on={saved || undefined} aria-pressed={saved} aria-label={`${saved ? 'Saved' : 'Save'}: ${job.title}`} title={saved ? 'Saved (s)' : 'Save (s)'} onClick={() => onSave(job)}>
              {saved ? <BookmarkCheck aria-hidden="true" /> : <Bookmark aria-hidden="true" />}
            </button>
          ) : saved ? (
            <BookmarkCheck className="jb-item-saved" aria-label="Saved" />
          ) : null}
        </span>
      </div>
    </div>
  )
})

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
