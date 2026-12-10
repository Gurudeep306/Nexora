/*
  The design checks (P44 step 5; FEATURES.md B19) and the change request
  (step 6; FEATURES.md B11). Both read a design from the Project map
  (`ProjectMap.design()`), never the code itself, so they work the same in
  every language the map reads. Pure: the same design gives the same
  findings, in the same order.

  Each check names the Module 13 lesson that explains it and the published
  idea it comes from; its words are messages
  eng.ui.code-design.check.<id>.{title,why,fix}, filled with a finding's values.

  - too-many-jobs: the methods fall into groups that share no field and do
    not call each other (LCOM4, Hitz and Montazeri 1995): each group is a
    separate responsibility (the single-responsibility principle, Martin
    2003). A group counts when it touches at least one field; a class needs
    two such groups and four methods in them, so a small helper is not
    flagged. Who calls each group is reported, so the learner sees which
    callers would each get their own class.
  - cycle: classes that depend on each other in a loop (the acyclic
    dependencies principle, Martin 1996), found as strongly connected
    components (Tarjan 1972); each is reported once, as one loop through it.
  - hub-churn: a class that many others depend on and whose file changes
    often (the stable-dependencies principle, Martin 1996; change hotspots,
    Tornhill 2015). It needs the change counts per file (from Git), so it is
    silent without them. Interfaces and enums are not flagged: depending on
    an abstraction is the fix.
  - broken-promise: a subclass's method that breaks what its parent's
    promised (Liskov and Wing 1994): it does nothing but throw where the
    parent's did something, or it writes a field it inherited that the
    parent's same method leaves alone (the square that changes its height
    when asked to set its width).
  - long-chain: a call reaching through objects it was handed (the Law of
    Demeter, Lieberherr and Holland 1989): two hops or more past the first
    friend ('this.order.customer.address.city()').
*/
import type { Design, DesignClass, DesignMethod } from '../engines/map/core/design.ts'
import { hunks, lines } from '../engines/git/core/merge.ts'

export type CheckId = 'too-many-jobs' | 'cycle' | 'hub-churn' | 'broken-promise' | 'long-chain'

export interface Check {
  id: CheckId
  /** the Module 13 lesson that explains it (CURRICULUM.md) */
  lesson: string
  /** the published idea it comes from */
  source: string
  severity: 'risk' | 'warning'
}

export const CHECKS: Check[] = [
  { id: 'too-many-jobs', lesson: '13-03', source: 'Hitz and Montazeri 1995 (LCOM4); Martin 2003 (single responsibility)', severity: 'warning' },
  { id: 'cycle', lesson: '13-01', source: 'Martin 1996 (acyclic dependencies); Tarjan 1972', severity: 'risk' },
  { id: 'hub-churn', lesson: '13-01', source: 'Martin 1996 (stable dependencies); Tornhill 2015 (hotspots)', severity: 'warning' },
  { id: 'broken-promise', lesson: '13-03', source: 'Liskov and Wing 1994 (behavioural subtyping)', severity: 'risk' },
  { id: 'long-chain', lesson: '13-01', source: 'Lieberherr and Holland 1989 (Law of Demeter)', severity: 'warning' },
]

export interface Place {
  file: string
  line: number
}

export interface Finding {
  check: CheckId
  /** the classes it is about (ids), the first being the one it is on */
  classes: string[]
  /** the methods it is about, as 'ClassName.method' */
  methods: string[]
  /** the lines that show it */
  at: Place[]
  /** values for the check's messages */
  values: Record<string, string | number>
  /** for too-many-jobs: each responsibility's methods, fields and callers */
  groups?: { methods: string[]; fields: string[]; callers: string[] }[]
  /** for cycle: the loop, in order, back to its first class (names) */
  loop?: string[]
}

export interface CheckOptions {
  /** changes per file (from Git); hub-churn is silent without it */
  churn?: Record<string, number>
  /** classes depending on one before it is a hub (default 4) */
  hubMin?: number
  /** changes to its file before a hub is a risk (default 5) */
  churnMin?: number
}

const byName = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0)
const nameOf = (id: string) => id.slice(id.indexOf('#') + 1)

/** The methods with a body that belong to one object (not constructors, statics or abstract ones). */
function working(c: DesignClass): DesignMethod[] {
  return c.methods.filter((m) => m.kind !== 'constructor' && !m.static && !m.abstract)
}

/** A call on the object itself ('this.helper', 'self.helper', or bare 'helper' in Java and C++): the method's name. */
function ownCall(callee: string, c: DesignClass): string | null {
  const m = /^(?:this|self)\.([A-Za-z_$][\w$]*)$/.exec(callee)
  if (m) return m[1]
  if ((c.language === 'java' || c.language === 'cpp') && /^[A-Za-z_]\w*$/.test(callee)) return callee
  return null
}

/** Who calls each method of a class: classes that depend on it and call a method of that name. */
function callersOf(d: Design, c: DesignClass): Map<string, Set<string>> {
  const out = new Map<string, Set<string>>()
  const names = new Set(c.methods.map((m) => m.name))
  const users = new Set(d.relations.filter((r) => r.to === c.id && r.from !== c.id).map((r) => r.from))
  for (const u of d.classes) {
    if (!users.has(u.id)) continue
    for (const m of u.methods)
      for (const call of m.calls) {
        const last = call.callee.split(/\.|::|->/).pop() ?? ''
        if (!names.has(last) || ownCall(call.callee, u)) continue
        if (!out.has(last)) out.set(last, new Set())
        out.get(last)!.add(u.name)
      }
  }
  return out
}

function tooManyJobs(d: Design): Finding[] {
  const out: Finding[] = []
  for (const c of d.classes) {
    const ms = working(c)
    if (ms.length < 4) continue
    // union-find over methods: a shared field or a call joins two
    const parent = ms.map((_, i) => i)
    const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i])))
    const join = (a: number, b: number) => {
      const x = find(a)
      const y = find(b)
      if (x !== y) parent[Math.max(x, y)] = Math.min(x, y)
    }
    const index = new Map(ms.map((m, i) => [m.name, i]))
    const byField = new Map<string, number>()
    ms.forEach((m, i) => {
      for (const f of [...m.reads, ...m.writes]) {
        if (byField.has(f)) join(byField.get(f)!, i)
        else byField.set(f, i)
      }
      for (const call of m.calls) {
        const n = ownCall(call.callee, c)
        if (n !== null && index.has(n)) join(i, index.get(n)!)
      }
    })
    const groups = new Map<number, number[]>()
    ms.forEach((_, i) => {
      const r = find(i)
      if (!groups.has(r)) groups.set(r, [])
      groups.get(r)!.push(i)
    })
    const jobs = [...groups.values()]
      .map((g) => ({ methods: g.map((i) => ms[i]), fields: [...new Set(g.flatMap((i) => [...ms[i].reads, ...ms[i].writes]))].sort(byName) }))
      .filter((g) => g.fields.length > 0)
    if (jobs.length < 2 || jobs.reduce((n, g) => n + g.methods.length, 0) < 4) continue
    const callers = callersOf(d, c)
    out.push({
      check: 'too-many-jobs',
      classes: [c.id],
      methods: jobs.flatMap((g) => g.methods.map((m) => `${c.name}.${m.name}`)),
      at: [{ file: c.file, line: c.line }],
      values: { cls: c.name, jobs: jobs.length },
      groups: jobs.map((g) => ({
        methods: g.methods.map((m) => m.name),
        fields: g.fields,
        callers: [...new Set(g.methods.flatMap((m) => [...(callers.get(m.name) ?? [])]))].sort(byName),
      })),
    })
  }
  return out
}

function cycles(d: Design): Finding[] {
  const ids = d.classes.map((c) => c.id)
  const edges = new Map<string, Map<string, { file: string; line: number }>>()
  for (const id of ids) edges.set(id, new Map())
  for (const r of d.relations) {
    if (r.from === r.to || !edges.has(r.from) || !edges.has(r.to)) continue
    const e = edges.get(r.from)!
    const old = e.get(r.to)
    if (!old || r.line < old.line) e.set(r.to, { file: r.file, line: r.line })
  }
  // Tarjan's strongly connected components (recursion is fine: designs are small)
  let n = 0
  const idx = new Map<string, number>()
  const low = new Map<string, number>()
  const stack: string[] = []
  const on = new Set<string>()
  const comps: string[][] = []
  const visit = (v: string) => {
    idx.set(v, n)
    low.set(v, n++)
    stack.push(v)
    on.add(v)
    for (const w of [...edges.get(v)!.keys()].sort(byName)) {
      if (!idx.has(w)) {
        visit(w)
        low.set(v, Math.min(low.get(v)!, low.get(w)!))
      } else if (on.has(w)) low.set(v, Math.min(low.get(v)!, idx.get(w)!))
    }
    if (low.get(v) === idx.get(v)) {
      const comp: string[] = []
      let w: string
      do {
        w = stack.pop()!
        on.delete(w)
        comp.push(w)
      } while (w !== v)
      if (comp.length > 1) comps.push(comp.sort(byName))
    }
  }
  for (const v of [...ids].sort(byName)) if (!idx.has(v)) visit(v)
  return comps
    .sort((a, b) => byName(a[0], b[0]))
    .map((comp) => {
      // one loop through the component: the shortest way back to its first class
      const inComp = new Set(comp)
      const start = comp[0]
      const prev = new Map<string, string>()
      const queue = [start]
      let back: string | null = null
      while (queue.length && !back) {
        const v = queue.shift()!
        for (const w of [...edges.get(v)!.keys()].filter((x) => inComp.has(x)).sort(byName)) {
          if (w === start) {
            back = v
            break
          }
          if (!prev.has(w)) {
            prev.set(w, v)
            queue.push(w)
          }
        }
      }
      const path: string[] = []
      for (let v: string | undefined = back ?? start; v && v !== start; v = prev.get(v)) path.unshift(v)
      const loop = [start, ...path, start]
      const at = loop.slice(1).map((to, i) => edges.get(loop[i])!.get(to)!)
      return {
        check: 'cycle' as const,
        classes: comp,
        methods: [],
        at,
        values: { loop: loop.map(nameOf).join(' → '), count: comp.length },
        loop: loop.map(nameOf),
      }
    })
}

function hubChurn(d: Design, o: CheckOptions): Finding[] {
  if (!o.churn) return []
  const hubMin = o.hubMin ?? 4
  const churnMin = o.churnMin ?? 5
  const out: Finding[] = []
  for (const c of d.classes) {
    if (c.kind === 'interface' || c.kind === 'enum') continue
    const users = [...new Set(d.relations.filter((r) => r.to === c.id && r.from !== c.id).map((r) => r.from))].sort(byName)
    const changes = o.churn[c.file] ?? 0
    if (users.length < hubMin || changes < churnMin) continue
    out.push({
      check: 'hub-churn',
      classes: [c.id, ...users],
      methods: [],
      at: [{ file: c.file, line: c.line }],
      values: { cls: c.name, users: users.length, changes },
    })
  }
  return out
}

function brokenPromise(d: Design): Finding[] {
  const byId = new Map(d.classes.map((c) => [c.id, c]))
  const parents = (id: string) => d.relations.filter((r) => r.from === id && (r.kind === 'extends' || r.kind === 'implements')).map((r) => r.to)
  const ancestors = (id: string): DesignClass[] => {
    const seen = new Set<string>()
    const out: DesignClass[] = []
    const walk = (x: string) => {
      for (const p of parents(x)) {
        if (seen.has(p)) continue
        seen.add(p)
        const pc = byId.get(p)
        if (pc) out.push(pc)
        walk(p)
      }
    }
    walk(id)
    return out
  }
  const out: Finding[] = []
  for (const c of d.classes) {
    const up = ancestors(c.id)
    if (!up.length) continue
    const own = new Set(c.fields.map((f) => f.name))
    const inherited = new Set(up.flatMap((p) => p.fields.map((f) => f.name)).filter((f) => !own.has(f)))
    for (const m of c.methods) {
      if (m.kind === 'constructor' || m.static) continue
      // the nearest ancestor that has a method of that name
      const p = up.find((a) => a.methods.some((x) => x.name === m.name && x.kind === m.kind))
      if (!p) continue
      const base = p.methods.find((x) => x.name === m.name && x.kind === m.kind)!
      const at = { file: m.body?.file ?? c.file, line: m.body?.line ?? m.line }
      if (m.throwsOnly && !base.throwsOnly) {
        out.push({ check: 'broken-promise', classes: [c.id, p.id], methods: [`${c.name}.${m.name}`, `${p.name}.${base.name}`], at: [at], values: { cls: c.name, parent: p.name, method: m.name, how: 'refuses', field: '' } })
        continue
      }
      if (base.abstract) continue
      const extra = m.writes.filter((f) => inherited.has(f) && !base.writes.includes(f))
      if (extra.length)
        out.push({ check: 'broken-promise', classes: [c.id, p.id], methods: [`${c.name}.${m.name}`, `${p.name}.${base.name}`], at: [at], values: { cls: c.name, parent: p.name, method: m.name, how: 'writes', field: extra.join(', ') } })
    }
  }
  return out
}

function longChains(d: Design): Finding[] {
  const out: Finding[] = []
  for (const c of d.classes)
    for (const m of c.methods) {
      if (!m.chains.length) continue
      const file = m.body?.file ?? c.file
      const worst = m.chains.reduce((a, b) => (b.hops > a.hops ? b : a))
      out.push({
        check: 'long-chain',
        classes: [c.id],
        methods: [`${c.name}.${m.name}`],
        at: m.chains.map((x) => ({ file, line: x.line })),
        values: { cls: c.name, method: m.name, chain: worst.text, hops: worst.hops, count: m.chains.length },
      })
    }
  return out
}

/** Every design check on a design, in the order of CHECKS. */
export function checkDesign(d: Design, o: CheckOptions = {}): Finding[] {
  return [...tooManyJobs(d), ...cycles(d), ...hubChurn(d, o), ...brokenPromise(d), ...longChains(d)]
}

export function checkOf(id: CheckId): Check {
  return CHECKS.find((c) => c.id === id)!
}

/* ---------------- The change request (FEATURES.md B11) ---------------- */

export interface ChangeSide {
  design: Design
  /** the project's files (path → text) */
  files: Record<string, string>
}

export interface TouchedFile {
  file: string
  /** lines taken out, numbered in the code before */
  removed: number[]
  /** lines put in, numbered in the code after */
  added: number[]
}

export interface Footprint {
  files: TouchedFile[]
  /** classes the change touches (names; new and removed ones too), sorted */
  classes: string[]
  /** methods it touches, as 'ClassName.method', sorted */
  methods: string[]
  /** of those, the ones that were already there: what the change had to open up (a good design touches few) */
  existing: { classes: string[]; methods: string[] }
  /** every line taken out or put in */
  lines: number
}

/** Where each line belongs: the class and method holding it. */
function owners(design: Design, file: string) {
  const own: { cls: string; method: string | null; from: number; to: number }[] = []
  for (const c of design.classes) {
    if (c.file === file) own.push({ cls: c.name, method: null, from: c.line, to: c.endLine })
    for (const m of c.methods) {
      const f = m.body?.file ?? c.file
      if (f !== file) continue
      own.push({ cls: c.name, method: `${c.name}.${m.name}`, from: m.body?.line ?? m.line, to: m.body?.endLine ?? m.endLine })
    }
  }
  return own
}

/**
 * What a change touches: every line taken out or put in, and the classes and
 * methods holding them on either side. A line put in between two lines of a
 * method touches that method in the code before too, so the same change is
 * lit on both pictures.
 */
export function footprint(before: ChangeSide, after: ChangeSide): Footprint {
  const files: TouchedFile[] = []
  const classes = new Set<string>()
  const methods = new Set<string>()
  const paths = [...new Set([...Object.keys(before.files), ...Object.keys(after.files)])].sort(byName)
  for (const file of paths) {
    const a = lines(before.files[file] ?? '').map((l) => l.replace(/\r?\n$/, ''))
    const b = lines(after.files[file] ?? '').map((l) => l.replace(/\r?\n$/, ''))
    const hs = hunks(a, b)
    if (!hs.length) continue
    const removed: number[] = []
    const added: number[] = []
    const ownA = owners(before.design, file)
    const ownB = owners(after.design, file)
    const mark = (own: typeof ownA, line: number, inside = false) => {
      for (const o of own)
        if (inside ? o.from < line && line <= o.to : o.from <= line && line <= o.to) {
          classes.add(o.cls)
          if (o.method) methods.add(o.method)
        }
    }
    for (const h of hs) {
      for (let i = h.a0; i < h.a1; i++) {
        removed.push(i + 1)
        mark(ownA, i + 1)
      }
      for (let j = h.b0; j < h.b1; j++) {
        added.push(j + 1)
        mark(ownB, j + 1)
      }
      // lines only put in: the gap after line a0 of the code before; only taken out: the gap after line b0 of the code after
      if (h.a0 === h.a1 && h.a0 > 0) mark(ownA, h.a0 + 1, true)
      if (h.b0 === h.b1 && h.b0 > 0) mark(ownB, h.b0 + 1, true)
    }
    files.push({ file, removed, added })
  }
  const had = new Set(before.design.classes.map((c) => c.name))
  const hadMethods = new Set(before.design.classes.flatMap((c) => c.methods.map((m) => `${c.name}.${m.name}`)))
  const sortedClasses = [...classes].sort(byName)
  const sortedMethods = [...methods].sort(byName)
  return {
    files,
    classes: sortedClasses,
    methods: sortedMethods,
    existing: { classes: sortedClasses.filter((c) => had.has(c)), methods: sortedMethods.filter((m) => hadMethods.has(m)) },
    lines: files.reduce((n, f) => n + f.removed.length + f.added.length, 0),
  }
}
