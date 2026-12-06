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
import type { Block, Field, Frame, InputSpec, Lesson, Link, Note, Pointer, Structure, Tone } from './model.ts'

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
      clone({
        structures: this.structures,
        blocks: this.blocks,
        links: this.links,
        pointers: this.pointers,
        vars: this.vars,
        note: { title, text, ...extra },
      }),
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

  array(id: string, values: (string | number | null)[], o: { title?: string; index?: boolean } = {}) {
    const s: Structure = { id, kind: 'array', title: o.title, order: [] }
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

  hash(id: string, buckets: number, o: { title?: string } = {}) {
    const s: Structure = { id, kind: 'hash', title: o.title, order: [], chains: [] }
    this.structures.push(s)
    return new HashApi(this, s, buckets)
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
  private index: boolean
  constructor(m: Motion, s: Structure, index: boolean) {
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
      if (id) this.m.block(id).under = this.index ? String(i) : undefined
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
