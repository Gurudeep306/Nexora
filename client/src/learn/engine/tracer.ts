import type {
  Arrow,
  ArrayState,
  Cell,
  FilesState,
  Frame,
  GraphEdge,
  GraphNode,
  GraphState,
  GridArrow,
  GridState,
  HashState,
  ListNode,
  ListState,
  LoopState,
  FramesState,
  FrameVar,
  MapState,
  MeterState,
  OutputState,
  QueueState,
  Range,
  Role,
  Scalar,
  StackState,
  StepAsk,
  Structure,
  TreeNode,
  TreeState,
  VarsState,
} from './types'

let uid = 0
const nextId = () => `c${++uid}`

/**
 * A live array the algorithm manipulates. Mutations keep cell identities, so
 * the renderer can animate a value travelling to its new index.
 */
export class TArray {
  cells: Cell[]
  roles: Record<number, Role> = {}
  pointers: Record<string, number> = {}
  ranges: Range[] = []
  arrows: Arrow[] = []
  capacity?: number
  id: string
  opts: { label?: string; capacity?: number; bars?: boolean; dense?: boolean; inline?: boolean; index?: boolean; address?: { base: number; size: number } }
  constructor(
    id: string,
    values: Scalar[],
    opts: { label?: string; capacity?: number; bars?: boolean; dense?: boolean; inline?: boolean; index?: boolean; address?: { base: number; size: number } } = {},
  ) {
    this.id = id
    this.opts = opts
    this.cells = values.map((v) => ({ id: nextId(), v }))
    this.capacity = opts.capacity
  }
  get length() {
    return this.cells.length
  }
  get(i: number) {
    return this.cells[i]?.v
  }
  set(i: number, v: Scalar) {
    if (i < this.cells.length) this.cells[i] = { ...this.cells[i], v }
    else this.cells[i] = { id: nextId(), v }
  }
  swap(i: number, j: number) {
    const t = this.cells[i]
    this.cells[i] = this.cells[j]
    this.cells[j] = t
  }
  insert(i: number, v: Scalar) {
    this.cells.splice(i, 0, { id: nextId(), v })
  }
  remove(i: number) {
    return this.cells.splice(i, 1)[0]
  }
  push(v: Scalar) {
    this.cells.push({ id: nextId(), v })
  }
  /** Copy the value *and identity* of cell j into slot i (a shift). */
  move(to: number, from: number) {
    this.cells[to] = this.cells[from]
    this.cells[from] = { id: nextId(), v: null }
  }
  role(i: number, r: Role | null) {
    if (r == null) delete this.roles[i]
    else this.roles[i] = r
    return this
  }
  /** Clears roles and arrows (pointers and ranges stay until changed). */
  clear() {
    this.roles = {}
    this.arrows = []
    return this
  }
  arrow(from: number, to: number, label?: string, role?: Role) {
    this.arrows.push({ from, to, label, role })
    return this
  }
  ptr(name: string, i: number | null) {
    if (i == null) delete this.pointers[name]
    else this.pointers[name] = i
    return this
  }
  range(rs: Range[]) {
    this.ranges = rs
    return this
  }
  values() {
    return this.cells.map((c) => c.v)
  }
  snap(): ArrayState {
    return {
      kind: 'array',
      id: this.id,
      label: this.opts.label,
      cells: this.cells.map((c) => ({ ...c })),
      capacity: this.capacity,
      roles: { ...this.roles },
      pointers: { ...this.pointers },
      ranges: this.ranges.map((r) => ({ ...r })),
      bars: this.opts.bars,
      dense: this.opts.dense,
      inline: this.opts.inline,
      ...(this.opts.index === false ? { index: false } : {}),
      address: this.opts.address,
      arrows: this.arrows.map((a) => ({ ...a })),
    }
  }
}

export class TMeter {
  value = 0
  role?: Role
  id: string
  label?: string
  marks: { label: string; value: number }[]
  constructor(id: string, label?: string, marks: { label: string; value: number }[] = []) {
    this.id = id
    this.label = label
    this.marks = marks
  }
  add(k = 1) {
    this.value += k
    return this
  }
  snap(): MeterState {
    return { kind: 'meter', id: this.id, label: this.label, value: this.value, marks: this.marks.map((m) => ({ ...m })), role: this.role }
  }
}

export class TStack {
  items: Cell[] = []
  roles: Record<number, Role> = {}
  id: string
  label?: string
  kind: 'stack' | 'queue'
  constructor(id: string, label?: string, kind: 'stack' | 'queue' = 'stack') {
    this.id = id
    this.label = label
    this.kind = kind
  }
  push(v: Scalar) {
    this.items.push({ id: nextId(), v })
  }
  pop() {
    return this.kind === 'stack' ? this.items.pop() : this.items.shift()
  }
  peek() {
    return this.kind === 'stack' ? this.items[this.items.length - 1] : this.items[0]
  }
  get length() {
    return this.items.length
  }
  role(i: number, r: Role | null) {
    if (r == null) delete this.roles[i]
    else this.roles[i] = r
    return this
  }
  /** Sets a value in place (e.g. a stack frame's partial result). */
  set(i: number, v: Scalar) {
    if (this.items[i]) this.items[i] = { ...this.items[i], v }
    return this
  }
  clear() {
    this.roles = {}
    return this
  }
  snap(): StackState | QueueState {
    return { kind: this.kind, id: this.id, label: this.label, items: this.items.map((c) => ({ ...c })), roles: { ...this.roles } }
  }
}

export class TGrid {
  roles: Record<string, Role> = {}
  arrows: GridArrow[] = []
  id: string
  rows: Scalar[][]
  opts: { label?: string; rowLabels?: string[]; colLabels?: string[]; dense?: boolean }
  constructor(id: string, rows: Scalar[][], opts: { label?: string; rowLabels?: string[]; colLabels?: string[]; dense?: boolean } = {}) {
    this.id = id
    this.rows = rows
    this.opts = opts
  }
  set(r: number, c: number, v: Scalar) {
    this.rows[r][c] = v
  }
  role(r: number, c: number, role: Role | null) {
    if (role == null) delete this.roles[`${r},${c}`]
    else this.roles[`${r},${c}`] = role
    return this
  }
  clear() {
    this.roles = {}
    this.arrows = []
    return this
  }
  /** Keep these roles, drop the rest (e.g. keep 'done' cells, clear 'active'). */
  keep(...roles: Role[]) {
    for (const k of Object.keys(this.roles)) if (!roles.includes(this.roles[k])) delete this.roles[k]
    return this
  }
  /** Draw a dependency arrow from one cell to another (cleared by clear()). */
  arrow(from: [number, number], to: [number, number], label?: string, role?: Role) {
    this.arrows.push({ from, to, label, role })
    return this
  }
  snap(): GridState {
    return {
      kind: 'grid',
      id: this.id,
      label: this.opts.label,
      rows: this.rows.map((r) => [...r]),
      roles: { ...this.roles },
      rowLabels: this.opts.rowLabels,
      colLabels: this.opts.colLabels,
      ...(this.opts.dense ? { dense: true } : {}),
      arrows: this.arrows.map((a) => ({ ...a, from: [...a.from] as [number, number], to: [...a.to] as [number, number] })),
    }
  }
}

/* ── Linked list ─────────────────────────────────────────────────────── */

/**
 * A linked list the algorithm rewires. Node ids are stable, so relinking
 * animates the arrows while the boxes stay put (or glide when `order()` /
 * `relayout()` changes where they are drawn).
 *
 *   const L = t.list('L', [3, 1, 4], { label: 'list' })
 *   let cur = L.head
 *   while (cur) { L.ptr('cur', cur).role(cur, 'active'); t.step(...); cur = L.next(cur) }
 */
export class TList {
  id: string
  label?: string
  doubly: boolean
  nodes = new Map<string, ListNode>()
  order: string[] = []
  head: string | null = null
  roles: Record<string, Role> = {}
  linkRoles: Record<string, Role> = {}
  pointers: Record<string, string | null> = {}
  showHead: boolean
  constructor(id: string, values: Scalar[] = [], opts: { label?: string; doubly?: boolean; showHead?: boolean } = {}) {
    this.id = id
    this.label = opts.label
    this.doubly = !!opts.doubly
    this.showHead = opts.showHead ?? true
    let prev: string | null = null
    for (const v of values) {
      const n = this.add(v)
      if (prev) this.link(prev, n)
      else this.head = n
      prev = n
    }
  }
  /** Create a detached node, drawn at the end (or at display slot `at`). Returns its id. */
  add(v: Scalar, at?: number) {
    const id = nextId()
    this.nodes.set(id, { id, v, next: null, ...(this.doubly ? { prev: null } : {}) })
    if (at == null || at >= this.order.length) this.order.push(id)
    else this.order.splice(Math.max(0, at), 0, id)
    return id
  }
  /** a.next = b (and b.prev = a for doubly linked lists). */
  link(a: string, b: string | null) {
    const n = this.nodes.get(a)
    if (!n) return this
    n.next = b
    if (this.doubly && b) {
      const m = this.nodes.get(b)
      if (m) m.prev = a
    }
    return this
  }
  /** Set only the prev pointer (doubly linked lists). */
  linkPrev(a: string, b: string | null) {
    const n = this.nodes.get(a)
    if (n) n.prev = b
    return this
  }
  setHead(id: string | null) {
    this.head = id
    return this
  }
  next(id: string | null) {
    return id ? (this.nodes.get(id)?.next ?? null) : null
  }
  prev(id: string | null) {
    return id ? (this.nodes.get(id)?.prev ?? null) : null
  }
  v(id: string | null) {
    return id ? this.nodes.get(id)?.v : undefined
  }
  set(id: string, v: Scalar) {
    const n = this.nodes.get(id)
    if (n) n.v = v
    return this
  }
  /** Delete a node from memory (it disappears from the drawing). */
  remove(id: string) {
    this.nodes.delete(id)
    this.order = this.order.filter((x) => x !== id)
    for (const n of this.nodes.values()) {
      if (n.next === id) n.next = null
      if (n.prev === id) n.prev = null
    }
    for (const k of Object.keys(this.pointers)) if (this.pointers[k] === id) this.pointers[k] = null
    if (this.head === id) this.head = null
    return this
  }
  /** Node ids in list order, starting at head (stops on a cycle). */
  ids(from: string | null = this.head) {
    const out: string[] = []
    const seen = new Set<string>()
    for (let c = from; c && !seen.has(c); c = this.nodes.get(c)?.next ?? null) {
      seen.add(c)
      out.push(c)
    }
    return out
  }
  values(from: string | null = this.head) {
    return this.ids(from).map((id) => this.nodes.get(id)!.v)
  }
  /** Set the drawing order explicitly. */
  setOrder(ids: string[]) {
    const rest = this.order.filter((x) => !ids.includes(x))
    this.order = [...ids.filter((x) => this.nodes.has(x)), ...rest]
    return this
  }
  /** Redraw in list order from head; unreachable nodes go to the end. */
  relayout() {
    return this.setOrder(this.ids())
  }
  ptr(name: string, id: string | null | undefined) {
    if (id === undefined) delete this.pointers[name]
    else this.pointers[name] = id
    return this
  }
  role(id: string | null, r: Role | null) {
    if (!id) return this
    if (r == null) delete this.roles[id]
    else this.roles[id] = r
    return this
  }
  /** Highlight a node's next arrow. */
  linkRole(id: string | null, r: Role | null) {
    if (!id) return this
    if (r == null) delete this.linkRoles[id]
    else this.linkRoles[id] = r
    return this
  }
  clear() {
    this.roles = {}
    this.linkRoles = {}
    return this
  }
  snap(): ListState {
    return {
      kind: 'list',
      id: this.id,
      label: this.label,
      doubly: this.doubly,
      nodes: this.order.map((id) => ({ ...this.nodes.get(id)! })),
      roles: { ...this.roles },
      linkRoles: { ...this.linkRoles },
      // `head` is drawn automatically unless the algorithm names it itself (or opts out).
      pointers: this.showHead && !('head' in this.pointers) ? { head: this.head, ...this.pointers } : { ...this.pointers },
    }
  }
}

/* ── Tree / forest ───────────────────────────────────────────────────── */

/**
 * A rooted tree (or forest) the algorithm builds and reshapes. Layout is
 * automatic; ids are stable, so rotations and sift-downs glide.
 *
 *   const T = t.tree('bst', { binary: true, label: 'BST' })
 *   const r = T.node(8); T.setRoot(r)
 *   T.setChild(r, 0, T.node(3))      // left child
 */
export class TTree {
  id: string
  label?: string
  binary: boolean
  dense: boolean
  nodes = new Map<string, TreeNode>()
  roots: string[] = []
  roles: Record<string, Role> = {}
  edgeRoles: Record<string, Role> = {}
  pointers: Record<string, string | null> = {}
  constructor(id: string, opts: { label?: string; binary?: boolean; dense?: boolean } = {}) {
    this.id = id
    this.label = opts.label
    this.binary = !!opts.binary
    this.dense = !!opts.dense
  }
  /** Create a node (detached until linked as a child or made a root). Returns its id. */
  node(v: Scalar, note?: string) {
    const id = nextId()
    this.nodes.set(id, { id, v, children: this.binary ? [null, null] : [], ...(note != null ? { note } : {}) })
    return id
  }
  /** The single root (binary trees, heaps). Replaces all roots. */
  setRoot(id: string | null) {
    this.roots = id ? [id] : []
    return this
  }
  get root() {
    return this.roots[0] ?? null
  }
  addRoot(id: string) {
    if (!this.roots.includes(id)) this.roots.push(id)
    return this
  }
  removeRoot(id: string) {
    this.roots = this.roots.filter((r) => r !== id)
    return this
  }
  /** parent.children[i] = child. For binary trees i = 0 is left, 1 is right. */
  setChild(parent: string, i: number, child: string | null, edgeLabel?: string) {
    const p = this.nodes.get(parent)
    if (!p) return this
    while (p.children.length <= i) p.children.push(null)
    p.children[i] = child
    if (edgeLabel != null) {
      p.edgeLabels = p.edgeLabels ?? []
      while (p.edgeLabels.length <= i) p.edgeLabels.push(null)
      p.edgeLabels[i] = edgeLabel
    }
    return this
  }
  /** Append a child (n-ary trees, tries, recursion trees). */
  addChild(parent: string, child: string, edgeLabel?: string) {
    const p = this.nodes.get(parent)
    if (!p) return this
    return this.setChild(parent, p.children.length, child, edgeLabel)
  }
  left(id: string | null) {
    return id ? (this.nodes.get(id)?.children[0] ?? null) : null
  }
  right(id: string | null) {
    return id ? (this.nodes.get(id)?.children[1] ?? null) : null
  }
  children(id: string) {
    return (this.nodes.get(id)?.children ?? []).filter((c): c is string => !!c)
  }
  parent(id: string) {
    for (const n of this.nodes.values()) if (n.children.includes(id)) return n.id
    return null
  }
  v(id: string | null) {
    return id ? this.nodes.get(id)?.v : undefined
  }
  set(id: string, v: Scalar) {
    const n = this.nodes.get(id)
    if (n) n.v = v
    return this
  }
  note(id: string, text: string | null) {
    const n = this.nodes.get(id)
    if (n) {
      if (text == null) delete n.note
      else n.note = text
    }
    return this
  }
  /** Delete a node; its links from a parent are cut (its children become detached). */
  remove(id: string) {
    this.nodes.delete(id)
    for (const n of this.nodes.values()) n.children = n.children.map((c) => (c === id ? null : c))
    this.roots = this.roots.filter((r) => r !== id)
    for (const k of Object.keys(this.pointers)) if (this.pointers[k] === id) this.pointers[k] = null
    return this
  }
  ptr(name: string, id: string | null | undefined) {
    if (id === undefined) delete this.pointers[name]
    else this.pointers[name] = id
    return this
  }
  role(id: string | null, r: Role | null) {
    if (!id) return this
    if (r == null) delete this.roles[id]
    else this.roles[id] = r
    return this
  }
  edgeRole(parent: string, child: string, r: Role | null) {
    const k = `${parent}>${child}`
    if (r == null) delete this.edgeRoles[k]
    else this.edgeRoles[k] = r
    return this
  }
  clear() {
    this.roles = {}
    this.edgeRoles = {}
    return this
  }
  /** Keep only these roles (e.g. keep 'done' while clearing 'active'). */
  keep(...roles: Role[]) {
    for (const k of Object.keys(this.roles)) if (!roles.includes(this.roles[k])) delete this.roles[k]
    this.edgeRoles = {}
    return this
  }
  /**
   * Build a binary tree from level order, LeetCode style: null marks a missing
   * child. Returns the ids in the same order (null where absent).
   */
  fromLevelOrder(values: (Scalar | null)[]) {
    const ids: (string | null)[] = values.map((v) => (v === null ? null : this.node(v)))
    if (!ids.length || !ids[0]) return ids
    this.setRoot(ids[0])
    const q: string[] = [ids[0]]
    let i = 1
    while (q.length && i < ids.length) {
      const p = q.shift()!
      for (const side of [0, 1]) {
        if (i >= ids.length) break
        const c = ids[i++]
        this.setChild(p, side, c)
        if (c) q.push(c)
      }
    }
    return ids
  }
  /** Build the complete binary tree view of a heap array (node k has children 2k+1, 2k+2). Returns ids by index. */
  fromHeap(values: Scalar[]) {
    const ids = values.map((v, k) => this.node(v, `[${k}]`))
    ids.forEach((id, k) => {
      if (2 * k + 1 < ids.length) this.setChild(id, 0, ids[2 * k + 1])
      if (2 * k + 2 < ids.length) this.setChild(id, 1, ids[2 * k + 2])
    })
    this.setRoot(ids[0] ?? null)
    return ids
  }
  snap(): TreeState {
    return {
      kind: 'tree',
      id: this.id,
      label: this.label,
      binary: this.binary,
      ...(this.dense ? { dense: true } : {}),
      nodes: [...this.nodes.values()].map((n) => ({ ...n, children: [...n.children], ...(n.edgeLabels ? { edgeLabels: [...n.edgeLabels] } : {}) })),
      roots: [...this.roots],
      roles: { ...this.roles },
      edgeRoles: { ...this.edgeRoles },
      pointers: { ...this.pointers },
    }
  }
}

/* ── Graph ───────────────────────────────────────────────────────────── */

/**
 * A graph with fixed node positions (0–100 box) or an automatic circle.
 *
 *   const G = t.graph('g', [{ id: 'A', x: 10, y: 50 }, …], [{ from: 'A', to: 'B', w: 4 }], { directed: true })
 *   G.role('A', 'active').edgeRole('A', 'B', 'active').note('B', 'd=4')
 */
export class TGraph {
  id: string
  label?: string
  directed: boolean
  nodes: GraphNode[]
  edges: GraphEdge[]
  roles: Record<string, Role> = {}
  edgeRoles: Record<string, Role> = {}
  pointers: Record<string, string | null> = {}
  constructor(id: string, nodes: (GraphNode | string)[], edges: GraphEdge[], opts: { label?: string; directed?: boolean } = {}) {
    this.id = id
    this.label = opts.label
    this.directed = !!opts.directed
    this.nodes = nodes.map((n) => (typeof n === 'string' ? { id: n } : { ...n }))
    this.edges = edges.map((e) => ({ ...e }))
  }
  private key(a: string, b: string) {
    if (this.directed) return `${a}-${b}`
    return this.edges.some((e) => e.from === b && e.to === a) && !this.edges.some((e) => e.from === a && e.to === b) ? `${b}-${a}` : `${a}-${b}`
  }
  /** Neighbours of a node (respecting direction), with weights. */
  adj(id: string) {
    const out: { to: string; w?: Scalar }[] = []
    for (const e of this.edges) {
      if (e.from === id) out.push({ to: e.to, w: e.w })
      else if (!this.directed && e.to === id) out.push({ to: e.from, w: e.w })
    }
    return out
  }
  note(id: string, text: string | null) {
    const n = this.nodes.find((x) => x.id === id)
    if (n) {
      if (text == null) delete n.note
      else n.note = text
    }
    return this
  }
  addNode(n: GraphNode | string) {
    this.nodes.push(typeof n === 'string' ? { id: n } : { ...n })
    return this
  }
  addEdge(from: string, to: string, w?: Scalar) {
    this.edges.push({ from, to, ...(w !== undefined ? { w } : {}) })
    return this
  }
  removeEdge(from: string, to: string) {
    this.edges = this.edges.filter((e) => !((e.from === from && e.to === to) || (!this.directed && e.from === to && e.to === from)))
    return this
  }
  setWeight(from: string, to: string, w: Scalar) {
    for (const e of this.edges) if ((e.from === from && e.to === to) || (!this.directed && e.from === to && e.to === from)) e.w = w
    return this
  }
  ptr(name: string, id: string | null | undefined) {
    if (id === undefined) delete this.pointers[name]
    else this.pointers[name] = id
    return this
  }
  role(id: string, r: Role | null) {
    if (r == null) delete this.roles[id]
    else this.roles[id] = r
    return this
  }
  edgeRole(from: string, to: string, r: Role | null) {
    const k = this.key(from, to)
    if (r == null) delete this.edgeRoles[k]
    else this.edgeRoles[k] = r
    return this
  }
  clear() {
    this.roles = {}
    this.edgeRoles = {}
    return this
  }
  /** Keep only node/edge roles in this list. */
  keep(...roles: Role[]) {
    for (const k of Object.keys(this.roles)) if (!roles.includes(this.roles[k])) delete this.roles[k]
    for (const k of Object.keys(this.edgeRoles)) if (!roles.includes(this.edgeRoles[k])) delete this.edgeRoles[k]
    return this
  }
  snap(): GraphState {
    return {
      kind: 'graph',
      id: this.id,
      label: this.label,
      directed: this.directed,
      nodes: this.nodes.map((n) => ({ ...n })),
      edges: this.edges.map((e) => ({ ...e })),
      roles: { ...this.roles },
      edgeRoles: { ...this.edgeRoles },
      pointers: { ...this.pointers },
    }
  }
}

/* ── Hash table (separate chaining) ──────────────────────────────────── */

/**
 * A key → value table (a hash map as the program sees it: counts, last seen
 * index, prefix sums seen…). An entry keeps its id while its value changes, so
 * an update flashes in place; roles are set per key.
 */
export class TMap {
  id: string
  label?: string
  entries: { id: string; k: Scalar; v: Scalar }[] = []
  roles: Record<string, Role> = {}
  constructor(id: string, opts: { label?: string } = {}) {
    this.id = id
    this.label = opts.label
  }
  private at(k: Scalar) {
    return this.entries.findIndex((e) => e.k === k)
  }
  has(k: Scalar) {
    return this.at(k) >= 0
  }
  get(k: Scalar): Scalar | undefined {
    const i = this.at(k)
    return i >= 0 ? this.entries[i].v : undefined
  }
  /** Insert or overwrite; returns this. */
  set(k: Scalar, v: Scalar) {
    const i = this.at(k)
    if (i >= 0) this.entries[i] = { ...this.entries[i], v }
    else this.entries.push({ id: nextId(), k, v })
    return this
  }
  /** Add `by` to a numeric value (missing keys start at 0). */
  add(k: Scalar, by = 1) {
    const cur = this.get(k)
    return this.set(k, (typeof cur === 'number' ? cur : 0) + by)
  }
  delete(k: Scalar) {
    const i = this.at(k)
    if (i >= 0) {
      const id = this.entries[i].id
      this.entries.splice(i, 1)
      delete this.roles[id]
    }
    return this
  }
  get size() {
    return this.entries.length
  }
  /** Colour one key's row. */
  mark(k: Scalar, role: Role) {
    const i = this.at(k)
    if (i >= 0) this.roles[this.entries[i].id] = role
    return this
  }
  clear() {
    this.roles = {}
    return this
  }
  snap(): MapState {
    return { kind: 'map', id: this.id, label: this.label, entries: this.entries.map((e) => ({ ...e })), roles: { ...this.roles } }
  }
}

export class THash {
  id: string
  label?: string
  buckets: Cell[][]
  roles: Record<string, Role> = {}
  constructor(id: string, m: number, opts: { label?: string } = {}) {
    this.id = id
    this.label = opts.label
    this.buckets = Array.from({ length: m }, () => [])
  }
  get size() {
    return this.buckets.length
  }
  /** Append v to bucket b's chain; returns its position in the chain. */
  insert(b: number, v: Scalar) {
    this.buckets[b].push({ id: nextId(), v })
    return this.buckets[b].length - 1
  }
  remove(b: number, i: number) {
    return this.buckets[b].splice(i, 1)[0]
  }
  set(b: number, i: number, v: Scalar) {
    const c = this.buckets[b][i]
    if (c) this.buckets[b][i] = { ...c, v }
    return this
  }
  find(b: number, v: Scalar) {
    return this.buckets[b].findIndex((c) => c.v === v)
  }
  /** Grow/shrink to m buckets (empty) — the caller re-inserts, so the rehash is visible. */
  resize(m: number) {
    const old = this.buckets
    this.buckets = Array.from({ length: m }, () => [])
    return old
  }
  /** Role for a whole bucket (i omitted) or one entry. */
  role(b: number, i: number | null, r: Role | null) {
    const k = i == null ? `${b}` : `${b},${i}`
    if (r == null) delete this.roles[k]
    else this.roles[k] = r
    return this
  }
  clear() {
    this.roles = {}
    return this
  }
  snap(): HashState {
    return { kind: 'hash', id: this.id, label: this.label, buckets: this.buckets.map((b) => b.map((c) => ({ ...c }))), roles: { ...this.roles } }
  }
}

/**
 * Records frames. Structures are registered once; every `step()` snapshots
 * all of them, plus the variables passed in, so the player can scrub freely.
 */
/**
 * A loop as a ring (LoopState). `go(part)` walks the marker along the arrow to
 * that part; `count(v)` changes the counter in the middle.
 */
export class TLoop {
  private s: LoopState
  constructor(id: string, o: Pick<LoopState, 'parts' | 'before' | 'after'> & { label?: string; counter?: string; yes?: string; jumps?: LoopState['jumps'] }) {
    const first = o.parts[0].id
    this.s = {
      kind: 'loop',
      id,
      label: o.label,
      parts: o.parts,
      before: o.before,
      after: o.after,
      yes: o.yes ?? 'true',
      jumps: o.jumps ?? [{ from: first, to: 'out', label: 'false' }],
      ...(o.counter ? { counter: { name: o.counter, v: null } } : {}),
    }
  }
  /** Walk to a part ('in' and 'out' are before and after the loop). */
  go(part: string, role?: Role) {
    this.s.via = this.s.at && this.s.at !== part ? `${this.s.at}>${part}` : undefined
    this.s.at = part
    this.s.role = role
    if (this.s.counter) this.s.counter.was = undefined
    // Outside the ring there is no pass to count.
    if (part === 'in' || part === 'out') this.s.pass = undefined
    return this
  }
  /** The marker reads "pass n"; null when a test may end the loop, so no pass has begun. */
  pass(n: number | null) {
    this.s.pass = n ?? undefined
    return this
  }
  /** The counter's new value; the old one shows under it on this step. */
  count(v: Scalar) {
    const c = this.s.counter
    if (c) this.s.counter = { name: c.name, v, was: c.v === null ? undefined : c.v }
    return this
  }
  snap(): LoopState {
    return { ...this.s, counter: this.s.counter && { ...this.s.counter } }
  }
}

/**
 * The call stack (FramesState). Variables are named in the running call;
 * `up` counts calls below it (1 is the caller).
 *
 *   const S = t.calls('calls')
 *   S.push('main', { a: 3 })
 *   S.push('square', { x: 3 }).copy('a', 'x'); t.step('call', …)
 *   S.gives(9); t.step('run', …)
 *   S.pop('y'); t.step('ret', …)        // 9 glides into the caller's y
 */
export class TCalls {
  private s: FramesState
  constructor(id: string, label?: string, rooms?: boolean) {
    this.s = { kind: 'frames', id, label, calls: [], objects: [], copies: [], rooms }
  }
  get depth() {
    return this.s.calls.length
  }
  private call(up = 0) {
    return this.s.calls[this.s.calls.length - 1 - up]
  }
  private box(name: string, up = 0) {
    return this.call(up)?.vars.find((x) => x.name === name)
  }
  push(name: string, vars: Record<string, Scalar> = {}) {
    this.s.calls.push({ id: nextId(), name, vars: Object.entries(vars).map(([n, v]) => ({ id: nextId(), name: n, v })) })
    return this
  }
  /** A call that finds no room: drawn as a dashed card that never became a frame. */
  refuse(name: string, note?: string) {
    this.s.calls.push({ id: nextId(), name, vars: [], note, refused: true })
    return this
  }
  /** A word under a room's or a call's name ("not here"), 0 being the innermost one. An empty word hides a call's "waiting". */
  note(text: string | undefined, up = 0) {
    const c = this.call(up)
    if (c) c.note = text
    return this
  }
  /** The running call ends. With `into`, what it gives lands in that box of the caller. */
  pop(into?: string) {
    const gives = this.s.calls.pop()?.gives
    const c = this.call()
    if (into && gives && c) {
      const landed: FrameVar = { ...gives, name: into, role: 'active' }
      const i = c.vars.findIndex((x) => x.name === into)
      if (i < 0) c.vars.push(landed)
      else c.vars[i] = landed
    }
    return this
  }
  /** The running call ends, and the caller hands the same value on (`return f(x)`). */
  passOn() {
    const gives = this.s.calls.pop()?.gives
    const c = this.call()
    if (gives && c) c.gives = { ...gives, role: 'active' }
    return this
  }
  /** Give a variable a value (made if it is new). */
  set(name: string, v: Scalar, up = 0) {
    const b = this.box(name, up)
    if (b) Object.assign(b, { v, ref: undefined })
    else this.call(up)?.vars.push({ id: nextId(), name, v })
    return this
  }
  /** A variable that goes out of scope. */
  forget(name: string, up = 0) {
    const c = this.call(up)
    if (c) c.vars = c.vars.filter((x) => x.name !== name)
    return this
  }
  /** The value the running call hands back. */
  gives(v: Scalar, role: Role = 'active') {
    const c = this.call()
    if (c) c.gives = { id: nextId(), name: 'gives', v, role }
    return this
  }
  /** Make a variable refer to an object. */
  ref(name: string, object: string, up = 0) {
    this.set(name, null, up)
    this.box(name, up)!.ref = object
    return this
  }
  /** Make a variable refer to a box of a call further down (a pointer or reference to a local). */
  refTo(name: string, target: string, down = 1) {
    const box = this.box(target, down)
    return box ? this.ref(name, box.id) : this
  }
  /** What the running call hands back is a reference to an object. */
  givesRef(object: string) {
    this.gives(null)
    this.call()!.gives!.ref = object
    return this
  }
  role(name: string, r: Role | null, up = 0) {
    const b = this.box(name, up)
    if (b) b.role = r ?? undefined
    return this
  }
  /** Draw a value going from the caller's box to a parameter (cleared by clear()). */
  copy(from: string, to: string, label?: string) {
    const a = this.box(from, 1)
    const b = this.box(to)
    if (a && b) this.s.copies.push({ from: a.id, to: b.id, label })
    return this
  }
  /** Something that lives outside the calls: a list, a function with what it captured. */
  object(id: string, label: string, cells: Scalar[] | Record<string, Scalar>) {
    const list = Array.isArray(cells) ? cells.map((v) => ({ id: nextId(), v })) : Object.entries(cells).map(([name, v]) => ({ id: nextId(), name, v }))
    const o = this.s.objects.find((x) => x.id === id)
    if (o) Object.assign(o, { label, cells: list })
    else this.s.objects.push({ id, label, cells: list })
    return this
  }
  private cellOf(id: string, k: number | string) {
    const cells = this.s.objects.find((x) => x.id === id)?.cells
    return typeof k === 'number' ? cells?.[k] : cells?.find((x) => x.name === k)
  }
  /** Change one cell of an object (by place, or by name). */
  put(id: string, k: number | string, v: Scalar, role: Role = 'write') {
    const c = this.cellOf(id, k)
    if (c) Object.assign(c, { v, ref: undefined, role })
    return this
  }
  append(id: string, v: Scalar, role: Role = 'write') {
    this.s.objects.find((x) => x.id === id)?.cells.push({ id: nextId(), v, role })
    return this
  }
  /** Make a cell of one object point at another object (a pointer kept in memory). */
  aim(id: string, k: number | string, to: string | undefined, role: Role | null = 'write') {
    const c = this.cellOf(id, k)
    if (c) Object.assign(c, { v: null, ref: to, role: role ?? undefined })
    return this
  }
  /** Draw an object in the second column: other objects point at it. */
  far(id: string) {
    const o = this.s.objects.find((x) => x.id === id)
    if (o) o.far = true
    return this
  }
  /** Take an object away (freed, or nothing refers to it any more). */
  drop(id: string) {
    this.s.objects = this.s.objects.filter((x) => x.id !== id)
    return this
  }
  /** Clears roles and copy arrows. */
  clear() {
    this.s.copies = []
    for (const c of this.s.calls) for (const x of [...c.vars, ...(c.gives ? [c.gives] : [])]) x.role = undefined
    for (const o of this.s.objects) for (const x of o.cells) x.role = undefined
    return this
  }
  snap(): FramesState {
    return {
      ...this.s,
      calls: this.s.calls.map((c) => ({ ...c, vars: c.vars.map((x) => ({ ...x })), ...(c.gives ? { gives: { ...c.gives } } : {}) })),
      objects: this.s.objects.map((o) => ({ ...o, cells: o.cells.map((x) => ({ ...x })) })),
      copies: this.s.copies.map((x) => ({ ...x })),
    }
  }
}

/**
 * Code in its files (FilesState).
 *
 *   const F = t.files('F', [{ id: 'main', name: 'main.py' }, { id: 'prices', name: 'prices.py' }])
 *   F.put('total', 'total()', 'main')
 *   F.move('total', 'prices')
 */
export class TFiles {
  private s: FilesState
  constructor(id: string, files: FilesState['files'], label?: string) {
    this.s = { kind: 'files', id, label, files, parts: [], uses: [] }
  }
  /** A new part, at the end of a file. */
  put(id: string, text: string, file: string, role?: Role) {
    this.s.parts.push({ id, text, file, role })
    return this
  }
  /** The part leaves its file and joins the end of another. */
  move(id: string, file: string) {
    const p = this.s.parts.find((x) => x.id === id)
    if (p) this.s.parts = [...this.s.parts.filter((x) => x !== p), { ...p, file }]
    return this
  }
  text(id: string, text: string) {
    this.s.parts = this.s.parts.map((p) => (p.id === id ? { ...p, text } : p))
    return this
  }
  remove(id: string) {
    this.s.parts = this.s.parts.filter((p) => p.id !== id)
    this.s.uses = this.s.uses.filter((u) => u.from !== id && u.to !== id)
    return this
  }
  role(id: string, role: Role | null) {
    this.s.parts = this.s.parts.map((p) => (p.id === id ? { ...p, role: role ?? undefined } : p))
    return this
  }
  /** An arrow from the part that uses to the part it uses; called again, it changes the arrow. */
  link(from: string, to: string, o: { label?: string; role?: Role } = {}) {
    this.s.uses = [...this.s.uses.filter((u) => u.from !== from || u.to !== to), { from, to, ...o }]
    return this
  }
  unlink(from: string, to: string) {
    this.s.uses = this.s.uses.filter((u) => u.from !== from || u.to !== to)
    return this
  }
  /** Every part and arrow back to rest. */
  clear() {
    this.s.parts = this.s.parts.map((p) => ({ ...p, role: undefined }))
    this.s.uses = this.s.uses.map((u) => ({ ...u, role: undefined }))
    return this
  }
  snap(): FilesState {
    return { ...this.s, parts: [...this.s.parts], uses: [...this.s.uses] }
  }
}

/**
 * An ask's options in the order the reader sees them: numbers from small to
 * large, words in an order that depends on the question, so the right one has
 * no usual place. A wrong option that this input makes right is left out.
 */
export function askOptions({ q, answer, wrong, why }: { q: string; answer: string; wrong: string[]; why?: string }): StepAsk {
  const all = [...new Set([answer, ...wrong])]
  if (all.every((o) => o.trim() !== '' && Number.isFinite(Number(o)))) all.sort((a, b) => Number(a) - Number(b))
  else {
    const turn = [...q].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) >>> 0, 7) % all.length
    all.push(...all.splice(0, turn))
  }
  return { q, options: all, answer: all.indexOf(answer), why }
}

export class Tracer {
  frames: Frame[] = []
  private asking?: StepAsk
  private live: { snap(): Structure }[] = []
  private vars: Record<string, Scalar> = {}
  private out: string[] = []
  private hasOut = false
  /** Hard stop so a bad input can never hang the page. */
  limit = 2500
  /** Draw the variables as boxes on the stage (a dry run), not only beside the code. */
  varsOnStage = false

  array(id: string, values: Scalar[], opts?: ConstructorParameters<typeof TArray>[2]) {
    const a = new TArray(id, values, opts)
    this.live.push(a)
    return a
  }
  stack(id: string, label?: string) {
    const s = new TStack(id, label, 'stack')
    this.live.push(s)
    return s
  }
  queue(id: string, label?: string) {
    const s = new TStack(id, label, 'queue')
    this.live.push(s)
    return s
  }
  grid(id: string, rows: Scalar[][], opts?: ConstructorParameters<typeof TGrid>[2]) {
    const g = new TGrid(id, rows, opts)
    this.live.push(g)
    return g
  }
  list(id: string, values: Scalar[] = [], opts?: ConstructorParameters<typeof TList>[2]) {
    const l = new TList(id, values, opts)
    this.live.push(l)
    return l
  }
  tree(id: string, opts?: ConstructorParameters<typeof TTree>[1]) {
    const tr = new TTree(id, opts)
    this.live.push(tr)
    return tr
  }
  graph(id: string, nodes: (GraphNode | string)[], edges: GraphEdge[], opts?: ConstructorParameters<typeof TGraph>[3]) {
    const g = new TGraph(id, nodes, edges, opts)
    this.live.push(g)
    return g
  }
  hash(id: string, m: number, opts?: ConstructorParameters<typeof THash>[2]) {
    const h = new THash(id, m, opts)
    this.live.push(h)
    return h
  }
  loop(id: string, o: ConstructorParameters<typeof TLoop>[1]) {
    const l = new TLoop(id, o)
    this.live.push(l)
    return l
  }
  /** The call stack: a card per call with its variables (TCalls). */
  calls(id: string, label?: string) {
    const s = new TCalls(id, label)
    this.live.push(s)
    return s
  }
  /** Scopes, drawn as rooms inside each other: `push` opens one, `pop` closes it. */
  rooms(id: string, label?: string) {
    const s = new TCalls(id, label, true)
    this.live.push(s)
    return s
  }
  /** Code in its files: a band per file, a box per part (TFiles). */
  files(id: string, files: FilesState['files'], label?: string) {
    const f = new TFiles(id, files, label)
    this.live.push(f)
    return f
  }
  /** A key → value table (counts, last-seen index, prefix sums seen). */
  map(id: string, opts?: ConstructorParameters<typeof TMap>[1]) {
    const m = new TMap(id, opts)
    this.live.push(m)
    return m
  }
  meter(id: string, label?: string, marks?: { label: string; value: number }[]) {
    const m = new TMeter(id, label, marks)
    this.live.push(m)
    return m
  }
  /** Moves a structure to the bottom of the stage (e.g. keep a meter below arrays added later). */
  last(s: { snap(): Structure }) {
    this.live = [...this.live.filter((x) => x !== s), s]
  }
  /** Removes a structure from later frames (e.g. an old buffer after a resize). */
  drop(s: { snap(): Structure }) {
    this.live = this.live.filter((x) => x !== s)
  }
  print(line: string) {
    this.out.push(line)
    this.hasOut = true
  }
  /**
   * Stops the animation before the next step and asks what will happen.
   * Work `answer` and `wrong` out from the input: when the reader changes it,
   * the question is asked again and its answer is still right. One per run.
   */
  ask(a: { q: string; answer: string; wrong: string[]; why?: string }) {
    this.asking = askOptions(a)
  }
  step(step: string, note: string, vars?: Record<string, Scalar>) {
    if (this.frames.length >= this.limit) throw new TraceLimit()
    const prev = this.vars
    const next = vars ? { ...vars } : prev
    const changed = vars ? Object.keys(next).filter((k) => prev[k] !== next[k]) : []
    const was: Record<string, Scalar> = {}
    for (const k of changed) if (k in prev) was[k] = prev[k]
    this.vars = next
    const structures: Structure[] = this.live.map((s) => s.snap())
    if (Object.keys(next).length) {
      const v: VarsState = { kind: 'vars', id: '__vars', vars: { ...next }, changed, prev: was, ...(this.varsOnStage ? { onStage: true } : {}) }
      structures.push(v)
    }
    if (this.hasOut) {
      const o: OutputState = { kind: 'output', id: '__out', label: 'Output', lines: [...this.out] }
      structures.push(o)
    }
    this.frames.push(this.asking ? { step, note, structures, ask: this.asking } : { step, note, structures })
    this.asking = undefined
  }
}

export class TraceLimit extends Error {
  constructor() {
    super('Trace limit reached')
  }
}

/**
 * Run an algorithm body, turning the frame cap into a friendly final frame.
 * `snug` draws it with tight spacing, for a picture with several parts whose
 * text would shrink on a phone.
 */
export function trace(body: (t: Tracer) => void, opts: { snug?: boolean } = {}): Frame[] {
  const t = new Tracer()
  try {
    body(t)
  } catch (e) {
    if (!(e instanceof TraceLimit)) throw e
    t.frames.push({ step: '', note: 'The input is large, so the animation stops here. Try a smaller input to see every step.', structures: t.frames.at(-1)?.structures ?? [] })
  }
  if (opts.snug) for (const f of t.frames) f.snug = true
  return t.frames
}
