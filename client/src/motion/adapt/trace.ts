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
import type { Block, Field, Frame as MFrame, Link, Pointer, Region, Structure as MStructure, Tone } from '../model.ts'
import type { Frame as TFrame, Role, Scalar, Structure as TStructure } from '../../learn/engine/types.ts'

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

interface Ctx {
  blocks: Record<string, Block>
  links: Record<string, Link>
  pointers: Pointer[]
  /** Largest |value| per array id across the whole trace (bars scale to it). */
  maxOf: Map<string, number>
  /** Grids that show arrows in some frame keep room between cells in all of them. */
  spaced: Set<string>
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
      under: String(i),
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
  return { id: s.id, kind: 'array', title: s.label, order, ranges }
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
  return { id: s.id, kind: 'grid', title: s.label, cells, rows: s.rowLabels, colHeads: s.colLabels, regions: [], spaced: c.spaced.has(s.id) }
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
  return { id: s.id, kind: 'tree', title: s.label, root: roots[0] ?? null, roots, children, binary: s.binary, edgeStyle }
}

/** Positions in grid units: the trace's 0–100 box, or a circle when none are given. */
function graphAt(s: Extract<TStructure, { kind: 'graph' }>): Record<string, [number, number]> {
  const at: Record<string, [number, number]> = {}
  const placed = s.nodes.every((n) => typeof n.x === 'number' && typeof n.y === 'number')
  if (placed) {
    const x0 = Math.min(...s.nodes.map((n) => n.x!))
    const y0 = Math.min(...s.nodes.map((n) => n.y!))
    for (const n of s.nodes) at[n.id] = [(n.x! - x0) / 22, (n.y! - y0) / 22]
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
  const raw = graphAt(s)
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
    c.blocks[`${s.id}:${e.id}:key`] = cell(`${s.id}:${e.id}:key`, s.id, e.k, t, { group: 'col0' })
    c.blocks[`${s.id}:${e.id}:value`] = cell(`${s.id}:${e.id}:value`, s.id, e.v, t, { group: 'col1' })
    return e.id
  })
  const more = s.total !== undefined && s.total > s.entries.length ? ` (first ${s.entries.length} of ${s.total})` : ''
  return { id: s.id, kind: 'table', title: `${s.label ?? 'Map'}${more}`, columns, rows }
}

/** One trace frame as a Motion frame (stage structures only). */
export function traceFrame(f: TFrame, maxOf: Map<string, number>, spaced = new Set<string>()): MFrame {
  const c: Ctx = { blocks: {}, links: {}, pointers: [], maxOf, spaced }
  const structures: MStructure[] = []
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
    }
  }
  return { structures, blocks: c.blocks, links: c.links, pointers: c.pointers, vars: {}, note: { title: f.note } }
}

/** A whole trace as Motion frames; bars share one scale per array for the whole run. */
export function traceFrames(frames: TFrame[]): MFrame[] {
  const maxOf = new Map<string, number>()
  const spaced = new Set<string>()
  for (const f of frames)
    for (const s of f.structures)
      if (s.kind === 'grid' && s.arrows?.length) spaced.add(s.id)
      else if (s.kind === 'array' && s.bars) for (const x of s.cells) if (typeof x.v === 'number') maxOf.set(s.id, Math.max(maxOf.get(s.id) ?? 1, Math.abs(x.v)))
  return frames.map((f) => traceFrame(f, maxOf, spaced))
}
