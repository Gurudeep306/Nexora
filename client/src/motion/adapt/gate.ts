/*
  Nexora Motion adapter: GATE solution scenes (client/src/gate/solution) →
  Motion frames. A solution's steps patch one scene frame after another; each
  resulting frame is converted here so the one library draws it: arrays,
  stacks, queues, tables, matrices, graphs, trees (B-tree nodes too),
  automata with their tape and stack, Gantt charts, pipelines, paging and
  cache tables, bit fields, number lines, Venn diagrams, bar charts, message
  sequence charts, circuits and K-maps. Equations and code listings are text,
  not pictures, and stay with the solution page (null here).

  Block ids are stable across steps (a cell's own id, else its position), so
  a moved value glides and a changed one cross-fades.
*/
import type { Block, Frame as MFrame, Link, Pointer, Region, Side, Structure as MStructure, Tone } from '../model.ts'
import type { Cell, CellObj, Frame as GFrame, GridMark, Tone as GTone, TreeNode } from '../../gate/solution/types.ts'
import { circuitDepths, cyclicRuns, evaluateCircuit, kmapAxes, kmapPos, simulatePaging } from '../../gate/solution/engine.ts'

const TONE: Record<GTone, Tone> = {
  default: 'base',
  accent: 'active',
  success: 'done',
  error: 'error',
  warning: 'warn',
  info: 'focus',
  muted: 'muted',
  cat1: 'cat1',
  cat2: 'cat2',
  cat3: 'cat3',
}
const tone = (t?: GTone): Tone => (t ? TONE[t] : 'base')

const obj = (c: Cell): CellObj => (c !== null && typeof c === 'object' ? c : { v: c })
const show = (v: string | number | null | undefined) => (v === null || v === undefined ? '' : String(v))

interface Ctx {
  blocks: Record<string, Block>
  links: Record<string, Link>
  pointers: Pointer[]
  structures: MStructure[]
  /** Extra chips for the frame's variable row (faults so far, the access result…). */
  vars: Record<string, string>
}

const cell = (c: Ctx, id: string, of: string, v: string | number | null | undefined, t: Tone, extra: Partial<Block> = {}) => {
  c.blocks[id] = { id, of, shape: 'cell', fields: [{ key: 'v', value: show(v) }], tone: t, ...extra }
  return id
}

/** Tone of a grid cell from marks (a cell, a whole row or a whole column). */
function markTone(hl: GridMark[] | undefined, r: number, col: number): Tone | null {
  let out: Tone | null = null
  for (const m of hl ?? []) if ((m.r === undefined || m.r === r) && (m.c === undefined || m.c === col)) out = tone(m.tone ?? 'accent')
  return out
}

/* ------------------------------------------------------------ sequences */

function array(c: Ctx, f: Extract<GFrame, { kind: 'array' }>, sid: string) {
  const toneAt = new Map<number, Tone>()
  for (const h of f.hl ?? []) {
    const [a, b] = Array.isArray(h.at) ? h.at : [h.at, h.at]
    for (let i = a; i <= b; i++) toneAt.set(i, tone(h.tone ?? 'accent'))
  }
  const base = f.indexBase ?? 0
  const ids = f.cells.map((x, i) => {
    const o = obj(x)
    return o.id ? `${sid}/${o.id}` : `${sid}:${i}`
  })
  if (f.variant === 'linked') {
    const slots: Record<string, number> = {}
    f.cells.forEach((x, i) => {
      const o = obj(x)
      slots[ids[i]] = i
      c.blocks[ids[i]] = {
        id: ids[i],
        of: sid,
        shape: 'record',
        under: o.sub,
        fields: [
          { key: 'data', label: 'data', value: show(o.v) },
          { key: 'next', label: 'next', value: ids[i + 1] ?? null, ref: true },
        ],
        tone: toneAt.get(i) ?? tone(o.tone),
      }
    })
    c.structures.push({ id: sid, kind: 'list', title: f.label, root: ids[0] ?? null, slots, float: {} })
  } else {
    f.cells.forEach((x, i) => {
      const o = obj(x)
      cell(c, ids[i], sid, o.v, toneAt.get(i) ?? tone(o.tone), { under: o.sub ?? (f.showIndex === false ? undefined : String(i + base)) })
    })
    const ranges: Region[] = (f.ranges ?? []).map((r, k) => ({ id: `${sid}~r${k}`, r0: 0, r1: 0, c0: r.from, c1: r.to, tone: tone(r.tone ?? 'info'), label: r.label }))
    c.structures.push({ id: sid, kind: 'array', title: f.label, order: ids, ranges })
  }
  for (const p of f.pointers ?? []) c.pointers.push({ name: `${sid}.${p.name}`, label: p.name, to: ids[p.at] ?? null, tone: tone(p.tone) })
}

function seq(c: Ctx, f: Extract<GFrame, { kind: 'stack' | 'queue' }>, sid: string) {
  const toneAt = new Map((f.hl ?? []).map((h) => [h.at, tone(h.tone ?? 'accent')]))
  const order = f.items.map((x, i) => {
    const o = obj(x)
    return cell(c, o.id ? `${sid}/${o.id}` : `${sid}:${i}`, sid, o.v, toneAt.get(i) ?? tone(o.tone), { under: o.sub })
  })
  c.structures.push({ id: sid, kind: f.kind, title: f.label ?? (f.kind === 'stack' ? 'Stack' : 'Queue'), order })
  const gone = f.kind === 'stack' ? f.popped : f.dequeued
  if (gone !== undefined) c.vars[f.kind === 'stack' ? 'popped' : 'dequeued'] = show(gone)
}

/* ---------------------------------------------------------------- tables */

function table(c: Ctx, f: Extract<GFrame, { kind: 'table' }>, sid: string) {
  const w = Math.max(...f.rows.map((r) => r.length), f.cols?.length ?? 0)
  const reveal = f.reveal ?? Infinity
  const cells = f.rows.map((row, r) =>
    Array.from({ length: w }, (_, k) => {
      const o = obj(row[k] ?? null)
      const hidden = r * w + k >= reveal
      return cell(c, `${sid}:${r}:${k}`, sid, hidden ? '' : o.v, hidden ? 'base' : (markTone(f.hl, r, k) ?? tone(o.tone)), { under: hidden ? undefined : o.sub })
    }),
  )
  ;(f.arrows ?? []).forEach((a, k) => {
    const from = `${sid}:${a.from[0]}:${a.from[1]}`
    const to = `${sid}:${a.to[0]}:${a.to[1]}`
    if (c.blocks[from] && c.blocks[to] && from !== to) c.links[`${sid}~a${k}`] = { id: `${sid}~a${k}`, from, to, directed: true, tone: tone(a.tone ?? 'accent') }
  })
  c.structures.push({ id: sid, kind: 'grid', title: f.corner, cells, colHeads: f.cols, rows: f.rowLabels, regions: [], spaced: !!f.arrows?.length })
}

function matrix(c: Ctx, f: Extract<GFrame, { kind: 'matrix' }>, sid: string) {
  f.terms.forEach((t, k) => {
    const id = `${sid}.${k}`
    if (typeof t === 'string') {
      c.structures.push({ id, kind: 'note', text: t })
      return
    }
    const cells = t.rows.map((row, r) => row.map((v, q) => cell(c, `${id}:${r}:${q}`, id, v, markTone(t.hl, r, q) ?? 'base')))
    c.structures.push({ id, kind: 'grid', title: t.name, cells, regions: [] })
  })
}

function pipeline(c: Ctx, f: Extract<GFrame, { kind: 'pipeline' }>, sid: string) {
  const last = Math.max(...f.rows.map((r) => r.start + r.cells.length - 1))
  const upto = f.upto ?? Infinity
  const cats: Tone[] = ['cat1', 'cat2', 'cat3', 'focus', 'warn']
  const stageTone = new Map<string, Tone>()
  const stall = (x: string) => x === '-' || x === '' || /^stall$/i.test(x)
  for (const r of f.rows) for (const s of r.cells) if (!stall(s) && !stageTone.has(s)) stageTone.set(s, cats[stageTone.size % cats.length])
  const cells = f.rows.map((row, r) =>
    Array.from({ length: last }, (_, k) => {
      const cyc = k + 1
      const at = cyc - row.start
      const s = at >= 0 && at < row.cells.length && cyc <= upto ? row.cells[at] : null
      if (s === null) return null
      return cell(c, `${sid}:${r}:${cyc}`, sid, stall(s) ? '–' : s, markTone(f.hl, r, cyc) ?? (stall(s) ? 'muted' : stageTone.get(s)!))
    }),
  )
  ;(f.forwards ?? []).forEach((a, k) => {
    const from = `${sid}:${a.from[0]}:${a.from[1]}`
    const to = `${sid}:${a.to[0]}:${a.to[1]}`
    if (c.blocks[from] && c.blocks[to]) c.links[`${sid}~f${k}`] = { id: `${sid}~f${k}`, from, to, directed: true, tone: 'active' }
  })
  c.structures.push({ id: sid, kind: 'grid', title: 'cycle', cells, rows: f.rows.map((r) => r.label), colHeads: Array.from({ length: last }, (_, k) => String(k + 1)), regions: [], spaced: !!f.forwards?.length })
  if (Number.isFinite(upto)) c.vars.cycle = String(upto)
}

function paging(c: Ctx, f: Extract<GFrame, { kind: 'paging' }>, sid: string) {
  const { cols } = simulatePaging(f)
  const upto = Math.min(f.upto ?? cols.length, cols.length)
  const rows: (string | null)[][] = []
  for (let s = 0; s < f.frames; s++)
    rows.push(
      cols.map((col, t) => {
        if (t >= upto) return cell(c, `${sid}:${s}:${t}`, sid, '', 'base')
        const touched = col.slot === s
        return cell(c, `${sid}:${s}:${t}`, sid, col.slots[s] ?? '', touched ? (col.hit ? 'done' : 'error') : t === upto - 1 ? 'focus' : 'base')
      }),
    )
  rows.push(cols.map((col, t) => cell(c, `${sid}:r:${t}`, sid, t < upto ? (col.hit ? 'hit' : 'F') : '', t < upto ? (col.hit ? 'done' : 'error') : 'base')))
  c.structures.push({ id: sid, kind: 'grid', title: `${f.policy}, ${f.frames} frames`, cells: rows, rows: [...Array.from({ length: f.frames }, (_, s) => `F${s + 1}`), ''], colHeads: cols.map((x) => String(x.ref)), regions: [] })
  const shown = cols.slice(0, upto)
  c.vars.faults = String(shown.filter((x) => !x.hit).length)
  c.vars.hits = String(shown.filter((x) => x.hit).length)
}

function cache(c: Ctx, f: Extract<GFrame, { kind: 'cache' }>, sid: string) {
  const ways = Math.max(...f.sets.map((s) => s.lines.length))
  const cells = f.sets.map((s, i) =>
    Array.from({ length: ways }, (_, w) => {
      const l = s.lines[w] ?? null
      const acc = f.access && f.access.set === i ? f.access : null
      const t: Tone = acc && acc.way === w ? (acc.result === 'hit' ? 'done' : 'error') : l?.tone ? tone(l.tone) : acc ? 'focus' : 'base'
      return cell(c, `${sid}:${i}:${w}`, sid, l ? l.tag : '—', t, { under: l?.note })
    }),
  )
  c.structures.push({ id: sid, kind: 'grid', title: 'set', cells, rows: f.sets.map((s, i) => s.label ?? String(i)), colHeads: Array.from({ length: ways }, (_, w) => `way ${w}`), regions: [] })
  if (f.access) c.vars.access = f.access.result === 'hit' ? 'HIT' : 'MISS'
}

function bits(c: Ctx, f: Extract<GFrame, { kind: 'bits' }>, sid: string) {
  f.rows.forEach((row, r) => {
    const id = `${sid}.${r}`
    const order: string[] = []
    const ranges: Region[] = []
    let at = 0
    row.fields.forEach((fl, k) => {
      const t = tone(fl.tone)
      ;[...fl.bits].forEach((b, i) => order.push(cell(c, `${id}:${at + i}`, id, b, t)))
      if (fl.label || row.fields.length > 1) ranges.push({ id: `${id}~f${k}`, r0: 0, r1: 0, c0: at, c1: at + fl.bits.length - 1, tone: fl.tone ? t : 'focus', label: fl.label })
      at += fl.bits.length
    })
    const title = [row.label, row.value].filter(Boolean).join('  =  ') || undefined
    c.structures.push({ id, kind: 'array', title, order, ranges, dense: true })
  })
}

/* ---------------------------------------------------------- graphs, trees */

function circlePos(ids: string[], R = ids.length <= 4 ? 1.2 : ids.length <= 8 ? 1.8 : 2.4) {
  const at: Record<string, [number, number]> = {}
  ids.forEach((id, i) => {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / Math.max(1, ids.length)
    at[id] = [R + R * Math.cos(a), R + R * Math.sin(a)]
  })
  return at
}

/** Layers by longest path from the sources (directed) or by distance from the first node. */
function layeredPos(ids: string[], edges: { from: string; to: string }[], directed: boolean) {
  const layer = new Map<string, number>(ids.map((id) => [id, 0]))
  if (directed) {
    for (let k = 0; k < ids.length; k++) for (const e of edges) if (layer.has(e.from) && layer.has(e.to) && layer.get(e.to)! < layer.get(e.from)! + 1) layer.set(e.to, Math.min(ids.length, layer.get(e.from)! + 1))
  } else {
    const seen = new Set([ids[0]])
    let front = [ids[0]]
    let d = 0
    while (front.length) {
      const next: string[] = []
      for (const u of front) {
        layer.set(u, d)
        for (const e of edges) {
          const v = e.from === u ? e.to : e.to === u ? e.from : null
          if (v && !seen.has(v)) {
            seen.add(v)
            next.push(v)
          }
        }
      }
      front = next
      d++
    }
  }
  const rows = new Map<number, string[]>()
  for (const id of ids) rows.set(layer.get(id)!, [...(rows.get(layer.get(id)!) ?? []), id])
  const widest = Math.max(...[...rows.values()].map((r) => r.length))
  const at: Record<string, [number, number]> = {}
  for (const [l, row] of rows) row.forEach((id, i) => (at[id] = [(widest - row.length) / 2 + i, l]))
  return at
}

/** Author positions, scaled to grid units when they were given in a larger box. */
function manualPos(items: { id: string; x?: number; y?: number }[]) {
  const xs = items.map((n) => n.x!)
  const ys = items.map((n) => n.y!)
  const x0 = Math.min(...xs)
  const y0 = Math.min(...ys)
  const span = Math.max(Math.max(...xs) - x0, Math.max(...ys) - y0)
  // Grid units read best spanning 2–5: a 0–1 box is spread out, a pixel box shrunk.
  const k = span > 12 ? span / 5 : span > 0 && span < 2 ? span / 2.6 : 1
  const at: Record<string, [number, number]> = {}
  for (const n of items) at[n.id] = [(n.x! - x0) / k, (n.y! - y0) / k]
  return at
}

const edgeKey = (from: string, to: string, directed: boolean) => (directed || from < to ? `${from}>${to}` : `${to}>${from}`)

function graph(c: Ctx, f: Extract<GFrame, { kind: 'graph' }>, sid: string) {
  const ids = f.nodes.map((n) => n.id)
  const allXY = f.nodes.every((n) => typeof n.x === 'number' && typeof n.y === 'number')
  const layout = f.layout ?? (allXY ? 'manual' : 'circle')
  const raw = layout === 'manual' && allXY ? manualPos(f.nodes) : layout === 'layered' ? layeredPos(ids, f.edges, !!f.directed) : circlePos(ids)
  const at: Record<string, [number, number]> = {}
  for (const n of f.nodes) {
    const id = `${sid}/${n.id}`
    at[id] = raw[n.id]
    c.blocks[id] = { id, of: sid, shape: 'circle', fields: [{ key: 'v', value: n.label ?? n.id }], tone: tone(f.tones?.[n.id] ?? n.tone), under: f.subs?.[n.id] ?? n.sub }
  }
  for (const e of f.edges) {
    if (!raw[e.from] || !raw[e.to]) continue
    const key = edgeKey(e.from, e.to, !!f.directed)
    const t = f.edgeTones?.[`${e.from}>${e.to}`] ?? (f.directed ? undefined : f.edgeTones?.[`${e.to}>${e.from}`]) ?? e.tone
    const id = `${sid}:${key}`
    c.links[id] = { id, from: `${sid}/${e.from}`, to: `${sid}/${e.to}`, directed: !!f.directed, label: e.w === undefined ? undefined : String(e.w), tone: tone(t), dashed: e.dashed }
  }
  c.structures.push({ id: sid, kind: 'graph', at })
}

function tree(c: Ctx, f: Extract<GFrame, { kind: 'tree' }>, sid: string) {
  const children: Record<string, (string | null)[]> = {}
  const edgeStyle: NonNullable<MStructure['edgeStyle']> = {}
  const used = new Set<string>()
  const add = (n: TreeNode, parent: string | null): string => {
    let base = `${sid}/${n.id ?? (Array.isArray(n.label) ? n.label.join('|') : String(n.label))}`
    while (used.has(base)) base += "'"
    used.add(base)
    const keys = Array.isArray(n.label)
    c.blocks[base] = {
      id: base,
      of: sid,
      shape: keys ? 'keys' : 'circle',
      fields: keys ? (n.label as (string | number)[]).map((k, i) => ({ key: `k${i}`, value: show(k) })) : [{ key: 'v', value: show(n.label as string | number) }],
      tone: tone(n.tone),
      under: n.sub,
    }
    if (parent && n.edge) edgeStyle[`${parent}>${base}`] = { label: n.edge }
    children[base] = (n.children ?? []).map((k) => (k ? add(k, base) : null))
    return base
  }
  const root = f.root ? add(f.root, null) : null
  const binary = Object.values(children).every((k) => k.length <= 2) && Object.values(children).some((k) => k.length === 2 && k.includes(null))
  c.structures.push({ id: sid, kind: 'tree', root, children, edgeStyle, binary: binary || undefined })
}

function automaton(c: Ctx, f: Extract<GFrame, { kind: 'automaton' }>, sid: string) {
  const ids = f.states.map((s) => s.id)
  const allXY = f.states.every((s) => typeof s.x === 'number' && typeof s.y === 'number')
  const layout = f.layout ?? (allXY ? 'manual' : 'row')
  const raw = layout === 'manual' && allXY ? manualPos(f.states) : layout === 'circle' ? circlePos(ids) : Object.fromEntries(ids.map((id, i) => [id, [i, 0] as [number, number]]))
  const at: Record<string, [number, number]> = {}
  const cur = new Set(f.current ?? [])
  let start: string | undefined
  for (const s of f.states) {
    const id = `${sid}/${s.id}`
    at[id] = raw[s.id]
    if (s.start) start = id
    c.blocks[id] = { id, of: sid, shape: 'circle', fields: [{ key: 'v', value: s.label ?? s.id }], tone: cur.has(s.id) ? 'active' : tone(s.tone), ring: s.accept }
  }
  for (const e of f.edges) {
    if (!raw[e.from] || !raw[e.to]) continue
    const id = `${sid}:${e.from}>${e.to}`
    c.links[id] = { id, from: `${sid}/${e.from}`, to: `${sid}/${e.to}`, directed: true, label: e.label, tone: tone(f.edgeTones?.[`${e.from}>${e.to}`] ?? e.tone) }
  }
  c.structures.push({ id: sid, kind: 'graph', at, start })
  if (f.tape) {
    const tid = `${sid}.tape`
    const order = f.tape.cells.map((x, i) => cell(c, `${tid}:${i}`, tid, x, f.tape!.head !== undefined && i < f.tape!.head ? 'muted' : 'base'))
    c.structures.push({ id: tid, kind: 'array', title: 'Input', order, dense: true })
    if (f.tape.head !== undefined) c.pointers.push({ name: `${tid}.head`, label: 'head', to: order[f.tape.head] ?? null, tone: 'active' })
  }
  if (f.stack) {
    const kid = `${sid}.stack`
    c.structures.push({ id: kid, kind: 'stack', title: 'Stack', order: f.stack.map((x, i) => cell(c, `${kid}:${i}`, kid, x, i === f.stack!.length - 1 ? 'focus' : 'base')) })
  }
}

/* ------------------------------------------------------------- timelines */

function gantt(c: Ctx, f: Extract<GFrame, { kind: 'gantt' }>, sid: string) {
  const upto = f.upto ?? Infinity
  const spans: NonNullable<MStructure['spans']> = {}
  f.lanes.forEach((lane, li) =>
    lane.bars.forEach((b) => {
      if (b.start >= upto) return
      const id = `${sid}:${li}:${b.label}:${b.start}`
      c.blocks[id] = { id, of: sid, shape: 'bar', fields: [{ key: 'v', value: b.label }], tone: tone(b.tone) === 'base' ? 'active' : tone(b.tone) }
      spans[id] = { lane: li, start: b.start, end: Math.min(b.end, upto) }
    }),
  )
  c.structures.push({
    id: sid,
    kind: 'timeline',
    lanes: f.lanes.map((l) => l.label ?? ''),
    spans,
    now: f.cursor ?? (Number.isFinite(upto) ? upto : null),
    ticks: (f.marks ?? []).map((m) => ({ label: m.label, at: m.t })),
  })
}

function sequence(c: Ctx, f: Extract<GFrame, { kind: 'sequence' }>, sid: string) {
  const upto = f.upto ?? Infinity
  for (const a of f.actors) cell(c, `${sid}:${a}`, sid, a, 'base', { group: 'actor' })
  const messages = f.messages
    .map((m, k) => ({ id: `${sid}~m${k}`, from: m.from, to: m.to, t0: m.t0, t1: m.t1 ?? m.t0 + 1, label: m.label, tone: tone(m.tone ?? (m.lost ? 'error' : 'accent')), lost: m.lost }))
    .filter((m) => m.t0 <= upto)
  c.structures.push({ id: sid, kind: 'sequence', actors: f.actors, messages, unit: f.unit })
}

/* ----------------------------------------------------------------- maths */

function numberline(c: Ctx, f: Extract<GFrame, { kind: 'numberline' }>, sid: string) {
  const pos: Record<string, number> = {}
  ;(f.points ?? []).forEach((p, i) => {
    const id = `${sid}:p${i}`
    c.blocks[id] = { id, of: sid, shape: 'dot', fields: [{ key: 'v', value: show(p.x) }], tone: tone(p.tone ?? 'accent'), caption: p.label ?? String(p.x) }
    pos[id] = p.x
  })
  c.structures.push({
    id: sid,
    kind: 'axis',
    axis: { min: f.min, max: f.max, step: f.step },
    pos,
    intervals: (f.intervals ?? []).map((iv, k) => ({ id: `${sid}~i${k}`, from: iv.from, to: iv.to, label: iv.label, tone: tone(iv.tone ?? 'accent'), open: iv.open })),
  })
}

function venn(c: Ctx, f: Extract<GFrame, { kind: 'venn' }>, sid: string) {
  c.structures.push({
    id: sid,
    kind: 'venn',
    sets: f.sets,
    regionText: Object.fromEntries(Object.entries(f.regions ?? {}).map(([k, v]) => [k, show(v)])),
    shade: (f.hl ?? []).map((h) => ({ region: h.region, tone: tone(h.tone ?? 'accent') })),
  })
}

function bars(c: Ctx, f: Extract<GFrame, { kind: 'bars' }>, sid: string) {
  const max = f.max ?? Math.max(1, ...f.bars.map((b) => Math.abs(b.value)))
  const order = f.bars.map((b, i) => cell(c, `${sid}:${i}`, sid, b.display ?? `${b.value}${f.unit ?? ''}`, tone(b.tone), { under: b.label, level: Math.abs(b.value) / max }))
  c.structures.push({ id: sid, kind: 'array', order })
}

/* ------------------------------------------------------------ circuits */

function circuit(c: Ctx, f: Extract<GFrame, { kind: 'circuit' }>, sid: string) {
  const depth = circuitDepths(f)
  if (typeof depth === 'string') return false
  const values = f.showValues === false ? null : evaluateCircuit(f)
  const maxD = Math.max(1, ...depth.values())
  const at: Record<string, [number, number]> = {}
  const byCol = new Map<number, string[]>()
  const place = (id: string, col: number) => byCol.set(col, [...(byCol.get(col) ?? []), id])
  f.inputs.forEach((i) => place(i.id, 0))
  // Gates in order of depth, each column sorted by the rows of what feeds it (fewer crossings).
  const row = new Map<string, number>()
  f.inputs.forEach((i, k) => row.set(i.id, k))
  const gates = [...f.gates].sort((a, b) => depth.get(a.id)! - depth.get(b.id)!)
  for (let d = 1; d <= maxD; d++) {
    const col = gates.filter((g) => depth.get(g.id) === d)
    col.sort((a, b) => avg(a.in.map((x) => row.get(x) ?? 0)) - avg(b.in.map((x) => row.get(x) ?? 0)))
    col.forEach((g, k) => {
      row.set(g.id, k + (avg(g.in.map((x) => row.get(x) ?? 0)) > k ? 0.5 : 0))
      place(g.id, d)
    })
  }
  f.outputs.forEach((o) => place(o.id, maxD + 1))
  for (const [col, ids] of byCol) {
    ids.sort((a, b) => (row.get(a) ?? 0) - (row.get(b) ?? 0))
    const span = Math.max(...[...byCol.values()].map((x) => x.length))
    ids.forEach((id, k) => (at[`${sid}/${id}`] = [col, (span - ids.length) / 2 + k]))
  }
  const val = (id: string) => (values ? values.get(id) : undefined)
  for (const i of f.inputs) {
    const id = `${sid}/${i.id}`
    const v = i.value ?? val(i.id)
    c.blocks[id] = { id, of: sid, shape: 'cell', group: 'io', caption: i.label ?? i.id, fields: [{ key: 'v', value: v === undefined ? '?' : v }], tone: v ? 'active' : 'base' }
  }
  for (const g of f.gates) {
    const id = `${sid}/${g.id}`
    const kind = g.type.toLowerCase() as Block['gate']
    c.blocks[id] = { id, of: sid, shape: 'gate', gate: kind, pins: g.in.length, group: 'gate', caption: g.label, fields: [{ key: 'v', value: g.type }], tone: g.tone ? tone(g.tone) : val(g.id) ? 'active' : 'base' }
    g.in.forEach((src, pin) => {
      const lid = `${sid}:${src}>${g.id}:${pin}`
      c.links[lid] = { id: lid, from: `${sid}/${src}`, to: id, directed: false, tone: val(src) ? 'active' : 'base', toPin: pin, flow: true }
    })
  }
  for (const o of f.outputs) {
    const id = `${sid}/${o.id}`
    const v = val(o.from)
    c.blocks[id] = { id, of: sid, shape: 'cell', group: 'io', caption: o.label ?? o.id, fields: [{ key: 'v', value: v === undefined ? '?' : v }], tone: v ? 'done' : 'base' }
    const lid = `${sid}:${o.from}>${o.id}:0`
    c.links[lid] = { id: lid, from: `${sid}/${o.from}`, to: id, directed: false, tone: v ? 'active' : 'base', toPin: 0, flow: true }
  }
  c.structures.push({ id: sid, kind: 'circuit', at })
  return true
}

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0)

function kmap(c: Ctx, f: Extract<GFrame, { kind: 'kmap' }>, sid: string) {
  const n = f.variables.length
  const { rows, cols } = kmapAxes(n)
  const rb = Math.floor(n / 2)
  const bin = (v: number, w: number) => (w ? v.toString(2).padStart(w, '0') : '')
  const ones = new Set(f.ones)
  const dcs = new Set(f.dcs ?? [])
  const hl = new Map((f.hl ?? []).map((h) => [h.cell, tone(h.tone ?? 'accent')]))
  const cells = rows.map((r, ri) =>
    cols.map((q, ci) => {
      const m = (r << (n - rb)) | q
      const v = ones.has(m) ? '1' : dcs.has(m) ? 'X' : '0'
      const id = cell(c, `${sid}:${ri}:${ci}`, sid, v, hl.get(m) ?? (v === '0' ? 'muted' : 'base'))
      c.blocks[id].fields.push({ key: 'corner', value: String(m) })
      return id
    }),
  )
  const cats: Tone[] = ['active', 'cat1', 'cat2', 'cat3', 'done', 'warn']
  const regions: Region[] = []
  ;(f.groups ?? []).forEach((g, k) => {
    const pos = g.cells.map((m) => kmapPos(n, m))
    const rr = cyclicRuns(pos.map((p) => p.r), rows.length)
    const cr = cyclicRuns(pos.map((p) => p.c), cols.length)
    if (!rr || !cr) return
    const t = g.tone ? tone(g.tone) : cats[k % cats.length]
    let first = true
    for (const [r0, r1] of rr)
      for (const [c0, c1] of cr) {
        const open: Side[] = []
        if (rr.length > 1) open.push(r0 === 0 ? 'top' : 'bottom')
        if (cr.length > 1) open.push(c0 === 0 ? 'left' : 'right')
        regions.push({ id: first ? `${sid}~g${k}` : `${sid}~g${k}.${r0}.${c0}`, r0, r1, c0, c1, tone: t, label: first ? g.label : undefined, open: open.length ? open : undefined })
        first = false
      }
  })
  const rv = f.variables.slice(0, rb).join('')
  const cv = f.variables.slice(rb).join('')
  c.structures.push({ id: sid, kind: 'grid', title: `${rv || '·'} \\ ${cv}`, cells, rows: rows.map((r) => bin(r, rb) || '·'), colHeads: cols.map((q) => bin(q, n - rb)), regions })
}

/* ----------------------------------------------------------------- entry */

function add(c: Ctx, f: GFrame, sid: string): boolean {
  switch (f.kind) {
    case 'array':
      array(c, f, sid)
      return true
    case 'stack':
    case 'queue':
      seq(c, f, sid)
      return true
    case 'table':
      table(c, f, sid)
      return true
    case 'matrix':
      matrix(c, f, sid)
      return true
    case 'graph':
      graph(c, f, sid)
      return true
    case 'tree':
      tree(c, f, sid)
      return true
    case 'automaton':
      automaton(c, f, sid)
      return true
    case 'gantt':
      gantt(c, f, sid)
      return true
    case 'pipeline':
      pipeline(c, f, sid)
      return true
    case 'paging':
      paging(c, f, sid)
      return true
    case 'cache':
      cache(c, f, sid)
      return true
    case 'bits':
      bits(c, f, sid)
      return true
    case 'numberline':
      numberline(c, f, sid)
      return true
    case 'venn':
      venn(c, f, sid)
      return true
    case 'bars':
      bars(c, f, sid)
      return true
    case 'sequence':
      sequence(c, f, sid)
      return true
    case 'circuit':
      return circuit(c, f, sid)
    case 'kmap':
      kmap(c, f, sid)
      return true
    case 'panels':
      return f.panels.every((p, i) => add(c, p, `${sid}.${i}`))
    default:
      return false
  }
}

/** Kinds Motion draws; equations and code listings stay text. */
export function gateDrawable(f: GFrame | null | undefined): boolean {
  if (!f) return false
  if (f.kind === 'equation' || f.kind === 'code') return false
  if (f.kind === 'panels') return f.panels.every(gateDrawable)
  if (f.kind === 'circuit') return typeof circuitDepths(f) !== 'string'
  return true
}

/** One solution frame as a Motion frame, or null when it is text (equation, code). */
export function gateFrame(f: GFrame): MFrame | null {
  const c: Ctx = { blocks: {}, links: {}, pointers: [], structures: [], vars: {} }
  if (!add(c, f, 's')) return null
  return { structures: c.structures, blocks: c.blocks, links: c.links, pointers: c.pointers, vars: c.vars, note: { title: f.title ?? '' } }
}
