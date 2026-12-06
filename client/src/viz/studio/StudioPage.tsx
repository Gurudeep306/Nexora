/*
  Nexora Motion — the site's animation studio (staff only, /studio).

  One document, three ways to work on it:
    • Draw: add any of the 17 VizSpec elements and edit them in the inspector;
    • Direct: a timeline of steps, each a caption plus the changes at that beat;
    • Generate: MotionScript — a few commands compile into the whole scene.

  Every edit goes through studio/model.ts, so the canvas, the timeline and the
  exported JSON are always the same document. Edits at frame 0 change the
  authored elements; edits at a later frame become minimal patches on that step.

  The canvas is the real VizScene and the preview is the real VizPlayer, so what
  is drawn here is exactly what a lesson plays — same theme roles, same easing,
  same phone layout, same reduced-motion and print behaviour. Drafts and saved
  scenes live in this browser's localStorage; nothing leaves the site.
*/
import { useEffect, useId, useMemo, useRef, useState, type ChangeEvent, type ReactNode } from 'react'
import { Icon, type IconName } from '@/components/icon/Icon'
import { VizScene } from '@/viz/VizScene'
import VizPlayer from '@/viz/VizPlayer'
import { buildFrames } from '@/viz/frames'
import { validateVizSpec, type VizElementType, type VizSpec } from '@/viz/schema'
import {
  ALL_TYPES,
  COMMON_FIELDS,
  FIELDS,
  TYPE_INFO,
  addElement,
  addStep,
  duplicateElement,
  duplicateStep,
  elementAt,
  formatValue,
  moveElement,
  moveStep,
  newSpec,
  parseValue,
  patchedKeysAt,
  removeElement,
  removePatch,
  removeStep,
  resetElementKeysAt,
  setCaption,
  specFromJSON,
  summaryOf,
  toJSON,
  updateElementAt,
  type FieldDef,
} from './model'
import { SCRIPT_EXAMPLE, SCRIPT_REFERENCE, compileScript, specToScript, type ScriptIssue } from './script'
import { TEMPLATES, templateSpec } from './templates'
import './studio.css'

interface Doc {
  spec: VizSpec
  script: string
}
interface SavedScene extends Doc {
  id: string
  updatedAt: number
}

const DRAFT_KEY = 'nexora.motion.draft.v1'
const LIBRARY_KEY = 'nexora.motion.library.v1'
const RESTORE_DEFAULTS: Record<string, unknown> = { tone: 'ink', fill: 'none', emphasis: 'soft', opacity: 1, hidden: false, dashed: false }

const TYPE_ICONS: Record<VizElementType, IconName> = {
  box: 'array',
  circle: 'target',
  node: 'graph',
  text: 'type',
  arrow: 'route',
  line: 'activity',
  table: 'list',
  grid: 'grid',
  bits: 'binary',
  arc: 'compass',
  gate: 'cpu',
  loop: 'refresh',
  gantt: 'clock',
  queue: 'inbox',
  stack: 'database',
  code: 'code',
  chart: 'chart',
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'scene'

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function startDoc(): Doc {
  const draft = readJSON<Doc | null>(DRAFT_KEY, null)
  if (draft?.spec && Array.isArray(draft.spec.elements) && draft.spec.version === 1) return draft
  const template = TEMPLATES[0]
  return { spec: templateSpec(template), script: template.script }
}

/** Undo/redo: three pieces of state, updated together in one batched event. */
function useDocument(initial: Doc) {
  const [past, setPast] = useState<Doc[]>([])
  const [present, setPresent] = useState(initial)
  const [future, setFuture] = useState<Doc[]>([])
  const commit = (doc: Doc) => {
    if (doc.spec === present.spec && doc.script === present.script) return
    setPast((h) => [...h.slice(-119), present])
    setPresent(doc)
    setFuture([])
  }
  /** Apply a spec transform; a no-op transform does not touch history. */
  const edit = (fn: (spec: VizSpec) => VizSpec) => {
    const spec = fn(present.spec)
    if (spec === present.spec) return
    commit({ ...present, spec })
  }
  const undo = () => {
    if (!past.length) return
    setPast(past.slice(0, -1))
    setFuture([present, ...future])
    setPresent(past[past.length - 1])
  }
  const redo = () => {
    if (!future.length) return
    setPast([...past, present])
    setPresent(future[0])
    setFuture(future.slice(1))
  }
  return { doc: present, commit, edit, undo, redo, canUndo: past.length > 0, canRedo: future.length > 0 }
}

function download(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  URL.revokeObjectURL(url)
}

function Btn({ children, onClick, title, disabled, primary, active, icon, flip }: { children?: ReactNode; onClick: () => void; title: string; disabled?: boolean; primary?: boolean; active?: boolean; icon?: IconName; flip?: boolean }) {
  return (
    <button type="button" className={`nms-btn${primary ? ' nms-btn--primary' : ''}${active ? ' is-on' : ''}${flip ? ' nms-btn--flip' : ''}`} onClick={onClick} title={title} aria-label={children ? undefined : title} disabled={disabled} aria-pressed={active || undefined}>
      {icon && <Icon name={icon} size={15} />}
      {children}
    </button>
  )
}

/** One inspector control. Text parses on each keystroke and only commits when valid. */
function FieldControl({ def, value, patched, onEdit, onReset }: { def: FieldDef; value: unknown; patched: boolean; onEdit: (v: unknown) => void; onReset: () => void }) {
  const formatted = formatValue(def.kind, value)
  const [draft, setDraft] = useState({ for: formatted, text: formatted, error: undefined as string | undefined })
  // Preserve an invalid in-progress value, but follow selection, undo and external edits.
  const text = draft.for === formatted ? draft.text : formatted
  const error = draft.for === formatted ? draft.error : undefined

  const change = (raw: string) => {
    const parsed = parseValue(def.kind, raw)
    setDraft({ for: formatted, text: raw, error: parsed.error })
    if (parsed.error === undefined) onEdit(parsed.value)
  }

  let control: ReactNode
  if (def.kind === 'bool') {
    control = <input type="checkbox" checked={value === true} onChange={(e) => onEdit(e.target.checked)} aria-label={def.label} />
  } else if (def.kind === 'select') {
    control = (
      <select value={value === undefined ? '' : String(value)} onChange={(e) => onEdit(e.target.value || undefined)} aria-label={def.label}>
        <option value="">Default</option>
        {def.options?.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    )
  } else if (['text', 'number', 'end'].includes(def.kind)) {
    control = (
      <input
        type="text"
        inputMode={def.kind === 'number' ? 'decimal' : 'text'}
        value={text}
        onChange={(e) => change(e.target.value)}
        onBlur={() => setDraft({ for: formatted, text: formatted, error: undefined })}
        aria-label={def.label}
        aria-invalid={!!error}
      />
    )
  } else {
    control = <textarea rows={def.kind === 'lines' ? 8 : 3} value={text} onChange={(e) => change(e.target.value)} spellCheck={false} aria-label={def.label} aria-invalid={!!error} />
  }
  return (
    <label className={`nms-field${patched ? ' is-patched' : ''}`}>
      <span className="nms-field-head">
        <span>{def.label}</span>
        {patched && (
          <button type="button" className="nms-reset" onClick={onReset} title="Reset this property at this step">
            reset
          </button>
        )}
      </span>
      {control}
      {error ? <span className="nms-field-error">{error}</span> : def.hint ? <span className="nms-field-hint">{def.hint}</span> : null}
    </label>
  )
}

export default function StudioPage() {
  const { doc, commit, edit, undo, redo, canUndo, canRedo } = useDocument(useMemo(() => startDoc(), []))
  const { spec } = doc
  const [selected, setSelected] = useState<string | null>(null)
  const [frameWanted, setFrame] = useState(0)
  const [phone, setPhone] = useState(false)
  const [tab, setTab] = useState<'inspector' | 'script'>('inspector')
  const [scriptState, setScriptState] = useState({ for: doc.script, text: doc.script })
  const [issues, setIssues] = useState<ScriptIssue[]>([])
  const [preview, setPreview] = useState(false)
  const [libraryOpen, setLibraryOpen] = useState(false)
  const [library, setLibrary] = useState<SavedScene[]>(() => readJSON(LIBRARY_KEY, []))
  const [cleanLines, setCleanLines] = useState(true)
  const [note, setNote] = useState('Draft saves to this browser as you work.')
  const [savedAt, setSavedAt] = useState<string>('')
  const fileRef = useRef<HTMLInputElement>(null)
  const titleId = useId()
  const descId = useId()

  const scriptDraft = scriptState.for === doc.script ? scriptState.text : doc.script
  const setScriptDraft = (text: string) => setScriptState({ for: doc.script, text })
  // A deleted element is never selected, without an extra effect.
  const selectedId = selected && spec.elements.some((e) => e.id === selected) ? selected : null
  const layout = phone && spec.narrow ? 'narrow' : 'wide'
  const frames = useMemo(() => buildFrames(spec, layout), [spec, layout])
  const frame = Math.min(frameWanted, frames.length - 1)
  const current = frames[frame]
  const problems = useMemo(() => validateVizSpec(spec), [spec])
  const selectedEl = selectedId ? elementAt(spec, selectedId, frame) : undefined
  const patched = useMemo(() => (selectedId ? patchedKeysAt(spec, selectedId, frame) : []), [spec, selectedId, frame])

  // Autosave: one small JSON document, debounced.
  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(doc))
        setSavedAt(new Date().toLocaleTimeString())
      } catch {
        setNote('This browser refused to save the draft (storage is full or blocked). Export JSON to keep your work.')
      }
    }, 600)
    return () => window.clearTimeout(t)
  }, [doc])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const typing = !!target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault()
        if (e.shiftKey) redo()
        else undo()
      } else if (!typing && (e.key === 'Delete' || e.key === 'Backspace') && selectedId) {
        e.preventDefault()
        edit((s) => removeElement(s, selectedId))
      } else if (e.key === 'Escape') {
        setPreview(false)
        setLibraryOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [undo, redo, edit, selectedId])

  const say = (message: string) => setNote(message)
  const openDoc = (next: Doc, message: string) => {
    commit(next)
    setSelected(null)
    setFrame(0)
    setIssues([])
    say(message)
  }
  const compile = (source = scriptDraft) => {
    const { spec: next, errors } = compileScript(source)
    setIssues(errors)
    if (!next) return
    openDoc({ spec: next, script: source }, `Generated ${next.elements.length} elements and ${next.steps.length} steps.`)
  }
  const importFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const text = await file.text()
    if (file.name.endsWith('.json')) {
      const { spec: parsed, errors } = specFromJSON(text)
      if (!parsed) return say(errors.join(' '))
      const errs = validateVizSpec(parsed)
      if (errs.length) return say(`That scene is not valid: ${errs[0]}`)
      openDoc({ spec: parsed, script: specToScript(parsed) }, `Opened ${file.name}.`)
    } else compile(text)
  }
  const saveToLibrary = () => {
    const entry: SavedScene = { ...doc, id: slug(spec.title), updatedAt: Date.now() }
    const next = [...library.filter((s) => s.id !== entry.id), entry].sort((a, b) => b.updatedAt - a.updatedAt)
    setLibrary(next)
    try {
      localStorage.setItem(LIBRARY_KEY, JSON.stringify(next))
      say(`Saved “${spec.title}” to this browser’s scene library.`)
    } catch {
      say('Storage is full; export JSON instead.')
    }
  }
  const dropFromLibrary = (id: string) => {
    const next = library.filter((s) => s.id !== id)
    setLibrary(next)
    localStorage.setItem(LIBRARY_KEY, JSON.stringify(next))
  }

  const setField = (key: string, value: unknown) => selectedId && edit((s) => updateElementAt(s, selectedId, frame, { [key]: value }))
  const nudge = (dx: number, dy: number) => {
    if (!selectedEl) return
    const e = selectedEl as unknown as Record<string, unknown>
    const keys = typeof e.cx === 'number' ? ['cx', 'cy'] : ['x', 'y']
    if (typeof e[keys[0]] !== 'number') return
    edit((s) => updateElementAt(s, selectedId!, frame, { [keys[0]]: (e[keys[0]] as number) + dx, [keys[1]]: (e[keys[1]] as number) + dy }))
  }
  const quick = (action: 'highlight' | 'dim' | 'restore' | 'hide') => {
    if (!selectedEl || !selectedId) return
    const base = spec.elements.find((e) => e.id === selectedId) as unknown as Record<string, unknown>
    const now = selectedEl as unknown as Record<string, unknown>
    const set: Record<string, unknown> = {}
    if (action === 'highlight') set.tone = 'accent'
    if (action === 'dim') {
      set.tone = 'muted'
      set.opacity = 0.45
    }
    if (action === 'hide') set.hidden = !now.hidden
    if (action === 'restore') {
      for (const k of Object.keys(RESTORE_DEFAULTS)) {
        const want = base[k] ?? RESTORE_DEFAULTS[k]
        if (JSON.stringify(now[k] ?? null) !== JSON.stringify(want ?? null)) set[k] = want
      }
    }
    edit((s) => updateElementAt(s, selectedId, frame, set))
  }
  const sceneEdit = (set: Partial<VizSpec>) => edit((s) => ({ ...s, ...set }))
  const explanation = frame === 0 ? spec.explain : spec.steps[frame - 1]?.explain
  const explainEdit = (key: 'heading' | 'what' | 'why' | 'key', value: string) => edit((s) => {
    const previous = (frame === 0 ? s.explain : s.steps[frame - 1]?.explain) ?? { heading: '', what: '' }
    const draft = { ...previous, [key]: value }
    const next = Object.values(draft).some((text) => text?.trim())
      ? { heading: draft.heading, what: draft.what, ...(draft.why?.trim() ? { why: draft.why } : {}), ...(draft.key?.trim() ? { key: draft.key } : {}) }
      : undefined
    if (frame === 0) return { ...s, explain: next }
    const steps = [...s.steps]
    steps[frame - 1] = { ...steps[frame - 1], explain: next }
    return { ...s, steps }
  })

  const [templateQuery, setTemplateQuery] = useState('')
  const [templateGroup, setTemplateGroup] = useState('All')
  const templateGroups = ['All', ...new Set(TEMPLATES.map((t) => t.category))]
  const visibleTemplates = TEMPLATES.filter((t) => (templateGroup === 'All' || t.category === templateGroup) && `${t.title} ${t.blurb} ${t.tags.join(' ')}`.toLowerCase().includes(templateQuery.toLowerCase()))

  return (
    <div className="nms">
      <header className="nms-top">
        <div className="nms-brand">
          <span className="nms-mark">
            <Icon name="wand" size={18} />
          </span>
          <div>
            <h1>Nexora Motion</h1>
            <p>One engine for every animation on the site. Draw it, direct it, or write three commands.</p>
          </div>
        </div>
        <div className="nms-actions">
          <Btn icon="add" onClick={() => openDoc({ spec: newSpec(), script: '' }, 'A blank scene. Undo brings the previous one back.')} title="New scene">
            New
          </Btn>
          <Btn icon="refresh" onClick={undo} disabled={!canUndo} title="Undo (Ctrl+Z)" />
          <Btn icon="refresh" flip onClick={redo} disabled={!canRedo} title="Redo (Ctrl+Shift+Z)" />
          <Btn icon="save" onClick={saveToLibrary} title="Save to this browser’s scene library">
            Save
          </Btn>
          <Btn icon="layers" onClick={() => setLibraryOpen(true)} title="Open the scene library">
            Library
          </Btn>
          <Btn icon="upload" onClick={() => fileRef.current?.click()} title="Import a scene .json or a MotionScript .txt" />
          <Btn icon="download" onClick={() => download(`${slug(spec.title)}.json`, toJSON(spec), 'application/json')} title="Download the scene JSON">
            JSON
          </Btn>
          <Btn icon="play" primary onClick={() => setPreview(true)} title="Play the scene in the real lesson player">
            Preview
          </Btn>
          <input ref={fileRef} type="file" accept=".json,.txt,.motion" hidden onChange={importFile} />
        </div>
      </header>

      <div className="nms-grid">
        {/* ── Left: templates, the element palette, and the scene's elements ── */}
        <aside className="nms-rail">
          <section>
            <h2>Animation library <span className="nms-count">{TEMPLATES.length}</span></h2>
            <input className="nms-template-search" type="search" value={templateQuery} onChange={(e) => setTemplateQuery(e.target.value)} placeholder="Search animations…" aria-label="Search animation templates" />
            <select className="nms-template-group" value={templateGroup} onChange={(e) => setTemplateGroup(e.target.value)} aria-label="Template category">
              {templateGroups.map((group) => <option key={group}>{group}</option>)}
            </select>
            <div className="nms-templates">
              {visibleTemplates.map((t) => (
                <button key={t.id} type="button" onClick={() => openDoc({ spec: templateSpec(t), script: t.script }, `Opened ${t.title}. Its commands are in the Script tab.`)}>
                  <small>{t.category}</small>
                  <strong>{t.title}</strong>
                  <span>{t.blurb}</span>
                </button>
              ))}
              {!visibleTemplates.length && <p className="nms-empty">No templates match this search.</p>}
            </div>
          </section>
          <section>
            <h2>Add an element</h2>
            <div className="nms-palette">
              {ALL_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  title={`${TYPE_INFO[type].label} — ${TYPE_INFO[type].blurb}`}
                  onClick={() => {
                    const before = spec
                    const { spec: next, id } = addElement(before, type)
                    if (!id) return say('A self loop needs a shape to attach to first.')
                    commit({ ...doc, spec: next })
                    setSelected(id)
                    setTab('inspector')
                  }}
                >
                  <Icon name={TYPE_ICONS[type]} size={14} />
                  {TYPE_INFO[type].label}
                </button>
              ))}
            </div>
          </section>
          <section>
            <h2>
              Elements <span className="nms-count">{spec.elements.length}</span>
            </h2>
            <ul className="nms-elements">
              {spec.elements.map((el, i) => (
                <li key={el.id} className={el.id === selectedId ? 'is-selected' : ''}>
                  <button
                    type="button"
                    className="nms-el"
                    onClick={() => {
                      setSelected(el.id)
                      setTab('inspector')
                    }}
                  >
                    <Icon name={TYPE_ICONS[el.type]} size={14} />
                    <span className="nms-el-id">{el.id}</span>
                    <span className="nms-el-summary">{summaryOf(el)}</span>
                  </button>
                  <span className="nms-el-tools">
                    <button type="button" title="Move up (draw earlier)" disabled={i === 0} onClick={() => edit((s) => moveElement(s, el.id, -1))}>
                      ↑
                    </button>
                    <button type="button" title="Move down (draw later)" disabled={i === spec.elements.length - 1} onClick={() => edit((s) => moveElement(s, el.id, 1))}>
                      ↓
                    </button>
                    <button
                      type="button"
                      title="Duplicate"
                      onClick={() => {
                        const { spec: next, id } = duplicateElement(spec, el.id)
                        if (id) {
                          commit({ ...doc, spec: next })
                          setSelected(id)
                        }
                      }}
                    >
                      ⧉
                    </button>
                    <button type="button" title="Delete (also removes its arrows and patches)" onClick={() => edit((s) => removeElement(s, el.id))}>
                      ×
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </aside>

        {/* ── Centre: the real renderer, the transport, and the open step ── */}
        <main className="nms-stage">
          <div className="nms-canvas-head">
            <input className="nms-title" value={spec.title} onChange={(e) => sceneEdit({ title: e.target.value })} aria-label="Scene title" />
            <div className="nms-canvas-tools">
              <Btn active={!phone} onClick={() => setPhone(false)} title="Wide canvas">
                Wide
              </Btn>
              <Btn active={phone} onClick={() => setPhone(true)} disabled={!spec.narrow} title={spec.narrow ? 'Phone canvas' : 'Add a phone canvas in Scene settings'}>
                Phone
              </Btn>
              <span className={`nms-valid${problems.length ? ' is-bad' : ''}`} title={problems.join('\n')}>
                <Icon name={problems.length ? 'warning' : 'check-circle'} size={14} />
                {problems.length ? `${problems.length} problem${problems.length > 1 ? 's' : ''}` : 'Valid scene'}
              </span>
            </div>
          </div>

          <div className="nms-canvas">
            <VizScene spec={spec} layout={layout} frame={current} frames={frames} sketch={null} titleId={titleId} descId={descId} />
          </div>
          <p className="nms-caption">
            <span>
              {frame} / {frames.length - 1}
            </span>
            {current.caption}
          </p>

          <div className="nms-transport">
            <Btn icon="skip-back" onClick={() => setFrame(Math.max(0, frame - 1))} disabled={frame === 0} title="Previous frame" />
            <input
              className="nms-scrub"
              type="range"
              min={0}
              max={frames.length - 1}
              value={frame}
              onChange={(e) => setFrame(Number(e.target.value))}
              aria-label="Frame"
            />
            <Btn icon="skip-forward" onClick={() => setFrame(Math.min(frames.length - 1, frame + 1))} disabled={frame === frames.length - 1} title="Next frame" />
            <Btn icon="play" onClick={() => setPreview(true)} title="Play with motion, captions and speed control">
              Play
            </Btn>
            <Btn icon="add" onClick={() => { edit((s) => addStep(s, frame + 1)); setFrame(frame + 1) }} title="Add a step after this frame">
              Step
            </Btn>
          </div>

          <section className="nms-step">
            <h2>{frame === 0 ? 'Opening caption (frame 0)' : `Step ${frame}`}</h2>
            <textarea rows={2} value={current.caption} onChange={(e) => edit((s) => setCaption(s, frame, e.target.value))} aria-label="Step caption" />
            <details className="nms-explain-editor" open={!!explanation}>
              <summary>Explanation panel <span>what, why and the key idea</span></summary>
              <input value={explanation?.heading ?? ''} onChange={(e) => explainEdit('heading', e.target.value)} placeholder="Heading — for example, Narrow the range" aria-label="Explanation heading" />
              <textarea rows={2} value={explanation?.what ?? ''} onChange={(e) => explainEdit('what', e.target.value)} placeholder="What changed on the canvas?" aria-label="What changed" />
              <textarea rows={2} value={explanation?.why ?? ''} onChange={(e) => explainEdit('why', e.target.value)} placeholder="Why does the algorithm or system do this?" aria-label="Why it happens" />
              <input value={explanation?.key ?? ''} onChange={(e) => explainEdit('key', e.target.value)} placeholder="Key idea, invariant or complexity" aria-label="Key idea" />
            </details>
            {frame > 0 && (
              <>
                <div className="nms-step-tools">
                  <Btn onClick={() => edit((s) => duplicateStep(s, frame))} title="Duplicate this step">
                    Duplicate
                  </Btn>
                  <Btn onClick={() => { edit((s) => moveStep(s, frame, -1)); setFrame(frame - 1) }} disabled={frame <= 1} title="Move earlier">
                    Earlier
                  </Btn>
                  <Btn onClick={() => { edit((s) => moveStep(s, frame, 1)); setFrame(frame + 1) }} disabled={frame >= spec.steps.length} title="Move later">
                    Later
                  </Btn>
                  <Btn icon="delete" onClick={() => { edit((s) => removeStep(s, frame)); setFrame(frame - 1) }} title="Delete this step">
                    Delete
                  </Btn>
                </div>
                <ul className="nms-patches">
                  {spec.steps[frame - 1].patches.map((p, i) => (
                    <li key={`${p.id}-${i}`}>
                      <button type="button" className="nms-patch-id" onClick={() => setSelected(p.id)} title="Select this element">
                        {p.id}
                      </button>
                      <code>
                        {Object.entries(p.set)
                          .map(([k, v]) => `${k}=${typeof v === 'object' ? JSON.stringify(v) : String(v)}`)
                          .join('  ')}
                      </code>
                      <button type="button" title="Remove this change" onClick={() => edit((s) => removePatch(s, frame, i))}>
                        ×
                      </button>
                    </li>
                  ))}
                  {!spec.steps[frame - 1].patches.length && <li className="nms-empty">No changes yet. Select an element and edit it — the change lands on this step.</li>}
                </ul>
              </>
            )}
          </section>
          <ol className="nms-timeline" aria-label="Steps">
            {frames.map((f) => (
              <li key={f.index}>
                <button type="button" className={f.index === frame ? 'is-now' : ''} onClick={() => setFrame(f.index)} title={f.caption}>
                  {f.index === 0 ? 'Start' : f.index}
                </button>
              </li>
            ))}
          </ol>
        </main>

        {/* ── Right: inspector or MotionScript ── */}
        <aside className="nms-panel">
          <div className="nms-tabs" role="tablist" aria-label="Editor">
            <button type="button" role="tab" aria-selected={tab === 'inspector'} className={tab === 'inspector' ? 'is-on' : ''} onClick={() => setTab('inspector')}>
              <Icon name="sliders" size={14} /> Inspector
            </button>
            <button type="button" role="tab" aria-selected={tab === 'script'} className={tab === 'script' ? 'is-on' : ''} onClick={() => setTab('script')}>
              <Icon name="terminal" size={14} /> Commands
            </button>
          </div>

          {tab === 'inspector' ? (
            selectedEl && selectedId ? (
              <div className="nms-inspector">
                <div className="nms-selected">
                  <Icon name={TYPE_ICONS[selectedEl.type]} size={16} />
                  <strong>{selectedId}</strong>
                  <span>{TYPE_INFO[selectedEl.type].label}</span>
                </div>
                <p className="nms-where">{frame === 0 ? 'Editing the authored element.' : `Editing at step ${frame}: changes are patches on this step.`}</p>
                <div className="nms-quick">
                  <Btn onClick={() => quick('highlight')} title="Accent tone">Highlight</Btn>
                  <Btn onClick={() => quick('dim')} title="Muted and half transparent">Dim</Btn>
                  <Btn onClick={() => quick('restore')} title="Back to the authored look">Restore</Btn>
                  <Btn onClick={() => quick('hide')} title="Hide or reveal at this frame">{selectedEl.hidden ? 'Show' : 'Hide'}</Btn>
                </div>
                <div className="nms-nudge">
                  <span>Position</span>
                  <Btn onClick={() => nudge(-8, 0)} title="Left 8">←</Btn>
                  <Btn onClick={() => nudge(0, -8)} title="Up 8">↑</Btn>
                  <Btn onClick={() => nudge(0, 8)} title="Down 8">↓</Btn>
                  <Btn onClick={() => nudge(8, 0)} title="Right 8">→</Btn>
                </div>
                {[...FIELDS[selectedEl.type], ...COMMON_FIELDS].map((def) => (
                  <FieldControl
                    key={def.key}
                    def={def}
                    value={(selectedEl as unknown as Record<string, unknown>)[def.key]}
                    patched={patched.includes(def.key)}
                    onEdit={(v) => setField(def.key, v)}
                    onReset={() => selectedId && edit((s) => resetElementKeysAt(s, selectedId, frame, [def.key]))}
                  />
                ))}
              </div>
            ) : (
              <div className="nms-inspector">
                <h2>Scene settings</h2>
                <p className="nms-where">Select an element on the left to edit it. Everything below describes the canvas.</p>
                <label className="nms-field">
                  <span className="nms-field-head">Opening caption</span>
                  <textarea rows={3} value={spec.intro ?? ''} onChange={(e) => sceneEdit({ intro: e.target.value })} />
                </label>
                <div className="nms-two">
                  {(['width', 'height'] as const).map((k) => (
                    <FieldControl key={k} def={{ key: k, label: k === 'width' ? 'Canvas width' : 'Canvas height', kind: 'number', min: 40, max: 4000 }} value={spec[k]} patched={false} onEdit={(v) => typeof v === 'number' && sceneEdit(k === 'width' ? { width: v } : { height: v })} onReset={() => {}} />
                  ))}
                </div>
                <label className="nms-field">
                  <span className="nms-field-head">
                    <input type="checkbox" checked={!!spec.narrow} onChange={(e) => sceneEdit({ narrow: e.target.checked ? { width: 360, height: Math.round(spec.width * 1.2) } : undefined })} /> Phone canvas
                  </span>
                  <span className="nms-field-hint">A second drawing for narrow screens; each element may override its geometry there.</span>
                </label>
                {spec.narrow && (
                  <div className="nms-two">
                    <FieldControl def={{ key: 'nw', label: 'Phone width', kind: 'number' }} value={spec.narrow.width} patched={false} onEdit={(v) => typeof v === 'number' && sceneEdit({ narrow: { ...spec.narrow!, width: v } })} onReset={() => {}} />
                    <FieldControl def={{ key: 'nh', label: 'Phone height', kind: 'number' }} value={spec.narrow.height} patched={false} onEdit={(v) => typeof v === 'number' && sceneEdit({ narrow: { ...spec.narrow!, height: v } })} onReset={() => {}} />
                  </div>
                )}
                <h2>How a scene works</h2>
                <p className="nms-where">
                  Elements are the drawing. Steps are the story: each one is a caption plus the properties that change. Geometry glides between frames,
                  colours and fills cross-fade, queue and stack items slide, chart bars grow. Nothing here is a video — it is live SVG, so it stays crisp,
                  follows the reader’s theme and works as plain text for screen readers.
                </p>
              </div>
            )
          ) : (
            <div className="nms-script">
              <p className="nms-where">MotionScript compiles into this same document. Change a number, compile, and the canvas and timeline follow.</p>
              <textarea className="nms-code" value={scriptDraft} onChange={(e) => setScriptDraft(e.target.value)} spellCheck={false} aria-label="MotionScript source" rows={20} />
              <div className="nms-step-tools">
                <Btn icon="bolt" primary onClick={() => compile()} title="Compile the commands into the scene">
                  Generate
                </Btn>
                <Btn onClick={() => setScriptDraft(specToScript(spec))} title="Write the current scene out as commands">
                  From canvas
                </Btn>
                <Btn onClick={() => setScriptDraft(SCRIPT_EXAMPLE)} title="Insert a worked example">
                  Example
                </Btn>
                <Btn icon="download" onClick={() => download(`${slug(spec.title)}.motion.txt`, scriptDraft, 'text/plain')} title="Download the commands" />
                <Btn
                  icon="copy"
                  title="Copy the scene JSON"
                  onClick={() => {
                    navigator.clipboard?.writeText(toJSON(spec)).then(() => say('Scene JSON copied.'), () => say('The browser blocked the clipboard; use Download JSON.'))
                  }}
                />
              </div>
              {issues.length > 0 && (
                <ul className="nms-issues">
                  {issues.map((issue, i) => (
                    <li key={i}>
                      <span>line {issue.line}</span> {issue.message}
                    </li>
                  ))}
                </ul>
              )}
              <details className="nms-reference">
                <summary>Command reference</summary>
                {SCRIPT_REFERENCE.map((group) => (
                  <div key={group.group}>
                    <h3>{group.group}</h3>
                    {group.items.map((item) => (
                      <p key={item.syntax}>
                        <code>{item.syntax}</code>
                        <span>{item.blurb}</span>
                      </p>
                    ))}
                  </div>
                ))}
              </details>
            </div>
          )}
        </aside>
      </div>

      <footer className="nms-status">
        <span>
          {spec.elements.length} elements · {spec.steps.length} steps · {(toJSON(spec).length / 1024).toFixed(1)} KB
        </span>
        <span>{note}</span>
        <span>{savedAt ? `Draft saved ${savedAt}` : ''}</span>
      </footer>
      {problems.length > 0 && (
        <ul className="nms-problems">
          {problems.slice(0, 8).map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      )}

      {preview && (
        <div className="nms-modal" role="dialog" aria-modal="true" aria-label="Scene preview">
          <div className="nms-modal-head">
            <strong>{spec.title}</strong>
            <span>The same player a lesson uses — autoplay, scrub, speed, sketch, full screen.</span>
            <Btn icon="x" onClick={() => setPreview(false)} title="Close preview" />
          </div>
          <div className="nms-modal-body">
            <VizPlayer spec={spec} caption="Previewed in Nexora Motion" cleanLines={cleanLines} onCleanLines={setCleanLines} />
          </div>
        </div>
      )}

      {libraryOpen && (
        <div className="nms-modal" role="dialog" aria-modal="true" aria-label="Scene library">
          <div className="nms-modal-head">
            <strong>Scene library</strong>
            <span>Saved in this browser only.</span>
            <Btn icon="x" onClick={() => setLibraryOpen(false)} title="Close library" />
          </div>
          <ul className="nms-library">
            {library.map((s) => (
              <li key={s.id}>
                <div>
                  <strong>{s.spec.title}</strong>
                  <span>
                    {s.spec.elements.length} elements · {s.spec.steps.length} steps · {new Date(s.updatedAt).toLocaleString()}
                  </span>
                </div>
                <Btn icon="play" onClick={() => { openDoc({ spec: s.spec, script: s.script }, `Opened ${s.spec.title}.`); setLibraryOpen(false) }} title="Open this scene">
                  Open
                </Btn>
                <Btn icon="delete" onClick={() => dropFromLibrary(s.id)} title="Delete this saved scene" />
              </li>
            ))}
            {!library.length && <li className="nms-empty">Nothing saved yet. Build a scene and press Save.</li>}
          </ul>
        </div>
      )}
    </div>
  )
}
