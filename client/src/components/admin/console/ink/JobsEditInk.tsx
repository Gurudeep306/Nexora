/*
  Admin → Jobs → Edit opening (staff only; src/jobs/edit.js). Any opening, from
  a feed or added by hand: correct the title, description, places, job type,
  work mode, pay quote, Apply by date or Apply link, with a short note saying
  why. Preview shows what the reader finds in the new words; Save stores it.
  Students see "Details corrected by Nexora staff"; the company's own version
  is kept and Restore puts it back. If the company later changes the posting,
  their version shows again and the correction is marked to look at again.
  Without an opening chosen, the tab lists every correction and opens one by
  its number or its address on the site.
  Built from the site's shadcn/ui kit on Base UI (MIT).
*/
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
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

interface Form { title: string; description: string; places: string; type: string; workplace: string; payText: string; closesAt: string; applyUrl: string }
interface Loaded {
  id: number
  status: string
  company: { id: string; name: string; domain: string | null }
  source: string
  form: Form
  edit: { note: string; by: string; at: string; stale: boolean; staleAt: string | null } | null
  types: string[]
}
interface EditRow { id: number; title: string; company: string | null; status: string | null; changed: string[]; note: string; by: string; at: string; stale: boolean }
interface Preview {
  changed: string[]
  held: boolean
  heldReason: string | null
  opening: { title: string; company: string; type: string | null; workplace: string | null; places: { text: string }[]; pay: { quote: string } | null; experience: { quote: string } | null; closesAt: string | null; skills: string[] }
}
type Errors = Partial<Record<keyof Form | 'note' | 'form', string>>

const WORKPLACE = [
  { v: 'onsite', label: 'On-site' },
  { v: 'hybrid', label: 'Hybrid' },
  { v: 'remote', label: 'Remote' },
]
const FIELD_LABEL: Record<string, string> = { title: 'Title', description_html: 'Description', places: 'Places', type: 'Job type', workplace: 'Work mode', pay_quote: 'Pay', closes_at: 'Apply by', apply_url: 'Apply link' }
const TYPE_LABEL: Record<string, string> = { fulltime: 'Full time', internship: 'Internship', contract: 'Contract', parttime: 'Part time', apprentice: 'Apprenticeship' }
const WP_LABEL: Record<string, string> = { onsite: 'On-site', hybrid: 'Hybrid', remote: 'Remote' }
const dayText = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '')

/** An opening number from "123", "/jobs/123-title" or a full address. */
function idFrom(text: string): number | null {
  const m = /(?:^|\/jobs\/)(\d{1,12})(?:\D|$)/.exec(text.trim())
  return m ? Number(m[1]) : null
}

function Editor({ id, onDone }: { id: number; onDone: () => void }) {
  const data = useApi(() => api.get<Loaded>(`/api/jobs/admin/openings/${id}/edit`), [id], { cacheKey: `admin:jobs:edit:${id}` })
  const [f, setF] = useState<Form | null>(null)
  const [note, setNote] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [preview, setPreview] = useState<Preview | null>(null)
  const [previewOf, setPreviewOf] = useState('')
  const [busy, setBusy] = useState<'preview' | 'save' | 'restore' | null>(null)
  const [saved, setSaved] = useState<string | null>(null)
  const d = data.data
  const form = f ?? d?.form ?? null
  const key = JSON.stringify({ form, note })
  const fresh = !!preview && previewOf === key

  if (data.error) return <p className="jbk-error" role="alert">Couldn't open opening {id}: {data.error}</p>
  if (!d || !form) return <div className="jbk-skel" />

  const set = (k: keyof Form) => (e: { target: { value: string } }) => setF({ ...form, [k]: e.target.value })
  const err = (k: keyof Errors) => errors[k]
  const send = async (kind: 'preview' | 'save' | 'restore') => {
    setBusy(kind)
    setErrors({})
    setSaved(null)
    try {
      if (kind === 'preview') {
        const r = await api.post<Preview>(`/api/jobs/admin/openings/${id}/edit/preview`, { ...form, note })
        setPreview(r)
        setPreviewOf(key)
      } else if (kind === 'save') {
        const r = await api.post<{ changed: string[]; held: boolean }>(`/api/jobs/admin/openings/${id}/edit`, { ...form, note })
        setSaved(`Saved: ${r.changed.map((c) => FIELD_LABEL[c] ?? c).join(', ')}.${r.held ? ' It waits in Review because the reader isn’t sure it is a CSE role.' : ''}`)
        setF(null)
        setNote('')
        setPreview(null)
        data.refetch()
        onDone()
      } else {
        await api.post(`/api/jobs/admin/openings/${id}/edit`, { action: 'restore' })
        setSaved("The company's own version is back.")
        setF(null)
        setPreview(null)
        data.refetch()
        onDone()
      }
    } catch (e) {
      const body = e instanceof ApiError ? (e.data as { errors?: Errors; error?: string } | undefined) : undefined
      setErrors(body?.errors ?? { form: body?.error ?? `${(e as Error).message || 'Something went wrong.'} Try again.` })
      if (kind === 'preview') setPreview(null)
    } finally {
      setBusy(null)
    }
  }

  return (
    <section className="jbk-part" aria-labelledby="jbk-edit">
      <div className="jbk-part-head">
        <div>
          <h2 id="jbk-edit">Edit opening {id}</h2>
          <p>
            {d.company.name} · from {d.source === 'staff' ? 'staff (added by hand)' : d.source} · {d.status === 'open' ? 'open' : 'closed'} ·{' '}
            <Link className="jbk-link" to={jobHref(d.id, d.form.title)}>Open its page</Link>
          </p>
        </div>
        <Button size="sm" variant="ghost" render={<Link to="?tab=edit" replace />}>All corrections</Button>
      </div>
      {d.edit && (
        <p className={d.edit.stale ? 'jbk-warn' : 'jbk-muted'}>
          {d.edit.stale
            ? `The company changed this opening after ${d.edit.by}'s correction (${ago(d.edit.at)}), so their new version is shown. Edit again if it still needs a fix.`
            : `Corrected by ${d.edit.by} ${ago(d.edit.at)}: “${d.edit.note}”. Students see that staff corrected it.`}
        </p>
      )}
      {saved && <p className="jbk-ok" role="status">{saved}</p>}
      {errors.form && <p className="jbk-error" role="alert">{errors.form}</p>}
      <form className="jbk-form" noValidate onSubmit={(e) => { e.preventDefault(); void send(fresh ? 'save' : 'preview') }}>
        <Field data-invalid={!!err('title') || undefined}>
          <FieldLabel htmlFor="jbe-title">Title</FieldLabel>
          <Input id="jbe-title" value={form.title} onChange={set('title')} maxLength={200} />
          {err('title') && <FieldError>{err('title')}</FieldError>}
        </Field>
        <Field data-invalid={!!err('description') || undefined}>
          <FieldLabel htmlFor="jbe-desc">Description</FieldLabel>
          <Textarea id="jbe-desc" rows={16} value={form.description} onChange={set('description')} />
          <FieldDescription>Short lines become headings, lines starting with "-" become lists. Left as it is, the company's own formatting stays.</FieldDescription>
          {err('description') && <FieldError>{err('description')}</FieldError>}
        </Field>
        <Field data-invalid={!!err('places') || undefined}>
          <FieldLabel htmlFor="jbe-places">Places</FieldLabel>
          <Textarea id="jbe-places" rows={2} value={form.places} onChange={set('places')} />
          <FieldDescription>One per line.</FieldDescription>
          {err('places') && <FieldError>{err('places')}</FieldError>}
        </Field>
        <div className="jbk-form-two">
          <Field data-invalid={!!err('type') || undefined}>
            <FieldLabel htmlFor="jbe-type">Job type</FieldLabel>
            <NativeSelect id="jbe-type" value={form.type} onChange={set('type')}>
              <NativeSelectOption value="">Not stated</NativeSelectOption>
              {d.types.map((t) => (
                <NativeSelectOption key={t} value={t}>{t}</NativeSelectOption>
              ))}
            </NativeSelect>
            {err('type') && <FieldError>{err('type')}</FieldError>}
          </Field>
          <Field data-invalid={!!err('workplace') || undefined}>
            <FieldLabel id="jbe-wp">Work mode</FieldLabel>
            <ToggleGroup aria-labelledby="jbe-wp" value={form.workplace ? [form.workplace] : []} onValueChange={(v: string[]) => setF({ ...form, workplace: v[0] ?? '' })}>
              {WORKPLACE.map((w) => (
                <ToggleGroupItem key={w.v} value={w.v}>{w.label}</ToggleGroupItem>
              ))}
            </ToggleGroup>
            {err('workplace') && <FieldError>{err('workplace')}</FieldError>}
          </Field>
        </div>
        <Field data-invalid={!!err('payText') || undefined}>
          <FieldLabel htmlFor="jbe-pay">Pay (optional)</FieldLabel>
          <Input id="jbe-pay" value={form.payText} onChange={set('payText')} />
          <FieldDescription>Words that appear in the description. Never an estimate.</FieldDescription>
          {err('payText') && <FieldError>{err('payText')}</FieldError>}
        </Field>
        <div className="jbk-form-two">
          <Field data-invalid={!!err('closesAt') || undefined}>
            <FieldLabel htmlFor="jbe-closes">Apply by (optional)</FieldLabel>
            <Input id="jbe-closes" type="date" value={form.closesAt} onChange={set('closesAt')} />
            {err('closesAt') && <FieldError>{err('closesAt')}</FieldError>}
          </Field>
          <Field data-invalid={!!err('applyUrl') || undefined}>
            <FieldLabel htmlFor="jbe-apply">Apply link</FieldLabel>
            <Input id="jbe-apply" type="url" inputMode="url" value={form.applyUrl} onChange={set('applyUrl')} />
            <FieldDescription>On {d.company.domain ?? "the company's own site"} or its job system.</FieldDescription>
            {err('applyUrl') && <FieldError>{err('applyUrl')}</FieldError>}
          </Field>
        </div>
        <Field data-invalid={!!err('note') || undefined}>
          <FieldLabel htmlFor="jbe-note">What you corrected and why</FieldLabel>
          <Input id="jbe-note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} placeholder="For example: the place on the careers page is Pune, not Bengaluru" />
          {err('note') && <FieldError>{err('note')}</FieldError>}
        </Field>
        <div className="jbk-form-acts">
          <Button type="button" variant={fresh ? 'outline' : 'default'} disabled={!!busy} onClick={() => void send('preview')}>
            {busy === 'preview' ? 'Reading…' : 'Preview'}
          </Button>
          <Button type="button" variant={fresh ? 'default' : 'outline'} disabled={!fresh || !!busy} onClick={() => void send('save')}>
            {busy === 'save' ? 'Saving…' : 'Save correction'}
          </Button>
          {d.edit && (
            <Button type="button" variant="ghost" disabled={!!busy} onClick={() => void send('restore')}>
              {busy === 'restore' ? 'Restoring…' : "Restore the company's version"}
            </Button>
          )}
          {!fresh && <span className="jbk-muted">Preview first to see what the reader finds.</span>}
        </div>
      </form>
      {fresh && preview && (
        <div className="jbk-preview" role="region" aria-label="Preview">
          <h3>{preview.opening.title}</h3>
          <p className="jbk-sub">{preview.opening.company} · {preview.opening.places.map((p) => p.text).join(' · ') || 'No place found'}</p>
          <p className="jbk-why">Changes: {preview.changed.length ? preview.changed.map((c) => FIELD_LABEL[c] ?? c).join(', ') : 'none yet'}</p>
          {preview.held && <p className="jbk-warn">The reader isn't sure this is a CSE role ({preview.heldReason}). It will wait in Review.</p>}
          <dl className="jbk-facts">
            <div><dt>Job type</dt><dd>{preview.opening.type ? (TYPE_LABEL[preview.opening.type] ?? preview.opening.type) : 'Not stated'}</dd></div>
            <div><dt>Work mode</dt><dd>{preview.opening.workplace ? (WP_LABEL[preview.opening.workplace] ?? preview.opening.workplace) : 'Not stated'}</dd></div>
            <div><dt>Pay</dt><dd>{preview.opening.pay?.quote ?? 'Not stated'}</dd></div>
            <div><dt>Experience</dt><dd>{preview.opening.experience?.quote ?? 'Not stated'}</dd></div>
            <div><dt>Apply by</dt><dd>{preview.opening.closesAt ? dayText(preview.opening.closesAt) : 'Not stated'}</dd></div>
          </dl>
          {preview.opening.skills.length > 0 && <p className="jbk-why">Skills found: {preview.opening.skills.join(', ')}</p>}
        </div>
      )}
    </section>
  )
}

function Corrections({ refresh }: { refresh: number }) {
  const list = useApi(() => api.get<{ edits: EditRow[] }>('/api/jobs/admin/edits'), [refresh], { cacheKey: `admin:jobs:edits:${refresh}` })
  const [, setParams] = useSearchParams()
  const [q, setQ] = useState('')
  const [bad, setBad] = useState(false)
  const open = () => {
    const id = idFrom(q)
    setBad(!id)
    if (id) setParams({ tab: 'edit', id: String(id) }, { replace: true })
  }
  const rows = list.data?.edits ?? []
  const stale = rows.filter((r) => r.stale).length
  return (
    <section className="jbk-part" aria-labelledby="jbk-edits">
      <div className="jbk-part-head">
        <div>
          <h2 id="jbk-edits">Edit an opening</h2>
          <p>Correct any opening, from a feed or added by hand. Every opening also has Edit in Review, Reports, Added by hand and on its own page.</p>
        </div>
      </div>
      <form className="jbk-search" onSubmit={(e) => { e.preventDefault(); open() }}>
        <Field data-invalid={bad || undefined}>
          <FieldLabel htmlFor="jbe-open">Opening number or its address</FieldLabel>
          <span className="jbk-find-row">
            <Input id="jbe-open" value={q} onChange={(e) => setQ(e.target.value)} placeholder="74 or https://nexoraguru.in/jobs/74-backend-engineer" />
            <Button type="submit">Open</Button>
          </span>
          {bad && <FieldError>Type the opening's number or paste its address.</FieldError>}
        </Field>
      </form>
      <h3 className="jbk-subhead">Corrections{stale > 0 ? ` · ${stale} to look at again` : ''}</h3>
      {list.error ? <p className="jbk-error">Couldn't load them: {list.error}</p> : !list.data ? <div className="jbk-skel" /> : rows.length === 0 ? <p className="jbk-muted">No opening has been corrected yet.</p> : (
        <ul className="jbk-cards">
          {rows.map((r) => (
            <li key={r.id} className="jbk-card">
              <div className="jbk-card-main">
                <Link className="jbk-card-title" to={jobHref(r.id, r.title)}>{r.title}</Link>
                <span className="jbk-sub">
                  {r.company ?? '—'} · {r.changed.map((c) => FIELD_LABEL[c] ?? c).join(', ')} · by {r.by} {ago(r.at)}
                </span>
                <span className={r.stale ? 'jbk-warn' : 'jbk-why'}>{r.stale ? 'The company changed it since; their version shows.' : `“${r.note}”`}</span>
              </div>
              <div className="jbk-acts">
                <Button size="sm" variant="outline" render={<Link to={`?tab=edit&id=${r.id}`} replace />}>Edit</Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export function EditOpeningTab({ onChange }: { onChange: () => void }) {
  const [params] = useSearchParams()
  const id = Number(params.get('id'))
  const [refresh, setRefresh] = useState(0)
  return Number.isInteger(id) && id > 0 ? (
    <Editor key={id} id={id} onDone={() => { setRefresh((n) => n + 1); onChange() }} />
  ) : (
    <Corrections refresh={refresh} />
  )
}
