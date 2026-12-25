/*
  Nexora Motion adapter: algorithm traces (client/src/learn/engine) → Motion
  frames. An algorithm still runs once on the learner's input and records
  its own frames (arrays, lists, trees, graphs…); this turns every recorded
  structure into Motion's model so the one library draws them: solid blocks,
  routed arrows, and movement worked out between steps. Block ids are the
  trace's own stable ids, so a value that moves glides and a value that
  changes cross-fades.

  Variables, output and the call stack stay beside the code (FramePlayer);
  only what belongs on the stage is converted here.
*/
import type { Arc, Block, Field, Frame as MFrame, Link, Pointer, Region, Structure as MStructure, Tone } from '../model.ts'
import type { Frame as TFrame, Role, Scalar, Structure as TStructure } from '../../learn/engine/types.ts'
import { layeredLayout, type GraphPositions } from '../graphLayout.ts'

/** What each role means as a Motion tone (colour is only ever state). */
export const ROLE_TONE: Record<Role, Tone> = {
  active: 'active',
  compare: 'focus',
  swap: 'active',
  write: 'active',
  new: 'active',
  window: 'focus',
  best: 'done',
  pivot: 'warn',
  found: 'done',
  pick: 'named',
  done: 'done',
  removed: 'error',
  dim: 'muted',
}

const tone = (r?: Role): Tone => (r ? ROLE_TONE[r] : 'base')

export function fmt(v: Scalar | undefined): string {
  if (v === true) return 'T'
  if (v === false) return 'F'
  if (v === null || v === undefined) return '·'
  if (typeof v === 'number' && !Number.isInteger(v)) return v.toFixed(2)
  return String(v)
}

/** Structures drawn beside the code rather than on the stage. */
export const SIDE_KINDS = new Set<TStructure['kind']>(['vars', 'output', 'calls'])

/** Is this structure drawn on the stage (data, or variables marked for the stage)? */
export const onStageOf = (s: TStructure) => !SIDE_KINDS.has(s.kind) || (s.kind === 'vars' && !!s.onStage)

interface Ctx {
  /** Tight spacing: each file's boxes are only as wide as that file needs. */
  snug: boolean
  blocks: Record<string, Block>
  links: Record<string, Link>
  pointers: Pointer[]
  /** Largest |value| per array id across the whole trace (bars scale to it). */
  maxOf: Map<string, number>
  /** Grids that show arrows in some frame keep room between cells in all of them. */
  spaced: Set<string>
  /** Graphs without given positions: one layered layout per graph for the whole run. */
  layouts: Map<string, GraphPositions>
}

const bid = (s: string, id: string) => `${s}/${id}`
const cell = (id: string, of: string, v: Scalar | undefined, t: Tone, extra: Partial<Block> = {}): Block => ({ id, of, shape: 'cell', fields: [{ key: 'v', value: fmt(v) }], tone: t, ...extra })

function point(c: Ctx, s: string, name: string, to: string | null) {
  c.pointers.push({ name: `${s}.${name}`, label: name, to, tone: 'base' })
}

function array(c: Ctx, s: Extract<TStructure, { kind: 'array' }>): MStructure {
  const max = c.maxOf.get(s.id) ?? 1
  const order: (string | null)[] = s.cells.map((x, i) => {
    const id = bid(s.id, x.id)
    const addr = s.address ? String(s.address.base + i * s.address.size) : undefined
    c.blocks[id] = cell(id, s.id, x.v, tone(s.roles?.[i]), {
      under: s.index === false || s.inline ? undefined : String(i),
      caption: addr,
      level: s.bars && typeof x.v === 'number' ? Math.abs(x.v) / max : undefined,
    })
    return id
  })
  for (let i = s.cells.length; i < (s.capacity ?? 0); i++) order.push(null)
  for (const [name, i] of Object.entries(s.pointers ?? {})) point(c, s.id, name, order[i] ?? null)
  ;(s.arrows ?? []).forEach((a) => {
    const from = order[a.from]
    const to = order[a.to]
    if (!from || !to || from === to) return
    const id = `${s.id}~a${a.from}>${a.to}`
    c.links[id] = { id, from, to, directed: true, label: a.label, tone: a.role ? tone(a.role) : 'active' }
  })
  const ranges: Region[] = (s.ranges ?? []).map((r, k) => ({ id: `${s.id}~r${r.label ?? k}`, r0: 0, r1: 0, c0: r.from, c1: r.to, tone: tone(r.role), label: r.label }))
  return { id: s.id, kind: 'array', title: s.label, order, ranges, dense: s.dense || s.inline, inline: s.inline, ...(s.address ? { capped: true } : {}) }
}

function seq(c: Ctx, s: Extract<TStructure, { kind: 'stack' | 'queue' }>): MStructure {
  const order = s.items.map((x, i) => {
    const id = bid(s.id, x.id)
    c.blocks[id] = cell(id, s.id, x.v, tone(s.roles?.[i]))
    return id
  })
  return { id: s.id, kind: s.kind, title: s.label ?? (s.kind === 'stack' ? 'Stack' : 'Queue'), order }
}

function grid(c: Ctx, s: Extract<TStructure, { kind: 'grid' }>): MStructure {
  const cells = s.rows.map((row, r) =>
    row.map((v, k) => {
      const id = `${s.id}:${r}:${k}`
      c.blocks[id] = cell(id, s.id, v === null ? '' : v, tone(s.roles?.[`${r},${k}`]))
      return id
    }),
  )
  // The cell being filled now: arrows into it are in play, earlier ones are history.
  const filling = new Set(Object.entries(s.roles ?? {}).filter(([, r]) => r === 'active' || r === 'write' || r === 'new').map(([k]) => k))
  ;(s.arrows ?? []).forEach((a) => {
    const from = `${s.id}:${a.from[0]}:${a.from[1]}`
    const to = `${s.id}:${a.to[0]}:${a.to[1]}`
    if (!c.blocks[from] || !c.blocks[to] || from === to) return
    const id = `${s.id}~a${a.from}>${a.to}`
    const past = filling.size > 0 && !filling.has(`${a.to[0]},${a.to[1]}`)
    const t = past ? 'base' : a.role ? tone(a.role) : 'active'
    // Settled dependencies stay as quiet arrows; only the ones in play keep their words.
    c.links[id] = { id, from, to, directed: true, label: t === 'base' || t === 'muted' ? undefined : a.label, tone: t }
  })
  return { id: s.id, kind: 'grid', title: s.label, cells, rows: s.rowLabels, colHeads: s.colLabels, dense: s.dense, tight: s.dense, regions: [], spaced: c.spaced.has(s.id) }
}

function list(c: Ctx, s: Extract<TStructure, { kind: 'list' }>): MStructure {
  const slots: Record<string, number> = {}
  const has = new Set(s.nodes.map((n) => n.id))
  s.nodes.forEach((n, i) => {
    const id = bid(s.id, n.id)
    slots[id] = i
    const ref = (to: string | null | undefined, key: 'next' | 'prev', label: string): Field => ({
      key,
      label,
      value: to && has.has(to) ? bid(s.id, to) : null,
      ref: true,
      left: key === 'prev' || undefined,
      tone: key === 'next' && s.linkRoles?.[n.id] ? tone(s.linkRoles[n.id]) : undefined,
    })
    // Doubly linked: prev | data | next, the textbook picture.
    const fields: Field[] = []
    if (s.doubly) fields.push(ref(n.prev, 'prev', 'prev'))
    fields.push({ key: 'data', label: 'data', value: fmt(n.v) })
    fields.push(ref(n.next, 'next', 'next'))
    c.blocks[id] = { id, of: s.id, shape: 'record', fields, tone: tone(s.roles?.[n.id]) }
  })
  for (const [name, to] of Object.entries(s.pointers ?? {})) point(c, s.id, name, to && has.has(to) ? bid(s.id, to) : null)
  return { id: s.id, kind: 'list', title: s.label, root: s.nodes[0] ? bid(s.id, s.nodes[0].id) : null, slots, float: {} }
}

function tree(c: Ctx, s: Extract<TStructure, { kind: 'tree' }>): MStructure {
  const has = new Set(s.nodes.map((n) => n.id))
  const children: Record<string, (string | null)[]> = {}
  const edgeStyle: NonNullable<MStructure['edgeStyle']> = {}
  for (const n of s.nodes) {
    const id = bid(s.id, n.id)
    c.blocks[id] = { id, of: s.id, shape: 'circle', fields: [{ key: 'v', value: fmt(n.v) }], tone: tone(s.roles?.[n.id]), under: n.note }
    children[id] = n.children.map((k) => (k && has.has(k) ? bid(s.id, k) : null))
    n.children.forEach((k, i) => {
      if (!k || !has.has(k)) return
      const role = s.edgeRoles?.[`${n.id}>${k}`]
      const label = n.edgeLabels?.[i] ?? undefined
      if (role || label) edgeStyle[`${id}>${bid(s.id, k)}`] = { tone: role ? tone(role) : undefined, label }
    })
  }
  for (const [name, to] of Object.entries(s.pointers ?? {})) point(c, s.id, name, to && has.has(to) ? bid(s.id, to) : null)
  const roots = s.roots.filter((r) => has.has(r)).map((r) => bid(s.id, r))
  // Nodes no root reaches are drawn as their own little trees, to the right.
  const reach = new Set<string>()
  const walk = (id: string) => {
    if (reach.has(id)) return
    reach.add(id)
    for (const k of children[id] ?? []) if (k) walk(k)
  }
  roots.forEach(walk)
  const kidOf = new Set(Object.values(children).flat().filter(Boolean) as string[])
  for (const n of s.nodes) {
    const id = bid(s.id, n.id)
    if (!reach.has(id) && !kidOf.has(id)) {
      roots.push(id)
      walk(id)
    }
  }
  return { id: s.id, kind: 'tree', dense: s.dense, title: s.label, root: roots[0] ?? null, roots, children, binary: s.binary, edgeStyle }
}

/** Positions in grid units: the trace's 0–100 box, the run's layered layout, or a circle. */
function graphAt(s: Extract<TStructure, { kind: 'graph' }>, laid?: GraphPositions): Record<string, [number, number]> {
  const at: Record<string, [number, number]> = {}
  const placed = s.nodes.every((n) => typeof n.x === 'number' && typeof n.y === 'number')
  if (placed) {
    const x0 = Math.min(...s.nodes.map((n) => n.x!))
    const y0 = Math.min(...s.nodes.map((n) => n.y!))
    for (const n of s.nodes) at[n.id] = [(n.x! - x0) / 22, (n.y! - y0) / 22]
    return at
  }
  if (laid && s.nodes.every((n) => laid[n.id])) {
    for (const n of s.nodes) at[n.id] = laid[n.id]
    return at
  }
  const k = s.nodes.length
  const R = k <= 4 ? 1.2 : k <= 8 ? 1.8 : 2.4
  s.nodes.forEach((n, i) => {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / Math.max(1, k)
    at[n.id] = [R + R * Math.cos(a), R + R * Math.sin(a)]
  })
  return at
}

function graph(c: Ctx, s: Extract<TStructure, { kind: 'graph' }>): MStructure {
  const raw = graphAt(s, c.layouts.get(s.id))
  const at: Record<string, [number, number]> = {}
  const has = new Set(s.nodes.map((n) => n.id))
  for (const n of s.nodes) {
    const id = bid(s.id, n.id)
    at[id] = raw[n.id]
    c.blocks[id] = { id, of: s.id, shape: 'circle', fields: [{ key: 'v', value: n.label ?? n.id }], tone: tone(s.roles?.[n.id]), caption: n.note }
  }
  for (const e of s.edges) {
    if (!has.has(e.from) || !has.has(e.to)) continue
    const [a, b] = s.directed || e.from < e.to ? [e.from, e.to] : [e.to, e.from]
    const id = `${s.id}:${a}>${b}`
    const role = s.edgeRoles?.[`${e.from}-${e.to}`] ?? (s.directed ? undefined : s.edgeRoles?.[`${e.to}-${e.from}`])
    c.links[id] = { id, from: bid(s.id, e.from), to: bid(s.id, e.to), directed: !!s.directed, label: e.w === undefined || e.w === null ? undefined : fmt(e.w), tone: tone(role) }
  }
  for (const [name, to] of Object.entries(s.pointers ?? {})) point(c, s.id, name, to && has.has(to) ? bid(s.id, to) : null)
  return { id: s.id, kind: 'graph', title: s.label, at }
}

function hash(c: Ctx, s: Extract<TStructure, { kind: 'hash' }>): MStructure {
  const order = s.buckets.map((chain, b) => {
    const id = `${s.id}#${b}`
    const ids = chain.map((x) => bid(s.id, x.id))
    c.blocks[id] = { id, of: s.id, shape: 'cell', under: String(b), fields: [{ key: 'head', value: ids[0] ?? null, ref: true }], tone: tone(s.roles?.[String(b)]) }
    chain.forEach((x, i) => {
      c.blocks[ids[i]] = {
        id: ids[i],
        of: s.id,
        shape: 'record',
        fields: [
          { key: 'data', label: 'key', value: fmt(x.v) },
          { key: 'next', label: 'next', value: ids[i + 1] ?? null, ref: true },
        ],
        tone: tone(s.roles?.[`${b},${i}`]),
      }
    })
    return id
  })
  return { id: s.id, kind: 'hash', title: s.label, order }
}

function meter(c: Ctx, s: Extract<TStructure, { kind: 'meter' }>): MStructure {
  const id = bid(s.id, 'bar')
  c.blocks[id] = { id, of: s.id, shape: 'bar', fields: [{ key: 'v', value: fmt(s.value) }], tone: s.role ? tone(s.role) : 'active' }
  return {
    id: s.id,
    kind: 'timeline',
    title: s.label,
    lanes: [''],
    spans: s.value > 0 ? { [id]: { lane: 0, start: 0, end: s.value } } : {},
    now: null,
    ticks: (s.marks ?? []).map((m) => ({ label: m.label, at: m.value })),
  }
}

function map(c: Ctx, s: Extract<TStructure, { kind: 'map' }>): MStructure {
  const columns = ['key', 'value']
  const rows = s.entries.map((e) => {
    const t = tone(s.roles?.[e.id])
    // An entry is one thing: its value carries the state, its key is outlined at most
    // (one current and one fault per frame, 03 §G6).
    const k: Tone = t === 'active' ? 'focus' : t === 'error' || t === 'warn' ? 'base' : t
    c.blocks[`${s.id}:${e.id}:key`] = cell(`${s.id}:${e.id}:key`, s.id, e.k, k, { group: 'col0' })
    c.blocks[`${s.id}:${e.id}:value`] = cell(`${s.id}:${e.id}:value`, s.id, e.v, t, { group: 'col1' })
    return e.id
  })
  const more = s.total !== undefined && s.total > s.entries.length ? ` (first ${s.entries.length} of ${s.total})` : ''
  return { id: s.id, kind: 'table', title: `${s.label ?? 'Map'}${more}`, columns, rows }
}

/** The ring's arrows, by how many parts it has: each leaves one station's side and lands on the next one's. */
const RING: Record<number, (Arc | undefined)[]> = {
  2: [{ from: [0, 0.5], to: [0, 0.5], turn: -44 }, { from: [1, 0.5], to: [1, 0.5], turn: 44 }],
  3: [{ from: [1, 0.5], to: [0.82, 0], turn: 'h' }, undefined, { from: [0.18, 0], to: [0, 0.5], turn: 'v' }],
  4: [{ from: [1, 0.5], to: [0.5, 0], turn: 'h' }, { from: [0.82, 1], to: [1, 0.5], turn: 'v' }, { from: [0, 0.5], to: [0.18, 1], turn: 'h' }, { from: [0.5, 0], to: [0, 0.5], turn: 'v' }],
}
/** The ways out and the shortcuts of a three-part ring, by the station they leave: outside the ring, or straight across it. */
const JUMP_OUT: Record<number, Arc> = { 1: { from: [1, 0.5], to: [0.85, 1], turn: 18 }, 2: { from: [0, 0.5], to: [0.15, 1], turn: -18 } }
const JUMP_BACK: Record<number, Arc> = { 1: { from: [0.16, 0], to: [0.92, 1], turn: 0 }, 2: { from: [0.84, 0], to: [0.08, 1], turn: 0 } }

function loop(c: Ctx, s: Extract<TStructure, { kind: 'loop' }>): MStructure {
  const id = (k: string) => bid(s.id, k)
  const lit = (k: string): Tone => (s.at === k ? tone(s.role ?? 'active') : 'base')
  const put = (k: string, text: string, group = `at-${k}`) => {
    c.blocks[id(k)] = { id: id(k), of: s.id, shape: 'cell', group, fields: [{ key: 'v', value: text }], tone: lit(k) }
    return id(k)
  }
  const order = s.parts.map((p) => put(p.id, p.text))
  const gates: [string, string] = [put('in', s.before), put('out', s.after)]
  const wire = (from: string, to: string, o: Partial<Link> = {}) => {
    const key = `${s.id}~${from}>${to}`
    c.links[key] = { id: key, from: id(from), to: id(to), directed: true, tone: s.via === `${from}>${to}` ? 'active' : 'base', ...o }
  }
  const n = s.parts.length
  wire('in', s.parts[0].id)
  s.parts.forEach((p, i) => wire(p.id, s.parts[(i + 1) % n].id, { arc: RING[Math.min(4, Math.max(2, n))][i], label: i === 0 ? s.yes : undefined }))
  const place = (part: string) => s.parts.findIndex((p) => p.id === part)
  for (const j of s.jumps) wire(j.from, j.to, { label: j.label, dashed: j.dashed, arc: n !== 3 ? undefined : j.to === 'out' ? JUMP_OUT[place(j.from)] : place(j.to) === 0 ? JUMP_BACK[place(j.from)] : undefined })
  // The way out is on the side it leaves from, so its arrow never crosses the ring.
  if (n === 3 && s.jumps.some((j) => j.to === 'out' && place(j.from) === 2)) gates.reverse()
  let centre: string | undefined
  if (s.counter) {
    centre = id('counter')
    const { v, was } = s.counter
    const moved = was !== undefined && was !== v
    c.blocks[centre] = { id: centre, of: s.id, shape: 'cell', group: 'counter', fields: [{ key: 'v', value: fmt(v) }], tone: moved ? 'focus' : 'base', under: moved ? `was ${fmt(was)}` : undefined }
  }
  return { id: s.id, kind: 'loop', textMode: 'wrap', title: s.label, order, centre, centreName: s.counter?.name, gates, pass: s.pass ? `pass ${s.pass}` : undefined, jobs: Object.fromEntries(s.parts.filter((p) => p.job).map((p) => [id(p.id), p.job!])) }
}

/** The call stack: a box per variable, a row of cells per object; references and values on their way are arrows. */
function frames(c: Ctx, s: Extract<TStructure, { kind: 'frames' }>): MStructure {
  const id = (k: string) => bid(s.id, k)
  const first = new Map(s.objects.map((o) => [o.id, o.cells.length ? id(o.cells[0].id) : id(`${o.id}-empty`)]))
  const boxes = new Set(s.calls.flatMap((call) => call.vars.map((x) => x.id)))
  const calls = s.calls.map((call, level) => {
    const put = (x: (typeof call.vars)[number], group: string) => {
      // A reference leads to an object, or to a box of another call (a pointer to a local).
      const to = x.ref ? (first.get(x.ref) ?? (boxes.has(x.ref) ? id(x.ref) : undefined)) : undefined
      c.blocks[id(x.id)] = {
        id: id(x.id),
        of: s.id,
        shape: 'cell',
        caption: x.name,
        halo: true,
        // Each name keeps its own width for the whole run, call by call.
        group,
        fields: [to ? { key: 'ref', value: to, ref: true } : { key: 'v', value: fmt(x.v) }],
        tone: tone(x.role),
      }
      return id(x.id)
    }
    return { id: call.id, name: call.name, note: call.note, refused: call.refused, vars: call.vars.map((x) => put(x, `${level}:${x.name}`)), ...(call.gives ? { gives: put(call.gives, `${level}:=`) } : {}) }
  })
  const objects = s.objects.map((o) => {
    const group = `o:${o.id}`
    if (!o.cells.length) c.blocks[id(`${o.id}-empty`)] = { id: id(`${o.id}-empty`), of: s.id, shape: 'cell', group, fields: [{ key: 'v', value: 'empty' }], tone: 'muted' }
    for (const x of o.cells) {
      const to = x.ref ? first.get(x.ref) : undefined
      c.blocks[id(x.id)] = { id: id(x.id), of: s.id, shape: 'cell', group, caption: x.name, halo: true, fields: [to ? { key: 'ref', value: to, ref: true } : { key: 'v', value: fmt(x.v) }], tone: tone(x.role) }
    }
    return { id: o.id, label: o.label, far: o.far, cells: o.cells.length ? o.cells.map((x) => id(x.id)) : [id(`${o.id}-empty`)] }
  })
  for (const x of s.copies) {
    const key = `${s.id}~${x.from}>${x.to}`
    c.links[key] = { id: key, from: id(x.from), to: id(x.to), directed: true, label: x.label, tone: 'active' }
  }
  return { id: s.id, kind: 'frames', title: s.label, calls, objects, rooms: s.rooms }
}

/** Code in its files, on the Project map: a band per file, a box per part of it, uses as arrows. */
function files(c: Ctx, s: Extract<TStructure, { kind: 'files' }>): MStructure {
  const place: Record<string, string> = {}
  const order = s.parts.map((p) => {
    const id = bid(s.id, p.id)
    place[id] = p.file
    c.blocks[id] = { id, of: s.id, shape: 'cell', group: `file-${p.id}`, fields: [{ key: 'v', value: p.text }], tone: tone(p.role) }
    return id
  })
  for (const u of s.uses) {
    const [from, to] = [bid(s.id, u.from), bid(s.id, u.to)]
    if (!place[from] || !place[to]) continue
    const id = `${s.id}:${from}>${to}`
    c.links[id] = { id, from, to, directed: true, label: u.label, tone: tone(u.role) }
  }
  return { id: s.id, kind: 'filemap', title: s.label, textMode: 'wrap', dense: true, layers: s.files.map((f) => ({ id: f.id, label: f.name })), order, place }
}

/**
 * The running function's variables as a Motion scope: a box per name, in
 * the order they were made. A box made or changed on this step is lit (with
 * what it was before under it), one the line only read is outlined.
 */
function scope(c: Ctx, s: Extract<TStructure, { kind: 'vars' }>): MStructure {
  const changed = new Set(s.changed ?? [])
  const read = new Set(s.read ?? [])
  const order = Object.entries(s.vars).map(([name, v]) => {
    const id = `${s.id}/${name}`
    const was = s.prev && name in s.prev ? s.prev[name] : undefined
    // The grammar allows one current and two compared per frame: one changed name is the
    // current, two are compared, more (a line that reads several values) are a quiet wash.
    const hit: Tone = changed.size === 1 ? 'active' : changed.size === 2 ? 'focus' : 'visited'
    const t: Tone = changed.has(name) ? hit : read.has(name) && changed.size < 2 ? 'focus' : 'base'
    c.blocks[id] = {
      id,
      of: s.id,
      shape: 'cell',
      caption: name,
      // Each name keeps its own width for the whole run (a long string does not widen the rest).
      group: `v:${name}`,
      fields: [{ key: 'v', value: fmt(v) }],
      tone: t,
      under: changed.has(name) ? (was === undefined ? 'new' : `was ${fmt(was)}`) : undefined,
    }
    return id
  })
  return { id: s.id, kind: 'scope', title: s.label ?? 'Variables', order }
}

/** The id of the variables drawn on the stage in this frame, if any. */
const scopeOf = (f: TFrame) => f.structures.find((s) => s.kind === 'vars' && s.onStage)?.id

/** One trace frame as a Motion frame (stage structures only). */
export function traceFrame(f: TFrame, maxOf: Map<string, number>, spaced = new Set<string>(), layouts = new Map<string, GraphPositions>()): MFrame {
  const c: Ctx = { snug: !!f.snug, blocks: {}, links: {}, pointers: [], maxOf, spaced, layouts }
  const structures: MStructure[] = []
  // The variables come first on the stage (where the line's effect shows), then the data.
  for (const s of f.structures) if (s.kind === 'vars' && s.onStage) structures.push(scope(c, s))
  for (const s of f.structures) {
    if (SIDE_KINDS.has(s.kind)) continue
    switch (s.kind) {
      case 'array':
        structures.push(array(c, s))
        break
      case 'stack':
      case 'queue':
        structures.push(seq(c, s))
        break
      case 'grid':
        structures.push(grid(c, s))
        break
      case 'list':
        structures.push(list(c, s))
        break
      case 'tree':
        structures.push(tree(c, s))
        break
      case 'graph':
        structures.push(graph(c, s))
        break
      case 'hash':
        structures.push(hash(c, s))
        break
      case 'meter':
        structures.push(meter(c, s))
        break
      case 'map':
        structures.push(map(c, s))
        break
      case 'files':
        structures.push(files(c, s))
        break
      case 'loop':
        structures.push(loop(c, s))
        break
      case 'frames':
        structures.push(frames(c, s))
        break
    }
  }
  if (f.snug) for (const b of Object.values(c.blocks)) if (b.shape === 'record') b.narrow = true
  // A variable box on the stage gives way to the data: when the data already has the
  // frame's current item, a changed variable is outlined instead (one current per frame).
  const lit = Object.values(c.blocks).filter((b) => b.tone === 'active')
  if (lit.length > 1) {
    const compared = Object.values(c.blocks).filter((b) => b.tone === 'focus').length
    for (const b of lit) if (b.of && b.of === scopeOf(f)) b.tone = compared < 2 ? 'focus' : 'visited'
  }
  return { structures, blocks: c.blocks, links: c.links, pointers: c.pointers, vars: {}, note: { title: f.note }, ...(f.snug ? { snug: true } : {}) }
}

/** A whole trace as Motion frames; bars share one scale per array for the whole run. */
export function traceFrames(frames: TFrame[]): MFrame[] {
  const maxOf = new Map<string, number>()
  const spaced = new Set<string>()
  for (const f of frames)
    for (const s of f.structures)
      if (s.kind === 'grid' && s.arrows?.length) spaced.add(s.id)
      else if (s.kind === 'array' && s.bars) for (const x of s.cells) if (typeof x.v === 'number') maxOf.set(s.id, Math.max(maxOf.get(s.id) ?? 1, Math.abs(x.v)))
  // Every graph drawn without positions: lay it out once over all the nodes and
  // edges it has anywhere in the run (a node keeps its place as edges appear).
  const union = new Map<string, { nodes: string[]; edges: [string, string][]; directed: boolean }>()
  for (const f of frames)
    for (const s of f.structures) {
      if (s.kind !== 'graph' || s.nodes.every((n) => typeof n.x === 'number' && typeof n.y === 'number')) continue
      const u = union.get(s.id) ?? { nodes: [], edges: [], directed: !!s.directed }
      for (const n of s.nodes) if (!u.nodes.includes(n.id)) u.nodes.push(n.id)
      for (const e of s.edges) u.edges.push([e.from, e.to])
      union.set(s.id, u)
    }
  const layouts = new Map<string, GraphPositions>()
  for (const [id, u] of union) layouts.set(id, layeredLayout(u.nodes, u.edges, u.directed))
  return frames.map((f) => traceFrame(f, maxOf, spaced, layouts))
}
