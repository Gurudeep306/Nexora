/*
  Nexora Motion: the recorder. Lessons are written as ordinary code that
  changes data; every `step()` takes a picture of the data at that moment.

    const m = motion({ id: 'list-insert', eyebrow: 'Linked list', title: 'Insert after a node' })
    const L = m.list('L', [12, 24, 36])
    m.step('The chain', 'Each next field stores the following record.')
    const n = L.create(18)
    L.setNext(n, L.at(1))
    L.setNext(L.at(0), n)
    m.step('Linked in')

  Structures own their blocks; pointers and variables are separate, so a
  pointer moving from one block to another glides, and a value changing in a
  field cross-fades. Nothing here knows about pixels.
*/
import type { PartKind, PartLoad } from './parts.tsx'
import type { Block, Field, Frame, GateKind, InputSpec, Lesson, Link, Note, Pointer, Region, Structure, Tone } from './model.ts'
import { storedTone } from './model.ts'
import { heard, placeAt, travel } from './spacetime.ts'

/** A frame stores tones, never their figure-grammar aliases (`current` → `active`; model.ts TONE_ALIASES). */
function storeTones(f: Frame): Frame {
  for (const b of Object.values(f.blocks)) {
    b.tone = storedTone(b.tone)
    for (const fl of b.fields) if (fl.tone) fl.tone = storedTone(fl.tone)
  }
  for (const l of Object.values(f.links)) l.tone = storedTone(l.tone)
  for (const p of f.pointers) p.tone = storedTone(p.tone)
  for (const s of f.structures) {
    for (const r of s.regions ?? []) r.tone = storedTone(r.tone)
    for (const e of Object.values(s.edgeStyle ?? {})) if (e.tone) e.tone = storedTone(e.tone)
    for (const i of s.intervals ?? []) i.tone = storedTone(i.tone)
    for (const x of s.shade ?? []) x.tone = storedTone(x.tone)
    for (const b of Object.values(s.beside ?? {})) if (b.tone) b.tone = storedTone(b.tone)
    for (const x of [...(s.space?.signals ?? []), ...(s.space?.spans ?? []), ...(s.space?.moments ?? []), ...(s.space?.dots ?? []), ...(s.ring?.arcs ?? [])]) x.tone = storedTone(x.tone)
    for (const m of s.messages ?? []) m.tone = storedTone(m.tone)
  }
  return f
}

const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T
const str = (v: unknown) => (v === null || v === undefined ? null : typeof v === 'number' ? v : String(v))

export interface MotionOptions {
  id: string
  eyebrow: string
  title: string
  legend?: string
  code?: { lang: string; lines: string[] }
  inputs?: InputSpec[]
}

export class Motion {
  readonly opts: MotionOptions
  readonly blocks: Record<string, Block> = {}
  readonly links: Record<string, Link> = {}
  readonly structures: Structure[] = []
  pointers: Pointer[] = []
  vars: Record<string, string> = {}
  frames: Frame[] = []
  private seq = 0

  constructor(opts: MotionOptions) {
    this.opts = opts
  }

  /** A fresh id with a readable prefix. */
  uid(prefix: string) {
    let id = `${prefix}${this.seq++}`
    while (this.blocks[id]) id = `${prefix}${this.seq++}`
    return id
  }

  addBlock(b: Omit<Block, 'tone'> & { tone?: Tone }): Block {
    if (this.blocks[b.id]) throw new Error(`Block "${b.id}" already exists`)
    const block: Block = { tone: 'base', ...b }
    this.blocks[b.id] = block
    return block
  }

  block(id: string): Block {
    const b = this.blocks[id]
    if (!b) throw new Error(`No block "${id}"`)
    return b
  }

  removeBlock(id: string) {
    delete this.blocks[id]
    for (const [k, l] of Object.entries(this.links)) if (l.from === id || l.to === id) delete this.links[k]
    this.pointers = this.pointers.map((p) => (p.to === id ? { ...p, to: null } : p))
  }

  structure(id: string): Structure {
    const s = this.structures.find((x) => x.id === id)
    if (!s) throw new Error(`No structure "${id}"`)
    return s
  }

  /** Colour a block by state. Pass null to clear back to base. */
  mark(ids: string | string[], tone: Tone | null) {
    for (const id of [ids].flat()) this.block(id).tone = tone ?? 'base'
    return this
  }

  /** Clear every block back to base (keeps 'done'). */
  calm(keepDone = true) {
    for (const b of Object.values(this.blocks)) if (!(keepDone && b.tone === 'done')) b.tone = 'base'
    return this
  }

  /** Point a named variable at a block (null hides the tag but keeps its place). */
  point(name: string, to: string | null, tone: Tone = 'base') {
    const i = this.pointers.findIndex((p) => p.name === name)
    if (i >= 0) this.pointers[i] = { name, to, tone }
    else this.pointers.push({ name, to, tone })
    return this
  }

  unpoint(name: string) {
    this.pointers = this.pointers.filter((p) => p.name !== name)
    return this
  }

  /** Set shown variables (lo = 0, sum = 12). undefined removes one. */
  set(vars: Record<string, string | number | boolean | null | undefined>) {
    for (const [k, v] of Object.entries(vars)) {
      if (v === undefined) delete this.vars[k]
      else this.vars[k] = String(v)
    }
    return this
  }

  link(id: string, from: string, to: string, o: { directed?: boolean; label?: string; tone?: Tone } = {}) {
    this.links[id] = { id, from, to, directed: o.directed ?? true, label: o.label, tone: o.tone ?? 'base' }
    return this
  }

  unlink(id: string) {
    delete this.links[id]
    return this
  }

  /** Take a picture. */
  step(title: string, text?: string, extra: Omit<Note, 'title' | 'text'> = {}) {
    for (const s of this.structures) if (s.kind === 'list') syncListFloat(this, s)
    this.frames.push(
      storeTones(clone({
        structures: this.structures,
        blocks: this.blocks,
        links: this.links,
        pointers: this.pointers,
        vars: this.vars,
        note: { title, text, ...extra },
      })),
    )
    return this
  }

  done(): Lesson {
    if (!this.frames.length) this.step(this.opts.title)
    const { id, eyebrow, title, legend, code, inputs } = this.opts
    return { id, eyebrow, title, legend, code, inputs, frames: this.frames }
  }

  /* ---------------------------------------------------------- structures */

  /** A singly linked list. `captions` shows each record's id (an address) above or below it. */
  list(id: string, values: (string | number)[], o: { title?: string; ids?: string[]; head?: string | false; captions?: boolean } = {}) {
    const s: Structure = { id, kind: 'list', title: o.title, root: null, float: {}, slots: {} }
    this.structures.push(s)
    const L = new ListApi(this, s, o.captions ?? false)
    let prev: string | null = null
    values.forEach((v, i) => {
      const b = L.create(v, o.ids?.[i])
      s.slots![b] = i
      if (prev) L.setNext(prev, b)
      else s.root = b
      prev = b
    })
    if (o.head !== false) this.point(o.head ?? 'head', s.root ?? null)
    return L
  }

  /**
   * The variables of a running function: a named box each. `S.set('i', 3)`
   * makes the box the first time and changes its value after that (the old
   * value shows under it as "was 2" for one step).
   */
  scope(id: string, vars: Record<string, string | number> = {}, o: { title?: string } = {}) {
    const s: Structure = { id, kind: 'scope', title: o.title, order: [] }
    this.structures.push(s)
    const S = new ScopeApi(this, s)
    for (const [k, v] of Object.entries(vars)) S.set(k, v)
    S.settle()
    return S
  }

  array(id: string, values: (string | number | null)[], o: { title?: string; index?: boolean | string[]; vertical?: boolean } = {}) {
    const s: Structure = { id, kind: 'array', title: o.title, order: [], vertical: o.vertical }
    this.structures.push(s)
    const A = new ArrayApi(this, s, o.index ?? true)
    values.forEach((v) => s.order!.push(v === null ? null : A.make(v)))
    A.relabel()
    return A
  }

  tree(id: string, o: { title?: string } = {}) {
    const s: Structure = { id, kind: 'tree', title: o.title, root: null, children: {} }
    this.structures.push(s)
    return new TreeApi(this, s)
  }

  graph(
    id: string,
    nodes: Record<string, [number, number]>,
    edges: [string, string, (string | number)?][],
    o: { title?: string; directed?: boolean } = {},
  ) {
    const s: Structure = { id, kind: 'graph', title: o.title, at: {} }
    this.structures.push(s)
    const G = new GraphApi(this, s, o.directed ?? false)
    for (const [name, at] of Object.entries(nodes)) G.node(name, at)
    for (const [a, b, w] of edges) G.edge(a, b, w)
    return G
  }

  stack(id: string, values: (string | number)[] = [], o: { title?: string } = {}) {
    const s: Structure = { id, kind: 'stack', title: o.title ?? 'Stack', order: [] }
    this.structures.push(s)
    const S = new StackApi(this, s)
    values.forEach((v) => S.push(v))
    return S
  }

  queue(id: string, values: (string | number)[] = [], o: { title?: string } = {}) {
    const s: Structure = { id, kind: 'queue', title: o.title ?? 'Queue', order: [] }
    this.structures.push(s)
    const Q = new QueueApi(this, s)
    values.forEach((v) => Q.enqueue(v))
    return Q
  }

  /** A table (a relation, a process table, a page table). Rows are ids so they can move, enter and leave. */
  table(id: string, columns: string[], rows: (string | number)[][], o: { title?: string } = {}) {
    const s: Structure = { id, kind: 'table', title: o.title, columns, rows: [] }
    this.structures.push(s)
    const T = new TableApi(this, s)
    rows.forEach((r) => T.add(r))
    return T
  }

  /** A grid of cells with optional headers (a K-map, a DP table, a matrix, memory frames). */
  grid(id: string, values: (string | number | null)[][], o: { title?: string; rowHeads?: string[]; colHeads?: string[] } = {}) {
    const s: Structure = { id, kind: 'grid', title: o.title, rows: o.rowHeads, colHeads: o.colHeads, cells: [], regions: [] }
    this.structures.push(s)
    const G = new GridApi(this, s)
    values.forEach((row, r) => (s.cells![r] = row.map((v, c) => G.make(r, c, v))))
    return G
  }

  /** A timeline (a CPU Gantt chart, a disk schedule). */
  timeline(id: string, o: { title?: string; lanes?: string[]; scale?: number } = {}) {
    const s: Structure = { id, kind: 'timeline', title: o.title, lanes: o.lanes ?? [''], spans: {}, now: null, scale: o.scale }
    this.structures.push(s)
    return new TimelineApi(this, s)
  }

  /** A logic circuit: inputs, gates and outputs on a grid, wired pin to pin. */
  circuit(id: string, o: { title?: string } = {}) {
    const s: Structure = { id, kind: 'circuit', title: o.title, at: {} }
    this.structures.push(s)
    return new CircuitApi(this, s)
  }

  hash(id: string, buckets: number, o: { title?: string } = {}) {
    const s: Structure = { id, kind: 'hash', title: o.title, order: [] }
    this.structures.push(s)
    return new HashApi(this, s, buckets)
  }

  /**
   * Distance across, time down, both to scale (docs/ui/space-and-ring.md). `places` run left to right: names, or
   * [name, distance]. `tp` is the delay from the first to the last; `shared` makes overlapping signals a collision.
   */
  space(id: string, places: (string | [string, number])[], o: { title?: string; tp: number; shared?: boolean; unit?: string; scale?: number }) {
    const at = places.map((p, i) => (typeof p === 'string' ? { name: p, at: i } : { name: p[0], at: p[1] })).sort((a, b) => a.at - b.at)
    if (at.length < 2) throw new Error('A space-time picture needs two places')
    const s: Structure = { id, kind: 'space', title: o.title, space: { places: at, tp: o.tp, shared: o.shared, unit: o.unit, scale: o.scale, signals: [], spans: [], moments: [], dots: [], states: [], now: 0 } }
    this.structures.push(s)
    for (const p of at) this.addBlock({ id: `${id}:${p.name}`, of: id, shape: 'cell', group: 'chip', fields: [{ key: 'v', value: p.name }] })
    return new SpaceApi(this, s)
  }

  /** Stations on a ring; signals go round clockwise (docs/ui/space-and-ring.md). */
  ring(id: string, stations: string[], o: { title?: string; bits?: number } = {}) {
    const s: Structure = { id, kind: 'ring', title: o.title, ring: { stations: [...stations], arcs: [], bits: o.bits } }
    this.structures.push(s)
    for (const n of stations) this.addBlock({ id: `${id}:${n}`, of: id, shape: 'cell', group: 'io', fields: [{ key: 'v', value: n }] })
    return new RingApi(this, s)
  }

  /**
   * The Wire: what travels between actors (browser, server, …), one message
   * per row, time flowing down, each message's words on a chip above its
   * arrow. Teaching labels wrap (never cut).
   */
  wire(id: string, actors: string[], o: { title?: string } = {}) {
    const s: Structure = { id, kind: 'wire', title: o.title, textMode: 'wrap', actors: [...actors], messages: [] }
    this.structures.push(s)
    for (const a of actors) this.addBlock({ id: `${id}:${a}`, of: id, shape: 'cell', group: 'actor', fields: [{ key: 'v', value: a }] })
    return new WireApi(this, s)
  }

  /**
   * A system map (VISUALS.md §7.3): machines drawn with their insides
   * (parts.tsx) on the author's grid, joined by the links between them.
   * Each part has a state (idle, busy, overloaded, failed) drawn as shape and
   * colour. Names wrap, never cut.
   */
  system(id: string, o: { title?: string } = {}) {
    const s: Structure = { id, kind: 'graph', title: o.title, textMode: 'wrap', at: {} }
    this.structures.push(s)
    return new SystemApi(this, s)
  }

  /**
   * The Server: the stages a request passes through, in order, with the
   * line of waiting requests before them and the answered ones after.
   * `ends` are the words over those two ("Waiting", "Answered").
   */
  pipeline(id: string, stages: string[], o: { title?: string; ends?: [string, string]; ids?: string[] } = {}) {
    const ids = stages.map((_, i) => o.ids?.[i] ?? `${id}:s${i}`)
    const s: Structure = { id, kind: 'pipeline', title: o.title, textMode: 'wrap', order: ids, place: {}, ends: o.ends ?? ['', ''] }
    this.structures.push(s)
    stages.forEach((name, i) => this.addBlock({ id: ids[i], of: id, shape: 'cell', group: 'stage', fields: [{ key: 'v', value: name }] }))
    for (let i = 1; i < ids.length; i++) this.link(`${id}>${i}`, ids[i - 1], ids[i], { directed: true })
    return new PipelineApi(this, s)
  }

  /**
   * A class diagram (UML): a card per class or object at a grid position
   * (columns, rows; the code design view works them out with ELK), and the
   * relations between them with UML's ends (`ClassesApi.relate`). Each column
   * and row keeps the size of its largest card over the run, so cards never
   * move; light a row or a call with tones.
   */
  classes(id: string, o: { title?: string } = {}) {
    const s: Structure = { id, kind: 'classes', title: o.title, at: {} }
    this.structures.push(s)
    return new ClassesApi(this, s)
  }

  /**
   * A flow graph of basic blocks. `edges` names every arrow the run will ever
   * draw, so nothing moves when one appears; `edge` draws it. Most callers
   * want `flowGraph` in compiler/draw.ts, which also places the blocks.
   */
  flow(id: string, edges: [string, string][], o: { title?: string } = {}) {
    const s: Structure = { id, kind: 'flow', title: o.title, order: [], at: {}, flow: edges.map(([a, b], i) => [`${id}:${a}`, `${id}:${b}`, `${id}:${a}>${b}${edges.slice(0, i).some((e) => e[0] === a && e[1] === b) ? '#2' : ''}`]) }
    this.structures.push(s)
    return new FlowApi(this, s)
  }

  /** A program as a listing, one box per line, that can be cut into named groups and rewritten line by line. */
  listing(id: string, lines: string[], o: { title?: string } = {}) {
    const s: Structure = { id, kind: 'listing', title: o.title, order: [], cuts: [], beside: {} }
    this.structures.push(s)
    const L = new ListingApi(this, s)
    for (const t of lines) L.add(t)
    return L
  }

  /**
   * The Project map: a band per layer (`layers`, top to bottom), files as
   * solid boxes in their band, imports as quiet lines between them. Light the
   * live path with `FilemapApi.hop`, the dependents of a file with `mark`.
   */
  filemap(id: string, layers: { id: string; label: string }[], o: { title?: string } = {}) {
    const s: Structure = { id, kind: 'filemap', title: o.title, textMode: 'wrap', layers: layers.map((l) => ({ ...l })), order: [], place: {} }
    this.structures.push(s)
    return new FilemapApi(this, s)
  }
}

export function motion(opts: MotionOptions) {
  return new Motion(opts)
}

/* ------------------------------------------------------------- linked list */

function nextOf(m: Motion, id: string): string | null {
  const f = m.blocks[id]?.fields.find((x) => x.key === 'next')
  return (f?.value as string | null) ?? null
}

/** Records without a slot float under the row, beside the record that points to them (or that they point to). */
function syncListFloat(m: Motion, s: Structure) {
  const slots = s.slots ?? {}
  const float: Record<string, string | null> = {}
  for (const b of Object.values(m.blocks)) {
    if (b.of !== s.id || slots[b.id] !== undefined) continue
    const into = Object.values(m.blocks).find((x) => x.of === s.id && slots[x.id] !== undefined && nextOf(m, x.id) === b.id)
    const out = nextOf(m, b.id)
    float[b.id] = into ? into.id : out && slots[out] !== undefined ? out : (s.float?.[b.id] ?? null)
  }
  s.float = float
}

export class ListApi {
  readonly m: Motion
  readonly s: Structure
  readonly captions: boolean
  constructor(m: Motion, s: Structure, captions: boolean) {
    this.m = m
    this.s = s
    this.captions = captions
  }

  /** A new record with `data` and `next = NULL`. Floats until it is linked in. */
  create(value: string | number, id?: string) {
    const bid = id ?? this.m.uid('n')
    this.m.addBlock({
      id: bid,
      of: this.s.id,
      shape: 'record',
      caption: this.captions ? bid : undefined,
      fields: [
        { key: 'data', label: 'data', value: str(value) },
        { key: 'next', label: 'next', value: null, ref: true },
      ],
    })
    return bid
  }

  /** Straighten the row: records slide into chain order (unlinked ones keep floating). */
  tidy() {
    const slots: Record<string, number> = {}
    this.ids().forEach((id, i) => (slots[id] = i))
    this.s.slots = slots
    return this
  }

  setNext(id: string, to: string | null) {
    const f = this.m.block(id).fields.find((x) => x.key === 'next') as Field
    f.value = to
    return this
  }

  next(id: string) {
    return nextOf(this.m, id)
  }

  setHead(id: string | null) {
    this.s.root = id
    if (this.m.pointers.some((p) => p.name === 'head')) this.m.point('head', id)
    return this
  }

  get head() {
    return this.s.root ?? null
  }

  /** The i-th record of the chain. */
  at(i: number) {
    let at = this.s.root ?? null
    for (let k = 0; k < i && at; k++) at = nextOf(this.m, at)
    if (!at) throw new Error(`List has no record ${i}`)
    return at
  }

  ids() {
    const out: string[] = []
    for (let at = this.s.root ?? null; at && !out.includes(at); at = nextOf(this.m, at)) out.push(at)
    return out
  }

  setValue(id: string, v: string | number) {
    this.m.block(id).fields[0].value = str(v)
    return this
  }

  value(id: string) {
    return this.m.block(id).fields[0].value
  }

  /** Free a record (it fades out). */
  free(id: string) {
    this.m.removeBlock(id)
    delete this.s.slots?.[id]
    for (const b of Object.values(this.m.blocks)) if (nextOf(this.m, b.id) === id) this.setNext(b.id, null)
    if (this.s.root === id) this.setHead(null)
    return this
  }
}

/* ------------------------------------------------------------------- array */

export class ArrayApi {
  readonly m: Motion
  readonly s: Structure
  private index: boolean | string[]
  constructor(m: Motion, s: Structure, index: boolean | string[]) {
    this.m = m
    this.s = s
    this.index = index
  }

  make(v: string | number) {
    const id = this.m.uid(`${this.s.id}_`)
    this.m.addBlock({ id, of: this.s.id, shape: 'cell', fields: [{ key: 'v', value: str(v) }] })
    return id
  }

  relabel() {
    this.s.order!.forEach((id, i) => {
      if (id) this.m.block(id).under = Array.isArray(this.index) ? this.index[i] : this.index ? String(i) : undefined
    })
  }

  get length() {
    return this.s.order!.length
  }

  /** Block id at index i (to point at it or mark it). */
  at(i: number) {
    const id = this.s.order![i]
    if (!id) throw new Error(`${this.s.id}[${i}] is empty`)
    return id
  }

  get(i: number) {
    return this.m.block(this.at(i)).fields[0].value
  }

  num(i: number) {
    return Number(this.get(i))
  }

  set(i: number, v: string | number) {
    const id = this.s.order![i]
    if (id) this.m.block(id).fields[0].value = str(v)
    else {
      this.s.order![i] = this.make(v)
      this.relabel()
    }
    return this
  }

  /** The two values trade places (they travel on arcs). */
  swap(i: number, j: number) {
    const o = this.s.order!
    ;[o[i], o[j]] = [o[j], o[i]]
    this.relabel()
    return this
  }

  /** Move the value at i to index j, shifting the ones between (insertion sort). */
  move(i: number, j: number) {
    const o = this.s.order!
    const [x] = o.splice(i, 1)
    o.splice(j, 0, x)
    this.relabel()
    return this
  }

  mark(range: number | number[], tone: Tone | null) {
    for (const i of [range].flat()) if (this.s.order![i]) this.m.mark(this.s.order![i]!, tone)
    return this
  }

  values() {
    return this.s.order!.map((id) => (id ? this.m.block(id).fields[0].value : null))
  }
}

/* ------------------------------------------------------------------- scope */

export class ScopeApi {
  readonly m: Motion
  readonly s: Structure
  constructor(m: Motion, s: Structure) {
    this.m = m
    this.s = s
  }

  /** Block id of a variable's box. */
  id(name: string) {
    return `${this.s.id}/${name}`
  }

  /** Make or change a variable; a change keeps its old value under the box until `settle()`. */
  set(name: string, v: string | number) {
    const id = this.id(name)
    const next = str(v)
    if (!this.s.order!.includes(id)) {
      this.s.order!.push(id)
      this.m.addBlock({ id, of: this.s.id, shape: 'cell', caption: name, fields: [{ key: 'v', value: next }], tone: 'active' })
      return this
    }
    const b = this.m.block(id)
    if (b.fields[0].value !== next) {
      b.under = `was ${b.fields[0].value}`
      b.fields[0].value = next
      b.tone = 'active'
    }
    return this
  }

  /** A variable read on this step (lit, not changed). */
  read(name: string) {
    if (this.s.order!.includes(this.id(name))) this.m.mark(this.id(name), 'focus')
    return this
  }

  /** Drop a variable (it went out of scope). */
  drop(name: string) {
    const id = this.id(name)
    this.s.order = this.s.order!.filter((x) => x !== id)
    this.m.removeBlock(id)
    return this
  }

  /** After a step: old values fade and every box goes back to rest. */
  settle() {
    for (const id of this.s.order!) {
      if (!id) continue
      const b = this.m.block(id)
      b.under = undefined
      b.tone = 'base'
    }
    return this
  }

  value(name: string) {
    return this.m.block(this.id(name)).fields[0].value
  }
}

/* -------------------------------------------------------------------- tree */

export class TreeApi {
  readonly m: Motion
  readonly s: Structure
  constructor(m: Motion, s: Structure) {
    this.m = m
    this.s = s
  }

  node(value: string | number, id?: string) {
    const bid = id ?? this.m.uid('t')
    this.m.addBlock({ id: bid, of: this.s.id, shape: 'circle', fields: [{ key: 'v', value: str(value) }] })
    this.s.children![bid] = [null, null]
    return bid
  }

  setRoot(id: string | null) {
    this.s.root = id
    return this
  }

  get root() {
    return this.s.root ?? null
  }

  /** side 0 = left, 1 = right (or any index for a general tree). */
  attach(parent: string, child: string | null, side: number) {
    const kids = this.s.children![parent]
    while (kids.length <= side) kids.push(null)
    kids[side] = child
    return this
  }

  kids(id: string) {
    return this.s.children![id] ?? []
  }

  left(id: string) {
    return this.kids(id)[0] ?? null
  }

  right(id: string) {
    return this.kids(id)[1] ?? null
  }

  value(id: string) {
    return Number(this.m.block(id).fields[0].value)
  }

  setValue(id: string, v: string | number) {
    this.m.block(id).fields[0].value = str(v)
    return this
  }

  remove(id: string) {
    for (const k of Object.keys(this.s.children!)) this.s.children![k] = this.s.children![k].map((c) => (c === id ? null : c))
    delete this.s.children![id]
    if (this.s.root === id) this.s.root = null
    this.m.removeBlock(id)
    return this
  }

  /** Build a BST by inserting values in order (no steps). */
  bst(values: number[]) {
    for (const v of values) {
      const id = this.node(v)
      if (!this.s.root) {
        this.setRoot(id)
        continue
      }
      let at = this.s.root
      for (;;) {
        const side = v < this.value(at) ? 0 : 1
        const next = this.kids(at)[side]
        if (!next) {
          this.attach(at, id, side)
          break
        }
        at = next
      }
    }
    return this
  }
}

/* ------------------------------------------------------------------- graph */

export class GraphApi {
  readonly m: Motion
  readonly s: Structure
  readonly directed: boolean
  constructor(m: Motion, s: Structure, directed: boolean) {
    this.m = m
    this.s = s
    this.directed = directed
  }

  node(name: string, at: [number, number]) {
    this.m.addBlock({ id: name, of: this.s.id, shape: 'circle', fields: [{ key: 'v', value: name }] })
    this.s.at![name] = at
    return name
  }

  edgeId(a: string, b: string) {
    return this.directed || a < b ? `${this.s.id}:${a}>${b}` : `${this.s.id}:${b}>${a}`
  }

  edge(a: string, b: string, w?: string | number) {
    this.m.link(this.edgeId(a, b), a, b, { directed: this.directed, label: w === undefined ? undefined : String(w) })
    return this
  }

  markEdge(a: string, b: string, tone: Tone | null) {
    const l = this.m.links[this.edgeId(a, b)]
    if (l) l.tone = tone ?? 'base'
    return this
  }

  /** Neighbours of a node in edge order. */
  adj(a: string) {
    const out: string[] = []
    for (const l of Object.values(this.m.links)) {
      if (!l.id.startsWith(`${this.s.id}:`)) continue
      if (l.from === a) out.push(l.to)
      else if (!this.directed && l.to === a) out.push(l.from)
    }
    return out.sort()
  }

  weight(a: string, b: string) {
    return Number(this.m.links[this.edgeId(a, b)]?.label ?? 1)
  }

  setLabel(id: string, under: string | undefined) {
    this.m.block(id).under = under
    return this
  }

  /** State machines: mark accepting states (double ring). */
  accept(...ids: string[]) {
    for (const id of ids) this.m.block(id).ring = true
    return this
  }

  /** State machines: the start state gets an arrow from nowhere. */
  startAt(id: string) {
    this.s.start = id
    return this
  }
}

/* ---------------------------------------------------------- stack and queue */

export class StackApi {
  readonly m: Motion
  readonly s: Structure
  constructor(m: Motion, s: Structure) {
    this.m = m
    this.s = s
  }

  push(v: string | number) {
    const id = this.m.uid(`${this.s.id}_`)
    this.m.addBlock({ id, of: this.s.id, shape: 'cell', fields: [{ key: 'v', value: str(v) }] })
    this.s.order!.push(id)
    return id
  }

  pop() {
    const id = this.s.order!.pop()
    if (!id) throw new Error('Stack is empty')
    const v = this.m.block(id).fields[0].value
    this.m.removeBlock(id)
    return v
  }

  get top() {
    return this.s.order![this.s.order!.length - 1] ?? null
  }

  get size() {
    return this.s.order!.length
  }
}

export class QueueApi {
  readonly m: Motion
  readonly s: Structure
  constructor(m: Motion, s: Structure) {
    this.m = m
    this.s = s
  }

  enqueue(v: string | number) {
    const id = this.m.uid(`${this.s.id}_`)
    this.m.addBlock({ id, of: this.s.id, shape: 'cell', fields: [{ key: 'v', value: str(v) }] })
    this.s.order!.push(id)
    return id
  }

  dequeue() {
    const id = this.s.order!.shift()
    if (!id) throw new Error('Queue is empty')
    const v = this.m.block(id).fields[0].value
    this.m.removeBlock(id)
    return v
  }

  get front() {
    return this.s.order![0] ?? null
  }

  get size() {
    return this.s.order!.length
  }
}

/* -------------------------------------------------------------- hash table */

export class HashApi {
  readonly m: Motion
  readonly s: Structure
  readonly buckets: number
  constructor(m: Motion, s: Structure, buckets: number) {
    this.m = m
    this.s = s
    this.buckets = buckets
    for (let i = 0; i < buckets; i++) {
      const id = `${s.id}#${i}`
      m.addBlock({ id, of: s.id, shape: 'cell', under: String(i), fields: [{ key: 'head', value: null, ref: true }] })
      s.order!.push(id)
    }
  }

  bucket(i: number) {
    return this.s.order![i]!
  }

  /** Insert at the head of the bucket's chain. Returns the new record. */
  insert(key: string | number, bucket: number) {
    const id = this.m.uid('k')
    const b = this.m.block(this.bucket(bucket))
    this.m.addBlock({
      id,
      of: this.s.id,
      shape: 'record',
      fields: [
        { key: 'data', label: 'key', value: str(key) },
        { key: 'next', label: 'next', value: b.fields[0].value, ref: true },
      ],
    })
    b.fields[0].value = id
    return id
  }

  chain(bucket: number) {
    const out: string[] = []
    let at = this.m.block(this.bucket(bucket)).fields[0].value as string | null
    while (at && !out.includes(at)) {
      out.push(at)
      at = this.m.block(at).fields[1].value as string | null
    }
    return out
  }
}

/* ------------------------------------------------------------------- table */

export class TableApi {
  readonly m: Motion
  readonly s: Structure
  constructor(m: Motion, s: Structure) {
    this.m = m
    this.s = s
  }

  cell(row: string, col: string | number) {
    const c = typeof col === 'number' ? this.s.columns![col] : col
    return `${this.s.id}:${row}:${c}`
  }

  /** Add a row at the end (or at `at`). Returns its row id. */
  add(values: (string | number)[], at?: number, id?: string) {
    const row = id ?? this.m.uid('r')
    this.s.columns!.forEach((c, k) =>
      this.m.addBlock({ id: this.cell(row, c), of: this.s.id, shape: 'cell', group: `col${k}`, fields: [{ key: 'v', value: str(values[k] ?? '') }] }),
    )
    if (at === undefined) this.s.rows!.push(row)
    else this.s.rows!.splice(at, 0, row)
    return row
  }

  remove(row: string) {
    for (const c of this.s.columns!) this.m.removeBlock(this.cell(row, c))
    this.s.rows = this.s.rows!.filter((r) => r !== row)
    return this
  }

  get(row: string, col: string | number) {
    return this.m.block(this.cell(row, col)).fields[0].value
  }

  set(row: string, col: string | number, v: string | number) {
    this.m.block(this.cell(row, col)).fields[0].value = str(v)
    return this
  }

  /** Colour a whole row (or one cell when `col` is given). */
  mark(row: string, tone: Tone | null, col?: string | number) {
    const cols = col === undefined ? this.s.columns! : [typeof col === 'number' ? this.s.columns![col] : col]
    for (const c of cols) this.m.mark(this.cell(row, c), tone)
    return this
  }

  /** Reorder rows (the rows glide to their new places). */
  order(rows: string[]) {
    this.s.rows = rows.slice()
    return this
  }

  ids() {
    return this.s.rows!.slice()
  }

  row(row: string) {
    return this.s.columns!.map((c) => this.get(row, c))
  }
}

/* -------------------------------------------------------------------- grid */

export class GridApi {
  readonly m: Motion
  readonly s: Structure
  constructor(m: Motion, s: Structure) {
    this.m = m
    this.s = s
  }

  make(r: number, c: number, v: string | number | null) {
    const id = `${this.s.id}:${r}:${c}`
    this.m.addBlock({ id, of: this.s.id, shape: 'cell', fields: [{ key: 'v', value: str(v) }] })
    return id
  }

  at(r: number, c: number) {
    return `${this.s.id}:${r}:${c}`
  }

  get(r: number, c: number) {
    return this.m.block(this.at(r, c)).fields[0].value
  }

  set(r: number, c: number, v: string | number | null) {
    this.m.block(this.at(r, c)).fields[0].value = str(v)
    return this
  }

  mark(r: number, c: number, tone: Tone | null) {
    this.m.mark(this.at(r, c), tone)
    return this
  }

  /** Paint the cell with a pixel's own colour ("#rrggbb"), or clear it (null): a picture kept as numbers. */
  paint(r: number, c: number, colour: string | null) {
    const b = this.m.block(this.at(r, c))
    if (colour === null) delete b.paint
    else if (/^#[0-9a-f]{6}$/i.test(colour)) b.paint = colour.toLowerCase()
    else throw new Error(`paint: "${colour}" is not a colour written #rrggbb`)
    return this
  }

  /** A small mark in the cell's corner (a DP direction ↖ ↑ ←, a K-map minterm number). */
  corner(r: number, c: number, text: string | null) {
    const b = this.m.block(this.at(r, c))
    b.fields = b.fields.filter((f) => f.key !== 'corner')
    if (text !== null) b.fields.push({ key: 'corner', value: text })
    return this
  }

  /** Shade a rectangle of cells (inclusive). */
  region(id: string, r0: number, c0: number, r1: number, c1: number, tone: Tone = 'active', label?: string) {
    this.unregion(id)
    this.s.regions!.push({ id, r0, c0, r1, c1, tone, label } as Region)
    return this
  }

  unregion(id: string) {
    this.s.regions = this.s.regions!.filter((g) => g.id !== id)
    return this
  }

  /** An arrow from one cell to another (a DP dependency). */
  arrow(id: string, from: [number, number], to: [number, number], tone: Tone = 'active') {
    this.m.link(id, this.at(...from), this.at(...to), { tone })
    return this
  }

  get rows() {
    return this.s.cells!.length
  }

  get cols() {
    return this.s.cells![0]?.length ?? 0
  }
}

/* ---------------------------------------------------------------- timeline */

export class TimelineApi {
  readonly m: Motion
  readonly s: Structure
  constructor(m: Motion, s: Structure) {
    this.m = m
    this.s = s
  }

  /** A bar from `start` to `end` on a lane. Returns its id. */
  bar(label: string, start: number, end: number, o: { lane?: number; id?: string; tone?: Tone } = {}) {
    const id = o.id ?? this.m.uid(`${this.s.id}_`)
    this.m.addBlock({ id, of: this.s.id, shape: 'bar', tone: o.tone, fields: [{ key: 'v', value: label }] })
    this.s.spans![id] = { lane: o.lane ?? 0, start, end }
    return id
  }

  /** Stretch a bar (a running slice that grows). */
  extend(id: string, end: number) {
    this.s.spans![id].end = end
    return this
  }

  clock(t: number | null) {
    this.s.now = t
    return this
  }
}

/* ----------------------------------------------------------------- circuit */

export class CircuitApi {
  readonly m: Motion
  readonly s: Structure
  constructor(m: Motion, s: Structure) {
    this.m = m
    this.s = s
  }

  /** An input switch (shows 0 or 1). */
  input(name: string, at: [number, number], v: 0 | 1 = 0) {
    this.m.addBlock({ id: name, of: this.s.id, shape: 'cell', group: 'io', caption: name, fields: [{ key: 'v', value: v }], tone: v ? 'active' : 'base' })
    this.s.at![name] = at
    return name
  }

  /** An output lamp. */
  output(name: string, at: [number, number]) {
    this.m.addBlock({ id: name, of: this.s.id, shape: 'cell', group: 'io', caption: name, fields: [{ key: 'v', value: '?' }] })
    this.s.at![name] = at
    return name
  }

  gate(id: string, kind: GateKind, at: [number, number], pins = kind === 'not' || kind === 'buf' ? 1 : 2) {
    this.m.addBlock({ id, of: this.s.id, shape: 'gate', gate: kind, pins, group: 'gate', fields: [{ key: 'v', value: kind.toUpperCase() }] })
    this.s.at![id] = at
    return id
  }

  /** A wire from a block's output to a gate's input pin (or an output lamp). */
  wire(from: string, to: string, pin = 0) {
    const id = `${this.s.id}:${from}>${to}:${pin}`
    this.m.links[id] = { id, from, to, directed: false, tone: 'base', toPin: pin, flow: true }
    return id
  }

  set(name: string, v: 0 | 1) {
    const b = this.m.block(name)
    b.fields[0].value = v
    b.tone = v ? 'active' : 'base'
    return this
  }

  /** Work out every gate and output from the inputs, colour the wires that carry 1. Returns output values. */
  evaluate(): Record<string, number> {
    const val: Record<string, number> = {}
    const links = Object.values(this.m.links).filter((l) => l.id.startsWith(`${this.s.id}:`))
    const ins = (id: string) => links.filter((l) => l.to === id).sort((a, b) => (a.toPin ?? 0) - (b.toPin ?? 0))
    const get = (id: string, seen = new Set<string>()): number => {
      if (val[id] !== undefined) return val[id]
      if (seen.has(id)) return 0
      seen.add(id)
      const b = this.m.block(id)
      let v: number
      if (b.shape === 'gate') {
        const xs = ins(id).map((l) => get(l.from, seen))
        const and = xs.every(Boolean)
        const or = xs.some(Boolean)
        const xor = xs.filter(Boolean).length % 2 === 1
        v = { and, or, xor, nand: !and, nor: !or, xnor: !xor, not: !xs[0], buf: !!xs[0] }[b.gate ?? 'buf'] ? 1 : 0
      } else {
        const src = ins(id)[0]
        v = src ? get(src.from, seen) : Number(b.fields[0].value) ? 1 : 0
      }
      val[id] = v
      return v
    }
    const out: Record<string, number> = {}
    for (const id of Object.keys(this.s.at!)) {
      const b = this.m.block(id)
      const v = get(id)
      if (b.shape === 'gate') b.tone = v ? 'active' : 'base'
      else if (ins(id).length) {
        b.fields[0].value = v
        b.tone = v ? 'done' : 'base'
        out[id] = v
      }
    }
    for (const l of links) l.tone = val[l.from] ? 'active' : 'base'
    return out
  }
}

/* -------------------------------------------------------------------- wire */

export interface WireMessage {
  /** The words on the chip ("POST /orders", "303 See Other"). */
  text: string
  /** Colour by meaning: requests stay neutral, responses take their outcome (VISUALS.md §2). */
  tone?: Tone
  /** It never arrived: the arrow stops halfway with a cross. */
  lost?: boolean
  /** It arrived and was refused: the arrow stops at the receiver with a cross; say why in `text` ("Blocked: CORS"). */
  blocked?: boolean
  id?: string
}

export class WireApi {
  readonly m: Motion
  readonly s: Structure
  constructor(m: Motion, s: Structure) {
    this.m = m
    this.s = s
  }

  /** Send a message from one actor to another on the next row. Returns its id (the chip's id is `${id}:chip`). */
  send(from: string, to: string, msg: WireMessage) {
    for (const a of [from, to]) if (!this.s.actors!.includes(a)) throw new Error(`Wire "${this.s.id}" has no actor "${a}"`)
    const id = msg.id ?? this.m.uid(`${this.s.id}_m`)
    const row = this.s.messages!.length
    const tone = msg.tone ?? (msg.blocked ? 'error' : 'base')
    const chip = `${id}:chip`
    this.m.addBlock({ id: chip, of: this.s.id, shape: 'cell', group: 'chip', tone, fields: [{ key: 'v', value: msg.text }] })
    this.s.messages!.push({ id, from, to, t0: row, t1: row, tone, chip, lost: msg.lost, blocked: msg.blocked })
    return id
  }

  /** Recolour a message (the current one is 'active'; settle it back to its outcome after). */
  mark(id: string, tone: Tone) {
    const msg = this.s.messages!.find((x) => x.id === id)
    if (!msg) throw new Error(`No message "${id}"`)
    msg.tone = tone
    if (msg.chip) this.m.block(msg.chip).tone = tone
    return this
  }

  /** The ids of the messages so far, in order. */
  ids() {
    return this.s.messages!.map((x) => x.id)
  }
}

/* ---------------------------------------------------------------- pipeline */

export class PipelineApi {
  readonly m: Motion
  readonly s: Structure
  constructor(m: Motion, s: Structure) {
    this.m = m
    this.s = s
  }

  /** The id of the i-th stage. */
  stage(i: number) {
    const id = this.s.order![i]
    if (!id) throw new Error(`Pipeline "${this.s.id}" has no stage ${i}`)
    return id
  }

  /** A request arrives and waits in line. Returns its token id. */
  arrive(text: string, o: { id?: string; tone?: Tone } = {}) {
    const id = o.id ?? this.m.uid(`${this.s.id}_r`)
    this.m.addBlock({ id, of: this.s.id, shape: 'cell', group: 'token', tone: o.tone ?? 'base', fields: [{ key: 'v', value: text }] })
    this.s.place![id] = '@wait'
    return id
  }

  /** Move a request to a stage (by index or id); the stage it is at shows as busy. */
  at(token: string, stage: number | string, tone: Tone = 'active') {
    if (!(token in this.s.place!)) throw new Error(`No request "${token}" in "${this.s.id}"`)
    const id = typeof stage === 'number' ? this.stage(stage) : stage
    if (!id || !this.s.order!.includes(id)) throw new Error(`No stage "${id}" in "${this.s.id}"`)
    this.s.place![token] = id
    this.m.block(token).tone = tone
    this.busy()
    return this
  }

  /** The request is answered: it leaves the stages, coloured by its outcome. */
  answer(token: string, tone: Tone = 'done') {
    if (!(token in this.s.place!)) throw new Error(`No request "${token}" in "${this.s.id}"`)
    this.s.place![token] = '@out'
    this.m.block(token).tone = tone
    this.busy()
    return this
  }

  /** The request is gone from the picture (its lane can be used again). */
  drop(token: string) {
    delete this.s.place![token]
    this.m.removeBlock(token)
    this.busy()
    return this
  }

  /** Set a stage's look directly (a failed database, a refusing guard). */
  mark(stage: number | string, tone: Tone) {
    this.m.block(typeof stage === 'number' ? this.stage(stage) : stage).tone = tone
    return this
  }

  /** Stages with a request in them are busy (the accent); the others rest, unless marked warn or error. */
  private busy() {
    const at = new Set(Object.values(this.s.place!))
    for (const id of this.s.order!) {
      if (!id) continue
      const b = this.m.block(id)
      if (b.tone === 'warn' || b.tone === 'error') continue
      b.tone = at.has(id) ? 'active' : 'base'
    }
  }
}

/* ------------------------------------------------------------------ system */

export class SystemApi {
  readonly m: Motion
  readonly s: Structure
  constructor(m: Motion, s: Structure) {
    this.m = m
    this.s = s
  }

  /** A machine at grid position `at` (columns, rows). Returns its id. */
  part(id: string, kind: PartKind, name: string, at: [number, number], load: PartLoad = 'idle') {
    this.m.addBlock({ id, of: this.s.id, shape: 'part', group: 'part', part: kind, load, fields: [{ key: 'v', value: name }] })
    this.s.at![id] = at
    return id
  }

  /** Change a part's state. */
  load(id: string, load: PartLoad) {
    this.m.block(id).load = load
    return this
  }

  /** A connection between two parts (a cable, a call). */
  connect(a: string, b: string, o: { label?: string; directed?: boolean; dashed?: boolean } = {}) {
    this.m.link(`${this.s.id}:${a}>${b}`, a, b, { directed: o.directed ?? true, label: o.label })
    if (o.dashed) this.m.links[`${this.s.id}:${a}>${b}`].dashed = true
    return this
  }

  /** Light a connection while traffic flows on it (null puts it back). */
  flow(a: string, b: string, tone: Tone | null = 'active') {
    const l = this.m.links[`${this.s.id}:${a}>${b}`]
    if (l) l.tone = tone ?? 'base'
    return this
  }

  /**
   * Traffic moving along a connection, drawn as dots travelling from `a` to
   * `b` whose density is the rate (1 light, 2 steady, 3 heavy); 0 stops it.
   * The connection takes `tone` while it carries traffic ('error' where the
   * receiver turns requests away).
   */
  traffic(a: string, b: string, rate: 0 | 1 | 2 | 3, tone: Tone = 'active') {
    const l = this.m.links[`${this.s.id}:${a}>${b}`]
    if (!l) throw new Error(`System "${this.s.id}" has no connection ${a} > ${b}`)
    if (rate) {
      l.traffic = rate
      l.tone = tone
    } else {
      delete l.traffic
      l.tone = 'base'
    }
    return this
  }
}

/* ----------------------------------------------------------------- filemap */

export class FilemapApi {
  readonly m: Motion
  readonly s: Structure
  constructor(m: Motion, s: Structure) {
    this.m = m
    this.s = s
  }

  /** Add a file to a layer's band (after the files already there). Returns its block id. */
  file(path: string, layer: string, o: { id?: string } = {}) {
    if (!this.s.layers!.some((l) => l.id === layer)) throw new Error(`Project map "${this.s.id}" has no layer "${layer}"`)
    const id = o.id ?? this.m.uid(`${this.s.id}_f`)
    this.m.addBlock({ id, of: this.s.id, shape: 'cell', group: 'file', fields: [{ key: 'v', value: path }] })
    this.s.order!.push(id)
    this.s.place![id] = layer
    return id
  }

  /** The import from one file to another, as a quiet line. Returns the link id. */
  imports(from: string, to: string) {
    const id = `${this.s.id}:${from}>${to}`
    if (!this.m.links[id]) this.m.link(id, from, to, { directed: true, tone: 'muted' })
    return id
  }

  /** A call crossing from one file to another on the live path: the line (made if there was no import) in `tone`, with its hop number. */
  hop(from: string, to: string, n: number, tone: Tone = 'active') {
    const id = this.imports(from, to)
    const l = this.m.links[id]
    l.tone = tone
    l.label = String(n)
    return id
  }

  /** Every line back to quiet, without numbers, and every file to its resting colour. */
  rest() {
    for (const l of Object.values(this.m.links)) {
      if (!l.id.startsWith(`${this.s.id}:`)) continue
      l.tone = 'muted'
      delete l.label
    }
    for (const id of this.s.order!) if (id) this.m.block(id).tone = 'base'
    return this
  }
}

/* ----------------------------------------------------------------- classes */

/** A row of a card: a field ('f') or a method ('m'), its words, its tone. */
export interface CardRowSpec {
  key: string
  section: 'f' | 'm'
  text: string
  tone?: Tone
}

export class ClassesApi {
  readonly m: Motion
  readonly s: Structure
  constructor(m: Motion, s: Structure) {
    this.m = m
    this.s = s
  }

  /** A card (a class, an interface, an object) at grid position `at` (columns, rows). `kind` is the small line over its name («interface», «abstract»). Returns its id. */
  card(id: string, name: string, rows: CardRowSpec[], at: [number, number], o: { kind?: string; group?: 'class' | 'object'; tone?: Tone } = {}) {
    const fields: Block['fields'] = [{ key: 'name', value: name }]
    if (o.kind) fields.push({ key: 'kind', value: o.kind })
    for (const r of rows) fields.push({ key: `${r.section}:${r.key}`, value: r.text, ...(r.tone ? { tone: r.tone } : {}) })
    this.m.addBlock({ id, of: this.s.id, shape: 'card', group: o.group ?? 'class', fields, ...(o.tone ? { tone: o.tone } : {}) })
    this.s.at![id] = at
    return id
  }

  /** Change a row's words and/or tone (a field's value changing, a method running). */
  row(id: string, section: 'f' | 'm', key: string, change: { text?: string; tone?: Tone | null }) {
    const b = this.m.block(id)
    const k = `${section}:${key}`
    let f = b.fields.find((x) => x.key === k)
    if (!f) {
      f = { key: k, value: change.text ?? '' }
      // a new field goes after the other fields, before the methods
      const at = section === 'f' ? b.fields.findIndex((x) => x.key.startsWith('m:')) : -1
      if (at >= 0) b.fields.splice(at, 0, f)
      else b.fields.push(f)
    }
    if (change.text !== undefined) f.value = change.text
    if (change.tone === null) delete f.tone
    else if (change.tone) f.tone = change.tone
    return this
  }

  /** Every row of every card back to no tone. */
  rest() {
    for (const b of Object.values(this.m.blocks)) if (b.of === this.s.id) for (const f of b.fields) delete f.tone
    return this
  }

  /**
   * A relation between two cards, drawn as UML draws it: extends (a solid line
   * to a hollow triangle), implements (dashed, to a hollow triangle), has (a
   * hollow diamond at the whole, an arrow to the part; `label` names the field,
   * "*" for many), uses (dashed, to an arrow). Returns the link id.
   */
  relate(from: string, to: string, kind: 'extends' | 'implements' | 'has' | 'uses', o: { label?: string; tone?: Tone } = {}) {
    const id = `${this.s.id}:${kind}:${from}>${to}`
    this.m.link(id, from, to, { directed: true, label: o.label, tone: o.tone ?? 'muted' })
    const l = this.m.links[id]
    if (kind === 'extends' || kind === 'implements') l.ends = { head: 'triangle' }
    if (kind === 'has') l.ends = { tail: 'diamond' }
    if (kind === 'implements' || kind === 'uses') l.dashed = true
    return id
  }

  /** An object of a class: a dotted line from the object's card to its class's. */
  instance(obj: string, cls: string) {
    const id = `${this.s.id}:of:${obj}>${cls}`
    this.m.link(id, obj, cls, { directed: false, tone: 'muted' })
    this.m.links[id].dashed = true
    return id
  }

  /** A call travelling from one card to another (a message), with its words and number; `null` removes it. */
  call(from: string, to: string, label: string | null, tone: Tone = 'active') {
    const id = `${this.s.id}:call:${from}>${to}`
    if (label === null) {
      delete this.m.links[id]
      return id
    }
    if (!this.m.links[id]) this.m.link(id, from, to, { directed: true, tone, label })
    else Object.assign(this.m.links[id], { tone, label })
    return id
  }

  /** A relation link's tone (a change request lighting what it touches). */
  tone(linkId: string, tone: Tone) {
    const l = this.m.links[linkId]
    if (l) l.tone = tone
    return this
  }
}

/** Basic blocks and the arrows between them. Blocks and lines are named by the words the author uses ("B1"), never by box ids. */
export class FlowApi {
  readonly m: Motion
  readonly s: Structure
  constructor(m: Motion, s: Structure) {
    this.m = m
    this.s = s
  }

  /** The box of a block (to mark it or point at it). */
  id(name: string) {
    return `${this.s.id}:${name}`
  }

  /** A block with its lines, at [column, row]; half columns are fine. */
  block(name: string, lines: string[], at: [number, number]) {
    const id = this.id(name)
    this.m.addBlock({ id, of: this.s.id, shape: 'card', group: 'block', fields: [{ key: 'name', value: name }, ...lines.map((t, i) => ({ key: `f:${i}`, value: t }))] })
    if (!this.s.order!.includes(id)) this.s.order!.push(id)
    this.s.at![id] = at
    return id
  }

  /** Keep the place of a block that comes later in the run. */
  reserve(name: string, at: [number, number]) {
    this.s.order!.push(this.id(name))
    this.s.at![this.id(name)] = at
    return this
  }

  /** Draw an arrow (it must be among the graph's edges), with its words ("yes") and tone. `second`: the second of two between the same blocks. */
  edge(a: string, b: string, { second, ...o }: { label?: string; tone?: Tone; second?: boolean } = {}) {
    const id = `${this.id(a)}>${b}${second ? '#2' : ''}`
    if (!this.s.flow!.some((e) => e[2] === id)) throw new Error(`The flow graph has no arrow ${a} → ${b}`)
    this.m.link(id, this.id(a), this.id(b), o)
    return id
  }

  /** An arrow's tone; null puts it back. */
  markEdge(a: string, b: string, tone: Tone | null) {
    const l = this.m.links[`${this.id(a)}>${b}`]
    if (l) l.tone = tone ?? 'base'
    return this
  }

  /** One line of a block: new words, a tone, or both. */
  line(name: string, i: number, change: { text?: string; tone?: Tone | null }) {
    const f = this.m.block(this.id(name)).fields.find((x) => x.key === `f:${i}`)!
    if (change.text !== undefined) f.value = change.text
    if (change.tone === null) delete f.tone
    else if (change.tone) f.tone = change.tone
    return this
  }

  /** The words over a block's name (its IN set) and under its lines (its OUT set). */
  sets(name: string, sets: { over?: string; under?: string; tone?: Tone | null }) {
    const b = this.m.block(this.id(name))
    if (sets.over !== undefined) {
      const k = b.fields.find((x) => x.key === 'kind')
      if (k) k.value = sets.over
      else b.fields.push({ key: 'kind', value: sets.over })
    }
    if (sets.under !== undefined) {
      const u = b.fields.find((x) => x.key === 'm:under')
      if (u) u.value = sets.under
      else b.fields.push({ key: 'm:under', value: sets.under })
    }
    const u = b.fields.find((x) => x.key === 'm:under')
    if (u && sets.tone === null) delete u.tone
    else if (u && sets.tone) u.tone = sets.tone
    return this
  }

  /** Every block, line and arrow back to rest. */
  rest() {
    for (const b of Object.values(this.m.blocks))
      if (b.of === this.s.id) {
        b.tone = 'base'
        for (const f of b.fields) delete f.tone
      }
    for (const [, , id] of this.s.flow!) if (this.m.links[id]) this.m.links[id].tone = 'base'
    return this
  }
}

/** A program's lines, each a box of its own. */
export class ListingApi {
  readonly m: Motion
  readonly s: Structure
  constructor(m: Motion, s: Structure) {
    this.m = m
    this.s = s
  }

  /** A new line at the end, or in front of place `at`. Returns its id. */
  add(text: string, at?: number) {
    const id = this.m.uid(`${this.s.id}-l`)
    this.m.addBlock({ id, of: this.s.id, shape: 'card', group: 'line', fields: [{ key: 'f:0', value: text }] })
    this.s.order!.splice(at ?? this.s.order!.length, 0, id)
    return id
  }

  /** The id of the i-th line shown now. */
  at(i: number) {
    const id = this.s.order![i]
    if (!id) throw new Error(`${this.s.id} has no line ${i}`)
    return id
  }

  text(id: string) {
    return String(this.m.block(id).fields[0].value)
  }

  set(id: string, text: string) {
    this.m.block(id).fields[0].value = text
    return this
  }

  /** The line leaves the program. */
  remove(id: string) {
    this.s.order = this.s.order!.filter((x) => x !== id)
    delete this.s.beside![id]
    this.m.removeBlock(id)
    return this
  }

  /** The line goes to place `to` of the program without it. */
  move(id: string, to: number) {
    const rest = this.s.order!.filter((x) => x !== id)
    rest.splice(to, 0, id)
    this.s.order = rest
    return this
  }

  /** A few words beside a line; null takes them away. */
  beside(id: string, text: string | null, tone?: Tone) {
    if (text === null) delete this.s.beside![id]
    else this.s.beside![id] = tone ? { text, tone } : { text }
    return this
  }

  /** Cut the code in front of a line; the group that starts there gets this name. */
  cut(id: string, name: string) {
    this.s.cuts!.push({ before: id, name })
    return this
  }
}

/* ------------------------------------------------------- space and time, ring */

export class SpaceApi {
  readonly m: Motion
  readonly s: Structure
  constructor(m: Motion, s: Structure) {
    this.m = m
    this.s = s
  }

  private get d() {
    return this.s.space!
  }

  /**
   * A machine sends from time `at`, for `for` units of time (Tt). With no `to` the signal spreads both ways along the
   * whole cable. `delay` replaces the travel time worked out from the distance. `lost`: how far it gets, 0 to 1.
   */
  send(from: string, o: { at: number; for: number; to?: string; delay?: number; label?: string; tone?: Tone; lost?: number; id?: string }) {
    const id = o.id ?? this.m.uid(`${this.s.id}_s`)
    if (this.d.signals.some((g) => g.id === id || g.id.startsWith(`${id}~`))) throw new Error(`Signal "${id}" already exists`)
    const [first, last] = [this.d.places[0].name, this.d.places.at(-1)!.name]
    const ends = o.to ? [o.to] : [first, last].filter((x) => x !== from)
    const far = ends.reduce((a, b) => (travel(this.d, from, b) > travel(this.d, from, a) ? b : a))
    for (const to of ends) {
      placeAt(this.d, to)
      this.d.signals.push({ id: ends.length > 1 ? `${id}~${to}` : id, from, to, t0: o.at, tt: o.for, tp: o.delay ?? travel(this.d, from, to), tone: o.tone ?? 'base', label: to === far ? o.label : undefined, lost: o.lost })
    }
    return id
  }

  private of(id: string) {
    const g = this.d.signals.filter((x) => x.id === id || x.id.startsWith(`${id}~`))
    if (!g.length) throw new Error(`No signal "${id}"`)
    return g
  }

  /** When a place hears a signal: [first bit, last bit]. */
  heard(id: string, place: string): [number, number] {
    for (const g of this.of(id)) {
      const h = heard(this.d, g, place)
      if (h) return h
    }
    throw new Error(`"${place}" never hears "${id}"`)
  }

  /** The sender stops at time `t` (it noticed a collision). */
  stop(id: string, t: number) {
    for (const g of this.of(id)) g.tt = Math.max(0, Math.min(g.tt, t - g.t0))
    return this
  }

  /** Colour signals, spans, moments or dots by state. */
  tone(ids: string | string[], tone: Tone) {
    for (const id of [ids].flat()) for (const x of [...this.d.signals, ...this.d.spans, ...this.d.moments, ...this.d.dots]) if (x.id === id || x.id.startsWith(`${id}~`)) x.tone = tone
    return this
  }

  /** Move the clock: what happens later is not drawn yet. null shows everything. */
  clock(t: number | null) {
    this.d.now = t
    return this
  }

  /** Measure a length of time beside a place. */
  span(place: string, t0: number, t1: number, label: string, o: { id?: string; tone?: Tone; side?: 'left' | 'right' } = {}) {
    placeAt(this.d, place)
    const id = o.id ?? this.m.uid(`${this.s.id}_d`)
    this.d.spans.push({ id, place, t0, t1, label, tone: o.tone ?? 'base', side: o.side })
    return id
  }

  /** Mark a moment across the picture. Its label is the time itself when left out. */
  moment(t: number, label?: string, o: { id?: string; tone?: Tone } = {}) {
    const id = o.id ?? this.m.uid(`${this.s.id}_t`)
    this.d.moments.push({ id, t, label, tone: o.tone ?? 'base' })
    return id
  }

  /** Mark a point: something happens at this place and time. */
  dot(place: string, t: number, tone: Tone = 'active', id = this.m.uid(`${this.s.id}_p`)) {
    placeAt(this.d, place)
    this.d.dots.push({ id, place, t, tone })
    return id
  }

  /** What a machine does from time `t` on, written beside it until its next state (a TCP state, a counter, cwnd). */
  state(place: string, t: number, text: string, id = this.m.uid(`${this.s.id}_w`)) {
    placeAt(this.d, place)
    this.d.states.push({ id, place, t, text })
    return id
  }

  /** Take signals, spans, moments, dots or states away; with no ids, all of them (a new run). */
  clear(ids?: string | string[]) {
    const out = ids === undefined ? null : [ids].flat()
    const keep = (x: { id: string }) => !!out && !out.some((id) => x.id === id || x.id.startsWith(`${id}~`))
    const d = this.d
    d.signals = d.signals.filter(keep)
    d.spans = d.spans.filter(keep)
    d.moments = d.moments.filter(keep)
    d.dots = d.dots.filter(keep)
    d.states = d.states.filter(keep)
    return this
  }

  /** The block of a machine's name (for `m.mark` and `m.point`). */
  place(name: string) {
    placeAt(this.d, name)
    return `${this.s.id}:${name}`
  }
}

export class RingApi {
  readonly m: Motion
  readonly s: Structure
  constructor(m: Motion, s: Structure) {
    this.m = m
    this.s = s
  }

  /** Where a station stands, in turns from the first one. */
  at(station: string) {
    const i = this.s.ring!.stations.indexOf(station)
    if (i < 0) throw new Error(`The ring has no station "${station}"`)
    return i / this.s.ring!.stations.length
  }

  /** The block of a station (for `m.mark` and `m.point`). */
  station(name: string) {
    this.at(name)
    return `${this.s.id}:${name}`
  }

  /** Put a signal on the cable: its head and its length in turns. Give a larger head later and it travels on. */
  arc(id: string, head: number, len: number, o: { label?: string; tone?: Tone } = {}) {
    const arcs = this.s.ring!.arcs
    const old = arcs.find((a) => a.id === id)
    if (old) Object.assign(old, { head, len }, o)
    else arcs.push({ id, head, len, tone: o.tone ?? 'base', label: o.label })
    return id
  }

  remove(id: string) {
    this.s.ring!.arcs = this.s.ring!.arcs.filter((a) => a.id !== id)
    return this
  }

  /** Text in the middle of the ring, a line each. */
  centre(...lines: string[]) {
    this.s.ring!.centre = lines
    return this
  }
}
