/*
  MotionScript — the authoring language of Nexora Motion.

  A few lines describe a whole animation; the compiler turns them into a
  VizSpec (the format every lesson animation already plays), validates the
  result with the same validator the content pipeline uses, and reports
  problems against the line that caused them.

    title Binary search
    canvas 640 320
    intro A sorted array; we are looking for 21.
    array a x=48 y=120 cell=48 gap=10 values=3,9,14,21,32
    pointer lo on=a0 label=lo
    pointer hi on=a4 label=hi
    step The middle element is 14.
      highlight a2
    step 21 is above 14, so the left half is done.
      dim a0 a1 a2
      move lo 116 0

  Two kinds of commands:
    • scene and element commands, before the first step — what is drawn;
    • step commands, after `step "caption"` — what changes at that step.

  `set id key=value …` is the escape hatch: every property of every element
  type is reachable, including nested data as JSON (`set c bars=[…]`). The
  macros (`array`, `pointer`) expand into ordinary elements, so generated and
  hand-drawn scenes are the same thing to the player.

  Shared with Node tests — dependency-free, erasable-syntax only.
*/
import { VIZ_TONES, validateVizSpec, type VizElement, type VizElementType, type VizExplanation, type VizMotion, type VizNarrowCanvas, type VizSpec, type VizStep } from '../schema.ts'

export interface ScriptIssue {
  line: number
  message: string
}
export interface CompileResult {
  spec: VizSpec | null
  errors: ScriptIssue[]
}

/* ── Tokens ────────────────────────────────────────────────────────────── */

const isSpace = (c: string) => c === ' ' || c === '\t'

function readQuote(s: string, i: number): number {
  const q = s[i]
  i++
  while (i < s.length) {
    if (s[i] === '\\') i += 2
    else if (s[i] === q) return i + 1
    else i++
  }
  return -1
}

function readBalanced(s: string, i: number): number {
  const open = s[i]
  const close = open === '[' ? ']' : '}'
  let depth = 0
  while (i < s.length) {
    const c = s[i]
    if (c === '"' || c === "'") {
      const end = readQuote(s, i)
      if (end < 0) return -1
      i = end
      continue
    }
    if (c === open) depth++
    else if (c === close) {
      depth--
      if (depth === 0) return i + 1
    }
    i++
  }
  return -1
}

/** Split a line into tokens; quotes and JSON arrays/objects stay intact. */
function scan(line: string): { tokens: string[]; error?: string } {
  const tokens: string[] = []
  let i = 0
  while (i < line.length) {
    while (i < line.length && isSpace(line[i])) i++
    if (i >= line.length || line[i] === '#') break
    const start = i
    while (i < line.length && !isSpace(line[i])) {
      const c = line[i]
      if (c === '"' || c === "'") {
        const end = readQuote(line, i)
        if (end < 0) return { tokens, error: 'Unclosed quote.' }
        i = end
      } else if (c === '[' || c === '{') {
        const end = readBalanced(line, i)
        if (end < 0) return { tokens, error: 'Unclosed JSON value.' }
        i = end
      } else i++
    }
    tokens.push(line.slice(start, i))
  }
  return { tokens }
}

/** The first top-level `=` (not inside quotes or brackets), or -1. */
function equalsAt(raw: string): number {
  let depth = 0
  for (let i = 0; i < raw.length; i++) {
    const c = raw[i]
    if (c === '"' || c === "'") {
      const end = readQuote(raw, i)
      i = end < 0 ? raw.length : end - 1
      continue
    }
    if (c === '[' || c === '{') depth++
    else if (c === ']' || c === '}') depth--
    else if (c === '=' && depth === 0) return i
  }
  return -1
}

function unquote(raw: string): string {
  if (raw.startsWith('"')) {
    try {
      return JSON.parse(raw) as string
    } catch {
      return raw.slice(1, -1)
    }
  }
  if (raw.startsWith("'")) return raw.slice(1, -1).replace(/\\'/g, "'").replace(/\\\\/g, '\\')
  return raw
}

/** A token value: quoted string, number, boolean, JSON, or a bare word. */
function readValue(raw: string): { value?: unknown; error?: string } {
  if (raw.startsWith('"') || raw.startsWith("'")) return { value: unquote(raw) }
  if (raw === 'true' || raw === 'false') return { value: raw === 'true' }
  if (/^-?\d+(?:\.\d+)?$/.test(raw)) return { value: Number(raw) }
  if (raw.startsWith('[') || raw.startsWith('{')) {
    try {
      return { value: JSON.parse(raw) }
    } catch (e) {
      return { error: `Bad JSON: ${(e as Error).message}` }
    }
  }
  return { value: raw }
}

interface Arg {
  key: string | null
  raw: string
  value: unknown
}

function parseArgs(tokens: string[]): { args: Arg[]; error?: string } {
  const args: Arg[] = []
  for (const raw of tokens) {
    const at = equalsAt(raw)
    const key = at > 0 && /^[A-Za-z][\w-]*$/.test(raw.slice(0, at)) ? raw.slice(0, at) : null
    const valueRaw = key ? raw.slice(at + 1) : raw
    const { value, error } = readValue(valueRaw)
    if (error) return { args, error }
    args.push({ key, raw: valueRaw, value })
  }
  return { args }
}

/* ── The element vocabulary ────────────────────────────────────────────── */

const COMMON_KEYS = ['tone', 'fill', 'emphasis', 'hidden', 'opacity', 'dashed', 'only', 'narrow']
const POSITIONAL: Partial<Record<VizElementType, string[]>> = {
  box: ['x', 'y', 'w', 'h', 'label'],
  circle: ['cx', 'cy', 'r', 'label'],
  node: ['cx', 'cy', 'r', 'label'],
  text: ['x', 'y', 'text'],
  arrow: ['from', 'to', 'label'],
  table: ['x', 'y', 'cellW', 'cellH', 'rows'],
  grid: ['x', 'y', 'rows', 'cols', 'cell'],
  bits: ['x', 'y', 'bits'],
  arc: ['cx', 'cy', 'r', 'start', 'end'],
  gate: ['x', 'y', 'w', 'h', 'kind'],
  loop: ['on'],
  gantt: ['x', 'y', 'w', 'h', 't0', 't1'],
  queue: ['x', 'y', 'cell', 'items'],
  stack: ['x', 'y', 'w', 'cellH', 'items'],
  code: ['x', 'y', 'w', 'lineH'],
  chart: ['x', 'y', 'w', 'h'],
}
const EXTRA_KEYS: Partial<Record<VizElementType, string[]>> = {
  box: ['label', 'size', 'mono'],
  circle: ['label', 'size', 'mono'],
  node: ['label', 'size', 'mono'],
  text: ['size', 'anchor', 'weight', 'mono'],
  arrow: ['curve', 'head', 'label'],
  line: ['points', 'label'],
  table: ['rows', 'header', 'highlight', 'mono'],
  grid: ['values', 'highlight', 'mono'],
  bits: ['cell', 'labels', 'below', 'highlight'],
  arc: ['r0', 'label', 'size', 'mono'],
  gate: ['inputs', 'bubbles', 'label', 'size', 'mono'],
  loop: ['angle', 'size', 'label', 'mono', 'head'],
  gantt: ['bars', 'cursor', 'ticks', 'label', 'size'],
  queue: ['items', 'cap', 'label', 'highlight', 'mono'],
  stack: ['items', 'cap', 'label', 'highlight', 'mono'],
  code: ['lines', 'current', 'marks', 'numbers', 'size'],
  chart: ['bars', 'max', 'unit', 'label'],
}

const PAIR_RE = /^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/
const numbers = (v: unknown): unknown =>
  typeof v === 'number' ? [v] : typeof v === 'string' ? v.split(/[,\s]+/).filter(Boolean).map(Number) : v
const strings = (v: unknown): unknown => (typeof v === 'string' ? v.split(',').map((s) => s.trim()).filter(Boolean) : typeof v === 'number' || typeof v === 'boolean' ? [String(v)] : v)
const cellsOf = (v: unknown): unknown => {
  if (typeof v !== 'string') return v
  return v.split(';').map((pair) => {
    const m = PAIR_RE.exec(pair.trim())
    return m ? [Number(m[1]), Number(m[2])] : pair
  })
}
const rowsOf = (v: unknown): unknown =>
  typeof v === 'string' ? v.split(';').map((r) => r.split('|').map((c) => c.trim())) : v
const chartBars = (v: unknown): unknown => {
  if (typeof v !== 'string') return v
  return v.split(',').map((entry) => {
    const m = /^\s*(.+?)\s*:\s*(-?\d+(?:\.\d+)?)\s*(?:\|\s*(\w+))?\s*$/.exec(entry)
    return m ? { label: m[1], value: Number(m[2]), ...(m[3] ? { tone: m[3] } : {}) } : entry
  })
}
const ganttBars = (v: unknown): unknown => {
  if (typeof v !== 'string') return v
  return v.split(',').map((entry) => {
    const m = /^\s*(-?\d+(?:\.\d+)?)\s*-\s*(-?\d+(?:\.\d+)?)\s*:\s*(.+?)\s*(?:\|\s*(\w+))?\s*$/.exec(entry)
    return m ? { from: Number(m[1]), to: Number(m[2]), label: m[3], ...(m[4] ? { tone: m[4] } : {}) } : entry
  })
}

/** Convert friendly shorthand into the exact VizSpec property value. */
function coerce(type: VizElementType, key: string, value: unknown): unknown {
  if (key === 'label' && typeof value === 'number') return String(value)
  if (key === 'bits' && typeof value === 'number') return String(value)
  if ((key === 'from' || key === 'to') && type === 'arrow' && typeof value === 'string') {
    const m = PAIR_RE.exec(value)
    if (m) return [Number(m[1]), Number(m[2])]
  }
  if (key === 'points' && Array.isArray(value)) {
    return value.map((point) => {
      if (Array.isArray(point)) return point.map(Number)
      const match = typeof point === 'string' ? PAIR_RE.exec(point) : null
      return match ? [Number(match[1]), Number(match[2])] : point
    })
  }
  if (key === 'rows') return rowsOf(value)
  if (key === 'values') return rowsOf(value)
  if (key === 'items' || key === 'labels' || key === 'below') return strings(value)
  if (key === 'lines' && typeof value === 'string') return value.split('|')
  if (key === 'highlight' || key === 'bubbles') return type === 'table' || type === 'grid' ? cellsOf(value) : numbers(value)
  if (key === 'marks' || key === 'ticks') return numbers(value)
  if (key === 'bars') return type === 'gantt' ? ganttBars(value) : chartBars(value)
  return value
}

/* ── Compiler ──────────────────────────────────────────────────────────── */

const DEFAULTS: Record<string, unknown> = { tone: 'ink', fill: 'none', emphasis: 'soft', opacity: 1, hidden: false, dashed: false }

export function compileScript(source: string): CompileResult {
  let title = 'Untitled animation'
  let width = 640
  let height = 360
  let narrow: VizNarrowCanvas | undefined
  let intro: string | undefined
  let openingExplain: VizExplanation | undefined
  let sceneMotion: VizMotion | undefined
  const elements: VizElement[] = []
  const elLines: number[] = []
  const steps: VizStep[] = []
  const stepLines: number[] = []
  const patchLines: number[][] = []
  const base = new Map<string, Record<string, unknown>>()
  const state = new Map<string, Record<string, unknown>>()
  const errors: ScriptIssue[] = []
  let current = -1

  const err = (line: number, message: string) => errors.push({ line, message })
  const unique = (id: string): string => {
    if (!base.has(id)) return id
    for (let i = 2; ; i++) if (!base.has(`${id}${i}`)) return `${id}${i}`
  }
  const push = (el: VizElement, line: number) => {
    elements.push(el)
    elLines.push(line)
    base.set(el.id, { ...(el as unknown as Record<string, unknown>) })
    state.set(el.id, { ...(el as unknown as Record<string, unknown>) })
  }

  /** Write a change into the open step and into the compiler's running state. */
  const apply = (id: string, set: Record<string, unknown>, line: number, touch = false) => {
    if (current < 0) return err(line, `Changes belong to a step — write step "…" before "${id}".`)
    const el = state.get(id)
    if (!el) return err(line, `No element with id "${id}".`)
    const clean: Record<string, unknown> = {}
    // Explicit sets are always written, even when the value is unchanged: a
    // repeated patch is how an author says "look at this element again".
    for (const [k, v] of Object.entries(set)) {
      if (k === 'id' || k === 'type') continue
      clean[k] = coerce(el.type as VizElementType, k, v)
    }
    if (!Object.keys(clean).length && !touch) return
    Object.assign(el, clean)
    const patches = steps[current].patches
    const found = patches.findIndex((p) => p.id === id)
    if (found >= 0) patches[found] = { id, set: { ...patches[found].set, ...clean } }
    else {
      patches.push({ id, set: clean })
      patchLines[current].push(line)
    }
  }

  const positionOf = (el: Record<string, unknown>): { keys: [string, string]; x: number; y: number } | null => {
    if (typeof el.cx === 'number' && typeof el.cy === 'number') return { keys: ['cx', 'cy'], x: el.cx, y: el.cy }
    if (typeof el.x === 'number' && typeof el.y === 'number') return { keys: ['x', 'y'], x: el.x, y: el.y }
    return null
  }

  const lines = source.replace(/\r/g, '').split('\n')
  lines.forEach((rawLine, index) => {
    const line = index + 1
    const { tokens, error } = scan(rawLine)
    if (error) return err(line, error)
    if (!tokens.length) return
    const verb = tokens[0]
    const parsed = parseArgs(tokens.slice(1))
    if (parsed.error) return err(line, parsed.error)
    const args = parsed.args
    const positional = args.filter((a) => a.key === null)
    const options = args.filter((a) => a.key !== null)
    const opt = (key: string) => options.find((a) => a.key === key)?.value
    const id = typeof positional[0]?.value === 'string' ? (positional[0].value as string) : undefined

    /* Scene commands. */
    if (verb === 'title' || verb === 'intro') {
      // Quoted text is kept exactly (a caption may indent code on purpose).
      const text = positional.length ? positional.map((a) => String(a.value)).join(' ') : String(opt('text') ?? '')
      if (!text.trim()) return err(line, `${verb} needs some text.`)
      if (verb === 'title') title = text
      else intro = text
      return
    }
    if (verb === 'explain') {
      const heading = String(positional[0]?.value ?? opt('heading') ?? '')
      const what = String(positional[1]?.value ?? opt('what') ?? '')
      if (!heading.trim() || !what.trim()) return err(line, 'explain needs a heading and a sentence: explain "Narrow the range" "Half the candidates are removed."')
      const explanation: VizExplanation = { heading, what, ...(opt('why') !== undefined ? { why: String(opt('why')) } : {}), ...(opt('key') !== undefined ? { key: String(opt('key')) } : {}) }
      if (current < 0) openingExplain = explanation
      else steps[current].explain = explanation
      return
    }
    if (verb === 'motion') {
      const ease = String(positional[0]?.value ?? opt('ease') ?? 'standard') as VizMotion['ease']
      const duration = Number(opt('duration') ?? positional[1]?.value ?? 450)
      const stagger = Number(opt('stagger') ?? 0)
      const next: VizMotion = { duration, ease, stagger }
      if (current < 0) sceneMotion = next
      else steps[current].motion = next
      return
    }
    if (verb === 'canvas' || verb === 'narrow-canvas') {
      const w = Number(positional[0]?.value)
      const h = Number(positional[1]?.value)
      if (!Number.isFinite(w) || !Number.isFinite(h)) return err(line, `${verb} needs a width and a height.`)
      if (verb === 'canvas') {
        width = w
        height = h
      } else {
        narrow = { width: w, height: h }
        const below = Number(positional[2]?.value ?? opt('below'))
        if (Number.isFinite(below)) narrow.below = below
      }
      return
    }
    if (verb === 'narrow' && current < 0 && positional.length >= 2 && typeof positional[0]?.value === 'number') {
      narrow = { width: Number(positional[0].value), height: Number(positional[1].value) }
      return
    }

    /* Steps. */
    if (verb === 'step') {
      const caption = positional.length ? positional.map((a) => String(a.value)).join(' ') : String(opt('caption') ?? '')
      if (!caption.trim()) return err(line, 'A step needs a caption: step "What changes now".')
      if (!elements.length) return err(line, 'Declare at least one element before the first step.')
      steps.push({ caption, patches: [] })
      stepLines.push(line)
      patchLines.push([])
      current = steps.length - 1
      return
    }

    /* Macros. */
    if (verb === 'array') {
      if (current >= 0) return err(line, 'Elements are declared before the first step.')
      if (!id) return err(line, 'array needs a name: array a values=1,2,3 x=40 y=120')
      const values = strings(opt('values') ?? positional.slice(1).map((a) => a.value))
      if (!Array.isArray(values) || !values.length) return err(line, 'array needs values=1,2,3')
      const cell = Number(opt('cell') ?? 48)
      const gap = Number(opt('gap') ?? 8)
      const x = Number(opt('x') ?? 48)
      const y = Number(opt('y') ?? 120)
      const vertical = opt('dir') === 'col'
      values.forEach((v, i) => {
        const el: Record<string, unknown> = {
          id: `${id}${i}`,
          type: 'box',
          x: vertical ? x : x + i * (cell + gap),
          y: vertical ? y + i * (cell + gap) : y,
          w: cell,
          h: cell,
          label: String(v),
          mono: opt('mono') === undefined ? true : opt('mono'),
        }
        for (const k of ['tone', 'fill', 'opacity', 'hidden', 'size', 'emphasis']) if (opt(k) !== undefined) el[k] = opt(k)
        push(el as unknown as VizElement, line)
      })
      return
    }
    if (verb === 'pointer') {
      if (current >= 0) return err(line, 'Elements are declared before the first step.')
      const on = String(opt('on') ?? positional[1]?.value ?? '')
      const target = base.get(on)
      if (!id || !target) return err(line, `pointer needs a name and on=<element> (got "${on}").`)
      const bottomSide = opt('side') === 'bottom'
      const len = Number(opt('len') ?? 34)
      const tone = (opt('tone') as string | undefined) ?? 'accent'
      const label = String(opt('label') ?? '')
      let cx: number
      let edge: number
      if (typeof target.cx === 'number' && typeof target.r === 'number') {
        cx = target.cx
        edge = bottomSide ? (target.cy as number) + target.r : (target.cy as number) - target.r
      } else if (typeof target.x === 'number' && typeof target.w === 'number') {
        cx = target.x + target.w / 2
        const y = target.y as number
        edge = bottomSide ? y + ((target.h as number) ?? 0) : y
      } else return err(line, `A pointer can aim at a box, circle or node, not a ${String(target.type)}.`)
      const tipY = bottomSide ? edge + len : edge - len
      if (label) {
        // The arrow starts on the label, so moving the label moves the whole
        // pointer (one `move` per step instead of two).
        const textId = unique(`${id}Text`)
        push({ id: textId, type: 'text', x: cx, y: bottomSide ? tipY + 16 : tipY - 8, text: label, anchor: 'middle', size: Number(opt('size') ?? 16), tone } as VizElement, line)
        push({ id: unique(`${id}Arrow`), type: 'arrow', from: textId, to: on, head: 'end', tone } as VizElement, line)
      } else {
        push({ id: unique(`${id}Arrow`), type: 'arrow', from: [cx, tipY], to: on, head: 'end', tone } as VizElement, line)
      }
      return
    }

    if (verb === 'tree' || verb === 'linked' || verb === 'flow') {
      if (current >= 0) return err(line, 'Elements are declared before the first step.')
      if (!id) return err(line, `${verb} needs a name and values=…`)
      const values = strings(opt('values') ?? positional.slice(1).map((a) => a.value))
      if (!Array.isArray(values) || !values.length) return err(line, `${verb} needs values=A,B,C`)
      const x = Number(opt('x') ?? 320)
      const y = Number(opt('y') ?? 70)
      const tone = (opt('tone') as string | undefined) ?? 'ink'
      const edges: [string, string][] = []
      if (verb === 'tree') {
        const gapX = Number(opt('gapX') ?? 120)
        const gapY = Number(opt('gapY') ?? 90)
        const r = Number(opt('r') ?? 24)
        values.forEach((v, i) => {
          const depth = Math.floor(Math.log2(i + 1))
          const count = 2 ** depth
          const column = i + 1 - count
          push({ id: `${id}${i}`, type: 'node', cx: x + (column - (count - 1) / 2) * gapX, cy: y + depth * gapY, r, label: String(v), tone } as VizElement, line)
          if (i > 0) edges.push([`${id}${Math.floor((i - 1) / 2)}`, `${id}${i}`])
        })
      } else if (verb === 'linked') {
        const r = Number(opt('r') ?? 25)
        const gap = Number(opt('gap') ?? 70)
        values.forEach((v, i) => {
          push({ id: `${id}${i}`, type: 'node', cx: x + i * (2 * r + gap), cy: y, r, label: String(v), tone } as VizElement, line)
          if (i > 0) edges.push([`${id}${i - 1}`, `${id}${i}`])
        })
      } else {
        const w = Number(opt('w') ?? 110)
        const h = Number(opt('h') ?? 50)
        const gap = Number(opt('gap') ?? 48)
        values.forEach((v, i) => {
          push({ id: `${id}${i}`, type: 'box', x: x + i * (w + gap), y, w, h, label: String(v), tone } as VizElement, line)
          if (i > 0) edges.push([`${id}${i - 1}`, `${id}${i}`])
        })
      }
      for (const [index, [from, to]] of edges.entries()) push({ id: unique(`${id}Edge${index}`), type: 'arrow', from, to, tone: 'muted', head: 'end' } as VizElement, line)
      return
    }

    /* Element commands. */
    const type = (verb === 'bars' ? 'chart' : verb) as VizElementType
    if (POSITIONAL[type] || type === 'line') {
      if (current >= 0) return err(line, `Elements are declared before the first step; use "set ${id ?? 'id'} …" inside a step.`)
      if (!id) return err(line, `${verb} needs an id (a letter, then letters, digits, - or _).`)
      if (base.has(id)) return err(line, `Duplicate id "${id}".`)
      const el: Record<string, unknown> = { id, type }
      const names = POSITIONAL[type] ?? []
      if (type === 'line') {
        el.points = positional.slice(1).map((a) => a.value)
      } else {
        names.forEach((name, i) => {
          const v = positional[i + 1]?.value
          if (v !== undefined) el[name] = v
        })
        if (type === 'code') {
          const rest = positional.slice(names.length + 1).map((a) => String(a.value))
          if (rest.length) el.lines = rest
        }
      }
      for (const a of options) {
        const key = a.key as string
        if (key === 'dash') {
          el.dashed = a.value === undefined ? true : a.value
          continue
        }
        if (key === 'bold') {
          el.weight = 'bold'
          continue
        }
        const allowed = [...COMMON_KEYS, ...names, ...(EXTRA_KEYS[type] ?? [])]
        if (!allowed.includes(key)) return err(line, `Unknown property "${key}" for a ${type}. Try: ${allowed.join(', ')}.`)
        el[key] = a.value
      }
      for (const [k, v] of Object.entries(el)) if (k !== 'id' && k !== 'type') el[k] = coerce(type, k, v)
      push(el as unknown as VizElement, line)
      return
    }

    /* Step commands. */
    const ids = positional.map((a) => String(a.value))
    const rest = (n: number) => ids.slice(n)
    switch (verb) {
      case 'set': {
        if (!id) return err(line, 'set needs an element id: set a0 tone=accent')
        const set: Record<string, unknown> = {}
        for (const a of options) set[a.key as string] = a.value
        // Bare words after the id are shorthand for a label.
        if (!options.length && positional.length > 1) set.label = rest(1).join(' ')
        apply(id, set, line, !Object.keys(set).length)
        return
      }
      case 'tone':
      case 'fill': {
        const value = ids[ids.length - 1]
        const targets = ids.slice(0, -1)
        if (!targets.length || !value) return err(line, `${verb} needs element ids and a value: tone a0 a1 accent`)
        if (verb === 'tone' && !(VIZ_TONES as readonly string[]).includes(value)) return err(line, `"${value}" is not a tone (${VIZ_TONES.join(', ')}).`)
        for (const t of targets) apply(t, { [verb]: value }, line)
        return
      }
      case 'show':
      case 'hide':
        if (!ids.length) return err(line, `${verb} needs at least one element id.`)
        for (const t of ids) apply(t, { hidden: verb === 'hide' }, line)
        return
      case 'label': {
        if (!id) return err(line, 'label needs an element id.')
        const target = state.get(id)
        // On a text element the words themselves are the label.
        apply(id, { [target?.type === 'text' ? 'text' : 'label']: rest(1).join(' ') }, line)
        return
      }
      case 'at':
      case 'move': {
        const target = id ? state.get(id) : undefined
        if (!target) return err(line, `No element with id "${ids[0] ?? ''}".`)
        const pos = positionOf(target)
        if (!pos) return err(line, `A ${String(target.type)} has no x,y position to ${verb}.`)
        const a = Number(positional[1]?.value)
        const b = Number(positional[2]?.value)
        if (!Number.isFinite(a) || !Number.isFinite(b)) return err(line, `${verb} needs two numbers: ${verb} ${id} ${verb === 'at' ? 'x y' : 'dx dy'}`)
        apply(ids[0], { [pos.keys[0]]: verb === 'at' ? a : pos.x + a, [pos.keys[1]]: verb === 'at' ? b : pos.y + b }, line)
        return
      }
      case 'swap': {
        const a = state.get(ids[0])
        const b = state.get(ids[1])
        if (!a || !b) return err(line, 'swap needs two element ids.')
        const pa = positionOf(a)
        const pb = positionOf(b)
        if (!pa || !pb || pa.keys[0] !== pb.keys[0]) return err(line, 'swap needs two elements with the same kind of position (x,y or cx,cy).')
        apply(ids[0], { [pa.keys[0]]: pb.x, [pa.keys[1]]: pb.y }, line)
        apply(ids[1], { [pb.keys[0]]: pa.x, [pb.keys[1]]: pa.y }, line)
        return
      }
      case 'highlight': {
        const tone = String(opt('tone') ?? 'accent')
        if (!ids.length) return err(line, 'highlight needs at least one element id.')
        for (const t of ids) apply(t, { tone, ...(opt('fill') !== undefined ? { fill: opt('fill') } : {}) }, line)
        return
      }
      case 'dim':
        if (!ids.length) return err(line, 'dim needs at least one element id.')
        for (const t of ids) apply(t, { tone: 'muted', opacity: 0.45 }, line)
        return
      case 'restore': {
        if (!ids.length) return err(line, 'restore needs at least one element id.')
        for (const t of ids) {
          const original = base.get(t)
          if (!original) {
            err(line, `No element with id "${t}".`)
            continue
          }
          const set: Record<string, unknown> = {}
          for (const k of Object.keys(DEFAULTS)) {
            const want = original[k] ?? DEFAULTS[k]
            // Only what actually differs: restoring an untouched element is a no-op.
            if (JSON.stringify(state.get(t)?.[k] ?? null) !== JSON.stringify(want ?? null)) set[k] = want
          }
          apply(t, set, line)
        }
        return
      }
      default:
        err(line, `Unknown command "${verb}". See the reference in the studio.`)
    }
  })

  if (errors.length) return { spec: null, errors }
  const spec: VizSpec = { version: 1, title, width, height, ...(narrow ? { narrow } : {}), ...(intro ? { intro } : {}), ...(openingExplain ? { explain: openingExplain } : {}), ...(sceneMotion ? { motion: sceneMotion } : {}), elements, steps }
  const problems = validateVizSpec(spec)
  if (!problems.length) return { spec, errors: [] }
  return {
    spec: null,
    errors: problems.map((message) => {
      const el = /^elements\[(\d+)\]/.exec(message)
      const patch = /^steps\[(\d+)\]\.patches\[(\d+)\]/.exec(message)
      const step = /^steps\[(\d+)\]/.exec(message)
      const line = el ? elLines[Number(el[1])] : patch ? (patchLines[Number(patch[1])]?.[Number(patch[2])] ?? stepLines[Number(patch[1])]) : step ? stepLines[Number(step[1])] : 1
      return { line: line ?? 1, message }
    }),
  }
}

/* ── VizSpec → MotionScript (so a visually built scene teaches the language) ── */

const encodeValue = (v: unknown): string => {
  if (typeof v === 'string') return JSON.stringify(v)
  if (typeof v === 'number' || typeof v === 'boolean') return String(v)
  return JSON.stringify(v)
}
const encodeProps = (el: Record<string, unknown>): string =>
  Object.entries(el)
    .filter(([k, v]) => k !== 'id' && k !== 'type' && v !== undefined)
    .map(([k, v]) => `${k}=${encodeValue(v)}`)
    .join(' ')

export function specToScript(spec: VizSpec): string {
  const out: string[] = [`title ${JSON.stringify(spec.title)}`, `canvas ${spec.width} ${spec.height}`]
  if (spec.narrow) out.push(`narrow-canvas ${spec.narrow.width} ${spec.narrow.height}${spec.narrow.below ? ` ${spec.narrow.below}` : ''}`)
  if (spec.intro) out.push(`intro ${JSON.stringify(spec.intro)}`)
  if (spec.motion) out.push(`motion ${spec.motion.ease ?? 'standard'} duration=${spec.motion.duration ?? 450} stagger=${spec.motion.stagger ?? 0}`)
  if (spec.explain) out.push(`explain ${JSON.stringify(spec.explain.heading)} ${JSON.stringify(spec.explain.what)}${spec.explain.why ? ` why=${JSON.stringify(spec.explain.why)}` : ''}${spec.explain.key ? ` key=${JSON.stringify(spec.explain.key)}` : ''}`)
  out.push('')
  for (const el of spec.elements) out.push(`${el.type} ${el.id} ${encodeProps(el as unknown as Record<string, unknown>)}`.trim())
  for (const step of spec.steps) {
    out.push('', `step ${JSON.stringify(step.caption)}`)
    if (step.motion) out.push(`  motion ${step.motion.ease ?? 'standard'} duration=${step.motion.duration ?? 450} stagger=${step.motion.stagger ?? 0}`)
    if (step.explain) out.push(`  explain ${JSON.stringify(step.explain.heading)} ${JSON.stringify(step.explain.what)}${step.explain.why ? ` why=${JSON.stringify(step.explain.why)}` : ''}${step.explain.key ? ` key=${JSON.stringify(step.explain.key)}` : ''}`)
    for (const p of step.patches) out.push(`  set ${p.id} ${encodeProps(p.set)}`)
  }
  return `${out.join('\n')}\n`
}

/* ── Reference, shown in the studio ────────────────────────────────────── */

export const SCRIPT_REFERENCE: { group: string; items: { syntax: string; blurb: string }[] }[] = [
  {
    group: 'Scene',
    items: [
      { syntax: 'title "Binary search"', blurb: 'The scene’s accessible title.' },
      { syntax: 'canvas 640 360', blurb: 'Drawing size in viewBox units.' },
      { syntax: 'narrow-canvas 360 640', blurb: 'Optional second canvas for phones.' },
      { syntax: 'intro "What the first frame shows"', blurb: 'Caption of frame 0.' },
      { syntax: 'motion smooth duration=640 stagger=28', blurb: 'Shared choreography; override it inside any step.' },
      { syntax: 'explain "Narrow the range" "Half is removed" why="…" key="O(log n)"', blurb: 'Structured teaching notes beside or below the canvas.' },
    ],
  },
  {
    group: 'Elements (before the first step)',
    items: [
      { syntax: 'box a0 48 120 48 48 label=3', blurb: 'x y w h, then any property as key=value.' },
      { syntax: 'node n1 320 90 26 label=A', blurb: 'cx cy r; arrows snap to its outline.' },
      { syntax: 'text t1 48 60 "Read me" size=20 weight=bold', blurb: 'Text with size, anchor, weight, mono.' },
      { syntax: 'arrow e1 n1 n2 curve=0.2', blurb: 'Ends are element ids or x,y points.' },
      { syntax: 'line w1 40,200 160,200 160,120', blurb: 'A polyline through x,y points.' },
      { syntax: 'array a x=48 y=120 cell=48 gap=10 values=3,9,14,21', blurb: 'Macro: a whole row (dir=col for a column) of boxes.' },
      { syntax: 'pointer lo on=a0 label=lo side=top', blurb: 'Macro: a label and an arrow aimed at an element.' },
      { syntax: 'tree t x=320 y=60 values=A,B,C,D,E,F,G', blurb: 'Macro: a complete binary tree with connected nodes.' },
      { syntax: 'linked n x=80 y=130 values=A,B,C', blurb: 'Macro: a linked list; reverse edges with set nEdge0 from=n1 to=n0.' },
      { syntax: 'flow f x=48 y=100 values=Input,Process,Output', blurb: 'Macro: a connected process or request pipeline.' },
      { syntax: 'queue q 48 120 44 items=a,b,c cap=6', blurb: 'FIFO cells; stack, bits, grid, table, code, chart, gantt, gate, arc, loop work the same way.' },
      { syntax: 'chart c x=80 y=60 w=420 h=200 bars="Loops: 4 | accent, Recursion: 9"', blurb: 'Bars grow and shrink between steps.' },
    ],
  },
  {
    group: 'Steps (what changes)',
    items: [
      { syntax: 'step "Compare the middle element."', blurb: 'Opens a step; every command after it belongs to that step.' },
      { syntax: 'set a2 tone=accent fill=accent', blurb: 'Any property, nested data as JSON. `set a2` touches it without changing its appearance.' },
      { syntax: 'highlight a2 a3 tone=success', blurb: 'Recolour one or more elements.' },
      { syntax: 'dim a0 a1  ·  restore a0 a1', blurb: 'Push elements into the background, then back to their authored look.' },
      { syntax: 'at a0 300 120  ·  move a0 56 0  ·  swap a0 a3', blurb: 'Geometry glides between frames; swap exchanges two positions.' },
      { syntax: 'hide a0  ·  show a0  ·  label a0 "42"', blurb: 'Reveal, hide, relabel.' },
    ],
  },
]

export const SCRIPT_EXAMPLE = `title "Insertion: one element finds its place"
canvas 640 300
intro "The left part is sorted; 14 is the next element to place."
array a x=48 y=120 cell=52 gap=12 values=3,9,21,32,14
pointer key on=a4 label=key
step "14 is smaller than 32, so 32 moves one place right."
  highlight a3 a4
  at a3 312 120
  label a3 "32"
step "21 moves too."
  dim a0 a1
  at a2 248 120
  label a2 "21"
step "14 lands in the gap."
  restore a0 a1 a2 a3
  highlight a4 tone=success
  at a4 184 120
`
