/*
  Jobs: the shapes the API sends (src/routes/jobs.js), the filters as they
  live in the address, and the small helpers every Jobs page uses
  (docs/jobs/README.md §13–14). Pure: tests/jobs-client.test.js reads it.
*/

export interface JobCard {
  id: number
  title: string
  company: { id: string; name: string; domain: string | null; kind?: string | null }
  places: string[]
  placeCount: number
  workplace: 'onsite' | 'hybrid' | 'remote' | null
  type: string | null
  level: string | null
  field: string | null
  fieldLabel: string | null
  exp: { min: number; max: number | null } | null
  pay: string | null
  postedAt: string | null
  firstSeen: string
  lastChecked: string
  closesAt: string | null
  updated: boolean
  skills: string[]
  trust: number
  own: boolean
  source: string
}

export interface FacetValue {
  value: string
  label: string
  count: number
}
export interface Facets {
  city: FacetValue[]
  workplace: FacetValue[]
  type: FacetValue[]
  level: FacetValue[]
  field: FacetValue[]
  company: FacetValue[]
  kind: FacetValue[]
  skills: FacetValue[]
  country: FacetValue[]
  exp: (FacetValue & { from: number; to: number })[]
  expStated: number
  payStated: number
  ctc: { value: number; label: string; count: number }[]
  posted: { value: number; label: string; count: number }[]
  closing: { value: number; label: string; count: number }[]
  source: FacetValue[]
  /** How many openings match with Early career only on. */
  early?: number
  fresher?: number
}

export interface FeedResponse {
  total: number
  items: JobCard[]
  facets?: Facets
}

export interface JobSection {
  id: string
  title: string
  heading: string | null
  html: string
}

export interface JobSkill {
  id: string
  name: string
  group: string
  quote: string
  /** Where Nexora teaches it (content/jobs/skill-learn.json), when it does. */
  learn?: { label: string; to: string } | null
}

/** A search the member keeps: its filters as they stand in the address. */
export interface SavedSearch {
  id: number
  name: string
  query: string
  alert: boolean
  seenAt: string
  createdAt: string
  total: number
  /** Openings first seen since the member last looked. */
  fresh: number
}
export interface SkillRef {
  id: string
  name: string
}
export interface SkillList {
  groups: Record<string, string>
  skills: (SkillRef & { group: string })[]
}

export interface JobDetail {
  opening: {
    id: number
    title: string
    status: 'open' | 'closed'
    closedAt: string | null
    field: string | null
    fieldLabel: string | null
    level: string | null
    levelLabel: string | null
    type: string | null
    typeLabel: string | null
    workplace: string | null
    places: { text: string; city: string | null; state: string | null; country: string | null; remote: boolean }[]
    department: string | null
    pay: { min: number | null; max: number | null; currency: string; period: string; quote: string | null; text: string | null } | null
    exp: { min: number; max: number | null; quote: string | null } | null
    postedAt: string | null
    firstSeen: string
    lastSeen: string
    lastChecked: string
    closesAt: string | null
    applyUrl: string
    url: string | null
    reqId: string | null
    trust: number
    trustReasons: { id: string; points: number; text: string }[]
    reviewState?: string
    cseReason?: string
    sections: JobSection[]
    html: string
    skills: JobSkill[]
    version: number
    appliedCount: number | null
  }
  company: { id: string; name: string; domain: string | null; kind: string | null; hq: string | null; about: string | null; careers_url: string | null; open_count: number; india_count: number } | null
  sources: { id: string; label: string; tier: number; url: string | null; firstSeen: string; lastSeen: string; credit: { text: string; url: string } | null }[]
  versions: { version: number; changedAt: string; fields: Record<string, { was: unknown; now: unknown }> }[]
  similar: JobCard[]
  tracker: TrackerEntry | null
}

export const TRACK_STATES = ['saved', 'applied', 'assessment', 'interview', 'offer', 'joined', 'rejected', 'withdrawn'] as const
export type TrackState = (typeof TRACK_STATES)[number]
export const TRACK_LABEL: Record<TrackState, string> = {
  saved: 'Saved',
  applied: 'Applied',
  assessment: 'Online test',
  interview: 'Interviewing',
  offer: 'Offer',
  joined: 'Joined',
  rejected: 'Not selected',
  withdrawn: 'Withdrew',
}

export interface TrackerEntry {
  state: TrackState
  note: string | null
  applied_at?: string | null
  updated_at?: string
}

export interface TrackerItem {
  id: number
  state: TrackState
  note: string | null
  appliedAt: string | null
  createdAt: string
  updatedAt: string
  history: { state: TrackState; at: string }[]
  /** The next step the member wrote down: a day ("2026-12-24") and what it is. */
  next: { at: string | null; what: string | null } | null
  title: string
  company: { id: string; name: string; domain: string | null }
  status: 'open' | 'closed'
  closesAt: string | null
  applyUrl: string
  places: string[]
}

export interface CompanyRow {
  id: string
  name: string
  domain: string | null
  kind: string | null
  open: number
  here: number
  /** Openings Nexora first saw in the last 7 days. */
  week?: number
  checkedAt: string | null
}

export interface CompanyDetail {
  company: { id: string; name: string; domain: string | null; kind: string | null; hq: string | null; about: string | null; careers_url: string | null; ats_kind: string | null; checkedAt: string | null }
  openings: JobCard[]
  timeline: { month: string; opened: number; india: number }[]
  facts: { open: number; india: number; closedLast30: number; medianAgeDays: number | null; since: string | null }
}

export interface JobStats {
  openings: number
  india: number
  companies: number
  newThisWeek: number
  lastRun: string | null
}

/* ── Filters in the address ─────────────────────────────────────────────── */

export type Where = 'india' | 'world' | 'abroad'
export type Sort = 'match' | 'new' | 'pay' | 'closing' | 'exp' | 'relevance' | 'early'

export interface JobFilters {
  q: string
  where: Where
  city: string[]
  country: string[]
  workplace: string[]
  type: string[]
  level: string[]
  field: string[]
  company: string[]
  kind: string[]
  skills: string[]
  exp: string // "0-1", "1-3", … or ''
  expStated: boolean
  ctcMin: number | null
  payStated: boolean
  posted: number | null
  closing: number | null
  source: 'all' | 'own'
  /** '1': early career (internships, apprenticeships, fresher roles, a year or less); 'fresher': open to no experience at all. */
  early: '' | '1' | 'fresher'
  sort: Sort | ''
}

const LISTS = ['city', 'country', 'workplace', 'type', 'level', 'field', 'company', 'kind', 'skills'] as const
type ListKey = (typeof LISTS)[number]

const csv = (v: string | null) => (v ? v.split(',').map((s) => s.trim()).filter(Boolean) : [])
const num = (v: string | null) => (v != null && v !== '' && Number.isFinite(Number(v)) ? Number(v) : null)

export function fromParams(p: URLSearchParams): JobFilters {
  const where = p.get('where')
  const sort = p.get('sort')
  const early = p.get('early')
  return {
    q: p.get('q') ?? '',
    where: where === 'world' || where === 'abroad' ? where : 'india',
    city: csv(p.get('city')),
    country: csv(p.get('country')),
    workplace: csv(p.get('workplace')),
    type: csv(p.get('type')),
    level: csv(p.get('level')),
    field: csv(p.get('field')),
    company: csv(p.get('company')),
    kind: csv(p.get('kind')),
    skills: csv(p.get('skills')),
    exp: /^\d+-\d+$/.test(p.get('exp') ?? '') ? p.get('exp')! : '',
    expStated: p.get('exp_stated') === '1',
    ctcMin: num(p.get('ctc_min')),
    payStated: p.get('pay') === 'stated',
    posted: num(p.get('posted')),
    closing: num(p.get('closing')),
    source: p.get('source') === 'own' ? 'own' : 'all',
    early: early === '1' || early === 'fresher' ? early : '',
    sort: sort === 'match' || sort === 'new' || sort === 'early' || sort === 'pay' || sort === 'closing' || sort === 'exp' || sort === 'relevance' ? sort : '',
  }
}

/** The filters as address parameters (empty ones left out; other parameters kept). */
export function toParams(f: JobFilters, base?: URLSearchParams): URLSearchParams {
  const p = new URLSearchParams(base)
  const set = (k: string, v: string | null | undefined) => (v ? p.set(k, v) : p.delete(k))
  set('q', f.q.trim())
  set('where', f.where === 'india' ? '' : f.where)
  for (const k of LISTS) set(k, f[k].join(','))
  set('exp', f.exp)
  set('exp_stated', f.expStated ? '1' : '')
  set('ctc_min', f.ctcMin != null ? String(f.ctcMin) : '')
  set('pay', f.payStated ? 'stated' : '')
  set('posted', f.posted != null ? String(f.posted) : '')
  set('closing', f.closing != null ? String(f.closing) : '')
  set('source', f.source === 'own' ? 'own' : '')
  set('early', f.early)
  set('sort', f.sort)
  p.delete('offset')
  return p
}

/** The query the API takes. */
export function apiQuery(f: JobFilters, offset = 0, limit = 30): Record<string, string | number> {
  const q: Record<string, string | number> = { limit, offset }
  const p = toParams(f)
  const [from, to] = f.exp ? f.exp.split('-') : []
  p.delete('exp')
  for (const [k, v] of p) q[k] = v
  if (from != null) {
    q.exp_from = from
    q.exp_to = to
  }
  return q
}

export const EMPTY: JobFilters = fromParams(new URLSearchParams())

export function clearFilters(f: JobFilters): JobFilters {
  return { ...EMPTY, q: f.q, where: f.where, early: f.early, sort: f.sort }
}

/** Applied filters as removable chips. */
export function tokens(f: JobFilters, facets?: Facets): { key: string; label: string; clear: (f: JobFilters) => JobFilters }[] {
  const out: { key: string; label: string; clear: (f: JobFilters) => JobFilters }[] = []
  const labelOf = (k: ListKey, v: string) => facets?.[k]?.find((x) => x.value === v)?.label ?? v
  for (const k of LISTS) {
    for (const v of f[k]) out.push({ key: `${k}:${v}`, label: labelOf(k, v), clear: (g) => ({ ...g, [k]: g[k].filter((x) => x !== v) }) })
  }
  if (f.exp) out.push({ key: 'exp', label: facets?.exp.find((x) => x.value === f.exp)?.label ?? `${f.exp} years`, clear: (g) => ({ ...g, exp: '' }) })
  if (f.expStated) out.push({ key: 'exp_stated', label: 'Experience stated', clear: (g) => ({ ...g, expStated: false }) })
  if (f.ctcMin != null) out.push({ key: 'ctc', label: `${f.ctcMin}+ LPA`, clear: (g) => ({ ...g, ctcMin: null }) })
  if (f.payStated) out.push({ key: 'pay', label: 'Pay stated', clear: (g) => ({ ...g, payStated: false }) })
  if (f.posted != null) out.push({ key: 'posted', label: f.posted === 1 ? 'Last 24 hours' : `Last ${f.posted} days`, clear: (g) => ({ ...g, posted: null }) })
  if (f.closing != null) out.push({ key: 'closing', label: `Closing in ${f.closing} days`, clear: (g) => ({ ...g, closing: null }) })
  if (f.source === 'own') out.push({ key: 'source', label: "Company's own site", clear: (g) => ({ ...g, source: 'all' }) })
  return out
}

/** A name for a search made from its own filters: "Internship, Pune, React". */
export function searchName(f: JobFilters, facets?: Facets): string {
  const parts = [f.q.trim() && `“${f.q.trim()}”`, f.early === 'fresher' ? 'Freshers' : f.early && 'Early career', ...tokens(f, facets).map((t) => t.label), f.where === 'abroad' && 'Abroad', f.where === 'world' && 'Everywhere'].filter(Boolean) as string[]
  return (parts.slice(0, 4).join(', ') || 'All openings in India').slice(0, 60)
}

/** The skills a card asks for that the member knows. */
export const known = (names: string[], mine: Set<string>): number => names.reduce((n, s) => n + (mine.has(s) ? 1 : 0), 0)

/** Sentence case for a heading typed in capitals ("ADDITIONAL INFORMATION"); anything else unchanged. */
export const calmHeading = (s: string): string => (s.length > 4 && s === s.toUpperCase() && /[A-Z]{4}/.test(s) ? s[0] + s.slice(1).toLowerCase() : s)

/* ── Words ──────────────────────────────────────────────────────────────── */

export const WORKPLACE_LABEL: Record<string, string> = { onsite: 'On-site', hybrid: 'Hybrid', remote: 'Remote' }
export const TYPE_LABEL: Record<string, string> = { fulltime: 'Full time', internship: 'Internship', contract: 'Contract', parttime: 'Part time', apprentice: 'Apprenticeship' }
export const LEVEL_LABEL: Record<string, string> = { internship: 'Intern', entry: 'Entry level', junior: 'Junior', mid: 'Mid level', senior: 'Senior', lead: 'Lead', manager: 'Manager', director: 'Director' }

export function expText(e: { min: number; max: number | null } | null): string | null {
  if (!e) return null
  if (e.max == null) return e.min === 0 ? 'Freshers welcome' : `${e.min}+ yrs`
  if (e.min === 0 && e.max <= 3) return `Fresher – ${e.max || 1} yr${e.max > 1 ? 's' : ''}`
  return `${e.min}–${e.max} yrs`
}

/** "3 days ago" in short form: 4h, 3d, 2w, 5mo. */
export function shortAgo(iso: string | null | undefined, now = Date.now()): string {
  if (!iso) return ''
  const s = Math.max(0, (now - Date.parse(iso)) / 1000)
  if (!Number.isFinite(s)) return ''
  if (s < 3600) return `${Math.max(1, Math.round(s / 60))}m`
  if (s < 86400) return `${Math.round(s / 3600)}h`
  if (s < 86400 * 14) return `${Math.round(s / 86400)}d`
  if (s < 86400 * 60) return `${Math.round(s / (86400 * 7))}w`
  return `${Math.round(s / (86400 * 30))}mo`
}

/** "Checked 20 minutes ago" words. */
export function agoWords(iso: string | null | undefined, now = Date.now()): string {
  if (!iso) return 'not yet'
  const s = Math.max(0, (now - Date.parse(iso)) / 1000)
  if (s < 90) return 'just now'
  if (s < 3600) return `${Math.round(s / 60)} minutes ago`
  if (s < 7200) return 'an hour ago'
  if (s < 86400) return `${Math.round(s / 3600)} hours ago`
  if (s < 172800) return 'yesterday'
  return `${Math.round(s / 86400)} days ago`
}

export function isNew(c: Pick<JobCard, 'firstSeen'>, now = Date.now()): boolean {
  return now - Date.parse(c.firstSeen) < 48 * 3600e3
}

export function closingSoon(closesAt: string | null, now = Date.now()): boolean {
  if (!closesAt) return false
  const t = Date.parse(closesAt)
  return Number.isFinite(t) && t > now && t - now < 7 * 86400e3
}

const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 70)

/** The address of an opening: /jobs/<id>-<title-slug>. */
export function jobHref(id: number, title: string): string {
  const s = slug(title)
  return `/jobs/${id}${s ? `-${s}` : ''}`
}
export const companyHref = (id: string) => `/jobs/companies/${encodeURIComponent(id)}`

/** The host an apply link goes to, for "Apply on careers.stripe.com". */
export function hostOf(url: string | null | undefined): string {
  try {
    return new URL(String(url)).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}

const COUNT = new Intl.NumberFormat('en-IN')
export const fmtCount = (n: number) => COUNT.format(n)

/** What the search field and ⌘K offer while typing (server: src/jobs/suggest.js). `count` is in India. */
export interface Suggestions {
  roles: { label: string }[]
  skills: { id: string; label: string; count: number }[]
  companies: { id: string; label: string; count: number; open: number }[]
  cities: { id: string; label: string; count: number }[]
  openings: { id: number; title: string; company: string; place: string | null }[]
}
