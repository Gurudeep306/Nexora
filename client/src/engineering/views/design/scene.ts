/*
  The code design view's pictures (P44; FEATURES.md B19, VISUALS.md §7),
  drawn by Nexora Motion's `classes` kind: a card per class (its kind, name,
  fields and methods, as UML draws them) and the relations between them
  (extends and implements to a hollow triangle, has from a hollow diamond,
  uses dashed). Three pictures:

  - `designFrame`: the classes at rest, optionally with a design check's
    finding lit (its classes, methods and links in the warning colour) or a
    change request's footprint (what it touches, in the accent colour);
  - `liveFrames`: the run, one picture per story step: objects appear as
    cards under their class with their field values, the step's call
    travels from the calling object to the called one and lights the method
    on its class, a lost update (a race) lights the field in the error
    colour.

  Where things sit comes from `gridOf` (ELK's layered layout, base classes
  on top, a whole above its parts) or, until ELK has loaded, `simpleGrid`.
  Objects take the rows under the classes, in their class's column, in the
  order they are made (at most MAX_OBJECTS per class are drawn; the lists
  name every one). Every class, object and call is also a sentence
  (`designLines`, `stepList`), so nothing depends on the picture or on colour.
*/
import { motion, type CardRowSpec, type ClassesApi, type Motion } from '../../../motion/record.ts'
import type { Frame, Tone } from '../../../motion/model.ts'
import type { EngineEvent } from '../../contracts.ts'
import type { Translator } from '../../i18n/t.ts'
import type { Design, DesignClass, DesignField, DesignMethod, Visibility } from '../../engines/map/core/design.ts'
import type { Finding, Footprint } from '../../design/smells.ts'
import { liveDesign, objectName, type LiveDesign } from '../../design/live.ts'
import { layered } from '../../adapters/layout.ts'
import { eventLine, rangeOf, shownValue, type StepRange } from '../run.ts'
import { STATES } from '../grammar.ts'

export type Grid = Record<string, [number, number]>

/** Objects drawn per class (the rest are in the lists). */
export const MAX_OBJECTS = 3

export const classBlock = (id: string) => `c:${id}`
export const objectBlock = (obj: number) => `o:${obj}`
/** The class id (or object number) a block stands for. */
export function ofBlock(id: string): { cls: string } | { obj: number } | null {
  if (id.startsWith('c:')) return { cls: id.slice(2) }
  const m = /^o:(\d+)$/.exec(id)
  return m ? { obj: Number(m[1]) } : null
}

const MARK: Record<Visibility, string> = { public: '+', private: '-', protected: '#', package: '~' }

export function fieldText(f: DesignField): string {
  return `${MARK[f.visibility]}${f.static ? 'static ' : ''}${f.name}${f.type ? `: ${f.type}` : ''}`
}

export function methodText(m: DesignMethod): string {
  return `${MARK[m.visibility]}${m.static ? 'static ' : ''}${m.name}(${m.params.map((p) => p.name).join(', ')})${m.returns ? `: ${m.returns}` : ''}`
}

/** The small line over a class's name («interface»), or none for a plain class. */
function kindLine(c: DesignClass): string | undefined {
  return c.kind === 'class' ? undefined : `«${c.kind}»`
}

function classRows(c: DesignClass): CardRowSpec[] {
  return [
    ...c.fields.map((f) => ({ key: f.name, section: 'f' as const, text: fieldText(f) })),
    ...c.methods.map((m, i) => ({ key: `${m.name}#${i}`, section: 'm' as const, text: methodText(m) })),
  ]
}

/** The row key of a class's method, by name (the first of that name). */
function methodKey(c: DesignClass, name: string): string | null {
  const i = c.methods.findIndex((m) => m.name === name)
  return i < 0 ? null : `${name}#${i}`
}

/* ------------------------------------------------------------------ grid */

/** The edges a layout follows: base above its subclasses, a whole above its parts, a user above what it uses. */
function layoutEdges(d: Design) {
  const known = new Set(d.classes.map((c) => c.id))
  return d.relations
    .filter((r) => known.has(r.from) && known.has(r.to) && r.from !== r.to)
    .map((r) => (r.kind === 'extends' || r.kind === 'implements' ? { from: r.to, to: r.from } : { from: r.from, to: r.to }))
}

/** A quick layered placement: a class's row is its longest path from the top; columns in the design's order. */
export function simpleGrid(d: Design): Grid {
  const row = new Map(d.classes.map((c) => [c.id, 0]))
  const edges = layoutEdges(d)
  for (let round = 0; round < d.classes.length; round++) {
    let moved = false
    for (const e of edges) {
      const r = (row.get(e.from) ?? 0) + 1
      if (r > (row.get(e.to) ?? 0) && r < d.classes.length) {
        row.set(e.to, r)
        moved = true
      }
    }
    if (!moved) break
  }
  const cols = new Map<number, number>()
  const out: Grid = {}
  for (const c of d.classes) {
    const r = row.get(c.id) ?? 0
    const k = cols.get(r) ?? 0
    cols.set(r, k + 1)
    out[c.id] = [k, r]
  }
  return out
}

/** ELK positions as grid cells: a row per layer (cards whose spans overlap), columns by where each card's middle falls. */
export function gridFromPositions(pos: Record<string, { x: number; y: number; w: number; h: number }>): Grid {
  const ids = Object.keys(pos).sort()
  if (!ids.length) return {}
  // rows: cards in one layer overlap top to bottom (ELK centres a layer's cards on one line)
  const byMid = [...ids].sort((a, b) => pos[a].y + pos[a].h / 2 - (pos[b].y + pos[b].h / 2) || (a < b ? -1 : 1))
  const row = new Map<string, number>()
  let r = -1
  let bottom = -Infinity
  for (const id of byMid) {
    const mid = pos[id].y + pos[id].h / 2
    if (mid > bottom) {
      r++
      bottom = -Infinity
    }
    row.set(id, r)
    bottom = Math.max(bottom, pos[id].y + pos[id].h)
  }
  // columns: card middles sorted, a new column wherever the next middle is clear of the last one
  const mids = ids.map((id) => ({ id, x: pos[id].x + pos[id].w / 2 })).sort((a, b) => a.x - b.x || (a.id < b.id ? -1 : 1))
  const col = new Map<string, number>()
  let c = -1
  let last = -Infinity
  for (const m of mids) {
    if (m.x - last > 60) c++
    col.set(m.id, c)
    last = m.x
  }
  const out: Grid = {}
  const taken = new Set<string>()
  for (const id of ids) {
    let k = col.get(id) ?? 0
    const rr = row.get(id) ?? 0
    while (taken.has(`${k},${rr}`)) k++
    taken.add(`${k},${rr}`)
    out[id] = [k, rr]
  }
  return out
}

/** The grid from ELK (layered, downwards), with each card at its real size. */
export async function elkGrid(d: Design): Promise<Grid> {
  if (!d.classes.length) return {}
  const sizes = new Map(d.classes.map((c) => [c.id, cardBox(c)]))
  const pos = await layered(
    {
      nodes: d.classes.map((c) => ({ id: c.id, width: sizes.get(c.id)!.w, height: sizes.get(c.id)!.h })),
      edges: layoutEdges(d).map((e, i) => ({ id: `e${i}`, ...e })),
    },
    { 'elk.direction': 'DOWN', 'elk.layered.cycleBreaking.strategy': 'GREEDY', 'elk.spacing.nodeNode': '64', 'elk.layered.spacing.nodeNodeBetweenLayers': '72' },
  )
  const withW: Record<string, { x: number; y: number; w: number; h: number }> = {}
  for (const [id, p] of Object.entries(pos)) withW[id] = { ...p, ...sizes.get(id)! }
  return gridFromPositions(withW)
}

/** A rough card size for ELK (Nexora Motion measures the real one). */
function cardBox(c: DesignClass) {
  const rows = classRows(c)
  const longest = Math.max(c.name.length * 9, ...rows.map((r) => r.text.length * 7.6))
  return { w: Math.max(132, Math.min(300, longest + 24)), h: 40 + rows.length * 17 + 24 }
}

/* --------------------------------------------------------------- pictures */

function drawClasses(d: Design, grid: Grid): { m: Motion; cl: ClassesApi; links: Map<string, string> } {
  const m = motion({ id: 'eng-design', eyebrow: '', title: '' })
  const cl = m.classes('design')
  const fallback = simpleGrid(d)
  for (const c of d.classes) cl.card(classBlock(c.id), c.name, classRows(c), grid[c.id] ?? fallback[c.id], { kind: kindLine(c) })
  const links = new Map<string, string>()
  for (const r of d.relations) {
    if (r.from === r.to || !m.blocks[classBlock(r.from)] || !m.blocks[classBlock(r.to)]) continue
    const label = r.kind === 'has' && r.via ? `${r.via.replace(/^#/, '')}${r.many ? ' *' : ''}` : undefined
    links.set(`${r.from}>${r.to}`, cl.relate(classBlock(r.from), classBlock(r.to), r.kind, { label }))
  }
  return { m, cl, links }
}

export type DesignMark = { kind: 'finding'; finding: Finding } | { kind: 'change'; footprint: Footprint }

/** The classes at rest, one picture; with a finding or a change lit. */
export function designFrame(d: Design, grid: Grid, t: Translator, mark?: DesignMark): { frames: Frame[]; titles: string[] } {
  const { m, cl, links } = drawClasses(d, grid)
  const byName = new Map(d.classes.map((c) => [c.name, c]))
  const light = (ids: string[], methods: string[], tone: Tone) => {
    for (const id of ids) if (m.blocks[classBlock(id)]) m.block(classBlock(id)).tone = tone
    for (const qm of methods) {
      const [cn, mn] = qm.split('.')
      const c = byName.get(cn)
      const k = c && methodKey(c, mn)
      if (c && k && m.blocks[classBlock(c.id)]) cl.row(classBlock(c.id), 'm', k, { tone })
    }
  }
  let title = t('eng.ui.code-design.at-rest', { count: d.classes.length })
  if (mark?.kind === 'finding') {
    const f = mark.finding
    // a hub's dependants are not at fault: only the hub is lit, with the links into it
    light(f.check === 'hub-churn' ? f.classes.slice(0, 1) : f.classes, f.methods, STATES.risk.tone)
    if (f.check === 'cycle' && f.loop) {
      const idOf = (name: string) => f.classes.find((c) => c.endsWith(`#${name}`))
      for (let i = 0; i + 1 < f.loop.length; i++) {
        const a = idOf(f.loop[i])
        const b = idOf(f.loop[i + 1])
        const l = a && b ? links.get(`${a}>${b}`) : undefined
        if (l) cl.tone(l, STATES.risk.tone)
      }
    }
    if (f.check === 'hub-churn') for (const r of d.relations) if (r.to === f.classes[0] && links.has(`${r.from}>${r.to}`)) cl.tone(links.get(`${r.from}>${r.to}`)!, STATES.risk.tone)
    title = t(`eng.ui.code-design.check.${f.check}.title`, f.values)
  } else if (mark?.kind === 'change') {
    const fp = mark.footprint
    light(d.classes.filter((c) => fp.classes.includes(c.name)).map((c) => c.id), fp.methods, STATES.current.tone)
    title = t('eng.ui.code-design.change.title', { classes: fp.classes.length, methods: fp.methods.length, lines: fp.lines })
  }
  m.step(title)
  return { frames: m.done().frames, titles: [title] }
}

/** Where each object goes: under its class (below the other objects in that column), in the order objects are made (the run's whole design, so nothing moves). */
function objectGrid(d: Design, grid: Grid, whole: LiveDesign): Map<number, [number, number]> {
  const fallback = simpleGrid(d)
  const at = (id: string) => grid[id] ?? fallback[id]
  const top = Math.max(-1, ...d.classes.map((c) => at(c.id)[1])) + 1
  const byName = new Map(d.classes.map((c) => [c.name, c]))
  let spare = Math.max(-1, ...d.classes.map((c) => at(c.id)[0])) + 1
  const spareCol = new Map<string, number>()
  const count = new Map<string, number>()
  const depth = new Map<number, number>()
  const out = new Map<number, [number, number]>()
  for (const o of whole.objects) {
    const c = byName.get(o.cls)
    let col: number
    if (c) col = at(c.id)[0]
    else {
      if (!spareCol.has(o.cls)) spareCol.set(o.cls, spare++)
      col = spareCol.get(o.cls)!
    }
    const k = count.get(o.cls) ?? 0
    count.set(o.cls, k + 1)
    if (k >= MAX_OBJECTS) continue
    // objects of classes that share a column stack in it, each in its own row
    const r = depth.get(col) ?? 0
    depth.set(col, r + 1)
    out.set(o.obj, [col, top + r])
  }
  return out
}

/** The live design: one picture per story step. */
export function liveFrames(d: Design, grid: Grid, events: readonly EngineEvent[], steps: readonly StepRange[], t: Translator): { frames: Frame[]; titles: string[] } {
  const { m, cl } = drawClasses(d, grid)
  const whole = liveDesign(events)
  const place = objectGrid(d, grid, whole)
  const byName = new Map(d.classes.map((c) => [c.name, c]))
  const titles: string[] = []
  let lastCall: string | null = null
  const objectWord = t('eng.ui.code-design.object')
  steps.forEach((s, k) => {
    const now = liveDesign(events, s.to)
    // rest: every card and row back to its resting colour, the last call gone
    cl.rest()
    for (const b of Object.values(m.blocks)) if (b.of === 'design') b.tone = 'base'
    if (lastCall) {
      delete m.links[lastCall]
      lastCall = null
    }
    for (const o of now.objects) {
      const at = place.get(o.obj)
      if (!at) continue
      const id = objectBlock(o.obj)
      if (!m.blocks[id]) {
        cl.card(id, objectName(now, o.obj), [], at, { kind: objectWord, group: 'object' })
        const c = byName.get(o.cls)
        if (c) cl.instance(id, classBlock(c.id))
      }
      for (const [f, v] of Object.entries(o.fields)) cl.row(id, 'f', f, { text: `${f} = ${shownValue(v)}` })
      if (o.born >= s.from) m.block(id).tone = STATES.current.tone
      for (const h of o.history) {
        if (h.seq < s.from) continue
        cl.row(id, 'f', h.field, { tone: h.race ? STATES.blocked.tone : STATES.changed.tone })
        if (h.race) m.block(id).tone = STATES.blocked.tone
      }
    }
    // this step's calls: each lights its method on its class; the newest travels between object cards
    const here = now.calls.filter((c) => c.seq >= s.from && c.seq <= s.to)
    for (const c of here) {
      const cls = byName.get(c.cls ?? now.objects.find((o) => o.obj === c.obj)?.cls ?? '')
      const key = cls && methodKey(cls, c.fn)
      if (cls && key) cl.row(classBlock(cls.id), 'm', key, { tone: STATES.current.tone })
    }
    const last = here[here.length - 1]
    if (last && last.from && m.blocks[objectBlock(last.from)] && m.blocks[objectBlock(last.obj)] && last.from !== last.obj) {
      lastCall = cl.call(objectBlock(last.from), objectBlock(last.obj), `${last.fn}()`, STATES.current.tone)
    }
    const title = t('eng.ui.step-of', { step: k + 1, total: steps.length })
    titles.push(title)
    m.step(title)
  })
  if (!steps.length) {
    titles.push(t('eng.ui.code-design.at-rest', { count: d.classes.length }))
    m.step(titles[0])
  }
  return { frames: m.done().frames, titles }
}

/* ------------------------------------------------------------- in words */

/** The classes and their relations as sentences (the static picture's step list). */
export function designLines(d: Design, t: Translator): string[] {
  const name = new Map(d.classes.map((c) => [c.id, c.name]))
  const out: string[] = []
  for (const c of d.classes) {
    out.push(t('eng.ui.code-design.class-line', { kind: c.kind, name: c.name, fields: c.fields.length, methods: c.methods.length, file: c.file, line: c.line }))
    for (const r of d.relations) if (r.from === c.id && r.from !== r.to) out.push(t(`eng.ui.code-design.relation.${r.kind}`, { from: c.name, to: name.get(r.to) ?? r.to, via: (r.via ?? '').replace(/^#/, ''), line: r.line }))
  }
  return out
}

const LIVE_KINDS = new Set(['obj.create', 'obj.field', 'call.enter', 'call.exit', 'thread.switch'])

/** The live design's step list (CONTRACTS.md C5): what the step did, races said in words. */
export function stepList(events: readonly EngineEvent[], steps: readonly StepRange[], step: number, t: Translator): { seq: number; text: string }[] {
  const r = rangeOf(steps, step)
  if (!r) return []
  const d = liveDesign(events, r.to)
  const out: { seq: number; text: string }[] = []
  for (let q = r.from; q <= r.to; q++) {
    const e = events[q]
    if (!e || !LIVE_KINDS.has(e.kind)) continue
    // a plain function's call is not a message between objects
    if ((e.kind === 'call.enter' || e.kind === 'call.exit') && typeof e.data.obj !== 'number') continue
    out.push({ seq: e.seq, text: eventLine(t, e) })
    const race = e.kind === 'obj.field' ? (e.data.race as { with: number; read: unknown; now: unknown } | undefined) : undefined
    if (race) out.push({ seq: e.seq, text: t('eng.ui.code-design.race', { thread: Number(e.data.thread ?? 0), other: race.with, field: String(e.data.field), obj: objectName(d, e.data.obj as number), read: shownValue(race.read), now: shownValue(race.now) }) })
  }
  return out
}

/** Story steps for a run shown on its own (the gallery, a lab): a step ends after each object made, each method called or returned on an object, and each thread switch. */
export function designSteps(events: readonly EngineEvent[]): StepRange[] {
  const out: StepRange[] = []
  let from = 0
  for (const e of events) {
    const onObject = (e.kind === 'call.enter' || e.kind === 'call.exit') && typeof e.data.obj === 'number'
    if (!onObject && e.kind !== 'obj.create' && e.kind !== 'thread.switch') continue
    out.push({ from, to: e.seq })
    from = e.seq + 1
  }
  if (events.length && from <= events[events.length - 1].seq) out.push({ from, to: events[events.length - 1].seq })
  return out
}
