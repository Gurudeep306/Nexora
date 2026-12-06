/*
  Nexora Motion — the scene document model behind the studio.

  Everything here is pure: a VizSpec in, a new VizSpec out. The studio keeps
  one spec as its document and every edit goes through these functions, so the
  canvas, the timeline, the inspector and the exported JSON can never disagree.

  The key idea is *where* an edit lands. Frame 0 is the authored scene, so an
  edit there changes the element itself. Any later frame is a step, so the same
  edit becomes a patch on that step — and only the keys that actually differ
  from the previous frame are written. That keeps steps tiny, keeps the file
  readable in a diff, and means "move this box on step 4" is always one line.

  This module is shared with Node tests (tests/motion-studio.test.js) — keep it
  dependency-free and erasable-syntax only.
*/
import { VIZ_ELEMENT_TYPES, type VizElement, type VizElementType, type VizSpec, type VizStep } from '../schema.ts'
import { buildFrames } from '../frames.ts'

export const DEFAULT_WIDTH = 640
export const DEFAULT_HEIGHT = 360

/** A blank document: valid from the first keystroke, with one label to replace. */
export function newSpec(title = 'Untitled animation'): VizSpec {
  return {
    version: 1,
    title,
    width: DEFAULT_WIDTH,
    height: DEFAULT_HEIGHT,
    intro: 'A new scene. Add elements, then add steps to move them.',
    elements: [{ id: 'note', type: 'text', x: 40, y: 60, text: 'New scene', size: 20, tone: 'muted' }],
    steps: [],
  }
}

export const cloneSpec = (spec: VizSpec): VizSpec => JSON.parse(JSON.stringify(spec)) as VizSpec

/** An id that is free in this spec: base, base2, base3… */
export function nextId(spec: VizSpec, base: string): string {
  const clean = base.replace(/^[^a-zA-Z]+/, '').replace(/[^\w-]/g, '') || 'el'
  const used = new Set(spec.elements.map((e) => e.id))
  if (!used.has(clean)) return clean
  for (let i = 2; ; i++) if (!used.has(`${clean}${i}`)) return `${clean}${i}`
}

/** One-line description of an element for lists and the timeline. */
export function summaryOf(el: VizElement): string {
  const e = el as unknown as Record<string, unknown>
  if (typeof e.label === 'string' && e.label) return e.label
  if (el.type === 'text') return el.text
  if (el.type === 'bits') return el.bits
  if (el.type === 'code') return `${el.lines.length} lines`
  if (el.type === 'queue' || el.type === 'stack') return el.items.join(', ') || 'empty'
  if (el.type === 'chart' || el.type === 'gantt') return `${el.bars.length} bars`
  if (el.type === 'table') return `${el.rows.length} rows`
  if (el.type === 'grid') return `${el.rows} × ${el.cols}`
  if (el.type === 'arrow') return `${String(el.from)} → ${String(el.to)}`
  if (el.type === 'loop') return `on ${el.on}`
  if (el.type === 'gate') return el.kind.toUpperCase()
  return el.type
}

/* ── New elements ──────────────────────────────────────────────────────── */

/** Sensible geometry for a new element of each type, centred on the canvas. */
export function defaultElement(type: VizElementType, id: string, x = 60, y = 60): VizElement {
  switch (type) {
    case 'box':
      return { id, type, x, y, w: 64, h: 44, label: '1', mono: true }
    case 'circle':
    case 'node':
      return { id, type, cx: x + 40, cy: y + 40, r: 28, label: 'A' }
    case 'text':
      return { id, type, x, y, text: 'Label', size: 18 }
    case 'arrow':
      return { id, type, from: [x, y], to: [x + 140, y], head: 'end' }
    case 'line':
      return { id, type, points: [[x, y], [x + 140, y]] }
    case 'table':
      return { id, type, x, y, cellW: 88, cellH: 30, header: true, rows: [['Name', 'Value'], ['n', '5']] }
    case 'grid':
      return { id, type, x, y, rows: 3, cols: 4, cell: 40 }
    case 'bits':
      return { id, type, x, y, bits: '1011', cell: 36 }
    case 'arc':
      return { id, type, cx: x + 60, cy: y + 60, r: 56, start: 0, end: 120, label: '120°' }
    case 'gate':
      return { id, type, x, y, w: 84, h: 56, kind: 'and', label: 'G1' }
    case 'loop':
      return { id, type, on: id, angle: 0, head: 'end' }
    case 'gantt':
      return { id, type, x, y, w: 480, h: 34, t0: 0, t1: 10, bars: [{ from: 0, to: 4, label: 'P1' }, { from: 4, to: 10, label: 'P2' }] }
    case 'queue':
      return { id, type, x, y, cell: 44, items: ['a', 'b', 'c'], cap: 6, label: 'front → back' }
    case 'stack':
      return { id, type, x, y, w: 96, cellH: 34, items: ['a', 'b'], cap: 5 }
    case 'code':
      return { id, type, x, y, w: 380, lineH: 24, current: 0, numbers: true, lines: ['def f(n):', '  return n * 2', 'print(f(3))'] }
    case 'chart':
      return { id, type, x, y, w: 420, h: 200, bars: [{ label: 'A', value: 4 }, { label: 'B', value: 9 }], max: 10 }
  }
}

/** Add an element at a free spot (each new one sits a little further down-right). */
export function addElement(spec: VizSpec, type: VizElementType): { spec: VizSpec; id: string } {
  const id = nextId(spec, type)
  const n = spec.elements.length % 6
  const el = defaultElement(type, id, 48 + n * 24, 48 + n * 24)
  // A loop must point at a shape that exists, not at itself.
  if (type === 'loop') {
    const target = spec.elements.find((e) => e.type !== 'arrow' && e.type !== 'loop')
    if (!target) return { spec, id: '' }
    ;(el as { on: string }).on = target.id
  }
  return { spec: { ...spec, elements: [...spec.elements, el] }, id }
}

export function duplicateElement(spec: VizSpec, id: string): { spec: VizSpec; id: string } {
  const src = spec.elements.find((e) => e.id === id)
  if (!src) return { spec, id: '' }
  const copy = cloneSpec({ ...spec, elements: [src] }).elements[0]
  const nid = nextId(spec, id.replace(/\d+$/, '') || id)
  copy.id = nid
  // Offset the copy so it does not sit exactly on top of the original.
  const e = copy as unknown as Record<string, unknown>
  for (const k of ['x', 'cx']) if (typeof e[k] === 'number') e[k] = (e[k] as number) + 28
  for (const k of ['y', 'cy']) if (typeof e[k] === 'number') e[k] = (e[k] as number) + 28
  const at = spec.elements.findIndex((el) => el.id === id)
  const elements = [...spec.elements]
  elements.splice(at + 1, 0, copy)
  return { spec: { ...spec, elements }, id: nid }
}

/**
 * Remove an element, everything attached to it (arrows, self-loops) and every
 * patch that names it — so deleting a node never leaves an invalid scene.
 */
export function removeElement(spec: VizSpec, id: string): VizSpec {
  const gone = new Set([id])
  let grew = true
  while (grew) {
    grew = false
    for (const el of spec.elements) {
      if (gone.has(el.id)) continue
      const refs = el.type === 'arrow' ? [el.from, el.to] : el.type === 'loop' ? [el.on] : []
      if (refs.some((r) => typeof r === 'string' && gone.has(r))) {
        gone.add(el.id)
        grew = true
      }
    }
  }
  const steps = spec.steps.map((s) => ({ ...s, patches: s.patches.filter((p) => !gone.has(p.id)) }))
  return { ...spec, elements: spec.elements.filter((e) => !gone.has(e.id)), steps }
}

/** Reorder within the element list (later elements draw on top). */
export function moveElement(spec: VizSpec, id: string, dir: -1 | 1): VizSpec {
  const at = spec.elements.findIndex((e) => e.id === id)
  const to = at + dir
  if (at < 0 || to < 0 || to >= spec.elements.length) return spec
  const elements = [...spec.elements]
  const [el] = elements.splice(at, 1)
  elements.splice(to, 0, el)
  return { ...spec, elements }
}

/* ── Editing at a frame ────────────────────────────────────────────────── */

export const sameValue = (a: unknown, b: unknown) => a === b || JSON.stringify(a ?? null) === JSON.stringify(b ?? null)

/** The element as it is drawn at a frame (0 = authored scene), after all patches up to it. */
export function elementAt(spec: VizSpec, id: string, frame: number): VizElement | undefined {
  const frames = buildFrames(spec)
  const f = frames[Math.max(0, Math.min(frame, frames.length - 1))]
  return f?.elements.find((e) => e.id === id) ?? spec.elements.find((e) => e.id === id)
}

const mergeStep = (steps: VizStep[], index: number, patch: { id: string; set: Record<string, unknown> }): VizStep[] => {
  const stepsCopy = [...steps]
  const step = stepsCopy[index]
  const patches = [...step.patches]
  // Merge into the step's existing patch for this element, else append one.
  const at = patches.findIndex((p) => p.id === patch.id)
  if (at >= 0) patches[at] = { id: patch.id, set: { ...patches[at].set, ...patch.set } }
  else patches.push(patch)
  stepsCopy[index] = { ...step, patches }
  return stepsCopy
}

/**
 * Change properties of one element at a frame. Frame 0 edits the element;
 * a later frame upserts a patch on that step, keeping only the keys whose
 * value differs from the previous frame (a no-op edit writes nothing).
 */
export function updateElementAt(spec: VizSpec, id: string, frame: number, set: Record<string, unknown>): VizSpec {
  if (!spec.elements.some((e) => e.id === id)) return spec
  // `undefined` means "no value": on the base element it deletes the key; on a
  // step it cannot be written (JSON has no undefined), so it resets the key.
  const clean = Object.fromEntries(Object.entries(set).filter(([, v]) => v !== undefined))
  const cleared = Object.keys(set).filter((k) => set[k] === undefined)
  if (frame <= 0 || spec.steps.length === 0) {
    const elements = spec.elements.map((e) => {
      if (e.id !== id) return e
      const next = { ...e, ...clean } as unknown as Record<string, unknown>
      for (const k of cleared) delete next[k]
      return next as unknown as VizElement
    })
    return { ...spec, elements }
  }
  const at = Math.min(frame, spec.steps.length)
  const before = elementAt(spec, id, at - 1) as unknown as Record<string, unknown> | undefined
  const diff: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(clean)) {
    if (k === 'id' || k === 'type' || k === 'only' || k === 'narrow') continue
    if (!before || !sameValue(before[k], v)) diff[k] = v
  }
  const si = at - 1
  const step = spec.steps[si]
  const existing = step.patches.find((p) => p.id === id)
  const edited = new Set([...Object.keys(clean), ...cleared])
  // Keys returned to the previous frame's value (or cleared) leave the patch.
  const kept = Object.fromEntries(Object.entries(existing?.set ?? {}).filter(([k]) => !edited.has(k) || k in diff))
  const patches = step.patches.filter((p) => p.id !== id)
  let steps = [...spec.steps]
  steps[si] = { ...step, patches }
  if (Object.keys(kept).length || Object.keys(diff).length) steps = mergeStep(steps, si, { id, set: { ...kept, ...diff } })
  return { ...spec, steps }
}

/** Remove keys from this frame's patch (the element falls back to the previous frame). */
export function resetElementKeysAt(spec: VizSpec, id: string, frame: number, keys: string[]): VizSpec {
  if (frame <= 0) return spec
  const si = Math.min(frame, spec.steps.length) - 1
  const step = spec.steps[si]
  if (!step?.patches.some((p) => p.id === id)) return spec
  const steps = [...spec.steps]
  steps[si] = {
    ...step,
    patches: step.patches
      .map((p) => (p.id === id ? { id, set: Object.fromEntries(Object.entries(p.set).filter(([k]) => !keys.includes(k))) } : p))
      .filter((p) => Object.keys(p.set).length > 0),
  }
  return { ...spec, steps }
}

/** Keys this frame's patch sets for an element (the inspector marks them). */
export function patchedKeysAt(spec: VizSpec, id: string, frame: number): string[] {
  if (frame <= 0) return []
  const step = spec.steps[Math.min(frame, spec.steps.length) - 1]
  return step ? step.patches.filter((p) => p.id === id).flatMap((p) => Object.keys(p.set)) : []
}

/* ── Steps ─────────────────────────────────────────────────────────────── */

export function setCaption(spec: VizSpec, frame: number, caption: string): VizSpec {
  if (frame <= 0) return { ...spec, intro: caption }
  const steps = [...spec.steps]
  const si = Math.min(frame, steps.length) - 1
  steps[si] = { ...steps[si], caption }
  return { ...spec, steps }
}

/** Insert an empty step after a frame (the new step repeats the previous drawing). */
export function addStep(spec: VizSpec, afterFrame = spec.steps.length, caption = 'Describe what changed.'): VizSpec {
  const steps = [...spec.steps]
  steps.splice(Math.max(0, afterFrame), 0, { caption, patches: [] })
  return { ...spec, steps }
}

export function duplicateStep(spec: VizSpec, frame: number): VizSpec {
  const si = frame - 1
  if (si < 0 || si >= spec.steps.length) return spec
  const steps = [...spec.steps]
  steps.splice(frame, 0, JSON.parse(JSON.stringify(spec.steps[si])) as VizStep)
  return { ...spec, steps }
}

export function removeStep(spec: VizSpec, frame: number): VizSpec {
  const si = frame - 1
  if (si < 0 || si >= spec.steps.length) return spec
  return { ...spec, steps: spec.steps.filter((_, i) => i !== si) }
}

export function moveStep(spec: VizSpec, frame: number, dir: -1 | 1): VizSpec {
  const si = frame - 1
  const to = si + dir
  if (si < 0 || to < 0 || to >= spec.steps.length) return spec
  const steps = [...spec.steps]
  const [s] = steps.splice(si, 1)
  steps.splice(to, 0, s)
  return { ...spec, steps }
}

export function removePatch(spec: VizSpec, frame: number, patchIndex: number): VizSpec {
  const si = frame - 1
  const step = spec.steps[si]
  if (!step) return spec
  const steps = [...spec.steps]
  steps[si] = { ...step, patches: step.patches.filter((_, i) => i !== patchIndex) }
  return { ...spec, steps }
}

/* ── Files ─────────────────────────────────────────────────────────────── */

export const toJSON = (spec: VizSpec): string => `${JSON.stringify(spec, null, 2)}\n`

export function specFromJSON(text: string): { spec: VizSpec | null; errors: string[] } {
  let value: unknown
  try {
    value = JSON.parse(text)
  } catch (e) {
    return { spec: null, errors: [`Not JSON: ${(e as Error).message}`] }
  }
  return { spec: value as VizSpec, errors: [] }
}

/* ── The inspector's field descriptions ────────────────────────────────── */

export type FieldKind =
  | 'number'
  | 'text'
  | 'bool'
  | 'select'
  | 'end'
  | 'points'
  | 'rows'
  | 'values'
  | 'items'
  | 'lines'
  | 'cells'
  | 'indexes'
  | 'labels'
  | 'bars'
  | 'ganttbars'

export interface FieldDef {
  key: string
  label: string
  kind: FieldKind
  hint?: string
  options?: readonly string[]
  min?: number
  max?: number
  step?: number
}

export const COMMON_FIELDS: FieldDef[] = [
  { key: 'tone', label: 'Tone', kind: 'select', options: ['ink', 'muted', 'accent', 'subject', 'success', 'warning', 'danger', 'info'], hint: 'Theme role, never a literal colour.' },
  { key: 'fill', label: 'Fill', kind: 'select', options: ['none', 'ink', 'muted', 'accent', 'subject', 'success', 'warning', 'danger', 'info'] },
  { key: 'emphasis', label: 'Fill strength', kind: 'select', options: ['soft', 'strong'] },
  { key: 'opacity', label: 'Opacity', kind: 'number', min: 0, max: 1, step: 0.05 },
  { key: 'hidden', label: 'Hidden', kind: 'bool', hint: 'Hide now, reveal in a later step.' },
  { key: 'dashed', label: 'Dashed', kind: 'bool' },
]

const num = (key: string, label = key, extra: Partial<FieldDef> = {}): FieldDef => ({ key, label, kind: 'number', ...extra })
const bool = (key: string, label = key): FieldDef => ({ key, label, kind: 'bool' })
const LABEL_FIELDS: FieldDef[] = [num('size', 'Text size', { min: 8, max: 48 }), bool('mono', 'Monospace')]

export const FIELDS: Record<VizElementType, FieldDef[]> = {
  box: [num('x'), num('y'), num('w', 'Width', { min: 1 }), num('h', 'Height', { min: 1 }), { key: 'label', label: 'Label', kind: 'text' }, ...LABEL_FIELDS],
  circle: [num('cx'), num('cy'), num('r', 'Radius', { min: 1 }), { key: 'label', label: 'Label', kind: 'text' }, ...LABEL_FIELDS],
  node: [num('cx'), num('cy'), num('r', 'Radius', { min: 1 }), { key: 'label', label: 'Label', kind: 'text' }, ...LABEL_FIELDS],
  text: [
    num('x'),
    num('y'),
    { key: 'text', label: 'Text', kind: 'text' },
    { key: 'anchor', label: 'Anchor', kind: 'select', options: ['start', 'middle', 'end'] },
    { key: 'weight', label: 'Weight', kind: 'select', options: ['normal', 'bold'] },
    ...LABEL_FIELDS,
  ],
  arrow: [
    { key: 'from', label: 'From', kind: 'end', hint: 'An element id, or x,y.' },
    { key: 'to', label: 'To', kind: 'end' },
    { key: 'label', label: 'Label', kind: 'text' },
    num('curve', 'Curve', { min: -1, max: 1, step: 0.05 }),
    { key: 'head', label: 'Head', kind: 'select', options: ['end', 'both', 'none'] },
  ],
  line: [{ key: 'points', label: 'Points', kind: 'points', hint: 'One x,y per line.' }, { key: 'label', label: 'Label', kind: 'text' }],
  table: [
    num('x'),
    num('y'),
    num('cellW', 'Cell width', { min: 4 }),
    num('cellH', 'Cell height', { min: 4 }),
    { key: 'rows', label: 'Rows', kind: 'rows', hint: 'One row per line, cells split by |' },
    bool('header', 'Header row'),
    { key: 'highlight', label: 'Highlight', kind: 'cells', hint: 'row,col pairs.' },
    bool('mono', 'Monospace'),
  ],
  grid: [
    num('x'),
    num('y'),
    num('rows', 'Rows', { min: 1, max: 40, step: 1 }),
    num('cols', 'Columns', { min: 1, max: 40, step: 1 }),
    num('cell', 'Cell size', { min: 4 }),
    { key: 'values', label: 'Values', kind: 'values', hint: 'One row per line, cells split by |' },
    { key: 'highlight', label: 'Highlight', kind: 'cells' },
    bool('mono', 'Monospace'),
  ],
  bits: [
    num('x'),
    num('y'),
    { key: 'bits', label: 'Bits', kind: 'text' },
    num('cell', 'Cell size', { min: 8, max: 120 }),
    { key: 'labels', label: 'Labels above', kind: 'labels' },
    { key: 'below', label: 'Labels below', kind: 'labels' },
    { key: 'highlight', label: 'Highlight', kind: 'indexes' },
  ],
  arc: [
    num('cx'),
    num('cy'),
    num('r', 'Outer radius', { min: 1 }),
    num('r0', 'Inner radius', { min: 0 }),
    num('start', 'Start °'),
    num('end', 'End °', { hint: 'Degrees clockwise from 12 o’clock; end − start ≤ 360.' }),
    { key: 'label', label: 'Label', kind: 'text' },
    ...LABEL_FIELDS,
  ],
  gate: [
    num('x'),
    num('y'),
    num('w', 'Width', { min: 8 }),
    num('h', 'Height', { min: 8 }),
    { key: 'kind', label: 'Kind', kind: 'select', options: ['and', 'or', 'not', 'buf', 'nand', 'nor', 'xor', 'xnor'] },
    num('inputs', 'Inputs', { min: 1, max: 8, step: 1 }),
    { key: 'bubbles', label: 'Inverting inputs', kind: 'indexes' },
    { key: 'label', label: 'Label', kind: 'text' },
    ...LABEL_FIELDS,
  ],
  loop: [
    { key: 'on', label: 'On element', kind: 'text' },
    num('angle', 'Angle °'),
    num('size', 'Loop radius', { min: 2, max: 200 }),
    { key: 'label', label: 'Label', kind: 'text' },
    { key: 'head', label: 'Head', kind: 'select', options: ['end', 'none'] },
    bool('mono', 'Monospace'),
  ],
  gantt: [
    num('x'),
    num('y'),
    num('w', 'Width', { min: 40 }),
    num('h', 'Bar height', { min: 8, max: 200 }),
    num('t0', 'Time from'),
    num('t1', 'Time to'),
    { key: 'bars', label: 'Bars', kind: 'ganttbars', hint: 'One per line: from-to: Label | tone' },
    num('cursor', 'Now cursor'),
    { key: 'ticks', label: 'Extra ticks', kind: 'indexes' },
    { key: 'label', label: 'Label', kind: 'text' },
    num('size', 'Text size', { min: 8, max: 24 }),
  ],
  queue: [
    num('x'),
    num('y'),
    num('cell', 'Cell size', { min: 12, max: 120 }),
    { key: 'items', label: 'Items', kind: 'items', hint: 'Front first, split by commas; each different.' },
    num('cap', 'Capacity', { min: 1, max: 24, step: 1 }),
    { key: 'label', label: 'Label', kind: 'text' },
    { key: 'highlight', label: 'Highlight', kind: 'indexes' },
    bool('mono', 'Monospace'),
  ],
  stack: [
    num('x'),
    num('y'),
    num('w', 'Width', { min: 12 }),
    num('cellH', 'Cell height', { min: 10, max: 120 }),
    { key: 'items', label: 'Items', kind: 'items', hint: 'Bottom first, split by commas.' },
    num('cap', 'Capacity', { min: 1, max: 24, step: 1 }),
    { key: 'label', label: 'Label', kind: 'text' },
    { key: 'highlight', label: 'Highlight', kind: 'indexes' },
    bool('mono', 'Monospace'),
  ],
  code: [
    num('x'),
    num('y'),
    num('w', 'Width', { min: 40 }),
    num('lineH', 'Line height', { min: 10, max: 60 }),
    { key: 'lines', label: 'Code', kind: 'lines' },
    num('current', 'Current line', { min: 0, max: 59, step: 1, hint: '0-based; the highlight glides to it.' }),
    { key: 'marks', label: 'Marked lines', kind: 'indexes' },
    bool('numbers', 'Line numbers'),
    num('size', 'Text size', { min: 8, max: 24 }),
  ],
  chart: [
    num('x'),
    num('y'),
    num('w', 'Width', { min: 40 }),
    num('h', 'Height', { min: 100 }),
    { key: 'bars', label: 'Bars', kind: 'bars', hint: 'One per line: Label: value | tone' },
    num('max', 'Scale max', { min: 1 }),
    { key: 'unit', label: 'Unit', kind: 'text' },
    { key: 'label', label: 'Label', kind: 'text' },
  ],
}

export const ALL_TYPES = VIZ_ELEMENT_TYPES

export const TYPE_INFO: Record<VizElementType, { label: string; blurb: string }> = {
  box: { label: 'Box', blurb: 'An array cell, a variable, a frame.' },
  circle: { label: 'Circle', blurb: 'A state, a point on a wheel.' },
  node: { label: 'Node', blurb: 'A list or graph vertex; arrows snap to it.' },
  text: { label: 'Text', blurb: 'A caption, label or equation.' },
  arrow: { label: 'Arrow', blurb: 'A pointer or edge; ends may be element ids.' },
  line: { label: 'Line', blurb: 'A wire or polyline through points.' },
  table: { label: 'Table', blurb: 'Rows of short cells, optional header.' },
  grid: { label: 'Grid', blurb: 'A matrix or a 2-D board.' },
  bits: { label: 'Bits', blurb: 'A binary word with place-value labels.' },
  arc: { label: 'Arc', blurb: 'A pie slice or ring sector.' },
  gate: { label: 'Gate', blurb: 'A logic-gate symbol (AND…XNOR).' },
  loop: { label: 'Self loop', blurb: 'An edge from a node back to itself.' },
  gantt: { label: 'Timeline', blurb: 'A scheduling chart with a now cursor.' },
  queue: { label: 'Queue', blurb: 'FIFO cells; items slide to their new place.' },
  stack: { label: 'Stack', blurb: 'LIFO cells; items drop in from above.' },
  code: { label: 'Code', blurb: 'Numbered lines with a gliding current line.' },
  chart: { label: 'Chart', blurb: 'Bars that grow and shrink between steps.' },
}

/* ── Text ⇄ value for the structured fields ───────────────────────────── */

const PAIR = /(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/g
const splitList = (raw: string) => raw.split(/[,\n]/).map((s) => s.trim()).filter(Boolean)
const splitRows = (raw: string) => raw.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => l.split('|').map((c) => c.trim()))

export function formatValue(kind: FieldKind, value: unknown): string {
  if (value === undefined || value === null) return ''
  switch (kind) {
    case 'points':
      return Array.isArray(value) ? (value as number[][]).map((p) => p.join(', ')).join('\n') : ''
    case 'cells':
      return Array.isArray(value) ? (value as number[][]).map((p) => p.join(', ')).join('  ') : ''
    case 'indexes':
    case 'labels':
    case 'items':
      return Array.isArray(value) ? value.join(', ') : ''
    case 'rows':
    case 'values':
      return Array.isArray(value) ? (value as unknown[][]).map((r) => r.join(' | ')).join('\n') : ''
    case 'lines':
      return Array.isArray(value) ? value.join('\n') : ''
    case 'bars':
      return Array.isArray(value) ? (value as { label: string; value: number; tone?: string }[]).map((b) => `${b.label}: ${b.value}${b.tone ? ` | ${b.tone}` : ''}`).join('\n') : ''
    case 'ganttbars':
      return Array.isArray(value) ? (value as { from: number; to: number; label: string; tone?: string }[]).map((b) => `${b.from}-${b.to}: ${b.label}${b.tone ? ` | ${b.tone}` : ''}`).join('\n') : ''
    case 'end':
      return Array.isArray(value) ? value.join(',') : String(value)
    default:
      return String(value)
  }
}

export function parseValue(kind: FieldKind, raw: string): { value?: unknown; error?: string } {
  const trimmed = raw.trim()
  switch (kind) {
    case 'number': {
      if (!trimmed) return { value: undefined }
      const n = Number(trimmed)
      return Number.isFinite(n) ? { value: n } : { error: 'Not a number.' }
    }
    case 'text':
    case 'lines':
      return { value: kind === 'lines' ? raw.replace(/\n+$/, '').split('\n') : raw }
    case 'end': {
      if (!trimmed) return { error: 'An id or x,y is required.' }
      const m = /^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/.exec(trimmed)
      return { value: m ? [Number(m[1]), Number(m[2])] : trimmed }
    }
    case 'points': {
      const pts = [...raw.matchAll(PAIR)].map((m) => [Number(m[1]), Number(m[2])])
      return pts.length >= 2 ? { value: pts } : { error: 'Needs at least two x,y points.' }
    }
    case 'cells': {
      if (!trimmed) return { value: undefined }
      const pts = [...raw.matchAll(PAIR)].map((m) => [Number(m[1]), Number(m[2])])
      return pts.length ? { value: pts } : { error: 'Use row,col pairs, e.g. 0,1 2,0.' }
    }
    case 'indexes': {
      if (!trimmed) return { value: undefined }
      const ns = splitList(raw).map(Number)
      return ns.every((n) => Number.isFinite(n)) ? { value: ns } : { error: 'Numbers only, split by commas.' }
    }
    case 'labels':
    case 'items':
      return trimmed ? { value: splitList(raw) } : { value: kind === 'items' ? [] : undefined }
    case 'rows':
    case 'values':
      return trimmed ? { value: splitRows(raw) } : { error: 'At least one row.' }
    case 'bars': {
      if (!trimmed) return { error: 'At least one bar.' }
      const bars = []
      for (const line of raw.split('\n').map((l) => l.trim()).filter(Boolean)) {
        const m = /^(.+?):\s*(-?\d+(?:\.\d+)?)\s*(?:\|\s*(\w+))?$/.exec(line)
        if (!m) return { error: `“${line}” should be Label: value | tone` }
        bars.push({ label: m[1].trim(), value: Number(m[2]), ...(m[3] ? { tone: m[3] } : {}) })
      }
      return { value: bars }
    }
    case 'ganttbars': {
      if (!trimmed) return { error: 'At least one bar.' }
      const bars = []
      for (const line of raw.split('\n').map((l) => l.trim()).filter(Boolean)) {
        const m = /^(-?\d+(?:\.\d+)?)\s*-\s*(-?\d+(?:\.\d+)?)\s*:\s*(.+?)\s*(?:\|\s*(\w+))?$/.exec(line)
        if (!m) return { error: `“${line}” should be from-to: Label | tone` }
        bars.push({ from: Number(m[1]), to: Number(m[2]), label: m[3].trim(), ...(m[4] ? { tone: m[4] } : {}) })
      }
      return { value: bars }
    }
    default:
      return { value: raw }
  }
}
