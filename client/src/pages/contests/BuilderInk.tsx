/*
  The contest builder under Nexora Ink (docs/redesign/04-practice-gate.md
  §2.5.2, template "Builder"): an outline of five sections (Questions,
  Timing, Scoring, Who can join, Publish) with a mark per section from the
  server's "still needed" list, one section at a time (?section=), and a
  sticky footer: "Draft · Saved 3 s ago", Preview and Publish.

  Every change saves to the server 800 ms after the last keystroke and is
  kept on this device until the server has it, so nothing is lost on Back or
  a failed save. Questions: reorder by drag or the row menu, marks inline,
  "Add question" opens the five sources (pickers and the question editor in a
  side sheet; a new coding problem opens the Workshop editor). Once someone
  has started, questions and timing are fixed; a running contest can be
  extended by 15 minutes or ended now (typed confirm). Keys: ⌘S saves now,
  ⌘↵ publishes (after a confirm naming the start and the code).
*/
import { useCallback, useEffect, useId, useMemo, useRef, useState, type DragEvent } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { PageHeader } from '@/components/page/PageHeader'
import { Button } from '@/components/sc/button'
import { ConfirmDialog } from '@/components/sc/confirm-dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/sc/dropdown-menu'
import { EmptyState } from '@/components/sc/empty-state'
import { Input } from '@/components/sc/input'
import { NativeSelect, NativeSelectOption } from '@/components/sc/native-select'
import { RadioChoice, RadioGroup } from '@/components/sc/radio-group'
import { Segmented } from '@/components/sc/segmented'
import { Sheet, SheetBody, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/sc/sheet'
import { SwitchField } from '@/components/sc/switch'
import { TextField } from '@/components/sc/text-field'
import { Icon } from '@/components/icon/Icon'
import { Check as CheckIcon, ChevronDown, Dot, Ellipsis, GripVertical, X } from '@/components/icon/lucide'
import { useViewport } from '@/components/shell/useViewport'
import { ShareSheet } from '@/components/share/ShareSheet'
import { useAuth } from '@/context/AuthContext'
import { ApiError, api } from '@/lib/api'
import { CODING, KIND_LABEL, PHASE_LABEL, TYPE_LABEL, contestUrl, marksOf, type ContestView, type Item, type Kind, type Settings } from '@/components/contests/hosted/api'
import { useSearch } from '@/components/contests/hosted/search'
import { QuestionEditorInk } from './QuestionEditorInk'
import {
  SECTIONS,
  SECTION_LABEL,
  durationError,
  freezeLine,
  fromLocal,
  hmm,
  moveItem,
  moveLine,
  parseHmm,
  pickSection,
  publishBlocker,
  publishLines,
  savedText,
  sectionChecks,
  startWords,
  toLocal,
  type Section,
} from './builderLogic'
import './builder-ink.css'

/** The builder's settings, with the fields this version adds. */
type Rules = Settings & { freezeMins: number; scoring: 'points' | 'icpc'; lateJoin: boolean; joinScope: 'code' | 'friends' }
type Form = { title: string; description: string; start: string; dur: string; end: string; max: string; s: Rules }
type Patch = Record<string, unknown>

const DRAFT = (id: number) => `nexora:contest:draft:${id}`
const readDraft = (id: number): Patch | null => {
  try {
    const raw = localStorage.getItem(DRAFT(id))
    return raw ? (JSON.parse(raw) as Patch) : null
  } catch {
    return null
  }
}
const writeDraft = (id: number, p: Patch | null) => {
  try {
    if (p) localStorage.setItem(DRAFT(id), JSON.stringify(p))
    else localStorage.removeItem(DRAFT(id))
  } catch {
    /* private mode: the server copy is all there is */
  }
}
const message = (e: unknown, fallback: string) => (e instanceof ApiError ? e.message : fallback).replace(/[.!?]+$/, '')

function formOf(v: ContestView): Form {
  const c = v.contest
  return {
    title: c.title,
    description: c.description || '',
    start: toLocal(c.startTime),
    dur: hmm(c.durationMins),
    end: toLocal(c.settings.endTime),
    max: String(c.maxParticipants ?? 500),
    s: { freezeMins: 0, scoring: 'points', lateJoin: true, joinScope: 'code', ...c.settings } as Rules,
  }
}

/** A saved patch laid back over the form (restoring a local draft). */
function applyPatch(f: Form, p: Patch): Form {
  const next = { ...f, s: { ...f.s } }
  if (typeof p.title === 'string') next.title = p.title
  if (typeof p.description === 'string') next.description = p.description
  if (typeof p.startTime === 'string') next.start = toLocal(p.startTime)
  if (typeof p.durationMins === 'number') next.dur = hmm(p.durationMins)
  if (typeof p.maxParticipants === 'number') next.max = String(p.maxParticipants)
  if (p.settings && typeof p.settings === 'object') {
    next.s = { ...next.s, ...(p.settings as Partial<Rules>) }
    next.end = toLocal(next.s.endTime)
  }
  return next
}

export default function BuilderInk() {
  const { id: idParam = '' } = useParams()
  const id = Number(idParam)
  const { user } = useAuth()
  const navigate = useNavigate()
  const vp = useViewport()
  const [params, setParams] = useSearchParams()
  const section = pickSection(params.get('section'))
  const go = (s: Section) => setParams((p) => (p.set('section', s), p), { replace: true })

  const [view, setView] = useState<ContestView | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [missing, setMissing] = useState<string[] | null>(null)
  const [form, setForm] = useState<Form | null>(null)
  const [restored, setRestored] = useState(false)
  const [savedAt, setSavedAt] = useState<number | null>(null)
  const [saveState, setSaveState] = useState<'saved' | 'unsaved' | 'saving'>('saved')
  const [saveError, setSaveError] = useState<string | null>(null)
  const [now, setNow] = useState(() => Date.now())
  const [publishing, setPublishing] = useState(false)
  const [notice, setNotice] = useState('')
  const pending = useRef<Patch>({})
  const first = useRef(true)
  const restoreRef = useRef<Patch | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const reload = useCallback(async () => {
    try {
      const v = await api.get<ContestView>(`/api/hosted/${id}`)
      if (!v.host) throw new ApiError(403, 'Only the host can edit this contest')
      setView(v)
      setLoadError(null)
      if (first.current) {
        // A local draft from last time goes back over the form and is sent again.
        first.current = false
        const d = readDraft(id)
        const restore = d && Object.keys(d).length ? d : null
        setForm(restore ? applyPatch(formOf(v), restore) : formOf(v))
        if (restore) {
          setRestored(true)
          restoreRef.current = restore
        }
      }
      if (v.contest.status === 'draft') {
        const r = await api.get<{ missing: string[] }>(`/api/hosted/${id}/check`).catch(() => ({ missing: [] as string[] }))
        setMissing(r.missing)
      } else setMissing([])
    } catch (e) {
      setLoadError(message(e, 'Could not open this contest'))
    }
  }, [id])

  useEffect(() => {
    void reload()
  }, [reload])

  const flush = useCallback(async () => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
    const body = pending.current
    if (!Object.keys(body).length) return
    pending.current = {}
    setSaveState('saving')
    try {
      await api.put(`/api/hosted/${id}`, body)
      if (!Object.keys(pending.current).length) writeDraft(id, null)
      setSavedAt(Date.now())
      setSaveError(null)
      setSaveState(Object.keys(pending.current).length ? 'unsaved' : 'saved')
      void reload()
    } catch (e) {
      // Keep it for the next try, here and on this device.
      pending.current = { ...body, ...pending.current }
      writeDraft(id, pending.current)
      setSaveState('unsaved')
      setSaveError(message(e, 'Could not save'))
    }
  }, [id, reload])

  const queue = useCallback(
    (patch: Patch) => {
      pending.current = { ...pending.current, ...patch }
      writeDraft(id, pending.current)
      setSaveState('unsaved')
      if (timer.current) clearTimeout(timer.current)
      timer.current = setTimeout(() => void flush(), 800)
    },
    [flush, id],
  )

  // Send a restored draft once queue exists.
  useEffect(() => {
    if (!view || !restoreRef.current) return
    const d = restoreRef.current
    restoreRef.current = null
    queue(d)
  }, [view, queue])

  // Save on the way out; the "Saved 3 s ago" line ticks.
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    const away = (e: BeforeUnloadEvent) => {
      if (Object.keys(pending.current).length) {
        void flush()
        e.preventDefault()
      }
    }
    window.addEventListener('beforeunload', away)
    return () => {
      clearInterval(t)
      window.removeEventListener('beforeunload', away)
      if (Object.keys(pending.current).length) void flush()
    }
  }, [flush])

  const c = view?.contest
  const items = view?.items ?? []
  const blocker = publishBlocker(missing, items.length)

  // Keys: ⌘S saves now, ⌘↵ publishes.
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey)) return
      if (e.key === 's') {
        e.preventDefault()
        void flush()
      } else if (e.key === 'Enter' && c?.status === 'draft' && !blocker) {
        e.preventDefault()
        setPublishing(true)
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [flush, c?.status, blocker])

  const checks = useMemo(() => sectionChecks(missing, items.length, c?.status === 'published'), [missing, items.length, c?.status])

  if (loadError && !view) {
    return (
      <div className="ibd-page">
        <EmptyState align="start" glyphSize={20} title={loadError} description="Check the address, or open the contest from Contests → Yours." action={<Button variant="secondary" onClick={() => void reload()}>Try again</Button>} />
      </div>
    )
  }
  if (!view || !form || !c || !user) return <div className="ibd-page ibd-loading" aria-busy="true" />

  const locked = !!view.locked
  const set = (patch: Partial<Form>) => setForm((f) => (f ? { ...f, ...patch } : f))
  const rule = (patch: Partial<Rules>) => {
    const s = { ...form.s, ...patch }
    set({ s })
    queue({ settings: s })
  }
  const status = saveState === 'saving' ? 'Saving…' : saveState === 'unsaved' ? 'Not saved yet' : savedText(savedAt, now) || 'Every change is saved'

  const publish = async () => {
    await flush()
    try {
      await api.post(`/api/hosted/${id}/publish`)
      setNotice(`Published. People can join with the code ${c.code}.`)
      await reload()
    } catch (e) {
      setSaveError(message(e, 'Could not publish'))
    }
  }

  let part: React.ReactNode
  switch (section) {
    case 'questions':
      part = <QuestionsPart view={view} me={user.username} locked={locked} reload={reload} announce={setNotice} />
      break
    case 'timing':
      part = <TimingPart form={form} set={set} queue={queue} rule={rule} locked={locked} view={view} reload={reload} announce={setNotice} />
      break
    case 'scoring':
      part = <ScoringPart form={form} rule={rule} />
      break
    case 'join':
      part = <JoinPart form={form} set={set} queue={queue} rule={rule} contestId={id} hasPassword={!!c.hasPassword} reload={reload} />
      break
    case 'publish':
      part = <PublishPart form={form} set={set} queue={queue} view={view} reload={reload} onDeleted={() => navigate('/contests?tab=yours')} announce={setNotice} />
      break
  }

  return (
    <div className="ibd-page">
      <PageHeader
        title={form.title || 'Untitled contest'}
        titleText={form.title || 'Untitled contest'}
        fact={`${PHASE_LABEL[c.phase]} · ${view.itemCount} question${view.itemCount === 1 ? '' : 's'} · ${marksOf(view.totalMarks)}`}
        secondary={
          c.status === 'published' ? (
            <Button variant="secondary" render={<Link to={`/contests/${id}/results`} />}>
              Results
            </Button>
          ) : undefined
        }
      />
      {restored && (
        <p className="ibd-banner" role="status">
          Your unsaved changes from last time are back and saving now.
        </p>
      )}
      <p className="sr-only" role="status" aria-live="polite">
        {notice}
      </p>
      <div className="ibd-builder">
        {vp === 'phone' ? (
          <label className="ibd-field">
            <span className="ibd-label">Section</span>
            <NativeSelect value={section} onChange={(e) => go(e.target.value as Section)}>
              {SECTIONS.map((s) => (
                <NativeSelectOption key={s} value={s}>
                  {SECTION_LABEL[s]}
                  {checks[s].state === 'bad' ? ' · needs attention' : checks[s].state === 'ok' ? ' · done' : ''}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </label>
        ) : (
          <nav className="ibd-outline" aria-label="Parts of the contest">
            <ol>
              {SECTIONS.map((s) => {
                const k = checks[s]
                return (
                  <li key={s}>
                    <Link to={`?section=${s}`} replace aria-current={s === section ? 'step' : undefined} className="ibd-outline-link">
                      <span className="ibd-mark" data-state={k.state} aria-hidden="true">
                        <Icon icon={k.state === 'ok' ? CheckIcon : k.state === 'bad' ? X : Dot} size={16} />
                      </span>
                      <span>{SECTION_LABEL[s]}</span>
                      <span className="sr-only">{k.state === 'ok' ? ', done' : `, ${k.why}`}</span>
                      {k.state === 'bad' && (
                        <span className="ibd-attn" aria-hidden="true">
                          {k.why}
                        </span>
                      )}
                    </Link>
                  </li>
                )
              })}
            </ol>
          </nav>
        )}
        <section className="ibd-main" aria-labelledby="ibd-part-title">
          <h2 id="ibd-part-title" className="ibd-part-title">
            {SECTION_LABEL[section]}
          </h2>
          {part}
        </section>
      </div>
      <footer className="ibd-footer">
        <span className="ibd-save" role="status">
          {saveError ? (
            <>
              <span className="ibd-err">Couldn't save: {saveError}. Your changes are kept on this device.</span>
              <Button variant="ghost" size="sm" onClick={() => void flush()}>
                Retry
              </Button>
            </>
          ) : c.status === 'published' ? (
            <>
              Published · code {c.code}
              <Button variant="ghost" size="sm" onClick={() => void navigator.clipboard?.writeText(c.code).then(() => setNotice('Code copied'))}>
                Copy<span className="sr-only"> the code</span>
              </Button>
            </>
          ) : (
            `Draft · ${status}`
          )}
        </span>
        <span className="ibd-footer-actions">
          <Button variant="secondary" render={<a href={contestUrl(c.code)} target="_blank" rel="noopener noreferrer" />}>
            Preview<span className="sr-only"> (opens in a new tab)</span>
          </Button>
          {c.status === 'draft' && (
            <Button onClick={() => setPublishing(true)} disabled={!!blocker} title={blocker ?? 'Publish (⌘↵)'}>
              Publish
            </Button>
          )}
        </span>
      </footer>
      <ConfirmDialog
        open={publishing}
        onOpenChange={setPublishing}
        title={`Publish “${form.title || 'Untitled contest'}”?`}
        description={publishLines(c)}
        actionLabel="Publish"
        tone="primary"
        onConfirm={publish}
      />
    </div>
  )
}

/* ── questions ── */

type Source = 'problem' | 'write-coding' | 'gate' | 'write-question' | 'workshop'
const SOURCES: { id: Source; label: string; hint: string }[] = [
  { id: 'problem', label: 'From the problem catalogue', hint: 'Codeforces, AtCoder and more, judged here' },
  { id: 'write-coding', label: 'Write a coding problem', hint: 'Statement, samples, tests, editorial' },
  { id: 'gate', label: 'GATE past question', hint: 'With its official answer' },
  { id: 'write-question', label: 'Write a GATE-style question', hint: 'MCQ, MSQ or NAT, marks, figures' },
  { id: 'workshop', label: 'From your Workshop', hint: 'Problems you wrote before' },
]

function QuestionsPart({ view, me, locked, reload, announce }: { view: ContestView; me: string; locked: boolean; reload: () => Promise<void>; announce: (s: string) => void }) {
  const navigate = useNavigate()
  const id = view.contest.id
  const [list, setList] = useState<Item[]>(view.items)
  // The server's list takes over whenever it answers.
  const [seen, setSeen] = useState(view.items)
  if (seen !== view.items) {
    setSeen(view.items)
    setList(view.items)
  }
  const [picker, setPicker] = useState<null | 'problem' | 'gate' | 'workshop'>(null)
  const [editing, setEditing] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [drag, setDrag] = useState<number | null>(null)
  const marksTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const vp = useViewport()
  const have = useMemo(() => new Set(list.map((i) => `${i.kind}:${i.ref}`)), [list])
  const total = Math.round(list.reduce((a, i) => a + (Number(i.marks) || 0), 0) * 100) / 100
  const editingItem = list.find((i) => `${i.kind}:${i.ref}` === editing)

  const send = async (next: Item[]) => {
    try {
      await api.put(`/api/hosted/${id}/items`, { items: next.map((i) => ({ kind: i.kind, ref: i.ref, marks: i.marks })) })
      setError(null)
    } catch (e) {
      setError(message(e, 'Could not save the questions'))
    }
    await reload()
  }
  const move = (from: number, to: number) => {
    const next = moveItem(list, from, to)
    if (next === list) return
    setList(next)
    announce(moveLine(list[from].title, to, list.length))
    void send(next)
  }
  const setMarks = (it: Item, v: string) => {
    const next = list.map((x) => (x === it ? { ...x, marks: Number(v) || 0 } : x))
    setList(next)
    if (marksTimer.current) clearTimeout(marksTimer.current)
    marksTimer.current = setTimeout(() => void send(next), 800)
  }
  const remove = async (it: Item) => {
    if (it.kind === 'question') {
      try {
        await api.delete(`/api/hosted/${id}/questions/${it.ref}`)
      } catch (e) {
        setError(message(e, 'Could not remove it'))
      }
      await reload()
    } else {
      const next = list.filter((x) => x !== it)
      setList(next)
      await send(next)
    }
    announce(`${it.title} removed`)
  }
  const add = async (kind: Kind, ref: string) => {
    try {
      const r = await api.post<{ added: boolean; reason?: string }>(`/api/hosted/${id}/items`, { kind, ref })
      announce(r.added ? 'Added' : r.reason || 'Already there')
      setError(null)
    } catch (e) {
      setError(message(e, 'Could not add it'))
    }
    await reload()
  }
  const choose = async (s: Source) => {
    setError(null)
    if (s === 'problem' || s === 'gate' || s === 'workshop') return setPicker(s)
    try {
      if (s === 'write-question') {
        const r = await api.post<{ id: number }>(`/api/hosted/${id}/questions`, {})
        await reload()
        setEditing(`question:${r.id}`)
      } else {
        const r = await api.post<{ id: number }>(`/api/hosted/${id}/coding-problem`)
        navigate(`/workshop/${r.id}?contest=${id}`)
      }
    } catch (e) {
      setError(message(e, 'Could not add a question'))
    }
  }
  const onDrop = (e: DragEvent, to: number) => {
    e.preventDefault()
    if (drag != null) move(drag, to)
    setDrag(null)
  }

  const addButton = !locked && (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant={list.length ? 'secondary' : 'default'} className="ibd-start" />}>
        Add question <Icon icon={ChevronDown} size={16} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        {SOURCES.map((s) => (
          <DropdownMenuItem key={s.id} onClick={() => void choose(s.id)}>
            <span className="ibd-source">
              <span>{s.label}</span>
              <span className="ibd-hint">{s.hint}</span>
            </span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )

  return (
    <div className="ibd-part">
      {locked && <p className="ibd-banner">Someone has started, so the questions are fixed. You can still change the title, the description and how results are shown.</p>}
      {error && (
        <p className="ibd-err" role="alert">
          {error}.
        </p>
      )}
      {!list.length ? (
        <EmptyState align="start" glyphSize={20} title="Add the first question" description="Mix coding problems and GATE-style questions in one contest." action={addButton || undefined} />
      ) : (
        <>
          <ol className="ibd-list" aria-label="Questions in this contest">
            {list.map((it, i) => {
              const key = `${it.kind}:${it.ref}`
              return (
                <li
                  key={key}
                  className="ibd-item"
                  data-dragging={drag === i || undefined}
                  onDragOver={(e) => drag != null && e.preventDefault()}
                  onDrop={(e) => onDrop(e, i)}
                >
                  <span className="ibd-num" aria-hidden="true">
                    {i + 1}
                  </span>
                  {!locked && vp !== 'phone' ? (
                    <span className="ibd-grip" draggable onDragStart={() => setDrag(i)} onDragEnd={() => setDrag(null)} aria-hidden="true" title="Drag to reorder">
                      <Icon icon={GripVertical} size={16} />
                    </span>
                  ) : (
                    <span aria-hidden="true" />
                  )}
                  <span className="ibd-item-text">
                    <span className="ibd-item-title">{it.title}</span>
                    <span className="ibd-hint">
                      {CODING.has(it.kind) ? 'Coding' : KIND_LABEL[it.kind]}
                      {it.type ? ` · ${TYPE_LABEL[it.type]}` : ''}
                      {it.source ? ` · ${it.source}` : ''}
                    </span>
                    {it.missing && <span className="ibd-err">Removed from the site: take it out</span>}
                    {!!it.problems?.length && <span className="ibd-err">Still needs {it.problems.join(', ')}</span>}
                  </span>
                  {it.kind === 'question' ? (
                    <span className="ibd-marks-text">{marksOf(it.marks)}</span>
                  ) : (
                    <label className="ibd-marks">
                      <span className="sr-only">Marks for question {i + 1}</span>
                      <Input type="number" inputMode="decimal" min={0.25} max={1000} step={0.25} value={it.marks} disabled={locked} onChange={(e) => setMarks(it, e.target.value)} />
                      <span aria-hidden="true">marks</span>
                    </label>
                  )}
                  <DropdownMenu>
                    <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`More for question ${i + 1}, ${it.title}`} />}>
                      <Icon icon={Ellipsis} size={16} />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {it.kind === 'question' && <DropdownMenuItem onClick={() => setEditing(key)}>{locked ? 'View' : 'Edit'}</DropdownMenuItem>}
                      {it.kind === 'workshop' && it.editable && !locked && <DropdownMenuItem onClick={() => navigate(`/workshop/${it.ref}?contest=${id}`)}>Edit in the Workshop</DropdownMenuItem>}
                      {it.link && !it.missing && <DropdownMenuItem onClick={() => window.open(it.link!, '_blank', 'noopener')}>Open in a new tab</DropdownMenuItem>}
                      {!locked && (
                        <>
                          <DropdownMenuItem disabled={i === 0} onClick={() => move(i, i - 1)}>
                            Move up
                          </DropdownMenuItem>
                          <DropdownMenuItem disabled={i === list.length - 1} onClick={() => move(i, i + 1)}>
                            Move down
                          </DropdownMenuItem>
                          <DropdownMenuItem variant="destructive" onClick={() => void remove(it)}>
                            Remove
                          </DropdownMenuItem>
                        </>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </li>
              )
            })}
          </ol>
          <p className="ibd-quiet">Total {marksOf(total)}.</p>
          {addButton}
        </>
      )}

      <PickerSheet kind={picker} me={me} have={have} onClose={() => setPicker(null)} onPick={add} />
      <Sheet open={!!editingItem} onOpenChange={(o) => !o && setEditing(null)}>
        <SheetContent side={vp === 'phone' ? 'bottom' : 'right'} size="lg">
          <SheetHeader>
            <SheetTitle>Your question</SheetTitle>
            <SheetDescription>Saves as you type.</SheetDescription>
          </SheetHeader>
          <SheetBody>{editingItem?.question && <QuestionEditorInk contestId={id} qid={editingItem.ref} initial={editingItem.question} disabled={locked} onSaved={() => void reload()} />}</SheetBody>
        </SheetContent>
      </Sheet>
    </div>
  )
}

const PICKER_TITLE = { problem: 'From the problem catalogue', gate: 'GATE past question', workshop: 'From your Workshop' } as const

function PickerSheet({ kind, me, have, onClose, onPick }: { kind: 'problem' | 'gate' | 'workshop' | null; me: string; have: Set<string>; onClose: () => void; onPick: (k: Kind, ref: string) => Promise<void> }) {
  const [q, setQ] = useState('')
  const [busy, setBusy] = useState<string | null>(null)
  const vp = useViewport()
  const { items, error } = useSearch(kind ?? 'problem', kind ? q : '__closed__', me)
  return (
    <Sheet open={!!kind} onOpenChange={(o) => !o && (onClose(), setQ(''))}>
      <SheetContent side={vp === 'phone' ? 'bottom' : 'right'} size="md">
        <SheetHeader>
          <SheetTitle>{kind ? PICKER_TITLE[kind] : ''}</SheetTitle>
          {kind === 'gate' && <SheetDescription>Only questions with a checked answer. Past papers are public, answers included: for a graded test, write your own.</SheetDescription>}
        </SheetHeader>
        <SheetBody>
          <div className="ibd-picker">
            <TextField label="Search" type="search" value={q} onValueChange={setQ} placeholder={kind === 'gate' ? 'Words, subject or year' : kind === 'problem' ? 'Name, or topic:dp' : 'Name'} />
            {error ? (
              <p className="ibd-err">{error}</p>
            ) : !items ? (
              <p className="ibd-quiet" aria-busy="true">
                Searching…
              </p>
            ) : !items.length ? (
              <p className="ibd-quiet">{kind === 'workshop' ? 'Nothing yet. Write a problem in the Workshop first.' : 'Nothing found. Try other words.'}</p>
            ) : (
              <ul className="ibd-found" aria-label="Results">
                {items.map((it) => {
                  const added = have.has(`${it.kind}:${it.ref}`)
                  return (
                    <li key={it.key} className="ibd-found-row">
                      <span className="ibd-item-text">
                        <span className="ibd-item-title">{it.title}</span>
                        <span className="ibd-hint">{it.sub}</span>
                      </span>
                      <Button
                        size="sm"
                        variant={added ? 'ghost' : 'secondary'}
                        disabled={added || busy === it.key}
                        aria-label={added ? `${it.title}: added` : `Add ${it.title}`}
                        onClick={async () => {
                          setBusy(it.key)
                          try {
                            await onPick(it.kind, it.ref)
                          } finally {
                            setBusy(null)
                          }
                        }}
                      >
                        {added ? 'Added' : busy === it.key ? 'Adding…' : 'Add'}
                      </Button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </SheetBody>
      </SheetContent>
    </Sheet>
  )
}

/* ── timing ── */

type PartProps = { form: Form; set: (p: Partial<Form>) => void; queue: (p: Patch) => void; rule: (p: Partial<Rules>) => void }

function TimingPart({ form, set, queue, rule, locked, view, reload, announce }: PartProps & { locked: boolean; view: ContestView; reload: () => Promise<void>; announce: (s: string) => void }) {
  const uid = useId()
  const [ending, setEnding] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const c = view.contest
  const s = form.s
  const durErr = durationError(form.dur)
  const mins = parseHmm(form.dur) ?? c.durationMins
  const freeze = freezeLine(s.freezeMins, mins)
  const startIso = fromLocal(form.start)
  const over = c.phase === 'ended'
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone

  const act = async (path: 'extend' | 'end') => {
    try {
      await api.post(`/api/hosted/${c.id}/${path}`, path === 'extend' ? { minutes: 15 } : undefined)
      setError(null)
      announce(path === 'extend' ? 'Extended by 15 minutes' : 'The contest has ended')
      await reload()
    } catch (e) {
      setError(message(e, 'Could not do that'))
    }
  }

  return (
    <div className="ibd-fields">
      {c.phase === 'live' && (
        <div className="ibd-banner ibd-running">
          <span>It is running. Timing is fixed now, but you can give everyone more time or end it.</span>
          <span className="ibd-row">
            <Button variant="secondary" size="sm" onClick={() => void act('extend')}>
              Extend by 15 min
            </Button>
            <Button variant="danger" size="sm" onClick={() => setEnding(true)}>
              End now
            </Button>
          </span>
        </div>
      )}
      {error && (
        <p className="ibd-err" role="alert">
          {error}.
        </p>
      )}
      {c.phase === 'ended' && <p className="ibd-banner">It has ended, so the timing is final.</p>}
      {locked ? (
        <p className="ibd-quiet">How the time works: {s.mode === 'window' ? 'any time in a window' : 'everyone together'}.</p>
      ) : (
        <RadioGroup value={s.mode} onValueChange={(v) => rule({ mode: v as Rules['mode'] })} aria-label="How the time works" className="ibd-choices">
          <RadioChoice value="fixed" label="Everyone together" description="Starts at the start time and ends for everyone after the duration." />
          <RadioChoice value="window" label="Any time in a window" description="Open until a closing time; each person gets the duration from when they press Start." />
        </RadioGroup>
      )}
      <div className="ibd-pair">
        <div className="ibd-field">
          <label className="ibd-label" htmlFor={`${uid}-start`}>
            {s.mode === 'window' ? 'Opens at' : 'Starts at'}
          </label>
          <Input
            id={`${uid}-start`}
            type="datetime-local"
            value={form.start}
            disabled={locked}
            aria-describedby={`${uid}-start-d`}
            onChange={(e) => {
              set({ start: e.target.value })
              const iso = fromLocal(e.target.value)
              if (iso) queue({ startTime: iso })
            }}
          />
          <span className="ibd-hint" id={`${uid}-start-d`}>
            {startIso ? startWords(startIso) : 'Choose a date and time'} · your time zone ({zone})
          </span>
        </div>
        <TextField
          label="Duration"
          description={durErr ? undefined : `h:mm · ${hmm(mins)} is ${mins} minutes`}
          error={durErr}
          value={form.dur}
          readOnly={locked}
          inputMode="numeric"
          onValueChange={(v) => {
            set({ dur: v })
            const m = parseHmm(v)
            if (m != null && !durationError(v)) queue({ durationMins: m })
          }}
        />
      </div>
      {s.mode === 'window' ? (
        <div className="ibd-field">
          <label className="ibd-label" htmlFor={`${uid}-end`}>
            Closes at
          </label>
          <Input
            id={`${uid}-end`}
            type="datetime-local"
            value={form.end}
            disabled={over}
            aria-describedby={`${uid}-end-d`}
            onChange={(e) => {
              set({ end: e.target.value })
              rule({ endTime: fromLocal(e.target.value) })
            }}
          />
          <span className="ibd-hint" id={`${uid}-end-d`}>
            {form.end ? startWords(fromLocal(form.end)) : 'Nobody can start or answer after this.'}
          </span>
        </div>
      ) : (
        <>
          <SwitchField label="Late joining" description="People may join after the start, with the time that is left." checked={s.lateJoin} disabled={over} onCheckedChange={(v) => rule({ lateJoin: v })} />
          <TextField
            label="Freeze the scoreboard for the last minutes"
            type="number"
            inputMode="numeric"
            value={String(s.freezeMins)}
            readOnly={over}
            description={freeze.hint || undefined}
            error={freeze.error}
            onValueChange={(v) => {
              const n = Math.max(0, Math.min(600, Math.round(Number(v) || 0)))
              if (!freezeLine(n, mins).error) rule({ freezeMins: n })
              else set({ s: { ...s, freezeMins: n } })
            }}
          />
        </>
      )}
      <ConfirmDialog
        open={ending}
        onOpenChange={setEnding}
        title="End the contest now?"
        description="Everyone's time stops now and the results become final. This cannot be undone."
        actionLabel="End now"
        tone="danger"
        confirmWord="end"
        onConfirm={() => act('end')}
      />
    </div>
  )
}

/* ── scoring ── */

function ScoringPart({ form, rule }: { form: Form; rule: (p: Partial<Rules>) => void }) {
  const s = form.s
  return (
    <div className="ibd-fields">
      <RadioGroup value={s.scoring} onValueChange={(v) => rule({ scoring: v as Rules['scoring'] })} aria-label="How people are ranked" className="ibd-choices">
        <RadioChoice value="points" label="Points" description="Ranked by marks, then penalty. Good for a test with marks per question." />
        <RadioChoice value="icpc" label="ICPC" description="Ranked by problems solved, then penalty. Good for a coding round." />
      </RadioGroup>
      <TextField
        label="Penalty minutes per wrong try"
        type="number"
        inputMode="numeric"
        value={String(s.penaltyMins)}
        description="Added for each wrong try before a coding problem is solved. 20 is usual."
        onValueChange={(v) => rule({ penaltyMins: Math.max(0, Math.min(120, Math.round(Number(v) || 0))) })}
      />
      <SwitchField label="Negative marks" description="GATE past-paper MCQs lose a third of their marks when wrong." checked={s.negativeMarking} onCheckedChange={(v) => rule({ negativeMarking: v })} />
      <div className="ibd-field">
        <span className="ibd-label">Who sees the results</span>
        <Segmented
          label="Who sees the results"
          value={s.standings}
          onValueChange={(v) => rule({ standings: v as Rules['standings'] })}
          options={[
            { value: 'live', label: 'Everyone, live' },
            { value: 'after', label: 'After the end' },
            { value: 'hidden', label: 'Only you' },
          ]}
        />
      </div>
      <div className="ibd-field">
        <span className="ibd-label">Right answers and solutions show</span>
        <Segmented
          label="Right answers and solutions show"
          value={s.review}
          onValueChange={(v) => rule({ review: v as Rules['review'] })}
          options={[
            { value: 'after_end', label: 'After the end' },
            { value: 'after_finish', label: 'When each person finishes' },
          ]}
        />
      </div>
    </div>
  )
}

/* ── who can join ── */

function JoinPart({ form, set, queue, rule, contestId, hasPassword, reload }: PartProps & { contestId: number; hasPassword: boolean; reload: () => Promise<void> }) {
  const s = form.s
  const [pass, setPass] = useState('')
  const [passNote, setPassNote] = useState<string | null>(null)
  const [passErr, setPassErr] = useState<string | null>(null)
  const savePass = async () => {
    try {
      await api.put(`/api/hosted/${contestId}`, { password: pass })
      setPass('')
      setPassErr(null)
      setPassNote('Password saved.')
      await reload()
    } catch (e) {
      setPassErr(message(e, 'Could not save the password'))
    }
  }
  return (
    <div className="ibd-fields">
      <RadioGroup value={s.joinScope} onValueChange={(v) => rule({ joinScope: v as Rules['joinScope'] })} aria-label="Who may join" className="ibd-choices">
        <RadioChoice value="code" label="Anyone with the code" description="Signed-in people who open the link or type the code." />
        <RadioChoice value="friends" label="Your friends" description="Only people you are friends with on NexoraGuru." />
      </RadioGroup>
      <SwitchField
        label="Ask for a password too"
        description="For a class: share it with your students only."
        checked={s.access === 'password'}
        onCheckedChange={(v) => rule({ access: v ? 'password' : 'link' })}
      />
      {s.access === 'password' && (
        <div className="ibd-row ibd-row-end">
          <TextField
            label={hasPassword ? 'Change the password' : 'Password'}
            description={passNote ?? (hasPassword ? 'A password is set. Type a new one to change it.' : 'At least 4 characters.')}
            error={passErr}
            value={pass}
            autoComplete="off"
            onValueChange={(v) => {
              setPass(v)
              setPassNote(null)
            }}
          />
          <Button variant="secondary" disabled={pass.length < 4} onClick={() => void savePass()}>
            Save password
          </Button>
        </div>
      )}
      <TextField
        label="Most people"
        type="number"
        inputMode="numeric"
        value={form.max}
        description="From 2 to 5,000."
        onValueChange={(v) => {
          set({ max: v })
          const n = Math.round(Number(v))
          if (n >= 2 && n <= 5000) queue({ maxParticipants: n })
        }}
      />
    </div>
  )
}

/* ── publish ── */

function PublishPart({ form, set, queue, view, reload, onDeleted, announce }: Omit<PartProps, 'rule'> & { view: ContestView; reload: () => Promise<void>; onDeleted: () => void; announce: (s: string) => void }) {
  const c = view.contest
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const url = `${window.location.origin}${contestUrl(c.code)}`
  const unpublish = async () => {
    try {
      await api.post(`/api/hosted/${c.id}/unpublish`)
      setError(null)
      announce('Back to a draft')
      await reload()
    } catch (e) {
      setError(message(e, 'Could not do that'))
    }
  }
  return (
    <div className="ibd-fields">
      <TextField
        label="Title"
        value={form.title}
        maxLength={120}
        error={form.title.trim() ? null : 'Give it a title'}
        onValueChange={(v) => {
          const t = v.replace(/\s*\n\s*/g, ' ')
          set({ title: t })
          queue({ title: t })
        }}
      />
      <TextField
        label="What people see before they start"
        multiline
        rows={5}
        value={form.description}
        description="Markdown. Say what is allowed (calculator, notes) and anything else they should know."
        onValueChange={(v) => {
          set({ description: v })
          queue({ description: v })
        }}
      />
      <div className="ibd-panel">
        <h3 className="ibd-h">{c.status === 'published' ? 'Published' : 'Share once it is published'}</h3>
        <p className="ibd-quiet">
          Code <span className="ibd-code">{c.code}</span>. People join from Contests → Join with a code, or the link. The questions stay hidden until it starts.
        </p>
        {c.status === 'published' ? <ShareSheet url={url} text={`Join “${c.title}” on NexoraGuru with the code ${c.code}:`} title={c.title} qrTitle="Scan to join" /> : null}
        {c.status === 'published' && c.phase === 'upcoming' && (
          <Button variant="secondary" className="ibd-start" onClick={() => void unpublish()}>
            Back to a draft
          </Button>
        )}
        {error && (
          <p className="ibd-err" role="alert">
            {error}.
          </p>
        )}
      </div>
      <div className="ibd-panel">
        <h3 className="ibd-h">Delete</h3>
        <p className="ibd-quiet">Removes the contest, everyone's answers and runs, and the marks.</p>
        <Button variant="danger" className="ibd-start" onClick={() => setDeleting(true)}>
          Delete contest
        </Button>
      </div>
      <ConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        title="Delete this contest?"
        description={`“${c.title}”, its answers and its marks will be gone for good.`}
        actionLabel="Delete contest"
        tone="danger"
        confirmWord={view.itemCount && c.status === 'published' ? 'delete' : undefined}
        onConfirm={async () => {
          try {
            await api.delete(`/api/hosted/${c.id}`)
            writeDraft(c.id, null)
            onDeleted()
          } catch (e) {
            setError(message(e, 'Could not delete it'))
          }
        }}
      />
    </div>
  )
}
