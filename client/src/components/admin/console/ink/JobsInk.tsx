/*
  Admin → Jobs (docs/jobs/README.md §13, §14.1) under Nexora Ink, in tabs kept
  in the address (?tab=): Overview (totals, queues, every source with its
  switch and last run), Companies (health of each company's feeds, Run now,
  hide or show), Review (openings held because the CSE check or trust was
  unsure: approve or reject), Board companies (companies job boards named
  that we don't know yet: confirm with their website, or reject) and Reports
  (from students: resolve, or close the opening), and Add opening (an
  opening no feed carries, filled in by hand from the company's page). Everything calls
  /api/jobs/admin/*; the server checks jobs.manage and audits each action.
  Errors stay where they happened.
*/
import { useMemo, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ExternalLink, Play, RefreshCw } from '@/components/icon/lucide'
import { Button } from '@/components/sc/button'
import { Input } from '@/components/sc/input'
import { SwitchField } from '@/components/sc/switch'
import { TabCount, TabsNav, TabsNavLink } from '@/components/sc/tabs'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { ago } from '../../format'
import { jobHref, companyHref } from '@/pages/jobs/jobsData'
import { AddOpeningTab } from './JobsAddInk'
import { EditOpeningTab } from './JobsEditInk'
import { FetchTab } from './JobsFetchInk'
import { CheckTab } from './JobsCheckInk'
import { TelegramTab } from './JobsTelegramInk'
import { ImportTab } from './JobsImportInk'
import { CompanyLogoControl } from './JobsLogoInk'
import './jobs-admin-ink.css'

const TABS = ['overview', 'fetch', 'check', 'telegram', 'companies', 'add', 'import', 'edit', 'review', 'notices', 'pending', 'reports'] as const
type Tab = (typeof TABS)[number]
const TAB_NAME: Record<Tab, string> = { overview: 'Overview', fetch: 'Fetching', check: 'Check', telegram: 'Telegram', companies: 'Companies', add: 'Add opening', import: 'Import links', edit: 'Edit opening', review: 'Review', notices: 'PSU notices', pending: 'Board companies', reports: 'Reports' }

interface Source { id: string; label: string; tier: number; enabled: number; last_run: string | null; last_ok: string | null; last_count: number | null; last_error: string | null; terms_note: string | null }
interface Company { id: string; name: string; domain: string | null; ats_kind: string; state: string; last_run: string | null; last_ok: string | null; last_error: string | null; error_streak: number; open_count: number; india_count: number; logo_source?: string | null; has_logo?: number }
interface RunRow { id: number; at: string; source_id: string; company_id: string | null; ok: number; seen: number | null; added: number | null; closed: number | null; ms: number | null; error: string | null }
interface Overview { sources: Source[]; companies: Company[]; runs: RunRow[]; queue: { cse: number | null; trust: number | null } | null; pending: number; reports: number; check?: number; totals: { open: number; india: number | null } | null }
interface Held { id: number; title: string; company_id: string; company: string | null; review_state: string; cse_reason: string | null; trust: number; trust_reasons: { text: string; points: number }[]; department: string | null; apply_url: string; first_seen: string }
interface Pending { source_id: string; name: string; seen: number; first_seen: string; sample_title: string | null; sample_url: string | null; domain_hint?: string | null }
interface Notice { id: string; body_id: string; title: string; url: string; pdf_url: string | null; found_at: string; extracted: { advert?: string; lastDate?: string; gate?: { year: number; paper: string | null }; posts?: string[]; cse?: boolean; scanned?: boolean; error?: string; quotes?: Record<string, string> } }
interface Body { id: string; name: string; kind: string; domain: string; page: string; via: string; checkedAt: string | null; changedAt: string | null; error: string | null }
interface Report { id: number; opening_id: number; reason: string; note: string | null; created_at: string; title: string | null; company_id: string | null; status: string | null }

const REASON: Record<string, string> = { closed: 'It has closed', 'wrong-details': 'Details are wrong', 'not-cse': 'Not a CSE role', duplicate: 'Listed twice', fake: 'Looks fake or unsafe', other: 'Something else' }
const nf = new Intl.NumberFormat('en-IN')

function Part({ title, line, action, children }: { title: string; line?: ReactNode; action?: ReactNode; children: ReactNode }) {
  const id = `jbk-${title.toLowerCase().replace(/\W+/g, '-')}`
  return (
    <section className="jbk-part" aria-labelledby={id}>
      <div className="jbk-part-head">
        <div>
          <h2 id={id}>{title}</h2>
          {line && <p>{line}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

function Dot({ tone, children }: { tone: 'ok' | 'err' | 'off'; children: ReactNode }) {
  return (
    <span className="jbk-status" data-tone={tone}>
      <span className="jbk-dot" aria-hidden="true" />
      {children}
    </span>
  )
}

function useAct(after: () => void) {
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const act = async (key: string, fn: () => Promise<unknown>) => {
    setBusy(key)
    setError(null)
    try {
      await fn()
      after()
    } catch (e) {
      setError(`${(e as Error).message || 'Something went wrong.'} Try again.`)
    } finally {
      setBusy(null)
    }
  }
  return { busy, error, act }
}

interface BoardKeyView { fields: string[]; saved: Record<string, string>; ready: boolean; getUrl: string; note: string }
const FIELD_LABEL: Record<string, string> = { appId: 'Application ID', appKey: 'Application key', key: 'API key' }

/** The free key a job board needs (Adzuna, Jooble): pasted here, stored sealed, last four shown. */
function BoardKeys({ board, onSaved }: { board: 'adzuna' | 'jooble'; onSaved: () => void }) {
  const v = useApi(() => api.get<{ boards: Record<string, BoardKeyView> }>('/api/jobs/admin/boardkeys'), [], { cacheKey: 'admin:jobs:boardkeys' })
  const [vals, setVals] = useState<Record<string, string>>({})
  const [done, setDone] = useState<string | null>(null)
  const { busy, error, act } = useAct(() => {
    v.refetch()
    onSaved()
  })
  const b = v.data?.boards[board]
  if (!b) return null
  const filled = b.fields.some((f) => (vals[f] ?? '').trim())
  return (
    <div className="jbk-boardkeys">
      <small className="jbk-sub">
        {b.ready ? 'Key saved. ' : ''}
        {b.note}{' '}
        <a className="jbk-link" href={b.getUrl} target="_blank" rel="noopener noreferrer">
          Get a free key <ExternalLink aria-hidden="true" />
        </a>
      </small>
      <div className="jbk-boardkeys-row">
        {b.fields.map((f) => (
          <Input
            key={f}
            type="password"
            autoComplete="off"
            value={vals[f] ?? ''}
            onChange={(e) => setVals((m) => ({ ...m, [f]: e.target.value }))}
            placeholder={b.saved[f] === 'server' ? `${FIELD_LABEL[f]}: set on the server` : b.saved[f] ? `${FIELD_LABEL[f]}, ends in ${b.saved[f]}` : FIELD_LABEL[f]}
            aria-label={`${board === 'adzuna' ? 'Adzuna' : 'Jooble'} ${FIELD_LABEL[f]}`}
          />
        ))}
        <Button
          size="sm"
          disabled={!filled || !!busy}
          onClick={() =>
            void act('save', async () => {
              await api.post('/api/jobs/admin/boardkeys', { board, values: vals })
              setVals({})
              setDone('Saved. It is switched on and read within a few minutes.')
            })
          }
        >
          Save
        </Button>
        {b.ready && b.saved[b.fields[0]] !== 'server' && (
          <Button size="sm" variant="ghost" disabled={!!busy} onClick={() => void act('remove', () => api.post('/api/jobs/admin/boardkeys', { board, remove: true }))}>
            Remove
          </Button>
        )}
      </div>
      {done && <p className="jbt-note" role="status">{done}</p>}
      {error && <p className="jbk-error" role="alert">{error}</p>}
    </div>
  )
}

interface LogoCoverage { total: number; repo: number; site: number; wiki: number; mark: number; none: number; waiting: number; stored: number; missing: string[] }

/** How many companies show a logo, and a button to fetch the missing ones now. */
function LogosPart() {
  const cov = useApi(() => api.get<LogoCoverage>('/api/jobs/admin/logos'), [])
  const [last, setLast] = useState<string | null>(null)
  const { busy, error, act } = useAct(() => cov.refetch())
  const c = cov.data
  const have = c ? c.repo + c.site + c.wiki + c.mark : 0
  const fetchNow = () =>
    act('logos', async () => {
      const r = await api.post<{ result: { checked: number; got: number; none: number; repo: number } }>('/api/jobs/admin/logos/prefetch', {})
      setLast(`Checked ${nf.format(r.result.checked)}: ${nf.format(r.result.got)} found, ${nf.format(r.result.repo)} already in the repository, ${nf.format(r.result.none)} with none.`)
    })
  return (
    <Part
      title="Logos"
      line="Fetched ahead of time and saved in the database, about 40 an hour: the company's own site first, then Wikidata's logo when its official website is the company's domain, then its brand mark. Companies without one show their initials."
      action={
        <Button size="sm" variant="outline" disabled={busy === 'logos' || !c} onClick={() => void fetchNow()}>
          {busy === 'logos' ? 'Fetching…' : 'Fetch missing now'}
        </Button>
      }
    >
      {error && <p className="jbk-error" role="alert">{error}</p>}
      {last && <p className="jbk-ok" role="status">{last}</p>}
      {c && (
        <dl className="jbk-stats">
          <div><dt>With a logo</dt><dd>{nf.format(have)} <small>of {nf.format(c.total)}</small></dd></div>
          <div><dt>In the repository</dt><dd>{nf.format(c.repo)}</dd></div>
          <div><dt>From their site</dt><dd>{nf.format(c.site)}</dd></div>
          <div><dt>From Wikidata</dt><dd>{nf.format(c.wiki)}</dd></div>
          <div><dt>Brand mark</dt><dd>{nf.format(c.mark)}</dd></div>
          <div><dt>Saved in database</dt><dd>{nf.format(c.stored)}</dd></div>
          <div><dt>Not checked yet</dt><dd>{nf.format(c.waiting)}</dd></div>
          <div><dt>None found</dt><dd data-warn={c.none > 0 || undefined}>{nf.format(c.none)}</dd></div>
        </dl>
      )}
    </Part>
  )
}

function OverviewTab({ d, refetch }: { d: Overview; refetch: () => void }) {
  const { busy, error, act } = useAct(refetch)
  const broken = d.companies.filter((c) => c.state === 'broken' || c.error_streak >= 3).length
  return (
    <>
      <dl className="jbk-stats">
        <div><dt>Open openings</dt><dd>{nf.format(d.totals?.open ?? 0)}</dd></div>
        <div><dt>In India</dt><dd>{nf.format(d.totals?.india ?? 0)}</dd></div>
        <div><dt>Companies read</dt><dd>{nf.format(d.companies.filter((c) => c.state !== 'hidden').length)}</dd></div>
        <div><dt>Feeds failing</dt><dd data-warn={broken > 0 || undefined}>{nf.format(broken)}</dd></div>
        <div><dt>Waiting for review</dt><dd>{nf.format((d.queue?.cse ?? 0) + (d.queue?.trust ?? 0))}</dd></div>
        <div><dt>Open reports</dt><dd>{nf.format(d.reports)}</dd></div>
        <div><dt>To check (suspicious)</dt><dd data-warn={(d.check ?? 0) > 0 || undefined}>{nf.format(d.check ?? 0)}</dd></div>
      </dl>
      <Part title="Sources" line="Where openings come from. Tier 1 is the company's own job feed; job boards are read only where their terms allow it, with their credit shown.">
        {error && <p className="jbk-error" role="alert">{error}</p>}
        <ul className="jbk-sources">
          {d.sources.map((s) => (
            <li key={s.id}>
              <SwitchField
                label={
                  <span className="jbk-src-name">
                    {s.label} <span className="jbk-tier">Tier {s.tier}</span>
                  </span>
                }
                description={
                  <>
                    {s.terms_note}
                    {s.last_run && (
                      <span className="jbk-sub">
                        Last run {ago(s.last_run)}
                        {s.last_count != null ? ` · ${nf.format(s.last_count)} seen` : ''}
                        {s.last_error ? ` · ${s.last_error}` : ''}
                      </span>
                    )}
                  </>
                }
                checked={!!s.enabled}
                disabled={busy === s.id}
                onCheckedChange={(on) => void act(s.id, () => api.post(`/api/jobs/admin/sources/${encodeURIComponent(s.id)}`, { enabled: on }))}
              />
              {(s.id === 'adzuna' || s.id === 'jooble') && <BoardKeys board={s.id} onSaved={refetch} />}
            </li>
          ))}
        </ul>
      </Part>
      <LogosPart />
      <Part title="Last runs" line="Each read of one company's feed: what it saw, added and closed.">
        <div className="jbk-tablewrap" tabIndex={0}>
          <table className="jbk-table">
            <thead><tr><th>When</th><th>Source</th><th>Company</th><th>Seen</th><th>Added</th><th>Closed</th><th>Time</th><th>Result</th></tr></thead>
            <tbody>
              {d.runs.slice(0, 30).map((r) => (
                <tr key={r.id}>
                  <td>{ago(r.at)}</td>
                  <td>{r.source_id}</td>
                  <td>{r.company_id ?? '—'}</td>
                  <td className="tnum">{r.seen ?? '—'}</td>
                  <td className="tnum">{r.added ?? '—'}</td>
                  <td className="tnum">{r.closed ?? '—'}</td>
                  <td className="tnum">{r.ms != null ? `${(r.ms / 1000).toFixed(1)} s` : '—'}</td>
                  <td>{r.ok ? <Dot tone="ok">{r.error ?? 'OK'}</Dot> : <Dot tone="err">{r.error ?? 'Failed'}</Dot>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Part>
    </>
  )
}

function CompaniesTab({ d, refetch }: { d: Overview; refetch: () => void }) {
  const { busy, error, act } = useAct(refetch)
  const [q, setQ] = useState('')
  const [noLogo, setNoLogo] = useState(false)
  const [result, setResult] = useState<Record<string, string>>({})
  const missing = d.companies.filter((c) => c.state !== 'hidden' && !c.has_logo).length
  const rows = useMemo(() => {
    const t = q.trim().toLowerCase()
    return d.companies.filter(
      (c) => (!t || c.name.toLowerCase().includes(t) || c.id.includes(t) || (c.domain ?? '').includes(t)) && (!noLogo || (!c.has_logo && c.state !== 'hidden')),
    )
  }, [d.companies, q, noLogo])
  return (
    <Part
      title="Companies"
      line="Failing feeds first. Run now reads one company at once; Hide takes it off the site without losing its records. Upload sets a company's logo (saved in the database, shown instead of any fetched one)."
      action={
        <span className="jbk-find-row">
          <Button size="sm" variant={noLogo ? 'default' : 'outline'} aria-pressed={noLogo} onClick={() => setNoLogo((x) => !x)}>
            Without a logo <TabCount>{nf.format(missing)}</TabCount>
          </Button>
          <Input className="jbk-find" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a company" aria-label="Find a company" />
        </span>
      }
    >
      {error && <p className="jbk-error" role="alert">{error}</p>}
      <div className="jbk-tablewrap" tabIndex={0}>
        <table className="jbk-table">
          <thead><tr><th>Company</th><th>Logo</th><th>Feeds</th><th>Health</th><th>Open</th><th>India</th><th>Last good read</th><th><span className="sr-only">Actions</span></th></tr></thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.id} data-hidden={c.state === 'hidden' || undefined}>
                <th scope="row">
                  <Link to={companyHref(c.id)}>{c.name}</Link>
                  <span className="jbk-sub">{c.domain}</span>
                </th>
                <td>
                  <CompanyLogoControl id={c.id} name={c.name} source={c.logo_source ?? null} onChange={refetch} />
                </td>
                <td>{c.ats_kind || '—'}</td>
                <td>
                  {c.state === 'hidden' ? (
                    <Dot tone="off">Hidden</Dot>
                  ) : c.error_streak > 0 ? (
                    <Dot tone="err">{`Failed ${c.error_streak}× · ${c.last_error ?? ''}`}</Dot>
                  ) : c.state === 'checking' ? (
                    <Dot tone="off">Waiting for its first read</Dot>
                  ) : (
                    <Dot tone="ok">Healthy</Dot>
                  )}
                  {result[c.id] && <span className="jbk-sub">{result[c.id]}</span>}
                </td>
                <td className="tnum">{nf.format(c.open_count ?? 0)}</td>
                <td className="tnum">{nf.format(c.india_count ?? 0)}</td>
                <td>{c.last_ok ? ago(c.last_ok) : 'Never'}</td>
                <td className="jbk-acts">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={!!busy}
                    onClick={() =>
                      void act(`run:${c.id}`, async () => {
                        const r = await api.post<{ result: { seen: number; added: number; closed: number; error?: string | null } }>(`/api/jobs/admin/companies/${c.id}`, { run: true })
                        setResult((m) => ({ ...m, [c.id]: r.result.error ? `Run failed: ${r.result.error}` : `Run: ${r.result.seen} seen, ${r.result.added} added, ${r.result.closed} closed` }))
                      })
                    }
                  >
                    <Play aria-hidden="true" /> {busy === `run:${c.id}` ? 'Running…' : 'Run now'}
                  </Button>
                  <Button size="sm" variant="ghost" disabled={!!busy} onClick={() => void act(`st:${c.id}`, () => api.post(`/api/jobs/admin/companies/${c.id}`, { state: c.state === 'hidden' ? 'live' : 'hidden' }))}>
                    {c.state === 'hidden' ? 'Show' : 'Hide'}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Part>
  )
}

function ReviewTab({ onChange }: { onChange: () => void }) {
  const list = useApi(() => api.get<{ items: Held[] }>('/api/jobs/admin/review'), [], { cacheKey: 'admin:jobs:review' })
  const { busy, error, act } = useAct(() => {
    list.refetch()
    onChange()
  })
  const items = list.data?.items ?? []
  return (
    <Part title="Held for review" line="Openings the CSE check or the trust score was unsure about. Nothing here is on the site until you approve it.">
      {error && <p className="jbk-error" role="alert">{error}</p>}
      {list.error ? <p className="jbk-error">Couldn't load the queue: {list.error}</p> : !list.data ? <div className="jbk-skel" /> : items.length === 0 ? <p className="jbk-muted">Nothing waiting.</p> : (
        <ul className="jbk-cards">
          {items.map((o) => (
            <li key={o.id} className="jbk-card">
              <div className="jbk-card-main">
                <Link className="jbk-card-title" to={jobHref(o.id, o.title)}>{o.title}</Link>
                <span className="jbk-sub">{o.company ?? o.company_id}{o.department ? ` · ${o.department}` : ''} · first seen {ago(o.first_seen)}</span>
                <span className="jbk-why">{o.review_state === 'cse' ? `CSE check: ${o.cse_reason ?? 'unsure'}` : `Trust ${o.trust}: ${o.trust_reasons.filter((r) => r.points < 0).map((r) => r.text).join(', ') || 'below the bar'}`}</span>
              </div>
              <div className="jbk-acts">
                <a className="jbk-link" href={o.apply_url} target="_blank" rel="noopener noreferrer nofollow">Source <ExternalLink aria-hidden="true" /></a>
                <Button size="sm" variant="ghost" render={<Link to={`?tab=edit&id=${o.id}`} />}>Edit</Button>
                <Button size="sm" disabled={!!busy} onClick={() => void act(`a${o.id}`, () => api.post(`/api/jobs/admin/review/${o.id}`, { decision: 'approve' }))}>Approve</Button>
                <Button size="sm" variant="outline" disabled={!!busy} onClick={() => void act(`r${o.id}`, () => api.post(`/api/jobs/admin/review/${o.id}`, { decision: 'reject' }))}>Reject</Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Part>
  )
}

function PendingTab({ onChange }: { onChange: () => void }) {
  const list = useApi(() => api.get<{ items: Pending[] }>('/api/jobs/admin/pending'), [], { cacheKey: 'admin:jobs:pending' })
  const [domains, setDomains] = useState<Record<string, string>>({})
  const { busy, error, act } = useAct(() => {
    list.refetch()
    onChange()
  })
  const items = list.data?.items ?? []
  const key = (p: Pending) => `${p.source_id}:${p.name}`
  const [bulkNote, setBulkNote] = useState<string | null>(null)
  const bySource = items.reduce<Record<string, number>>((m, p) => ({ ...m, [p.source_id]: (m[p.source_id] ?? 0) + 1 }), {})
  return (
    <Part title="Board companies" line="Job boards name companies we don't read yet. Confirm one with its own website and its listings join the feed; reject it and they never show.">
      {error && <p className="jbk-error" role="alert">{error}</p>}
      {Object.keys(bySource).length > 0 && (
        <div className="jbk-bulk">
          {Object.entries(bySource).map(([src, n]) => (
            <Button
              key={src}
              size="sm"
              variant="outline"
              disabled={!!busy}
              onClick={() =>
                void act(`bulk:${src}`, async () => {
                  const r = await api.post<{ approved: number; left: number }>('/api/jobs/admin/pending/bulk', { source: src })
                  setBulkNote(`${nf.format(r.approved)} confirmed from ${src}.${r.left ? ` ${nf.format(r.left)} look like recruitment agencies: check them below.` : ''} Their jobs appear after the next read.`)
                })
              }
            >
              Confirm all {nf.format(n)} from {src}
            </Button>
          ))}
          <small className="jbk-sub">Names that read like recruitment agencies are left for you to check.</small>
        </div>
      )}
      {bulkNote && <p className="jbt-note" role="status">{bulkNote}</p>}
      {list.error ? <p className="jbk-error">Couldn't load them: {list.error}</p> : !list.data ? <div className="jbk-skel" /> : items.length === 0 ? <p className="jbk-muted">None waiting.</p> : (
        <ul className="jbk-cards">
          {items.map((p) => (
            <li key={key(p)} className="jbk-card">
              <div className="jbk-card-main">
                <span className="jbk-card-title">{p.name}</span>
                <span className="jbk-sub">From {p.source_id} · {nf.format(p.seen)} {p.seen === 1 ? 'listing' : 'listings'} · first seen {ago(p.first_seen)}</span>
                {p.sample_title && (
                  <span className="jbk-why">
                    For example: {p.sample_url ? <a className="jbk-link" href={p.sample_url} target="_blank" rel="noopener noreferrer nofollow">{p.sample_title}</a> : p.sample_title}
                  </span>
                )}
              </div>
              <div className="jbk-acts">
                <Input className="jbk-domain" value={domains[key(p)] ?? p.domain_hint ?? ''} onChange={(e) => setDomains((m) => ({ ...m, [key(p)]: e.target.value }))} placeholder="company.com" aria-label={`Website of ${p.name}`} />
                <Button size="sm" disabled={!!busy || !(domains[key(p)] ?? p.domain_hint)} onClick={() => void act(`ok:${key(p)}`, () => api.post('/api/jobs/admin/pending', { source: p.source_id, name: p.name, decision: 'approve', domain: domains[key(p)] ?? p.domain_hint }))}>Confirm</Button>
                <Button size="sm" variant="outline" disabled={!!busy} onClick={() => void act(`no:${key(p)}`, () => api.post('/api/jobs/admin/pending', { source: p.source_id, name: p.name, decision: 'reject' }))}>Reject</Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Part>
  )
}

function NoticesTab({ onChange }: { onChange: () => void }) {
  const list = useApi(() => api.get<{ items: Notice[]; bodies: Body[] }>('/api/jobs/admin/notices'), [], { cacheKey: 'admin:jobs:notices' })
  const [edit, setEdit] = useState<Record<string, { title?: string; closesAt?: string }>>({})
  const { busy, error, act } = useAct(() => {
    list.refetch()
    onChange()
  })
  const items = list.data?.items ?? []
  const bodies = list.data?.bodies ?? []
  const name = (id: string) => bodies.find((b) => b.id === id)?.name ?? id
  return (
    <>
      <Part
        title="New notices"
        line="Recruitment notices for CSE posts, found on the bodies' own sites. Check each against its PDF, fix the title or the last date if needed, then publish it to the feed."
        action={
          <Button size="sm" variant="outline" disabled={!!busy} onClick={() => void act('run', () => api.post('/api/jobs/admin/notices/run'))}>
            <RefreshCw aria-hidden="true" /> {busy === 'run' ? 'Reading every site…' : 'Check all sites now'}
          </Button>
        }
      >
        {error && <p className="jbk-error" role="alert">{error}</p>}
        {list.error ? <p className="jbk-error">Couldn't load notices: {list.error}</p> : !list.data ? <div className="jbk-skel" /> : items.length === 0 ? <p className="jbk-muted">No new notices.</p> : (
          <ul className="jbk-cards">
            {items.map((n) => {
              const x = n.extracted
              const e = edit[n.id] ?? {}
              return (
                <li key={n.id} className="jbk-card jbk-notice">
                  <div className="jbk-card-main">
                    <span className="jbk-sub">{name(n.body_id)} · found {ago(n.found_at)}</span>
                    <Input value={e.title ?? n.title} onChange={(ev) => setEdit((m) => ({ ...m, [n.id]: { ...e, title: ev.target.value } }))} aria-label="Title" />
                    <dl className="jbk-facts">
                      <div><dt>Advertisement</dt><dd>{x.advert ?? 'Not found'}</dd></div>
                      <div><dt>GATE</dt><dd>{x.gate ? `${x.gate.year}${x.gate.paper ? ` · ${x.gate.paper}` : ''}` : 'Not named'}</dd></div>
                      <div><dt>CSE or IT named</dt><dd>{x.cse ? 'Yes' : 'Check the PDF'}</dd></div>
                      <div>
                        <dt>Last date</dt>
                        <dd>
                          <Input type="date" value={e.closesAt ?? (x.lastDate ? x.lastDate.slice(0, 10) : '')} onChange={(ev) => setEdit((m) => ({ ...m, [n.id]: { ...e, closesAt: ev.target.value } }))} aria-label="Last date" />
                        </dd>
                      </div>
                    </dl>
                    {x.posts && x.posts.length > 0 && <span className="jbk-why">Posts: {x.posts.join('; ')}</span>}
                    {x.scanned && <span className="jbk-why">A scanned PDF with no text: read it yourself.</span>}
                    {x.error && <span className="jbk-why">The PDF could not be read: {x.error}</span>}
                  </div>
                  <div className="jbk-acts">
                    <a className="jbk-link" href={n.url} target="_blank" rel="noopener noreferrer nofollow">{n.pdf_url ? 'Open the PDF' : 'Open the notice'} <ExternalLink aria-hidden="true" /></a>
                    <Button size="sm" disabled={!!busy} onClick={() => void act(`p${n.id}`, () => api.post(`/api/jobs/admin/notices/${n.id}`, { decision: 'approve', title: e.title, closesAt: e.closesAt || x.lastDate || null }))}>Publish</Button>
                    <Button size="sm" variant="outline" disabled={!!busy} onClick={() => void act(`r${n.id}`, () => api.post(`/api/jobs/admin/notices/${n.id}`, { decision: 'reject' }))}>Not a CSE notice</Button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </Part>
      <Part title="Bodies watched" line="Each body's own notices page, read about once an hour. A page that moved shows its error here.">
        <div className="jbk-tablewrap" tabIndex={0}>
          <table className="jbk-table">
            <thead><tr><th>Body</th><th>Recruits CSE as</th><th>Last read</th><th>Status</th></tr></thead>
            <tbody>
              {bodies.map((b) => (
                <tr key={b.id}>
                  <th scope="row">
                    <a href={b.page} target="_blank" rel="noopener noreferrer">{b.name}</a>
                    <span className="jbk-sub">{b.domain} · {b.kind === 'psu' ? 'PSU' : 'Government'}</span>
                  </th>
                  <td>{b.via}</td>
                  <td>{b.checkedAt ? ago(b.checkedAt) : 'Not yet'}</td>
                  <td>{b.error ? <Dot tone="err">{b.error}</Dot> : b.checkedAt ? <Dot tone="ok">Read</Dot> : <Dot tone="off">Waiting for its first read</Dot>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Part>
    </>
  )
}

function ReportsTab({ onChange }: { onChange: () => void }) {
  const list = useApi(() => api.get<{ items: Report[] }>('/api/jobs/admin/reports'), [], { cacheKey: 'admin:jobs:reports' })
  const { busy, error, act } = useAct(() => {
    list.refetch()
    onChange()
  })
  const items = list.data?.items ?? []
  return (
    <Part title="Reports" line="What students reported about an opening. Close it if they are right; resolve it if it is fine.">
      {error && <p className="jbk-error" role="alert">{error}</p>}
      {list.error ? <p className="jbk-error">Couldn't load reports: {list.error}</p> : !list.data ? <div className="jbk-skel" /> : items.length === 0 ? <p className="jbk-muted">No open reports.</p> : (
        <ul className="jbk-cards">
          {items.map((r) => (
            <li key={r.id} className="jbk-card">
              <div className="jbk-card-main">
                {r.title ? <Link className="jbk-card-title" to={jobHref(r.opening_id, r.title)}>{r.title}</Link> : <span className="jbk-card-title">Opening {r.opening_id}</span>}
                <span className="jbk-sub">{r.company_id} · {ago(r.created_at)} · {r.status === 'closed' ? 'already closed' : 'open'}</span>
                <span className="jbk-why">{REASON[r.reason] ?? r.reason}{r.note ? `: “${r.note}”` : ''}</span>
              </div>
              <div className="jbk-acts">
                <Button size="sm" variant="ghost" render={<Link to={`?tab=edit&id=${r.opening_id}`} />}>Edit</Button>
                <Button size="sm" variant="outline" disabled={!!busy} onClick={() => void act(`res${r.id}`, () => api.post(`/api/jobs/admin/reports/${r.id}`, { action: 'resolve' }))}>Resolve</Button>
                <Button size="sm" variant="destructive" disabled={!!busy} onClick={() => void act(`cl${r.id}`, () => api.post(`/api/jobs/admin/reports/${r.id}`, { action: 'close-opening' }))}>Close the opening</Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Part>
  )
}

export function JobsInk() {
  const [params] = useSearchParams()
  const tab: Tab = (TABS as readonly string[]).includes(params.get('tab') ?? '') ? (params.get('tab') as Tab) : 'overview'
  const d = useApi(() => api.get<Overview>('/api/jobs/admin/overview'), [], { cacheKey: 'admin:jobs:overview' })
  const count: Partial<Record<Tab, number>> = d.data
    ? { review: (d.data.queue?.cse ?? 0) + (d.data.queue?.trust ?? 0), check: d.data.check ?? 0, pending: d.data.pending, reports: d.data.reports, companies: d.data.companies.filter((c) => c.error_streak > 0).length }
    : {}
  return (
    <div className="jbk">
      <div className="jbk-top">
        <TabsNav label="Jobs">
          {TABS.map((t) => (
            <TabsNavLink key={t} current={t === tab} render={<Link to={t === 'overview' ? '?' : `?tab=${t}`} replace />}>
              {TAB_NAME[t]}
              {!!count[t] && <TabCount>{count[t]}</TabCount>}
            </TabsNavLink>
          ))}
        </TabsNav>
        <Button size="sm" variant="ghost" onClick={d.refetch} aria-label="Refresh">
          <RefreshCw aria-hidden="true" />
        </Button>
      </div>
      {d.error && !d.data ? (
        <p className="jbk-error" role="alert">Couldn't load Jobs: {d.error}</p>
      ) : !d.data ? (
        <div className="jbk-skel" />
      ) : tab === 'overview' ? (
        <OverviewTab d={d.data} refetch={d.refetch} />
      ) : tab === 'companies' ? (
        <CompaniesTab d={d.data} refetch={d.refetch} />
      ) : tab === 'add' ? (
        <AddOpeningTab onChange={d.refetch} />
      ) : tab === 'fetch' ? (
        <FetchTab onChange={d.refetch} />
      ) : tab === 'check' ? (
        <CheckTab onChange={d.refetch} />
      ) : tab === 'import' ? (
        <ImportTab onChange={d.refetch} />
      ) : tab === 'telegram' ? (
        <TelegramTab />
      ) : tab === 'edit' ? (
        <EditOpeningTab onChange={d.refetch} />
      ) : tab === 'review' ? (
        <ReviewTab onChange={d.refetch} />
      ) : tab === 'notices' ? (
        <NoticesTab onChange={d.refetch} />
      ) : tab === 'pending' ? (
        <PendingTab onChange={d.refetch} />
      ) : (
        <ReportsTab onChange={d.refetch} />
      )}
    </div>
  )
}
