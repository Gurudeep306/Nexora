/*
  Admin → Jobs → Add opening (staff only; src/jobs/manual.js). For an opening
  no feed carries: find the company in the registry, fill in the blanks from
  the company's own page (title, page link, places, the description pasted
  word for word), choose the type and work mode from lists, set the day the
  page will be checked again, preview what the reader finds, then add it.
  Below, every hand-added opening with Confirm (still on the page) and Close.
  Built from the site's shadcn/ui kit on Base UI (MIT): Field, Input,
  Textarea, NativeSelect, ToggleGroup, Button.
*/
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ExternalLink, Search, X } from '@/components/icon/lucide'
import { Button } from '@/components/sc/button'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/sc/field'
import { Input } from '@/components/sc/input'
import { NativeSelect, NativeSelectOption } from '@/components/sc/native-select'
import { Textarea } from '@/components/sc/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/sc/toggle-group'
import { useApi } from '@/hooks/useApi'
import { api, ApiError } from '@/lib/api'
import { ago } from '../../format'
import { jobHref } from '@/pages/jobs/jobsData'
import { LOGO_ACCEPT, LogoThumb, uploadCompanyLogo } from './JobsLogoInk'

interface Co { id: string; name: string; domain: string | null; kind: string | null }
interface Row { id: number; companyId: string; company: string | null; title: string; status: string; closesAt: string | null; reviewState: string; pageUrl: string; addedBy: string; addedAt: string; checkedBy: string; checkedAt: string; checkBy: string }
interface Preview {
  held: boolean
  heldReason: string | null
  opening: {
    title: string; company: string; type: string | null; workplace: string | null; level: string | null
    places: { text: string; country?: string | null; remote?: boolean }[]
    pay: { quote: string } | null; experience: { quote: string; min: number | null; max: number | null } | null
    closesAt: string | null; checkBy: string; applyUrl: string; trust: number; trustReasons: { text: string; points: number }[]; skills: string[]
  }
}
type Errors = Partial<Record<'companyId' | 'title' | 'pageUrl' | 'applyUrl' | 'places' | 'type' | 'workplace' | 'payText' | 'closesAt' | 'checkBy' | 'description' | 'form', string>>

const TYPES = ['Full time', 'Internship', 'Contract', 'Part time', 'Apprenticeship']
const WORKPLACE = [
  { v: 'onsite', label: 'On-site' },
  { v: 'hybrid', label: 'Hybrid' },
  { v: 'remote', label: 'Remote' },
]
const TYPE_LABEL: Record<string, string> = { fulltime: 'Full time', internship: 'Internship', contract: 'Contract', parttime: 'Part time', apprentice: 'Apprenticeship' }
const WP_LABEL: Record<string, string> = { onsite: 'On-site', hybrid: 'Hybrid', remote: 'Remote' }
const dayAhead = (n: number) => new Date(Date.now() + n * 86400e3).toISOString().slice(0, 10)
const dayText = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '')

const EMPTY = { title: '', pageUrl: '', applyUrl: '', places: '', type: '', workplace: '', payText: '', closesAt: '', checkBy: dayAhead(14), description: '' }

function CompanyPicker({ value, onPick, error }: { value: Co | null; onPick: (c: Co | null) => void; error?: string }) {
  const [q, setQ] = useState('')
  const [hits, setHits] = useState<Co[]>([])
  const [active, setActive] = useState(0)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => {
    window.clearTimeout(timer.current)
    if (!q.trim()) return
    timer.current = window.setTimeout(() => {
      api
        .get<{ companies: Co[] }>(`/api/jobs/admin/manual/companies?q=${encodeURIComponent(q.trim())}`)
        .then((r) => {
          setHits(r.companies)
          setActive(0)
        })
        .catch(() => setHits([]))
    }, 160)
    return () => window.clearTimeout(timer.current)
  }, [q])
  const shown = q.trim() ? hits : []

  if (value) {
    return (
      <Field data-invalid={!!error || undefined}>
        <FieldLabel>Company</FieldLabel>
        <div className="jbk-picked">
          <span className="jbk-card-title">{value.name}</span>
          <span className="jbk-sub">{value.domain || 'No domain recorded'}</span>
          <Button size="sm" variant="ghost" onClick={() => onPick(null)} aria-label={`Change company (${value.name})`}>
            <X aria-hidden="true" /> Change
          </Button>
        </div>
      </Field>
    )
  }
  return (
    <Field data-invalid={!!error || undefined}>
      <FieldLabel htmlFor="jbk-co">Company</FieldLabel>
      <div className="jbk-search">
        <Search aria-hidden="true" />
        <Input
          id="jbk-co"
          role="combobox"
          aria-expanded={shown.length > 0}
          aria-controls="jbk-co-list"
          aria-activedescendant={shown.length ? `jbk-co-${active}` : undefined}
          aria-autocomplete="list"
          autoComplete="off"
          value={q}
          placeholder="Search by name or website"
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (!shown.length) return
            if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(shown.length - 1, a + 1)) }
            if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(0, a - 1)) }
            if (e.key === 'Enter') { e.preventDefault(); onPick(shown[active]) }
          }}
        />
      </div>
      {shown.length > 0 && (
        <ul id="jbk-co-list" role="listbox" className="jbk-results" aria-label="Companies">
          {shown.map((c, i) => (
            <li key={c.id} id={`jbk-co-${i}`} role="option" aria-selected={i === active} className="jbk-result" data-active={i === active || undefined} onMouseDown={(e) => { e.preventDefault(); onPick(c) }} onMouseEnter={() => setActive(i)}>
              <span className="jbk-card-title">{c.name}</span>
              <span className="jbk-sub">{c.domain || '—'}{c.kind ? ` · ${c.kind}` : ''}</span>
            </li>
          ))}
        </ul>
      )}
      {q.trim() && !shown.length && <FieldDescription>No company in the registry matches. New companies join through Board companies or discovery first.</FieldDescription>}
      {error && <FieldError>{error}</FieldError>}
    </Field>
  )
}

function ManualList({ refresh }: { refresh: number }) {
  const list = useApi(() => api.get<{ openings: Row[] }>('/api/jobs/admin/manual'), [refresh], { cacheKey: `admin:jobs:manual:${refresh}` })
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const act = async (key: string, body: object, id: number) => {
    setBusy(key)
    setError(null)
    try {
      await api.post(`/api/jobs/admin/manual/${id}`, body)
      list.refetch()
    } catch (e) {
      setError(`${(e as Error).message || 'Something went wrong.'} Try again.`)
    } finally {
      setBusy(null)
    }
  }
  const rows = list.data?.openings ?? []
  return (
    <section className="jbk-part" aria-labelledby="jbk-manual-list">
      <div className="jbk-part-head">
        <div>
          <h2 id="jbk-manual-list">Added by hand</h2>
          <p>No feed confirms these, so each leaves the feed on its check-by day unless someone opens the page and confirms it.</p>
        </div>
      </div>
      {error && <p className="jbk-error" role="alert">{error}</p>}
      {list.error ? <p className="jbk-error">Couldn't load them: {list.error}</p> : !list.data ? <div className="jbk-skel" /> : rows.length === 0 ? <p className="jbk-muted">None yet.</p> : (
        <ul className="jbk-cards">
          {rows.map((r) => {
            const open = r.status === 'open'
            return (
              <li key={r.id} className="jbk-card">
                <div className="jbk-card-main">
                  {open ? <Link className="jbk-card-title" to={jobHref(r.id, r.title)}>{r.title}</Link> : <span className="jbk-card-title">{r.title}</span>}
                  <span className="jbk-sub">
                    {r.company ?? r.companyId} · {open ? (r.reviewState === 'none' ? 'Open' : 'In review') : 'Closed'} · added by {r.addedBy} {ago(r.addedAt)} · checked by {r.checkedBy} {ago(r.checkedAt)}
                  </span>
                  <span className="jbk-why">
                    Check again by {dayText(r.checkBy)}{r.closesAt ? ` · Apply by ${dayText(r.closesAt)}` : ''} ·{' '}
                    <a className="jbk-link" href={r.pageUrl} target="_blank" rel="noopener noreferrer">
                      The company's page <ExternalLink aria-hidden="true" />
                    </a>
                  </span>
                </div>
                <div className="jbk-acts">
                  <Button size="sm" variant="outline" disabled={!!busy} onClick={() => void act(`ok:${r.id}`, { action: 'confirm', checkBy: dayAhead(14) }, r.id)}>
                    Still on the page
                  </Button>
                  <Button size="sm" variant="ghost" render={<Link to={`?tab=edit&id=${r.id}`} />}>Edit</Button>
                  {open && (
                    <Button size="sm" variant="ghost" disabled={!!busy} onClick={() => void act(`close:${r.id}`, { action: 'close' }, r.id)}>
                      Close
                    </Button>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

export function AddOpeningTab({ onChange }: { onChange: () => void }) {
  const [company, setCompany] = useState<Co | null>(null)
  const [f, setF] = useState(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  const [preview, setPreview] = useState<Preview | null>(null)
  const [previewOf, setPreviewOf] = useState('')
  const [busy, setBusy] = useState<'preview' | 'add' | null>(null)
  const [done, setDone] = useState<{ id: number; title: string; held: boolean; updated: boolean } | null>(null)
  const [refresh, setRefresh] = useState(0)
  const [logo, setLogo] = useState<File | null>(null)
  const [logoNote, setLogoNote] = useState<string | null>(null)
  const logoInput = useRef<HTMLInputElement>(null)

  const body = useMemo(
    () => ({ ...f, companyId: company?.id ?? '', places: f.places.split('\n').map((s) => s.trim()).filter(Boolean) }),
    [f, company],
  )
  const key = JSON.stringify(body)
  const fresh = preview && previewOf === key
  const set = (k: keyof typeof EMPTY) => (e: { target: { value: string } }) => setF((x) => ({ ...x, [k]: e.target.value }))

  const send = async (kind: 'preview' | 'add') => {
    setBusy(kind)
    setErrors({})
    setDone(null)
    try {
      if (kind === 'preview') {
        const r = await api.post<{ ok: true } & Preview>('/api/jobs/admin/manual/preview', body)
        setPreview(r)
        setPreviewOf(key)
      } else {
        const r = await api.post<{ ok: true; id: number; held: boolean; updated: boolean }>('/api/jobs/admin/manual', body)
        setDone({ id: r.id, title: f.title, held: r.held, updated: r.updated })
        // The optional logo is saved for the company after the opening is in.
        setLogoNote(null)
        if (logo && company) {
          try {
            await uploadCompanyLogo(company.id, logo)
            setLogoNote(`Logo saved for ${company.name}.`)
          } catch (le) {
            setLogoNote(`The opening is added, but the logo wasn't saved: ${(le as Error).message}`)
          }
        }
        setLogo(null)
        if (logoInput.current) logoInput.current.value = ''
        setF({ ...EMPTY, checkBy: dayAhead(14) })
        setCompany(null)
        setPreview(null)
        setRefresh((n) => n + 1)
        onChange()
      }
    } catch (e) {
      const data = e instanceof ApiError ? (e.data as { errors?: Errors } | undefined) : undefined
      setErrors(data?.errors ?? { form: `${(e as Error).message || 'Something went wrong.'} Try again.` })
      if (kind === 'preview') setPreview(null)
    } finally {
      setBusy(null)
    }
  }

  const err = (k: keyof Errors) => errors[k]
  return (
    <>
      <section className="jbk-part" aria-labelledby="jbk-add">
        <div className="jbk-part-head">
          <div>
            <h2 id="jbk-add">Add an opening by hand</h2>
            <p>For a role on a company's own site that no feed carries. Copy each answer from the company's page as it is written: nothing guessed, nothing reworded.</p>
          </div>
        </div>
        {done && (
          <p className="jbk-ok" role="status">
            {done.updated ? 'Updated' : 'Added'} <Link className="jbk-link" to={jobHref(done.id, done.title)}>{done.title}</Link>
            {done.held ? '. It waits in Review because the reader wasn’t sure it is a CSE role.' : '. It is in the feed now.'}
          </p>
        )}
        {logoNote && <p className={logoNote.startsWith('Logo saved') ? 'jbk-ok' : 'jbk-warn'} role="status">{logoNote}</p>}
        {errors.form && <p className="jbk-error" role="alert">{errors.form}</p>}
        <form
          className="jbk-form"
          noValidate
          onSubmit={(e) => {
            e.preventDefault()
            void send(fresh ? 'add' : 'preview')
          }}
        >
          <CompanyPicker value={company} onPick={setCompany} error={err('companyId')} />
          {company && (
            <Field>
              <FieldLabel htmlFor="jbk-logo">Company logo (optional)</FieldLabel>
              <span className="jbk-logoctl">
                <LogoThumb key={company.id} id={company.id} name={company.name} />
                <input
                  ref={logoInput}
                  id="jbk-logo"
                  className="jbk-file"
                  type="file"
                  accept={LOGO_ACCEPT}
                  onChange={(e) => setLogo(e.target.files?.[0] ?? null)}
                />
              </span>
              <FieldDescription>Only if the company has no logo yet or it is wrong. PNG, JPEG, WebP or SVG from the company's own site, at least 96 px wide, 300 KB at most. Saved for the company with the opening.</FieldDescription>
            </Field>
          )}
          <Field data-invalid={!!err('title') || undefined}>
            <FieldLabel htmlFor="jbk-title">Title</FieldLabel>
            <Input id="jbk-title" value={f.title} onChange={set('title')} placeholder="As the page writes it" maxLength={200} />
            {err('title') && <FieldError>{err('title')}</FieldError>}
          </Field>
          <div className="jbk-form-two">
            <Field data-invalid={!!err('pageUrl') || undefined}>
              <FieldLabel htmlFor="jbk-page">The opening's page</FieldLabel>
              <Input id="jbk-page" type="url" inputMode="url" value={f.pageUrl} onChange={set('pageUrl')} placeholder={company?.domain ? `https://${company.domain}/…` : 'https://…'} />
              <FieldDescription>On the company's own site or its job system. It is shown as the source.</FieldDescription>
              {err('pageUrl') && <FieldError>{err('pageUrl')}</FieldError>}
            </Field>
            <Field data-invalid={!!err('applyUrl') || undefined}>
              <FieldLabel htmlFor="jbk-apply">Apply link (if different)</FieldLabel>
              <Input id="jbk-apply" type="url" inputMode="url" value={f.applyUrl} onChange={set('applyUrl')} placeholder="Leave empty to use the page" />
              {err('applyUrl') && <FieldError>{err('applyUrl')}</FieldError>}
            </Field>
          </div>
          <Field data-invalid={!!err('places') || undefined}>
            <FieldLabel htmlFor="jbk-places">Places</FieldLabel>
            <Textarea id="jbk-places" rows={2} value={f.places} onChange={set('places')} placeholder={'Bengaluru, India\nRemote, India'} />
            <FieldDescription>One per line, as the page says it.</FieldDescription>
            {err('places') && <FieldError>{err('places')}</FieldError>}
          </Field>
          <div className="jbk-form-two">
            <Field data-invalid={!!err('type') || undefined}>
              <FieldLabel htmlFor="jbk-type">Job type</FieldLabel>
              <NativeSelect id="jbk-type" value={f.type} onChange={set('type')}>
                <NativeSelectOption value="">Not stated on the page</NativeSelectOption>
                {TYPES.map((t) => (
                  <NativeSelectOption key={t} value={t}>{t}</NativeSelectOption>
                ))}
              </NativeSelect>
              {err('type') && <FieldError>{err('type')}</FieldError>}
            </Field>
            <Field data-invalid={!!err('workplace') || undefined}>
              <FieldLabel id="jbk-wp">Work mode</FieldLabel>
              <ToggleGroup aria-labelledby="jbk-wp" value={f.workplace ? [f.workplace] : []} onValueChange={(v: string[]) => setF((x) => ({ ...x, workplace: v[0] ?? '' }))}>
                {WORKPLACE.map((w) => (
                  <ToggleGroupItem key={w.v} value={w.v}>{w.label}</ToggleGroupItem>
                ))}
              </ToggleGroup>
              <FieldDescription>Leave unselected if the page doesn't say.</FieldDescription>
              {err('workplace') && <FieldError>{err('workplace')}</FieldError>}
            </Field>
          </div>
          <Field data-invalid={!!err('description') || undefined}>
            <FieldLabel htmlFor="jbk-desc">Description</FieldLabel>
            <Textarea id="jbk-desc" rows={12} value={f.description} onChange={set('description')} placeholder="Paste the whole description from the company's page" />
            <FieldDescription>Pasted word for word. Short lines become headings, lines starting with "-" become lists.</FieldDescription>
            {err('description') && <FieldError>{err('description')}</FieldError>}
          </Field>
          <Field data-invalid={!!err('payText') || undefined}>
            <FieldLabel htmlFor="jbk-pay">Pay (optional)</FieldLabel>
            <Input id="jbk-pay" value={f.payText} onChange={set('payText')} placeholder="Copied from the description, for example INR 18,00,000 - 28,00,000 per year" />
            <FieldDescription>Only if the description states it. Never an estimate.</FieldDescription>
            {err('payText') && <FieldError>{err('payText')}</FieldError>}
          </Field>
          <div className="jbk-form-two">
            <Field data-invalid={!!err('closesAt') || undefined}>
              <FieldLabel htmlFor="jbk-closes">Apply by (optional)</FieldLabel>
              <Input id="jbk-closes" type="date" min={dayAhead(0)} value={f.closesAt} onChange={set('closesAt')} />
              <FieldDescription>Only the page's own last date.</FieldDescription>
              {err('closesAt') && <FieldError>{err('closesAt')}</FieldError>}
            </Field>
            <Field data-invalid={!!err('checkBy') || undefined}>
              <FieldLabel htmlFor="jbk-check">Check the page again by</FieldLabel>
              <Input id="jbk-check" type="date" min={dayAhead(0)} max={dayAhead(30)} value={f.checkBy} onChange={set('checkBy')} />
              <FieldDescription>It leaves the feed that day unless someone confirms it is still there.</FieldDescription>
              {err('checkBy') && <FieldError>{err('checkBy')}</FieldError>}
            </Field>
          </div>
          <div className="jbk-form-acts">
            <Button type="button" variant={fresh ? 'outline' : 'default'} disabled={!!busy} onClick={() => void send('preview')}>
              {busy === 'preview' ? 'Reading…' : 'Preview'}
            </Button>
            <Button type="button" variant={fresh ? 'default' : 'outline'} disabled={!fresh || !!busy} onClick={() => void send('add')}>
              {busy === 'add' ? 'Adding…' : 'Add opening'}
            </Button>
            {!fresh && <span className="jbk-muted">Preview first to see what the reader finds.</span>}
          </div>
        </form>
        {fresh && preview && (
          <div className="jbk-preview" role="region" aria-label="Preview">
            <h3>{preview.opening.title}</h3>
            <p className="jbk-sub">{preview.opening.company} · {preview.opening.places.map((p) => p.text).join(' · ') || 'No place found'}</p>
            {preview.held && <p className="jbk-warn">The reader isn't sure this is a CSE role ({preview.heldReason}). It will wait in Review.</p>}
            <dl className="jbk-facts">
              <div><dt>Job type</dt><dd>{preview.opening.type ? (TYPE_LABEL[preview.opening.type] ?? preview.opening.type) : 'Not stated'}</dd></div>
              <div><dt>Work mode</dt><dd>{preview.opening.workplace ? (WP_LABEL[preview.opening.workplace] ?? preview.opening.workplace) : 'Not stated'}</dd></div>
              <div><dt>Pay</dt><dd>{preview.opening.pay?.quote ?? 'Not stated'}</dd></div>
              <div><dt>Experience</dt><dd>{preview.opening.experience?.quote ?? 'Not stated'}</dd></div>
              <div><dt>Apply by</dt><dd>{preview.opening.closesAt ? dayText(preview.opening.closesAt) : 'Not stated'}</dd></div>
              <div><dt>Check again by</dt><dd>{dayText(preview.opening.checkBy)}</dd></div>
            </dl>
            <p className="jbk-why">Trust {preview.opening.trust}: {preview.opening.trustReasons.map((r) => r.text).join(' · ')}</p>
            {preview.opening.skills.length > 0 && <p className="jbk-why">Skills found: {preview.opening.skills.join(', ')}</p>}
          </div>
        )}
      </section>
      <ManualList refresh={refresh} />
    </>
  )
}
