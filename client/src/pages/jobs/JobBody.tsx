/*
  Jobs: the parts of an opening's own page (docs/jobs/README.md §13.3).

  The description is the heart of it. It is shown in a fixed order a student
  reads best (the role, what you'll do, what they want, nice to have, stack,
  eligibility, pay, place, process, how to apply, the company, legal notes),
  each part under one clear heading, with real lists and the employer's words
  exactly as written (a heading of theirs that differs is kept beside ours).
  "As posted" shows the original order. Nothing is reworded or dropped.
*/
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, BadgeCheck, Bookmark, BookmarkCheck, Briefcase, Building2, ChevronDown, Flag, GraduationCap, History, IndianRupee, Layers, CalendarPlus, Check, ListChecks, MapPin, Plus, Route, Scale, Send, Share2, ShieldCheck, Sparkles, Target, type LucideIcon } from '@/components/icon/lucide'
import { sanitizeHtml } from '@/lib/sanitize'
import { Chip, CompanyLogo, closesWords, fmtDate } from './parts'
import { downloadIcs, icsCalendar } from '@/lib/ics'
import { TRACK_LABEL, WORKPLACE_LABEL, agoWords, calmHeading, closingSoon, companyHref, expText, hostOf, isNew, jobHref, type JobDetail, type JobSection, type JobSkill, type TrackState } from './jobsData'

const ORDER = ['intro', 'role', 'do', 'need', 'nice', 'stack', 'eligibility', 'pay', 'location', 'process', 'apply', 'company', 'legal']

/** The sections in reading order; a section we could not name stays right after the one it followed. */
export function orderedSections(list: JobSection[]): (JobSection & { label: string; anchor: string })[] {
  let last = 0
  const ranked = list
    .filter((s) => s.html.trim())
    .map((s, i) => {
      const r = ORDER.indexOf(s.id)
      const rank = r >= 0 ? r : last + 0.5
      if (r >= 0) last = r
      return { s, rank, i }
    })
    .sort((a, b) => a.rank - b.rank || a.i - b.i)
  return ranked.map(({ s }, n) => ({
    ...s,
    label: s.id === 'other' ? calmHeading(s.heading || '') || 'More' : s.id === 'intro' ? 'Overview' : s.title,
    anchor: `jd-${n}`,
  }))
}

/** Every place, each once ("Remote", "Pune"). */
function placeList(o: JobDetail['opening']): string[] {
  const list = o.places.map((p) => (p.remote ? `Remote${p.country && p.country !== 'IN' ? ` (${p.country})` : ''}` : p.city || p.text))
  const uniq = [...new Set(list.filter(Boolean))]
  return uniq.length ? uniq : o.workplace === 'remote' ? ['Remote'] : []
}

/** The first places in a few words: "Pune, Chennai, Noida +9". */
function placesText(o: JobDetail['opening'], most = 3): string {
  const all = placeList(o)
  // One more name reads better than "+1".
  return all.length <= most + 1 ? all.join(', ') : `${all.slice(0, most).join(', ')} +${all.length - most}`
}

/** Every place, folded after the first few when an employer lists many. */
function AllPlaces({ places }: { places: string[] }) {
  const [open, setOpen] = useState(false)
  if (places.length <= 7) return <>{places.join(', ')}</>
  return (
    <>
      <span>{(open ? places : places.slice(0, 6)).join(', ')}</span>
      <button type="button" className="jb-clear" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? 'Show fewer' : `All ${places.length} places`}
      </button>
    </>
  )
}

/** "Apply", with the destination host under it: the button names where it goes. */
export function ApplyButton({ url, company, block, onApply }: { url: string; company?: string; block?: boolean; onApply?: () => void }) {
  const host = hostOf(url)
  return (
    <a className="jb-apply" data-block={block || undefined} href={url} target="_blank" rel="noopener noreferrer nofollow" onClick={onApply} title={`Opens ${host || 'the company site'} in a new tab`}>
      <span className="jb-apply-label">
        {host ? 'Apply' : `Apply on ${company ? `${company}'s site` : 'the company site'}`}
        <ArrowUpRight aria-hidden="true" />
      </span>
      {host && <span className="jb-apply-host">{host}</span>}
    </a>
  )
}

/* ── Hero ───────────────────────────────────────────────────────────────── */

export function Hero({ data }: { data: JobDetail }) {
  const o = data.opening
  const closed = o.status === 'closed'
  const where = placesText(o)
  const mode = o.workplace && o.workplace !== 'onsite' && !where.toLowerCase().includes(o.workplace) ? WORKPLACE_LABEL[o.workplace] : null
  const line = [where, mode, o.typeLabel && o.type !== 'fulltime' ? o.typeLabel : null].filter(Boolean)
  return (
    <header className="jo-hero">
      <CompanyLogo id={data.company?.id ?? 'x'} name={data.company?.name ?? o.title} size="lg" />
      <div className="jo-hero-text">
        {data.company && (
          <Link className="jo-co" to={companyHref(data.company.id)}>
            {data.company.name}
          </Link>
        )}
        <h1 className="jo-title">{o.title}</h1>
        {line.length > 0 && <p className="jo-line">{line.map((x) => <span key={x as string}>{x}</span>)}</p>}
        <div className="jo-chips">
          {closed ? (
            <Chip tone="err">Closed{o.closedAt ? ` on ${fmtDate(o.closedAt)}` : ''}</Chip>
          ) : closingSoon(o.closesAt) ? (
            <Chip tone="warn">{closesWords(o.closesAt)}</Chip>
          ) : isNew({ firstSeen: o.firstSeen }) ? (
            <Chip tone="area">New</Chip>
          ) : null}
          {o.trust >= 80 && (
            <Chip tone="ok" title={o.trustReasons.map((r) => r.text).join(' · ')}>
              <BadgeCheck aria-hidden="true" /> From the company's own listing
            </Chip>
          )}
          {o.version > 1 && <Chip title="The company changed this opening after we first saw it.">Updated</Chip>}
          {o.closesAt && <span className="jo-when">Posted {agoWords(o.postedAt || o.firstSeen)}</span>}
        </div>
      </div>
    </header>
  )
}

/* ── Highlights (the strip under the hero) ─────────────────────────────── */

export function Highlights({ data }: { data: JobDetail }) {
  const o = data.opening
  const items = [
    o.pay?.text ? { k: 'Pay', v: o.pay.text, q: o.pay.quote } : null,
    o.exp ? { k: 'Experience', v: expText(o.exp), q: o.exp.quote } : o.levelLabel ? { k: 'Level', v: o.levelLabel, q: null } : null,
    // "Internship" once, not as both level and type: show where instead.
    o.typeLabel && !(!o.exp && o.levelLabel === o.typeLabel) ? { k: 'Job type', v: o.typeLabel, q: null } : placesText(o) ? { k: 'Location', v: placesText(o), q: null } : null,
    o.closesAt ? { k: 'Apply by', v: fmtDate(o.closesAt, true), q: null } : o.postedAt ? { k: 'Posted', v: fmtDate(o.postedAt, true), q: null } : null,
  ].filter(Boolean) as { k: string; v: string | null; q: string | null | undefined }[]
  if (!items.length) return null
  return (
    <dl className="jo-hl">
      {items.map((x) => (
        <div key={x.k} title={x.q ? `“${x.q}”` : undefined}>
          <dt>{x.k}</dt>
          <dd>{x.v}</dd>
        </div>
      ))}
    </dl>
  )
}

/* ── The side panel: Apply, save, facts ────────────────────────────────── */

/** The last date as an all-day event with a link back, for any calendar app. */
function addToCalendar(data: JobDetail) {
  const o = data.opening
  if (!o.closesAt) return
  // The day as the member's own clock reads it, like the date on the page.
  const d = new Date(o.closesAt)
  const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  const url = `${window.location.origin}${jobHref(o.id, o.title)}`
  downloadIcs(`apply-by-${date}.ics`, icsCalendar('Job last dates', [{ id: `job-${o.id}`, date, title: `Last date: ${o.title}, ${data.company?.name ?? ''}`, description: url }], new Date()))
}

export function ApplyPanel({ data, track, onSave, onShare, onReport, onApply, onApplied }: { data: JobDetail; track: TrackState | null; onSave: () => void; onShare: () => void; onReport: () => void; onApply: () => void; onApplied: () => void }) {
  const o = data.opening
  // The strip under the title already says pay, experience, type or place, and
  // the date; the panel adds the rest, and the employer's own words for them.
  const facts = [
    { k: 'Experience', v: o.exp?.quote ? expText(o.exp) : null, q: o.exp?.quote },
    { k: 'Pay', v: o.pay?.quote ? o.pay.text : null, q: o.pay?.quote },
    { k: 'Level', v: o.levelLabel && o.exp ? o.levelLabel : null },
    { k: 'Work mode', v: o.workplace ? WORKPLACE_LABEL[o.workplace] ?? o.workplace : null },
    { k: 'Locations', v: placeList(o).length ? <AllPlaces places={placeList(o)} /> : null },
    { k: 'Team', v: o.department },
    { k: 'Field', v: o.fieldLabel },
    { k: 'Posted', v: o.closesAt && o.postedAt ? fmtDate(o.postedAt, true) : null },
    { k: 'Job id', v: o.reqId },
  ].filter((x) => x.v)
  const Saved = track ? BookmarkCheck : Bookmark
  const past = track && track !== 'saved'
  return (
    <aside className="jo-panel" aria-label="Apply and key facts">
      <div className="jo-panel-card">
        {o.status === 'closed' ? (
          <p className="jo-closed">This opening has closed. It stays here so old links still explain what it was.</p>
        ) : (
          <ApplyButton url={o.applyUrl} company={data.company?.name} block onApply={onApply} />
        )}
        <div className="jo-panel-acts">
          {past ? (
            <Link className="jo-act" data-on to={`/jobs/tracker?open=${o.id}`}>
              <Check aria-hidden="true" />
              {TRACK_LABEL[track]}
            </Link>
          ) : (
            <button type="button" className="jo-act" data-on={track || undefined} aria-pressed={!!track} onClick={onSave}>
              <Saved aria-hidden="true" />
              {track ? 'Saved' : 'Save'}
            </button>
          )}
          <button type="button" className="jo-act" onClick={onShare}>
            <Share2 aria-hidden="true" />
            Share
          </button>
          <button type="button" className="jo-act is-icon" onClick={onReport} aria-label="Report a problem" title="Report a problem">
            <Flag aria-hidden="true" />
          </button>
        </div>
        {o.status === 'open' && !past && (
          <div className="jo-panel-more">
            <button type="button" className="jb-clear" onClick={onApplied}>
              I already applied
            </button>
            {o.closesAt && (
              <button type="button" className="jb-clear" onClick={() => addToCalendar(data)}>
                <CalendarPlus aria-hidden="true" /> Last date to calendar
              </button>
            )}
          </div>
        )}
        <dl className="jo-facts" id={`jb-facts-${o.id}`}>
          {facts.map((x) => (
            <div key={x.k}>
              <dt>{x.k}</dt>
              <dd>
                {x.v}
                {x.q && <q>{x.q}</q>}
              </dd>
            </div>
          ))}
        </dl>
        <p className="jo-note">Only what the posting states. Nothing is estimated.</p>
      </div>
      {data.company && (
        <div className="jo-company">
          <div className="jo-company-top">
            <CompanyLogo id={data.company.id} name={data.company.name} />
            <span className="jo-company-name">
              {data.company.name}
              {data.company.hq && <span>{data.company.hq}</span>}
            </span>
          </div>
          {data.company.about && <p>{data.company.about}</p>}
          <Link className="jo-more" to={companyHref(data.company.id)}>
            {data.company.open_count > 1 ? `All ${data.company.open_count} open roles` : 'About this company'}
          </Link>
        </div>
      )}
    </aside>
  )
}

/* ── The skills, and how many the member knows ─────────────────────────── */

/**
 * Every skill the posting names. A member taps the ones they know; the line
 * above counts them, and under it, where Nexora teaches the others. Visitors
 * see the skills as links to other openings that ask for them.
 */
export function SkillsMatch({ skills, mine, signedIn, onToggle }: { skills: JobSkill[]; mine: Set<string>; signedIn: boolean; onToggle: (s: JobSkill) => void }) {
  if (!skills.length) return null
  const have = skills.filter((s) => mine.has(s.name)).length
  const gaps = skills.filter((s) => !mine.has(s.name) && s.learn)
  const learn = new Map<string, { to: string; names: string[] }>()
  for (const s of gaps) {
    const at = learn.get(s.learn!.label) ?? { to: s.learn!.to, names: [] }
    at.names.push(s.name)
    learn.set(s.learn!.label, at)
  }
  return (
    <section className="jo-match" aria-labelledby="jo-match-h">
      <div className="jo-match-top">
        <h2 id="jo-match-h" className="jo-h2">
          Skills it asks for
        </h2>
        {signedIn && <span className="jo-match-n">{have ? `You know ${have} of ${skills.length}` : 'Tap the ones you know'}</span>}
      </div>
      {signedIn && (
        <span className="jo-match-bar" aria-hidden="true">
          <span style={{ inlineSize: `${Math.round((have / skills.length) * 100)}%` }} />
        </span>
      )}
      <ul className="jb-skills">
        {skills.map((s) => (
          <li key={s.id}>
            {signedIn ? (
              <button type="button" className="jd-chip" aria-pressed={mine.has(s.name)} title={s.quote ? `“${s.quote}”` : undefined} onClick={() => onToggle(s)}>
                {mine.has(s.name) ? <Check aria-hidden="true" /> : <Plus aria-hidden="true" />}
                {s.name}
              </button>
            ) : (
              <Link to={`/jobs?skills=${encodeURIComponent(s.id)}`} title={s.quote ? `“${s.quote}”` : undefined}>
                {s.name}
              </Link>
            )}
          </li>
        ))}
      </ul>
      {learn.size > 0 && (
        <p className="jo-learn">
          Learn on Nexora:{' '}
          {[...learn.entries()].map(([label, x], i) => (
            <span key={label}>
              {i > 0 && ' · '}
              <Link to={x.to}>{label}</Link> ({x.names.join(', ')})
            </span>
          ))}
        </p>
      )}
    </section>
  )
}

/* ── The description ────────────────────────────────────────────────────── */

// A quiet icon per kind of section, so a long description can be scanned.
const SECTION_ICON: Partial<Record<string, LucideIcon>> = {
  role: Briefcase,
  do: ListChecks,
  need: Target,
  nice: Sparkles,
  stack: Layers,
  eligibility: GraduationCap,
  pay: IndianRupee,
  location: MapPin,
  process: Route,
  apply: Send,
  company: Building2,
  legal: Scale,
}

/** The section on screen, for the jump bar (one observer, no scroll listener). */
function useCurrentSection(anchors: string[], on: boolean): string | null {
  const [current, setCurrent] = useState<string | null>(anchors[0] ?? null)
  const seen = useRef(new Map<string, boolean>())
  useEffect(() => {
    if (!on || typeof IntersectionObserver === 'undefined') return
    const m = seen.current
    m.clear()
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) m.set(e.target.id, e.isIntersecting)
        const first = anchors.find((a) => m.get(a))
        if (first) setCurrent(first)
      },
      { rootMargin: '-120px 0px -55% 0px' },
    )
    for (const a of anchors) {
      const el = document.getElementById(a)
      if (el) io.observe(el)
    }
    return () => io.disconnect()
  }, [anchors, on])
  return current
}

export function Description({ data }: { data: JobDetail }) {
  const o = data.opening
  const [asPosted, setAsPosted] = useState(false)
  const sections = useMemo(() => orderedSections(o.sections), [o.sections])
  const cleanHtml = useMemo(() => sanitizeHtml(o.html || ''), [o.html])
  const organised = !asPosted && sections.length > 0
  // The jump bar lists the named sections (the overview needs no link).
  const jumps = useMemo(() => sections.filter((s) => s.id !== 'intro'), [sections])
  const anchors = useMemo(() => jumps.map((s) => s.anchor), [jumps])
  const current = useCurrentSection(anchors, organised && jumps.length >= 3)
  // Keep the current part visible inside the bar (scrolls the bar only, never the page).
  const bar = useRef<HTMLElement>(null)
  useEffect(() => {
    const nav = bar.current
    const el = nav?.querySelector<HTMLElement>('[aria-current]')
    if (!nav || !el) return
    const left = el.offsetLeft - nav.offsetLeft
    if (left < nav.scrollLeft || left + el.offsetWidth > nav.scrollLeft + nav.clientWidth) nav.scrollTo({ left: Math.max(0, left - 24) })
  }, [current])
  return (
    <section className="jo-desc" aria-labelledby="jo-desc-h">
      <div className="jo-desc-top">
        <h2 id="jo-desc-h" className="jo-h2">
          About this role
        </h2>
        {sections.length > 1 && (
          <div className="jb-seg" role="group" aria-label="How to show the description">
            <button type="button" aria-pressed={!asPosted} onClick={() => setAsPosted(false)}>
              Organised
            </button>
            <button type="button" aria-pressed={asPosted} onClick={() => setAsPosted(true)}>
              As posted
            </button>
          </div>
        )}
      </div>
      {organised && jumps.length >= 3 && (
        <nav
          ref={bar}
          className="jo-jump"
          aria-label="Parts of the description"
        >
          {jumps.map((s) => (
            <a key={s.anchor} href={`#${s.anchor}`} aria-current={current === s.anchor ? 'location' : undefined}>
              {s.label}
            </a>
          ))}
        </nav>
      )}
      {!organised ? (
        <div className="jo-prose jo-card" dangerouslySetInnerHTML={{ __html: cleanHtml }} />
      ) : (
        <div className="jo-secs">
          {sections.map((s) => {
            const Ico = SECTION_ICON[s.id]
            return (
              <section key={s.anchor} id={s.anchor} className="jo-sec" data-kind={s.id}>
                {s.id !== 'intro' && (
                  <h3 className="jo-h3">
                    <span className="jo-ico" aria-hidden="true">
                      {Ico ? <Ico /> : <span className="jo-ico-dot" />}
                    </span>
                    <span className="jo-h3-text">
                      {s.label}
                      {s.heading && s.id !== 'other' && s.heading.toLowerCase() !== s.label.toLowerCase() && <span className="jo-orig">as “{calmHeading(s.heading)}”</span>}
                    </span>
                  </h3>
                )}
                <div className="jo-prose" dangerouslySetInnerHTML={{ __html: sanitizeHtml(s.html) }} />
              </section>
            )
          })}
        </div>
      )}
      {o.url && (
        <a className="jo-orig-link" href={o.url} target="_blank" rel="noopener noreferrer nofollow">
          Read the original on {hostOf(o.url)} <ArrowUpRight aria-hidden="true" />
        </a>
      )}
    </section>
  )
}

/* ── Trust, sources, changes ────────────────────────────────────────────── */

export function TrustLine({ data }: { data: JobDetail }) {
  const o = data.opening
  const source = data.sources.find((s) => s.tier <= 2) ?? data.sources[0]
  const [open, setOpen] = useState(false)
  const name = data.company?.name ?? 'the company'
  const from = source ? (source.tier <= 1 ? `From ${name}'s own job feed (${source.label})` : source.tier === 2 ? `From ${name}'s careers site` : `Listed on ${source.label}`) : 'Source not recorded'
  return (
    <div className="jo-trust">
      <button type="button" className="jo-trust-line" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <ShieldCheck aria-hidden="true" />
        <span>
          {from} · first seen {fmtDate(o.firstSeen)} · checked {agoWords(o.lastChecked)}
        </span>
        <ChevronDown className="jo-trust-chev" aria-hidden="true" />
      </button>
      {open && (
        <ul className="jo-trust-why">
          {o.trustReasons.map((r) => (
            <li key={r.id} data-sign={r.points > 0 ? 'plus' : r.points < 0 ? 'minus' : 'zero'}>
              {r.text}
            </li>
          ))}
          <li data-sign="zero">We check about once an hour. An opening is marked closed only after two checks in a row no longer find it.</li>
          {data.sources.map((s) => (
            <li key={s.id} data-sign="zero">
              {s.label}: seen {fmtDate(s.firstSeen)} to {fmtDate(s.lastSeen)}
              {s.url && (
                <>
                  {' · '}
                  <a href={s.url} target="_blank" rel="noopener noreferrer nofollow">
                    open
                  </a>
                </>
              )}
              {s.credit && (
                <>
                  {' · '}
                  <a href={s.credit.url} target="_blank" rel="noopener noreferrer">
                    {s.credit.text}
                  </a>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

const FIELD_NAMES: Record<string, string> = {
  title: 'Title',
  places: 'Locations',
  pay_min: 'Pay (from)',
  pay_max: 'Pay (up to)',
  exp_min: 'Experience (from)',
  exp_max: 'Experience (up to)',
  closes_at: 'Last date',
  apply_url: 'Apply link',
  type: 'Job type',
  workplace: 'Work mode',
}

function show(v: unknown): string {
  if (v == null || v === '') return 'not stated'
  if (typeof v === 'string' && v.startsWith('[')) {
    try {
      return (JSON.parse(v) as { city?: string; text?: string }[]).map((p) => p.city || p.text).join(', ')
    } catch {
      return v
    }
  }
  if (typeof v === 'string' && /^\d{4}-\d\d-\d\dT/.test(v)) return fmtDate(v, true)
  return String(v)
}

export function Versions({ data }: { data: JobDetail }) {
  if (!data.versions.length) return null
  return (
    <section className="jo-block" aria-labelledby="jo-ver">
      <h2 id="jo-ver" className="jo-h2">
        <History aria-hidden="true" /> What changed
      </h2>
      <ol className="jo-versions">
        {data.versions.map((v) => {
          const keys = Object.keys(v.fields)
          return (
            <li key={v.version}>
              <span className="jo-ver-when">{fmtDate(v.changedAt, true)}</span>
              <span className="jo-ver-what">
                {keys.length
                  ? keys.map((k) => (
                      <span key={k}>
                        {FIELD_NAMES[k] ?? k}: <s>{show(v.fields[k].was)}</s> → {show(v.fields[k].now)}
                      </span>
                    ))
                  : 'The description’s wording changed.'}
              </span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
