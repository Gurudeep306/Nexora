/*
  Jobs: the column beside the feed on wide screens. Your saved searches with
  what is new in each, the searches students make most with their counts, your
  skills, and what you opened lately. Phones get the first two as one row of
  chips above the list (QuickRow).
*/
import { Link } from 'react-router-dom'
import { Bell, BellOff, Pencil, Search, Trash2 } from '@/components/icon/lucide'
import { MoreMenu } from '@/components/sc/dropdown'
import { CompanyLogo } from './parts'
import { clearSeen, useDevice } from './device'
import { fmtCount, fromParams, jobHref, toParams, type Facets, type JobFilters, type SavedSearch } from './jobsData'
import { useJobsMe } from './useJobsMe'

/** The searches students make most, one tap each; `n` reads its count from the facets. */
export const PICKS: { label: string; set: Partial<JobFilters>; on: (f: JobFilters) => boolean; off: Partial<JobFilters>; n: (x: Facets) => number | undefined }[] = [
  { label: 'Internships', set: { type: ['internship'] }, off: { type: [] }, on: (f) => f.type.join() === 'internship', n: (x) => x.type.find((v) => v.value === 'internship')?.count ?? 0 },
  { label: 'Apprenticeships', set: { type: ['apprentice'] }, off: { type: [] }, on: (f) => f.type.join() === 'apprentice', n: (x) => x.type.find((v) => v.value === 'apprentice')?.count ?? 0 },
  { label: 'Freshers, 0–1 years', set: { exp: '0-1' }, off: { exp: '' }, on: (f) => f.exp === '0-1', n: (x) => x.exp.find((v) => v.value === '0-1')?.count },
  { label: 'Remote', set: { workplace: ['remote'] }, off: { workplace: [] }, on: (f) => f.workplace.join() === 'remote', n: (x) => x.workplace.find((v) => v.value === 'remote')?.count ?? 0 },
  { label: 'Pay stated', set: { payStated: true }, off: { payStated: false }, on: (f) => f.payStated, n: (x) => x.payStated },
  { label: 'Closing this week', set: { closing: 7 }, off: { closing: null }, on: (f) => f.closing === 7, n: (x) => x.closing.find((v) => v.value === 7)?.count },
  { label: 'Posted today', set: { posted: 1 }, off: { posted: null }, on: (f) => f.posted === 1, n: (x) => x.posted.find((v) => v.value === 1)?.count },
]

/** A saved search opens its filters, newest first when it has something new. */
export function searchHref(s: SavedSearch): string {
  const p = new URLSearchParams(s.query)
  if (s.fresh && !p.get('sort')) p.set('sort', 'new')
  return `/jobs?${p}`
}
/** The address a search is saved under (the order does not matter to the server). */
export const sameSearch = (query: string, f: JobFilters) => {
  const a = fromParams(new URLSearchParams(query))
  return toParams({ ...a, sort: '' }).toString() === toParams({ ...f, sort: '' }).toString()
}

interface Props {
  f: JobFilters
  facets?: Facets
  onChange: (f: JobFilters) => void
}

/** A pick with nothing behind it is left out, unless it is the one in use. */
const picksFor = (f: JobFilters, facets?: Facets) => PICKS.filter((p) => !facets || p.on(f) || (p.n(facets) ?? 0) > 0)

export function QuickRow({ f, facets, onChange, onSave }: Props & { onSave?: () => void }) {
  const me = useJobsMe()
  return (
    <nav className="jr-row" aria-label="Quick searches">
      {onSave && (
        <button type="button" className="jr-chip is-save" onClick={onSave}>
          <Bell aria-hidden="true" /> Save search
        </button>
      )}
      {me.searches.map((s) => (
        <Link key={s.id} className="jr-chip" to={searchHref(s)} aria-current={sameSearch(s.query, f) ? 'page' : undefined} onClick={() => void me.changeSearch(s.id, { seen: true }).catch(() => {})}>
          {s.name}
          {s.fresh > 0 && <b>{fmtCount(s.fresh)} new</b>}
        </Link>
      ))}
      {picksFor(f, facets).map((p) => (
        <button key={p.label} type="button" className="jr-chip" aria-pressed={p.on(f)} onClick={() => onChange({ ...f, ...(p.on(f) ? p.off : p.set) })}>
          {p.label}
          {facets && <span>{fmtCount(p.n(facets) ?? 0)}</span>}
        </button>
      ))}
    </nav>
  )
}

export function SideRail({ f, facets, onChange, onSave, onSkills }: Props & { onSave: () => void; onSkills: () => void }) {
  const me = useJobsMe()
  const device = useDevice()
  const recent = device.seen.slice(0, 5)
  return (
    <aside className="jr" aria-label="Your searches and shortcuts">
      <section className="jr-card" aria-labelledby="jr-s">
        <h2 id="jr-s">Your searches</h2>
        {me.searches.length ? (
          <ul className="jr-list">
            {me.searches.slice(0, 8).map((s) => (
              <li key={s.id} className="jr-search">
                <Link to={searchHref(s)} aria-current={sameSearch(s.query, f) ? 'page' : undefined} onClick={() => void me.changeSearch(s.id, { seen: true }).catch(() => {})}>
                  <span>{s.name}</span>
                  {s.fresh > 0 ? <b>{fmtCount(s.fresh)} new</b> : <small>{fmtCount(s.total)}</small>}
                </Link>
                <MoreMenu
                  label={`Options for ${s.name}`}
                  size="icon-sm"
                  items={[
                    { label: s.alert ? 'Turn alerts off' : 'Turn alerts on', icon: s.alert ? <BellOff /> : <Bell />, onSelect: () => void me.changeSearch(s.id, { alert: !s.alert }).catch(() => {}) },
                    { label: 'Remove', icon: <Trash2 />, danger: true, onSelect: () => void me.removeSearch(s.id).catch(() => {}) },
                  ]}
                />
              </li>
            ))}
          </ul>
        ) : (
          <>
            <p className="jr-note">Save the filters you use, and hear when a new opening matches.</p>
            <button type="button" className="jr-btn" onClick={onSave}>
              <Bell aria-hidden="true" /> Save this search
            </button>
          </>
        )}
      </section>

      <section className="jr-card" aria-labelledby="jr-q">
        <h2 id="jr-q">Quick picks</h2>
        <ul className="jr-list">
          {picksFor(f, facets).map((p) => {
            const on = p.on(f)
            return (
              <li key={p.label}>
                <button type="button" className="jr-pick" aria-pressed={on} onClick={() => onChange({ ...f, ...(on ? p.off : p.set) })}>
                  <span>{p.label}</span>
                  <small>{facets ? fmtCount(p.n(facets) ?? 0) : ''}</small>
                </button>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="jr-card" aria-labelledby="jr-k">
        <h2 id="jr-k">Your skills</h2>
        {me.skills.length ? (
          <>
            <p className="jr-skills">
              {me.skills
                .slice(0, 8)
                .map((s) => s.name)
                .join(' · ')}
              {me.skills.length > 8 && ` +${me.skills.length - 8}`}
            </p>
            <div className="jr-acts">
              <button type="button" className="jr-btn" aria-pressed={f.sort === 'match'} onClick={() => onChange({ ...f, sort: f.sort === 'match' ? '' : 'match' })}>
                <Search aria-hidden="true" /> Best match first
              </button>
              <button type="button" className="jr-btn is-icon" onClick={onSkills} aria-label="Edit your skills" title="Edit your skills">
                <Pencil aria-hidden="true" />
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="jr-note">Say what you know, and each opening shows how much of it fits.</p>
            <button type="button" className="jr-btn" onClick={onSkills}>
              Add your skills
            </button>
          </>
        )}
      </section>

      {recent.length > 0 && (
        <section className="jr-card" aria-labelledby="jr-r">
          <h2 id="jr-r">
            Recently viewed
            <button type="button" className="jr-clear" onClick={clearSeen}>
              Clear
            </button>
          </h2>
          <ul className="jr-list">
            {recent.map((r) => (
              <li key={r.id}>
                <Link className="jr-recent" to={jobHref(r.id, r.title)}>
                  <CompanyLogo id={r.company.id} name={r.company.name} size="sm" />
                  <span>
                    <b>{r.title}</b>
                    <small>{r.company.name}</small>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </aside>
  )
}
