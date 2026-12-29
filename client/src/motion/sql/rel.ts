/*
  Tables as SQL sees them: named columns, rows that glide when they are sorted,
  joined, grouped or kept, and cells that come out of other cells. A table keeps
  its left edge through a run, so a new column does not move the old ones.
  Too narrow: soft columns go first, then the tables stand under each other.
*/
import { textWidth } from '../layout.ts'
import type { Item, Layout } from '../network/panels/item.ts'
import type { RelCell, RelCol, RelPanel, RelTable } from './panels.ts'

const ROW = 23
const WRAP = 15
const HEAD = 24
const NAME = 23
const MORE = 20
const MARK = 20
const GROUP = 9
/** Room for lines that go round the right side of tables under each other. */
const BOW = 46
const SIZE = 12.5
const colId = (c: RelCol) => c.id ?? c.name
const value = (c: RelCell): { v: string | null; tone?: string; from?: string } => (c !== null && typeof c === 'object' ? c : { v: c })
/** A blank at the end of a text would not be seen: it is drawn as a dot. */
const shown = (v: string | null) => (v === null ? 'NULL' : v === '' ? '’’' : v.replace(/^ +| +$/g, (x) => '·'.repeat(x.length)))
/** Digits are drawn all as wide as 0 (tabular-nums), so they are measured so. */
const wide = (t: string, head = false) => textWidth(t.replace(/\d/g, '0'), head ? 12 : SIZE, false, head ? 500 : 600)

interface Plan {
  cols: { c: RelCol; at: number; x: number; w: number }[]
  /** Heights of the rows, in the table's own order. */
  hs: number[]
  marks: boolean
  w: number
  /** With the name over it, which may be wider than a table of one narrow column. */
  out: number
  h: number
}

export const layout: Layout<RelPanel> = (steps, width) => {
  /** Columns left out, and the step from which on: what has gone for want of room does not come back. */
  const gone = new Map<string, number>()
  const key = (t: RelTable, c: RelCol) => `${t.id}#${colId(c)}`
  const isGone = (t: RelTable, c: RelCol, i: number) => !!c.soft && (gone.get(key(t, c)) ?? Infinity) <= i
  const linked = steps.some((s) => s.links?.length)
  const sign = (t: RelTable) => `${t.id}|${t.cols.map(colId).join('|')}`
  const texts = new Map<string, string[][]>()
  const marked = new Set<string>()
  for (const s of steps)
    for (const t of s.tables) {
      const all = texts.get(sign(t)) ?? t.cols.map((c) => [c.name])
      t.rows.forEach((r) => r.cells.forEach((c, i) => all[i]?.push(shown(value(c).v))))
      t.cols.forEach((c, i) => all[i].push(c.name))
      texts.set(sign(t), all)
      if (t.rows.some((r) => r.mark)) marked.add(t.id)
    }
  const PAD = width < 420 ? 5 : 9
  const words = (t: string, w: number) =>
    t.split(' ').reduce<string[]>((ls, word) => {
      const more = `${ls.at(-1)} ${word}`
      if (ls.length && wide(more) <= w + 0.5) ls[ls.length - 1] = more
      else ls.push(word)
      return ls
    }, [])
  /** `tight`: long texts break between words. */
  const plan = (t: RelTable, tight: boolean, step: number): Plan => {
    const all = texts.get(sign(t))!
    let x = Math.max(PAD, 8)
    const cols = t.cols.flatMap((c, at) => {
      if (isGone(t, c, step)) return []
      const w = Math.max(width < 420 ? 10 : 20, wide(c.name, true), ...all[at].map((v) => (tight ? Math.max(...v.split(' ').map((y) => wide(y))) : wide(v)))) + PAD
      const col = { c, at, x, w }
      x += w + PAD
      return [col]
    })
    const marks = marked.has(t.id)
    const hs = t.rows.map((r) => ROW + (Math.max(1, ...cols.map((c) => words(shown(value(r.cells[c.at] ?? null).v), c.w - PAD).length)) - 1) * WRAP)
    const gaps = t.rows.reduce((n, r, i) => n + Number(i > 0 && (r.group ?? '') !== (t.rows[i - 1].group ?? '')), 0) * GROUP
    const framed = t.rows.some((r) => r.group !== undefined) ? 6 : 0
    if (!t.rows.length) x = Math.max(x, PAD + wide('no rows'))
    const w = x + (marks ? MARK : 8 - PAD)
    return { cols, hs, marks, w, out: Math.max(w, t.name ? textWidth(t.name, SIZE, true, 600) + 4 : 0), h: (t.name ? NAME : 0) + HEAD + (hs.reduce((a, b) => a + b, 0) || ROW) + gaps + framed + (t.more ? MORE : 0) + 3 }
  }
  const between = linked ? (width < 420 ? 34 : 64) : width < 420 ? 14 : 30
  const row = (i: number, tight: boolean) => steps[i].tables.reduce((n, t) => n + plan(t, tight, i).out, 0) + between * (steps[i].tables.length - 1)
  const column = (i: number, tight: boolean) => Math.max(...steps[i].tables.map((t) => plan(t, tight, i).out))
  /** Leaves out soft columns, the last one first, until a step fits; false when it cannot. */
  const drop = (i: number, need: (i: number, tight: boolean) => number, room: number): boolean => {
    while (need(i, true) > room) {
      const soft = steps[i].tables.flatMap((t) => t.cols.flatMap((c, at) => (c.soft && !isGone(t, c, i) ? [{ k: key(t, c), at }] : [])))
      if (!soft.length) return false
      const last = Math.max(...soft.map((c) => c.at))
      gone.set(soft.find((c) => c.at === last)!.k, i)
    }
    return true
  }
  // Lines are worth more than a column that is not used; without lines the tables may as well stand under each other.
  const stacks = steps.map((s, i) => {
    if (row(i, true) <= width) return false
    const linked = !!s.links?.length
    const before = new Map(gone)
    if ((linked || s.tables.length < 2) && drop(i, row, width)) return false
    gone.clear()
    before.forEach((v, k) => gone.set(k, v))
    drop(i, column, width - (linked ? BOW : 0))
    return s.tables.length > 1
  })
  const inside = (l: { a: string; b: string }) => l.a.split(':')[0] === l.b.split(':')[0]
  const need = (i: number, tight: boolean) => (stacks[i] ? column(i, tight) + (steps[i].links?.length ? BOW : 0) : row(i, tight) + (steps[i].links?.some(inside) ? BOW : 0))
  const tights = steps.map((_, i) => need(i, false) > width)
  const full = Math.max(...steps.map((_, i) => need(i, tights[i])))
  const left = Math.max(0, (width - full) / 2)

  let h = 0
  const out = steps.map((s, step) => {
    const [stack, tight] = [stacks[step], tights[step]]
    const items: Item[] = []
    const front: Item[] = []
    const rows = new Map<string, { l: number; r: number; y: number }>()
    let [x, y] = [left, 0]
    // Tables side by side stand on one line, with or without a name.
    const named = s.tables.some((t) => t.name)
    for (const t of s.tables) {
      const p = plan(t, tight, step)
      const top = y + (named ? NAME : 0)
      const body = top + HEAD
      const framed = t.rows.some((r) => r.group !== undefined)
      if (t.name) items.push({ k: 'text', id: `${t.id}:name`, cls: 'sq-name-t', x: x + 2, y: y + NAME / 2 - 2, t: t.name, tone: t.tone })
      const end = p.h - (t.name ? NAME : 0) - (t.more ? MORE : 0) - 3
      items.push({ k: 'rect', id: `${t.id}:sheet`, cls: 'sq-sheet', x, y: top, w: p.w, h: end, r: 7, tone: t.tone })
      for (const c of p.cols) {
        if (c.c.tone) items.push({ k: 'rect', id: `${t.id}:${colId(c.c)}:col`, cls: 'sq-col', x: x + c.x - 3, y: top + 2, w: c.w + 4, h: end - 4, r: 5, tone: c.c.tone })
        front.push({ k: 'text', id: `${t.id}:head:${colId(c.c)}`, cls: 'sq-th', x: x + c.x, y: top + HEAD / 2, t: c.c.name, tone: c.c.tone })
      }
      items.push({ k: 'path', id: `${t.id}:rule`, cls: 'sq-rule', d: `M${(x + 1).toFixed(1)} ${body}L${(x + p.w - 1).toFixed(1)} ${body}` })
      let ry = body + (framed ? 3 : 0)
      let open: { g: string; y: number } | undefined
      const close = () => {
        if (open) items.push({ k: 'rect', id: `${t.id}:group:${open.g}`, cls: 'sq-group', x: x + 3, y: open.y, w: p.w - 6, h: ry - open.y, r: 6 })
        open = undefined
      }
      if (!t.rows.length) front.push({ k: 'text', id: `${t.id}:none`, cls: 'sq-more', x: x + PAD, y: ry + ROW / 2, t: 'no rows' })
      t.rows.forEach((r, i) => {
        const before = t.rows[i - 1]
        if (before && (before.group ?? '') !== (r.group ?? '')) {
          close()
          ry += GROUP
        }
        if (r.group !== undefined) open ??= { g: r.group, y: ry }
        const rh = p.hs[i]
        const id = `${t.id}:${r.id}`
        rows.set(`${t.id}:${r.id}`, { l: x, r: x + p.w, y: ry + rh / 2 })
        items.push({ k: 'rect', id, cls: 'sq-row', x: x + 4, y: ry + 1.5, w: p.w - 8, h: rh - 3, r: 5, tone: r.tone })
        for (const c of p.cols) {
          const cell = value(r.cells[c.at] ?? null)
          const tone = (cell.tone ?? r.tone) as Item['tone']
          if (cell.tone) items.push({ k: 'rect', id: `${id}:${colId(c.c)}:box`, cls: 'sq-cell', x: x + c.x - 4, y: ry + 2.5, w: c.w + 4, h: rh - 5, r: 4, tone })
          const ls = words(shown(cell.v), c.w - PAD)
          ls.forEach((w, k) => front.push({ k: 'text', id: `${id}:${colId(c.c)}${k ? `:${k}` : ''}`, cls: cell.v === null ? 'sq-null' : 'sq-td', x: x + c.x, y: ry + rh / 2 + (k - (ls.length - 1) / 2) * WRAP, t: w, tone, from: cell.from && `${s.id}.${cell.from}` }))
        }
        if (r.mark) {
          const [mx, my] = [x + p.w - MARK / 2 - 4, ry + rh / 2]
          const at = (a: number, b: number) => `${(mx + a).toFixed(1)} ${(my + b).toFixed(1)}`
          if (r.mark === 'unknown') front.push({ k: 'text', id: `${id}:mark`, cls: 'sq-ask', x: mx, y: my, t: '?', anchor: 'middle' })
          else front.push({ k: 'path', id: `${id}:mark`, cls: r.mark === 'yes' ? 'sq-yes' : 'sq-no', d: r.mark === 'yes' ? `M${at(-4.5, 0.5)}L${at(-1.5, 3.5)}L${at(4.5, -3.5)}` : `M${at(-3, -3)}L${at(3, 3)}M${at(3, -3)}L${at(-3, 3)}` })
        }
        ry += rh
      })
      close()
      if (t.more) front.push({ k: 'text', id: `${t.id}:more`, cls: 'sq-more', x: x + PAD, y: top + end + MORE / 2 + 1, t: t.more })
      if (stack) y += p.h + (named && !t.name ? NAME : 0) + 12
      else x += p.out + between
      h = Math.max(h, stack ? y - 12 : p.h + (named && !t.name ? NAME : 0))
    }
    if (s.links?.length) {
      const n = (v: number) => v.toFixed(1)
      const out = Math.max(...[...rows.values()].map((r) => r.r)) + BOW - 4
      for (const l of s.links) {
        const [a, b] = [rows.get(l.a), rows.get(l.b)]
        if (!a || !b) continue
        if (stack) {
          items.push({ k: 'path', id: `link:${l.a}>${l.b}`, cls: 'nt-curve sq-link', d: `M${n(a.r)} ${n(a.y)}C${n(out)} ${n(a.y)} ${n(out)} ${n(b.y)} ${n(b.r)} ${n(b.y)}`, tone: l.tone })
          continue
        }
        // Between two rows of one table the line goes round outside, never across the words.
        if (inside(l)) {
          const far = a.r + Math.min(BOW - 4, 16 + Math.abs(a.y - b.y) * 0.4)
          items.push({ k: 'path', id: `link:${l.a}>${l.b}`, cls: 'nt-curve sq-link', d: `M${n(a.r)} ${n(a.y)}C${n(far)} ${n(a.y)} ${n(far)} ${n(b.y)} ${n(b.r)} ${n(b.y)}`, tone: l.tone })
          continue
        }
        const [p, q] = a.r <= b.l ? [a.r, b.l] : [a.l, b.r]
        items.push({ k: 'path', id: `link:${l.a}>${l.b}`, cls: 'nt-curve sq-link', d: `M${n(p)} ${n(a.y)}C${n((p + q) / 2)} ${n(a.y)} ${n((p + q) / 2)} ${n(b.y)} ${n(q)} ${n(b.y)}`, tone: l.tone })
      }
    }
    return [...items, ...front]
  })
  return { h, need: full, steps: out, tight: gone.size > 0 || tights.includes(true) || stacks.includes(true) }
}

export function problems(p: RelPanel): string[] {
  const out: string[] = []
  const names = new Set(p.tables.map((t) => t.id))
  if (names.size < p.tables.length) out.push('two tables have one id')
  for (const t of p.tables) {
    if (new Set(t.rows.map((r) => r.id)).size < t.rows.length) out.push(`two rows of “${t.id}” have one id`)
    if (new Set(t.cols.map(colId)).size < t.cols.length) out.push(`two columns of “${t.id}” have one id`)
    if (t.rows.some((r) => r.cells.length !== t.cols.length)) out.push(`a row of “${t.id}” does not have ${t.cols.length} cells`)
  }
  const rows = new Set(p.tables.flatMap((t) => t.rows.map((r) => `${t.id}:${r.id}`)))
  for (const l of p.links ?? []) for (const e of [l.a, l.b]) if (!rows.has(e)) out.push(`a line ends at “${e}”, which is no row`)
  return out
}
