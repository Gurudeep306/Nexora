/*
  All kinds of panels, and how the panels of a run stand together: one below the
  other, `beside` to the right of the one before where both have room.
  To add a kind: its type in ../picture.ts, a file here, one line in KINDS.
*/
import { textWidth } from '../../layout.ts'
import type { Panel, PanelKind } from '../picture.ts'
import { layout as sql, problems as sqlProblems } from '../../sql/code.ts'
import { layout as rel, problems as relProblems } from '../../sql/rel.ts'
import { layout as bits } from './bits.ts'
import { layout as formula } from './formula.ts'
import { layout as header } from './header.ts'
import type { Item, Layout, Placed, Pt } from './item.ts'
import { layout as lanes } from './lanes.ts'
import { layout as numbers } from './line.ts'
import { layout as map, problems as mapProblems } from './map.ts'
import { layout as plot } from './plot.ts'
import { layout as ruler, rulerProblems } from './ruler.ts'
import { layout as states, stateProblems } from './states.ts'
import { layout as table } from './table.ts'
import { layout as time } from './time.ts'
import { layout as unit } from './unit.ts'

const KINDS = { map, time, ruler, line: numbers, header, bits, unit, table, formula, plot, states, lanes, sql, rel } as unknown as Partial<Record<PanelKind, Layout<Panel>>>
/** Another course's own panels (../../computer/panels/): they are only loaded with its figures. */
export function addPanels(kinds: Record<string, unknown>, checks: Record<string, (p: never) => string[]> = {}) {
  // One reader opens figures of several courses, so a name may stand for one drawing only.
  const taken = Object.keys(kinds).filter((k) => k in KINDS && KINDS[k as PanelKind] !== kinds[k])
  if (taken.length) throw new Error(`panel kinds of two courses: ${taken.join(', ')}`)
  Object.assign(KINDS, kinds)
  Object.assign(CHECKS, checks)
}
/** What is wrong with one step of a panel, by kind. */
const CHECKS: Partial<Record<PanelKind, (p: never) => string[]>> = { map: mapProblems, ruler: rulerProblems, states: stateProblems, sql: sqlProblems, rel: relProblems }

const TITLE = 24
const TITLE_LINE = 17
const BELOW = 26
const BETWEEN = 28

/** A title in as many lines as it needs. */
const titleLines = (t: string, w: number) =>
  t.split(' ').reduce<string[]>((ls, word) => {
    const more = `${ls.at(-1)} ${word}`
    if (ls.length && textWidth(more, 13, false, 500) * 1.03 <= w) ls[ls.length - 1] = more
    else ls.push(word)
    return ls
  }, [])

export interface NetLayout {
  w: number
  h: number
  /** How much wider than the stage a panel would have to be: 1 when all fit. */
  over: number
  steps: Item[][]
  cut: string[]
}

const shift = (it: Item, id: string, dx: number, dy: number): Item => {
  const full = (n: string) => (n.startsWith(`${id}.`) ? n : `${id}.${n}`)
  const name = full(it.id)
  // `from` may name a thing of its own panel, or "panel.thing".
  const base = { ...it, id: name, from: it.from && (it.from.startsWith('p.') ? `${id}.${it.from}` : it.from), route: it.route?.map(([x, y]): Pt => [x + dx, y + dy]), spin: it.spin && ([it.spin[0], it.spin[1] + dx, it.spin[2] + dy, it.spin[3]] as Item['spin']), clip: it.clip && full(it.clip) }
  if (base.k === 'path') return { ...base, d: moveD(base.d, dx, dy) }
  if (base.k === 'point') return { ...base, x: base.x + dx, y: base.y + dy, drag: base.drag && { ...base.drag, x0: base.drag.x0 + dx, x1: base.drag.x1 + dx } }
  return { ...base, x: base.x + dx, y: base.y + dy }
}
const moveD = (d: string, dx: number, dy: number) => {
  let i = 0
  return d.replace(/-?\d+(\.\d+)?/g, (n) => String(Math.round((Number(n) + (i++ % 2 ? dy : dx)) * 10) / 10))
}

export function layoutNet(steps: Panel[][], width: number): NetLayout {
  const order: string[] = []
  for (const s of steps) for (const p of s) if (!order.includes(p.id)) order.push(p.id)
  const runs = order.map((id) => {
    const at = steps.map((s) => s.findIndex((p) => p.id === id))
    const shown = steps.flatMap((s, i) => (at[i] < 0 ? [] : [s[at[i]]]))
    const kind = shown[0].kind
    if (shown.some((p) => p.kind !== kind)) throw new Error(`the panel “${id}” changes its kind`)
    const lay = KINDS[kind]
    if (!lay) throw new Error(`there is no drawing for a “${kind}” panel yet`)
    return { id, shown, beside: !!shown[0].beside, on: at.map((a) => (a < 0 ? -1 : 0)), lay }
  })

  const out: Item[][] = steps.map(() => [])
  const cut = new Set<string>()
  let y = 0
  let over = 1
  type Run = (typeof runs)[number]
  const put = (r: Run, p: Placed, x: number, w: number) => {
    const lines = Math.max(0, ...r.shown.map((s) => (s.title ? titleLines(s.title, w).length : 0)))
    const above = lines ? TITLE + (lines - 1) * TITLE_LINE : 0
    const top = y + above
    let n = 0
    steps.forEach((_, i) => {
      if (r.on[i] < 0) return
      const title = r.shown[n].title
      if (title) titleLines(title, w).forEach((t, k) => out[i].push({ k: 'text', id: `${r.id}.title${k ? `.${k}` : ''}`, cls: 'nt-title', x, y: y + 7 + k * TITLE_LINE, t }))
      for (const it of p.steps[n]) out[i].push(shift(it, r.id, x, top))
      n++
    })
    over = Math.max(over, p.need / w)
    p.cut?.forEach((c) => cut.add(c))
    return above + p.h
  }
  for (let i = 0; i < runs.length; i++) {
    const [a, b] = [runs[i], runs[i + 1]]
    const room = width - BETWEEN
    const split = b?.beside && width >= 600 ? [0.5, 0.58, 0.42, 0.66, 0.34].map((k) => [room * k, room * (1 - k)]).map(([l, r]) => ({ l, r, pa: a.lay(a.shown, l), pb: b.lay(b.shown, r) })).find((c) => c.pa.need <= c.l && c.pb.need <= c.r && !c.pa.cut?.length && !c.pb.cut?.length && !c.pa.tight && !c.pb.tight) : undefined
    if (split) {
      const h = Math.max(put(a, split.pa, 0, split.l), put(b, split.pb, split.l + BETWEEN, split.r))
      y += h + BELOW
      i++
    } else y += put(a, a.lay(a.shown, width), 0, width) + BELOW
  }
  return { w: width, h: Math.max(1, Math.round(y - BELOW)), over, steps: out, cut: [...cut] }
}

/** From the first thing at the left to the last at the right, over the whole run. Formulas are left out: they fit themselves. */
export function spread(lay: NetLayout): number {
  let [l, r] = [Infinity, -Infinity]
  const see = (a: number, b: number) => {
    l = Math.min(l, a)
    r = Math.max(r, b)
  }
  for (const it of lay.steps.flat()) {
    if (it.k === 'tex' || it.k === 'tap' || it.k === 'live') continue
    if (it.k === 'text') {
      const w = textWidth(it.t, 13, false, 600)
      const x = it.x - (it.anchor === 'middle' ? w / 2 : it.anchor === 'end' ? w : 0)
      see(x, x + w)
    } else if (it.k === 'path') (it.d.match(/-?\d+(\.\d+)?/g) ?? []).forEach((n, i) => i % 2 || see(Number(n), Number(n)))
    else if (it.k === 'point' || it.k === 'part') see(it.x - 40, it.x + 40)
    else see(it.x, it.x + it.w)
  }
  return r > l ? r - l : lay.w
}

/** What is wrong with the panels of a run, before they are placed. */
export function panelProblems(steps: Panel[][]): string[] {
  const out: string[] = []
  steps.forEach((s, i) => {
    if (!s.length) out.push(`step ${i + 1} shows nothing`)
    if (s.length > 3) out.push(`step ${i + 1} has ${s.length} panels; at most 3`)
    if (new Set(s.map((p) => p.id)).size < s.length) out.push(`step ${i + 1} has two panels with one id`)
    for (const p of s) out.push(...(CHECKS[p.kind]?.(p as never) ?? []).map((x) => `step ${i + 1}: ${x}`))
  })
  return out
}
