/*
  Nexora Ink: the Workshop problem editor (/workshop/new, /workshop/:id),
  docs/redesign/04-practice-gate.md §2.6, template "Builder".

  An outline of the five parts (Statement · Samples · Tests · Limits ·
  Editorial), each with its check dot, beside one part at a time (?section=);
  on phones the outline is a select. Every change saves itself 800 ms later,
  with a local copy kept until the server has it, so nothing is lost on Back.
  A sticky footer says "Draft · Saved 3 s ago". Tests are a table with sizes;
  test files upload as pairs (01.in with 01.out or 01.ans). ⌘S saves now,
  ⌘P opens the problem in Solve. This replaces the old pop-up form under Ink.
*/
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { PageHeader } from '@/components/page/PageHeader'
import { Button } from '@/components/sc/button'
import { ConfirmDialog } from '@/components/sc/confirm-dialog'
import { DropdownMenuItem } from '@/components/sc/dropdown-menu'
import { EmptyState } from '@/components/sc/empty-state'
import { NativeSelect, NativeSelectOption } from '@/components/sc/native-select'
import { TextField } from '@/components/sc/text-field'
import { Textarea } from '@/components/sc/textarea'
import { Icon } from '@/components/icon/Icon'
import { Check as CheckIcon, Dot, X } from '@/components/icon/lucide'
import { useViewport } from '@/components/shell/useViewport'
import { useAuth } from '@/context/AuthContext'
import { ApiError, api } from '@/lib/api'
import { sanitizeHtml } from '@/lib/sanitize'
import {
  CHECK_LABEL,
  SECTIONS,
  passCount,
  checksOf,
  emptyForm,
  formOf,
  megabytes,
  pairFiles,
  payloadOf,
  pickSection,
  preview,
  saveBlocker,
  savedText,
  seconds,
  sizeText,
  statusWord,
  type ProblemForm,
  type ProblemRow,
  type Section,
} from './workshopLogic'
import './workshop-ink.css'

const DRAFT = (id: number) => `nexora:workshop:draft:${id}`

/** The statement as Solve shows it: plain text in paragraphs, or sanitised HTML. */
function richText(raw: string): string {
  const text = raw.trim()
  if (!text) return ''
  if (/<[a-z][\s\S]*>/i.test(text)) return sanitizeHtml(text)
  const esc = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  return esc
    .split(/\n{2,}/)
    .map((p) => `<p>${p.replace(/\n/g, '<br/>')}</p>`)
    .join('')
}

function Area({ label, value, onChange, rows = 4, code, hint }: { label: string; value: string; onChange: (v: string) => void; rows?: number; code?: boolean; hint?: string }) {
  const id = useId()
  return (
    <div className="iws-field">
      <label className="iws-label" htmlFor={id}>
        {label}
      </label>
      {hint && (
        <span className="iws-hint" id={`${id}-hint`}>
          {hint}
        </span>
      )}
      <Textarea id={id} aria-describedby={hint ? `${id}-hint` : undefined} value={value} rows={rows} spellCheck={!code} data-code={code || undefined} className="iws-area" onChange={(e) => onChange(e.target.value)} />
    </div>
  )
}

/** /workshop/new: name the problem, then the full editor opens. */
function NewProblem() {
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const create = async () => {
    const f = { ...emptyForm(), title }
    const block = saveBlocker(f)
    if (block) return setError(block)
    setBusy(true)
    try {
      const r = await api.post<{ id: number }>('/api/custom-problems', payloadOf(f))
      navigate(`/workshop/${r.id}?section=statement`, { replace: true })
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't create the problem")
      setBusy(false)
    }
  }
  return (
    <div className="iws-new">
      <PageHeader title="New problem" fact="Name it first; everything else saves as you write." />
      <form
        className="iws-new-form"
        onSubmit={(e) => {
          e.preventDefault()
          void create()
        }}
      >
        <TextField label="Title" value={title} onValueChange={(v) => { setTitle(v); setError(null) }} error={error} maxLength={120} placeholder="Two pointers on a ring" />
        <div className="iws-new-actions">
          <Button type="submit" loading={busy}>
            Create problem
          </Button>
          <Button variant="ghost" render={<Link to="/workshop" />}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  )
}

function Editor({ id }: { id: number }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const vp = useViewport()
  const [params, setParams] = useSearchParams()
  const section = pickSection(params.get('section'))
  const [row, setRow] = useState<ProblemRow | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [form, setForm] = useState<ProblemForm | null>(null)
  const [saved, setSaved] = useState<string>('') // the JSON the server has
  const [savedAt, setSavedAt] = useState<number | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [restored, setRestored] = useState(false)
  const [now, setNow] = useState(() => Date.now())
  const [openTest, setOpenTest] = useState<number | null>(null)
  const [upload, setUpload] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)
  const inflight = useRef(false)

  // Load once; a local copy that the server never got comes back.
  useEffect(() => {
    let live = true
    api
      .get<{ problem: ProblemRow }>(`/api/custom-problems/${id}`)
      .then((r) => {
        if (!live) return
        const f = formOf(r.problem)
        setRow(r.problem)
        setSaved(JSON.stringify(payloadOf(f)))
        let start = f
        try {
          const local = localStorage.getItem(DRAFT(id))
          if (local) {
            const d = JSON.parse(local) as ProblemForm
            if (JSON.stringify(payloadOf(d)) !== JSON.stringify(payloadOf(f))) {
              start = d
              setRestored(true)
            } else localStorage.removeItem(DRAFT(id))
          }
        } catch {
          /* a broken copy is ignored */
        }
        setForm(start)
      })
      .catch((e) => live && setLoadError(e instanceof ApiError && e.status === 404 ? 'This problem does not exist or is not yours.' : e instanceof Error ? e.message : "Couldn't load the problem"))
    return () => {
      live = false
    }
  }, [id])

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 5000)
    return () => clearInterval(t)
  }, [])

  const payload = useMemo(() => (form ? JSON.stringify(payloadOf(form)) : ''), [form])
  const dirty = !!form && payload !== saved
  const blocker = form ? saveBlocker(form) : null

  const save = useCallback(async () => {
    if (!form || inflight.current || saveBlocker(form)) return
    const body = payloadOf(form)
    const json = JSON.stringify(body)
    if (json === saved) return
    inflight.current = true
    setSaving(true)
    try {
      await api.put(`/api/custom-problems/${id}`, body)
      setSaved(json)
      setSavedAt(Date.now())
      setNow(Date.now())
      setSaveError(null)
      try {
        localStorage.removeItem(DRAFT(id))
      } catch {
        /* private mode */
      }
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : "Couldn't save")
    } finally {
      inflight.current = false
      setSaving(false)
    }
  }, [form, saved, id])

  // Every change: a local copy now, the server 800 ms after typing stops.
  useEffect(() => {
    if (!form || !dirty) return
    try {
      localStorage.setItem(DRAFT(id), JSON.stringify(form))
    } catch {
      /* private mode */
    }
    if (blocker) return
    const t = setTimeout(() => void save(), 800)
    return () => clearTimeout(t)
  }, [form, dirty, blocker, save, id])

  // Leaving with unsaved changes: the browser asks (the local copy stays too).
  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  // ⌘S saves now; ⌘P opens the problem in Solve.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.altKey) return
      if (e.key === 's') {
        e.preventDefault()
        void save()
      } else if (e.key === 'p') {
        e.preventDefault()
        window.open(`/solve/custom/${id}`, '_blank', 'noopener')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [save, id])

  if (loadError) {
    return (
      <div className="iws-new">
        <EmptyState align="start" glyphSize={20} title="Can't open this problem" description={loadError} action={<Button variant="secondary" render={<Link to="/workshop" />}>Back to Workshop</Button>} />
      </div>
    )
  }
  if (!form || !row) return <div className="iws-loading" aria-busy="true" aria-label="Loading the problem" />
  if (user && row.creator && row.creator !== user.username) {
    return (
      <div className="iws-new">
        <EmptyState align="start" glyphSize={20} title="This problem is someone else's" description={`It was written by @${row.creator}. You can solve it, but only they can change it.`} action={<Button variant="secondary" render={<Link to={`/solve/custom/${id}`} />}>Open in Solve</Button>} />
      </div>
    )
  }

  const set = (p: Partial<ProblemForm>) => setForm((f) => (f ? { ...f, ...p } : f))
  const checks = checksOf(form)
  const checkOf = (s: Section) => checks.find((c) => c.id === s)!
  const go = (s: Section) => {
    const p = new URLSearchParams(params)
    p.set('section', s)
    setParams(p, { replace: true })
  }
  const status = saveError ? null : saving ? 'Saving…' : blocker && dirty ? blocker : dirty ? 'Unsaved changes' : savedText(savedAt, now) || 'All changes saved'

  const readFiles = async (list: FileList | null) => {
    if (!list?.length) return
    const files = [...list]
    const read: { name: string; text: string }[] = []
    for (let i = 0; i < files.length; i++) {
      setUpload(`Reading ${i + 1} of ${files.length}: ${files[i].name}`)
      if (files[i].size > 2_000_000) {
        setUpload(`${files[i].name} is over 2 MB; tests that big don't fit here.`)
        return
      }
      read.push({ name: files[i].name, text: await files[i].text() })
    }
    const { tests, alone } = pairFiles(read)
    set({ testcases: [...form.testcases, ...tests] })
    setUpload(
      tests.length
        ? `Added ${tests.length} test${tests.length === 1 ? '' : 's'}${alone.length ? `; no answer file for ${alone.join(', ')}` : ''}.`
        : 'No pairs found. Name them like 01.in with 01.out (or 01.ans).',
    )
  }

  const part = (() => {
    switch (section) {
      case 'statement':
        return (
          <div className="iws-part" data-split={vp === 'wide' || undefined}>
            <div className="iws-fields" role="region" aria-label="Statement editor">
              <TextField label="Title" value={form.title} onValueChange={(v) => set({ title: v })} maxLength={120} error={form.title.trim() ? null : 'Give the problem a title'} />
              <Area label="Statement" hint="Plain text, or HTML. A blank line starts a new paragraph." value={form.statement} rows={10} onChange={(v) => set({ statement: v })} />
              <Area label="Input" value={form.input_spec} onChange={(v) => set({ input_spec: v })} />
              <Area label="Output" value={form.output_spec} onChange={(v) => set({ output_spec: v })} />
            </div>
            <section className="iws-preview" aria-label="Preview, as Solve shows it">
              <h2 className="iws-h">Preview</h2>
              <h3 className="iws-preview-title">{form.title || 'Untitled problem'}</h3>
              {form.statement.trim() ? <div className="iws-prose" dangerouslySetInnerHTML={{ __html: richText(form.statement) }} /> : <p className="iws-quiet">The statement shows here as you write.</p>}
              {form.input_spec.trim() && (
                <>
                  <h4 className="iws-preview-h">Input</h4>
                  <div className="iws-prose" dangerouslySetInnerHTML={{ __html: richText(form.input_spec) }} />
                </>
              )}
              {form.output_spec.trim() && (
                <>
                  <h4 className="iws-preview-h">Output</h4>
                  <div className="iws-prose" dangerouslySetInnerHTML={{ __html: richText(form.output_spec) }} />
                </>
              )}
            </section>
          </div>
        )
      case 'samples':
        return (
          <div className="iws-fields">
            <p className="iws-quiet">Samples show in the statement. Solve runs them first.</p>
            {form.samples.map((s, i) => (
              <fieldset key={i} className="iws-pair">
                <legend className="iws-label">Sample {i + 1}</legend>
                <Area label="Input" code value={s.input} rows={3} onChange={(v) => set({ samples: form.samples.map((x, j) => (j === i ? { ...x, input: v } : x)) })} />
                <Area label="Output" code value={s.output} rows={3} onChange={(v) => set({ samples: form.samples.map((x, j) => (j === i ? { ...x, output: v } : x)) })} />
                <Button variant="ghost" size="sm" onClick={() => set({ samples: form.samples.filter((_, j) => j !== i) })}>
                  Remove sample {i + 1}
                </Button>
              </fieldset>
            ))}
            <Button variant="secondary" className="iws-start" onClick={() => set({ samples: [...form.samples, { input: '', output: '' }] })}>
              Add a sample
            </Button>
          </div>
        )
      case 'tests':
        return (
          <div className="iws-fields">
            <p className="iws-quiet">Hidden tests judge every submission. Only you see them.</p>
            {form.testcases.length > 0 && (
              <table className="iws-tests">
                <caption className="sr-only">Hidden tests</caption>
                <thead>
                  <tr>
                    <th scope="col">#</th>
                    <th scope="col">Input</th>
                    <th scope="col">Expected</th>
                    <th scope="col" className="iws-num">Size</th>
                    <th scope="col"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {form.testcases.map((t, i) => (
                    <tr key={i} data-open={openTest === i || undefined}>
                      <td className="t-num">{i + 1}</td>
                      {openTest === i ? (
                        <td colSpan={3}>
                          <div className="iws-test-edit">
                            <Area label={`Test ${i + 1} input`} code value={t.input} rows={4} onChange={(v) => set({ testcases: form.testcases.map((x, j) => (j === i ? { ...x, input: v } : x)) })} />
                            <Area label={`Test ${i + 1} expected output`} code value={t.expected_output} rows={4} onChange={(v) => set({ testcases: form.testcases.map((x, j) => (j === i ? { ...x, expected_output: v } : x)) })} />
                          </div>
                        </td>
                      ) : (
                        <>
                          <td><code className="iws-io">{preview(t.input) || '—'}</code></td>
                          <td><code className="iws-io">{preview(t.expected_output) || '—'}</code></td>
                          <td className="iws-num t-num">{sizeText(t.input + t.expected_output)}</td>
                        </>
                      )}
                      <td className="iws-row-actions">
                        <Button variant="ghost" size="sm" onClick={() => setOpenTest(openTest === i ? null : i)}>
                          {openTest === i ? 'Done' : 'Edit'}<span className="sr-only"> test {i + 1}</span>
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => { set({ testcases: form.testcases.filter((_, j) => j !== i) }); setOpenTest(null) }}>
                          Remove<span className="sr-only"> test {i + 1}</span>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <div className="iws-row">
              <Button variant="secondary" onClick={() => { set({ testcases: [...form.testcases, { input: '', expected_output: '' }] }); setOpenTest(form.testcases.length) }}>
                Add a test
              </Button>
              <label className="iws-upload">
                <input type="file" multiple className="sr-only" onChange={(e) => { void readFiles(e.target.files); e.target.value = '' }} />
                <span>Upload test files</span>
              </label>
              {form.samples.some((s) => s.input.trim()) && (
                <Button variant="ghost" onClick={() => set({ testcases: [...form.testcases, ...form.samples.filter((s) => s.input.trim()).map((s) => ({ input: s.input, expected_output: s.output }))] })}>
                  Copy the samples into tests
                </Button>
              )}
            </div>
            <p className="iws-quiet" role="status">{upload}</p>
          </div>
        )
      case 'limits': {
        const sec = seconds(form.time_limit)
        const mb = megabytes(form.memory_limit)
        return (
          <div className="iws-fields iws-narrow">
            <TextField label="Time limit" value={form.time_limit} onValueChange={(v) => set({ time_limit: v })} description="For example 2 seconds or 1500 ms" error={sec == null ? 'Write a number of seconds or ms' : sec <= 0 || sec > 15 ? 'Between 0 and 15 seconds' : null} />
            <TextField label="Memory limit" value={form.memory_limit} onValueChange={(v) => set({ memory_limit: v })} description="For example 256 MB" error={mb == null ? 'Write a number of MB' : mb < 16 || mb > 1024 ? 'Between 16 MB and 1 GB' : null} />
            <TextField label="Difficulty" type="number" inputMode="numeric" value={String(form.difficulty)} onValueChange={(v) => set({ difficulty: Number(v) })} description="A rating like Codeforces', 800 to 3500" />
            <TextField label="Tags" value={form.tags} onValueChange={(v) => set({ tags: v })} description="Separated by commas: two pointers, greedy" />
          </div>
        )
      }
      case 'editorial':
        return (
          <div className="iws-fields">
            <Area label="Editorial" hint="How to solve it. Shown after a contest ends, and in Solve behind “try first”." value={form.editorial} rows={14} onChange={(v) => set({ editorial: v })} />
          </div>
        )
    }
  })()

  return (
    <div className="iws-builder-page">
      <PageHeader
        title={form.title || 'Untitled problem'}
        titleText={form.title || 'Untitled problem'}
        fact={`${statusWord(checks)} · ${passCount(checks)}`}
        menu={
          <>
            <DropdownMenuItem onClick={() => window.open(`/solve/custom/${id}`, '_blank', 'noopener')}>Open in Solve (⌘P)</DropdownMenuItem>
            <DropdownMenuItem variant="destructive" onClick={() => setDeleting(true)}>
              Delete problem
            </DropdownMenuItem>
          </>
        }
      />
      {restored && (
        <p className="iws-restored" role="status">
          Your unsaved changes from last time are back.{' '}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setForm(formOf(row))
              setRestored(false)
              try {
                localStorage.removeItem(DRAFT(id))
              } catch {
                /* private mode */
              }
            }}
          >
            Discard them
          </Button>
        </p>
      )}
      <div className="iws-builder">
        {vp === 'phone' ? (
          <label className="iws-section-pick">
            <span className="iws-label">Section</span>
            <NativeSelect value={section} onChange={(e) => go(e.target.value as Section)}>
              {SECTIONS.map((s) => (
                <NativeSelectOption key={s} value={s}>
                  {CHECK_LABEL[s]}
                  {checkOf(s).state === 'ok' ? ' · done' : checkOf(s).state === 'bad' ? ' · needs attention' : ''}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </label>
        ) : (
          <nav className="iws-outline" aria-label="Parts of the problem">
            <ol>
              {SECTIONS.map((s) => {
                const c = checkOf(s)
                return (
                  <li key={s}>
                    <Link to={`?section=${s}`} replace aria-current={s === section ? 'step' : undefined} className="iws-outline-link">
                      <span className="iws-check" data-state={c.state} aria-hidden="true">
                        <Icon icon={c.state === 'ok' ? CheckIcon : c.state === 'bad' ? X : Dot} size={16} />
                      </span>
                      <span>{CHECK_LABEL[s]}</span>
                      <span className="sr-only">{c.state === 'ok' ? ', done' : c.state === 'none' ? ', not started' : `, ${c.why}`}</span>
                      {c.state === 'bad' && <span className="iws-attn" aria-hidden="true">{c.why}</span>}
                    </Link>
                  </li>
                )
              })}
            </ol>
          </nav>
        )}
        <section className="iws-main" aria-labelledby="iws-part-title">
          <h2 id="iws-part-title" className="iws-part-title">
            {CHECK_LABEL[section]}
          </h2>
          {part}
        </section>
      </div>
      <footer className="iws-footer">
        <span className="iws-save" role="status">
          {saveError ? (
            <>
              <span className="iws-err">Couldn't save: {saveError.replace(/[.!?]+$/, '')}. Your changes are kept on this device.</span>{' '}
              <Button variant="ghost" size="sm" onClick={() => void save()}>
                Retry
              </Button>
            </>
          ) : (
            status
          )}
        </span>
        <span className="iws-footer-actions">
          <Button variant="secondary" render={<a href={`/solve/custom/${id}`} target="_blank" rel="noopener noreferrer" />}>
            Open in Solve<span className="sr-only"> (opens in a new tab)</span>
          </Button>
          <Button
            onClick={async () => {
              await save()
              // Opened from the contest builder: go back to its questions.
              const from = params.get('contest')
              navigate(from && /^\d+$/.test(from) ? `/contests/${from}/edit?section=questions` : '/workshop?tab=yours')
            }}
            disabled={!!blocker}
            title={blocker ?? undefined}
          >
            Done
          </Button>
        </span>
      </footer>
      <ConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        title="Delete this problem?"
        description={`“${form.title || 'Untitled problem'}” and its tests are deleted for good. Contests that use it lose this question.`}
        actionLabel="Delete problem"
        tone="danger"
        onConfirm={async () => {
          await api.delete(`/api/custom-problems/${id}`)
          try {
            localStorage.removeItem(DRAFT(id))
          } catch {
            /* private mode */
          }
          navigate('/workshop?tab=yours', { replace: true })
        }}
      />
    </div>
  )
}

export default function WorkshopEditorInk() {
  const { id } = useParams()
  const { user } = useAuth()
  if (!user) {
    return (
      <div className="iws-new">
        <EmptyState align="start" glyphSize={20} title="Sign in to write problems" description="Your problems are saved to your account." action={<Button variant="secondary" render={<Link to={`/auth?next=/workshop/${id ?? 'new'}`} />}>Sign in</Button>} />
      </div>
    )
  }
  if (id === 'new') return <NewProblem />
  if (!id || !/^\d+$/.test(id)) return <NewProblem />
  return <Editor key={id} id={Number(id)} />
}
