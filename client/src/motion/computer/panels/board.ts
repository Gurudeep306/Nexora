/*
  A circuit or a block diagram: parts at fixed places, wires between them, and
  things that travel along the wires. The drawing stays as it is through a run;
  a step only says what the parts hold and what is lit. A page that is too narrow
  for the wide drawing gets the narrow one, with the same ids.
*/
import { textWidth } from '../../layout.ts'
import { line, type Item, type Layout, type Pt } from '../../network/panels/item.ts'
import type { BoardPanel, BoardPart, BoardWire, Drawing, Tone } from '../picture.ts'
import { BIT, type How, onKey, RIM, rims, scale, shotOf, SMALLEST, UNIT, without } from './bench.ts'

const PKT = 21
const GATES = new Set(['and', 'or', 'not', 'buf', 'xor', 'nand', 'nor', 'xnor'])
const nameW = (t: string) => textWidth(t, 12, false, 600)
const valueW = (t: string) => textWidth(t, 12, true, 600)

/** The one that fits this width: a part keeps its id in both. */
const pick = (p: BoardPanel, width: number): Drawing => (p.narrow && p.wide.cols * UNIT > width ? p.narrow : p.wide)

const n1 = (v: number) => Math.round(v * 10) / 10

/** The outline of a gate in a box, its result at the right. Curves are cubic, so that they can be moved. */
export function gateD(shape: string, x: number, y: number, w: number, h: number): string {
  const ring = ['nand', 'nor', 'xnor', 'not'].includes(shape)
  const r = ring ? Math.min(3.4, h * 0.13) : 0
  const e = x + w - r * 2
  const m = y + h / 2
  const at = (...v: number[]) => v.map(n1).join(' ')
  const circle = ring ? `M${at(e, m)}C${at(e, m - r * 1.33, e + r * 2, m - r * 1.33, e + r * 2, m)}C${at(e + r * 2, m + r * 1.33, e, m + r * 1.33, e, m)}Z` : ''
  if (shape === 'not' || shape === 'buf') return `M${at(x, y)}L${at(e, m)}L${at(x, y + h)}Z${circle}`
  if (shape === 'and' || shape === 'nand') {
    const s = x + (e - x) * 0.45
    return `M${at(x, y)}L${at(s, y)}C${at(e + (e - s) * 0.02, y, e, m - h * 0.22, e, m)}C${at(e, m + h * 0.22, e + (e - s) * 0.02, y + h, s, y + h)}L${at(x, y + h)}Z${circle}`
  }
  const two = shape === 'xor' || shape === 'xnor'
  const l = two ? x + 4 : x
  const back = `C${at(l + w * 0.2, y + h * 0.68, l + w * 0.2, y + h * 0.32, l, y)}`
  const body = `M${at(l, y)}C${at(l + (e - l) * 0.55, y, l + (e - l) * 0.85, y + h * 0.25, e, m)}C${at(l + (e - l) * 0.85, y + h * 0.75, l + (e - l) * 0.55, y + h, l, y + h)}${back}Z`
  return body + (two ? `M${at(x - 1, y + h)}C${at(x - 1 + w * 0.2, y + h * 0.68, x - 1 + w * 0.2, y + h * 0.32, x - 1, y)}` : '') + circle
}

/** The trapezoid of a multiplexer, or the notched one of an ALU, giving its result towards `dir`. */
export function slantD(p: BoardPart, x: number, y: number, w: number, h: number): string {
  const dir = p.dir ?? 'right'
  const side = dir === 'right' || dir === 'left'
  // Drawn as if it looked right in a box a × b, then turned.
  const [a, b] = side ? [w, h] : [h, w]
  const cut = p.shape === 'alu' ? b * 0.24 : b * 0.2
  const pts: Pt[] = p.shape === 'alu' ? [[0, 0], [a, cut], [a, b - cut], [0, b], [0, b * 0.6], [a * 0.18, b * 0.5], [0, b * 0.4]] : [[0, 0], [a, cut], [a, b - cut], [0, b]]
  const turn = ([u, v]: Pt): Pt => (dir === 'right' ? [x + u, y + v] : dir === 'left' ? [x + w - u, y + v] : dir === 'down' ? [x + v, y + u] : [x + v, y + h - u])
  return `${line(...pts.map(turn))}Z`
}

function head(a: Pt, z: Pt, s: number): string {
  const l = Math.hypot(z[0] - a[0], z[1] - a[1]) || 1
  const [ux, uy] = [(z[0] - a[0]) / l, (z[1] - a[1]) / l]
  const at = (k: number): Pt => [z[0] - ux * s * 1.9 - uy * k, z[1] - uy * s * 1.9 + ux * k]
  return `${line(at(s), z, at(-s))}Z`
}

/** Stops the line short of its end, so that a thick wire does not stick out of its arrow head. */
const back = (a: Pt, z: Pt, by: number): Pt => {
  const l = Math.hypot(z[0] - a[0], z[1] - a[1]) || 1
  return [z[0] - ((z[0] - a[0]) / l) * Math.min(by, l * 0.9), z[1] - ((z[1] - a[1]) / l) * Math.min(by, l * 0.9)]
}

interface Look { how: How; name: string }

function look(p: BoardPart, values: string[], w: number, h: number, cut: Set<string>): Look {
  if (['group', 'photo', 'text', 'dot', 'power', 'ground'].includes(p.shape) || GATES.has(p.shape)) return { how: 'none', name: p.name ?? '' }
  if (BIT.has(p.shape)) return { how: 'alone', name: p.name ?? '' }
  const room = w - (p.shape === 'alu' || p.shape === 'mux' ? Math.min(w, 26) * 0.5 : 8)
  const v = Math.max(0, ...values.map(valueW))
  let name = p.name ?? ''
  if (nameW(name) > room && p.short) name = p.short
  const n = name ? nameW(name) : 0
  if (name && n > room + 1) cut.add(name)
  if (!v) return { how: 'none', name }
  if (v > room + 1) cut.add(values.reduce((a, b) => (valueW(b) > valueW(a) ? b : a)))
  if (!n) return { how: 'alone', name }
  if (p.shape === 'reg' && n + v + 8 <= room) return { how: 'beside', name }
  if (h >= 31) return { how: 'under', name }
  if (p.short && nameW(p.short) + v + 8 <= room) return { how: 'beside', name: p.short }
  cut.add(`${name} ${values.reduce((a, b) => (b.length > a.length ? b : a))}`)
  return { how: 'beside', name }
}

export const layout: Layout<BoardPanel> = (steps, width) => {
  const d = pick(steps[0], width)
  const [l, r] = rims(d)
  const cols = d.cols + l + r
  const k = scale(cols, width)
  const left = l * k + Math.max(-RIM * k, (width - cols * k) / 2)
  const cut = new Set<string>()
  const h = (d.rows + 2 * RIM) * k
  const bench = { id: 'bench', x: left - l * k, y: 0, w: cols * k, h }
  const P = ([x, y]: [number, number]): Pt => [left + x * k, (y + RIM) * k]
  const how = hows(steps, d)
  const looks = new Map(d.parts.map((p) => {
    const at = (u: number) => look(p, valuesOf(steps, p), p.at[2] * u, p.at[3] * u, cut)
    // With more room a longer name may fit, but the value stays where the picture has its display.
    const now = at(k)
    return [p.id, now.how === how.get(p.id) ? now : at(least(d))]
  }))
  const wires = new Map(d.wires.map((w) => [w.id, w]))
  // A drawing that grows has a picture for each stage; where one is missing, the whole run is drawn.
  const shots = steps.map((s) => (d.plain ? undefined : shotOf(without(d, s.hide), how, [l, r])))
  const photo = shots.every(Boolean)

  return {
    need: (cols - 2 * RIM) * UNIT,
    h,
    cut: [...cut],
    steps: steps.map((s, i) => {
      const shot = photo ? shots[i] : undefined
      const out: Item[] = d.plain ? [] : [shot ? { k: 'img', cls: 'cu-shot', href: shot, ...bench } : { k: 'rect', cls: 'cu-bench', r: 8, ...bench }]
      const hidden = new Set(s.hide)
      const shown = d.parts.filter((p) => !hidden.has(p.id))
      for (const p of shown) if (p.shape === 'group') out.push(...groupItems(p, P, k, s.tones?.[p.id]))
      for (const w of d.wires) if (!hidden.has(w.id)) out.push(...wireItems(w, P, s))
      for (const p of shown) if (p.shape !== 'group') out.push(...partItems(p, P, k, looks.get(p.id)!, s))
      s.tokens?.forEach((t) => {
        const pts = t.via.flatMap((v) => {
          const back = v.startsWith('-')
          const ps = wires.get(back ? v.slice(1) : v)?.pts.map(P) ?? []
          return back ? ps.reverse() : ps
        })
        if (!pts.length) return
        const w = Math.max(20, valueW(t.name) + 12)
        // It stands before the thing it goes into, with its front at the end of the wire.
        const [a, z] = [pts.at(-2) ?? pts[0], pts.at(-1)!]
        const flat = Math.abs(z[0] - a[0]) > Math.abs(z[1] - a[1])
        const end = back(a, z, (flat ? w : PKT) / 2)
        const x = Math.max(w / 2, Math.min(width - w / 2, end[0]))
        const y = Math.max(PKT / 2, Math.min(h - PKT / 2, end[1]))
        const route = [...pts.slice(0, -1)]
        const by = (dx: number, dy: number) => route.map(([u, v]): Pt => [Math.max(w / 2, Math.min(width - w / 2, u)) + dx, v + dy])
        out.push({ k: 'rect', id: `p.${t.id}.body`, cls: 'nt-packet', x: x - w / 2, y: y - PKT / 2, w, h: PKT, r: 6, tone: t.tone ?? 'now', route: by(-w / 2, -PKT / 2) })
        out.push({ k: 'text', id: `p.${t.id}.t`, cls: 'nt-packet-t cu-token', x, y, t: t.name, anchor: 'middle', tone: t.tone ?? 'now', route: by(0, 0) })
      })
      for (const p of shown) {
        const tap = s.taps?.[p.id]
        if (!tap) continue
        const [x, y] = P([p.at[0], p.at[1]])
        const [w, h] = [p.at[2] * k, p.at[3] * k]
        // A finger needs more room than a small switch has.
        const [gx, gy] = [Math.max(0, (30 - w) / 2), Math.max(0, (30 - h) / 2)]
        out.push({ k: 'tap', id: `tap.${p.id}`, x: Math.max(0, x - gx), y: Math.max(0, y - gy), w: Math.min(w + gx * 2, width), h: Math.min(h + gy * 2, bench.h), label: tap.label, set: tap.set, step: tap.step })
      }
      return out.map((it) => ('cls' in it ? { ...it, cls: `${it.cls} ${d.plain ? 'cp' : shot ? 'cb cs' : 'cb'}` } : it))
    }),
  }
}

/** The smallest scale this drawing is ever shown at. */
const least = (d: Drawing) => scale(rims(d).reduce((a, b) => a + b, d.cols), SMALLEST)
/** How every part shows its value, worked out at that scale. */
export const hows = (steps: BoardPanel[], d: Drawing) => new Map(d.parts.map((p) => [p.id, look(p, valuesOf(steps, p), p.at[2] * least(d), p.at[3] * least(d), new Set()).how]))
const valuesOf = (steps: BoardPanel[], p: BoardPart) => steps.map((s) => s.values?.[p.id] ?? '').filter(Boolean)

function groupItems(p: BoardPart, P: (q: [number, number]) => Pt, k: number, tone?: Tone): Item[] {
  const [x, y] = P([p.at[0], p.at[1]])
  return [
    { k: 'rect', id: `g.${p.id}`, cls: 'cu-group', x, y, w: p.at[2] * k, h: p.at[3] * k, r: 10, tone, layer: p.hue as never },
    ...(p.name ? [{ k: 'text' as const, id: `g.${p.id}.name`, cls: 'cu-group-n', x: x + 9, y: y + 12, t: p.name, tone }] : []),
  ]
}

function wireItems(w: BoardWire, P: (q: [number, number]) => Pt, s: BoardPanel): Item[] {
  const pts = w.pts.map(P)
  const bit = s.bits?.[w.id]
  const tone = s.tones?.[w.id]
  const cls = `cu-wire${w.bus ? ' cu-bus' : ''}${bit === undefined ? '' : ` cu-bit-${bit}`}`
  const size = w.bus ? 6 : 4
  const [a, z] = [pts.at(-2)!, pts.at(-1)!]
  const body = [...pts]
  if (w.arrow) body[body.length - 1] = back(a, z, size)
  if (w.arrow === 'both') body[0] = back(pts[1], pts[0], size)
  const out: Item[] = [{ k: 'path', id: `w.${w.id}`, cls, d: line(...body), tone }]
  if (w.arrow) out.push({ k: 'path', id: `w.${w.id}.head`, cls: `cu-head${bit === undefined ? '' : ` cu-bit-${bit}`}`, d: head(a, z, size), tone })
  if (w.arrow === 'both') out.push({ k: 'path', id: `w.${w.id}.tail`, cls: 'cu-head', d: head(pts[1], pts[0], size), tone })
  if (w.name && w.nameAt) out.push({ k: 'text', id: `w.${w.id}.name`, cls: 'nt-label', x: P(w.nameAt)[0], y: P(w.nameAt)[1], t: w.name, anchor: 'middle', tone })
  if (bit !== undefined && w.bitAt) out.push({ k: 'text', id: `w.${w.id}.bit`, cls: `cu-digit cu-bit-${bit}`, x: P(w.bitAt)[0], y: P(w.bitAt)[1], t: bit === 'x' ? '?' : String(bit), anchor: 'middle', tone })
  return out
}

function partItems(p: BoardPart, P: (q: [number, number]) => Pt, k: number, { how, name }: Look, s: BoardPanel): Item[] {
  const [x, y] = P([p.at[0], p.at[1]])
  const [w, h] = [p.at[2] * k, p.at[3] * k]
  const [mx, my] = [x + w / 2, y + h / 2]
  const tone = s.tones?.[p.id]
  const v = s.values?.[p.id] ?? ''
  const id = `n.${p.id}`
  const layer = p.hue as never
  const text = (part: string, cls: string, tx: number, ty: number, t: string, anchor?: 'middle' | 'end'): Item => ({ k: 'text', id: `${id}.${part}`, cls, x: tx, y: ty, t, anchor, tone })
  if (p.shape === 'photo') return [
    { k: 'img', id, cls: 'cu-photo', x, y, w, h, href: `/coa/things/${p.photo}.webp` },
    { k: 'rect', id: `${id}.edge`, cls: 'cu-photo-edge', x, y, w, h, r: 10, tone },
    ...(name ? [text('name', 'cu-name', mx, y + h + 10, name, 'middle')] : []),
    ...(v ? [text('v', 'cu-value', mx, y + h + 26, v, 'middle')] : []),
  ]
  if (p.shape === 'text') return [text('name', 'nt-label', mx, my, name, 'middle')]
  if (p.shape === 'dot') return [{ k: 'rect', id, cls: `cu-dot${v ? ` cu-bit-${v}` : ''}`, x: mx - 3.5, y: my - 3.5, w: 7, h: 7, r: 3.5, tone }]
  if (p.shape === 'power' || p.shape === 'ground') {
    const up = p.shape === 'power'
    const d = up ? line([mx, y + h], [mx, y + 6]) + line([mx - 9, y + 6], [mx + 9, y + 6]) : line([mx, y], [mx, y + h - 9]) + line([mx - 9, y + h - 9], [mx + 9, y + h - 9]) + line([mx - 5.5, y + h - 5], [mx + 5.5, y + h - 5]) + line([mx - 2, y + h - 1], [mx + 2, y + h - 1])
    return [{ k: 'path', id, cls: 'cu-sign', d, tone }, ...(name ? [text('name', 'nt-label', mx + 13, up ? y + 8 : y + h - 6, name)] : [])]
  }
  if (p.shape === 'nfet' || p.shape === 'pfet') {
    // The plate at the left of a channel; a lever that closes the way from top to bottom.
    const on = v === '1'
    const gx = mx - 9
    const [t, b] = [my - 11, my + 11]
    const ring = p.shape === 'pfet'
    const lead = ring ? gx - 7 : gx
    const o: Item[] = [
      { k: 'path', id: `${id}.gate`, cls: 'cu-sign', d: line([x, my], [lead, my]) + line([gx, t], [gx, b]), tone },
      { k: 'path', id: `${id}.legs`, cls: 'cu-sign', d: line([mx, y], [mx, t]) + line([mx, b], [mx, y + h]), tone },
      { k: 'path', id: `${id}.way`, cls: on ? 'cu-channel is-on' : 'cu-channel', d: line([mx, b], [on ? mx : mx + 11, on ? t : t + 3]), tone },
      text('v', 'cu-state', mx + 15, my, on ? 'on' : 'off'),
    ]
    if (ring) o.push({ k: 'rect', id: `${id}.ring`, cls: 'cu-ring', x: gx - 7, y: my - 3.2, w: 6.4, h: 6.4, r: 3.2, tone })
    return o
  }
  const out: Item[] = []
  if (GATES.has(p.shape)) out.push({ k: 'path', id, cls: 'cu-part', d: gateD(p.shape, x, y, w, h), tone, layer })
  else if (p.shape === 'alu' || p.shape === 'mux') out.push({ k: 'path', id, cls: 'cu-part', d: slantD(p, x, y, w, h), tone, layer })
  else if (BIT.has(p.shape)) out.push({ k: 'rect', id, cls: `cu-${p.shape}${v ? ` cu-bit-${v}` : ''}`, x, y, w, h, r: p.shape === 'lamp' ? Math.min(w, h) / 2 : 7, tone })
  else out.push({ k: 'rect', id, cls: 'cu-part', x, y, w, h, r: 7, tone, layer })
  if (p.shape === 'clock') {
    const [a, q] = [x + 8, (w - 16) / 4]
    const [hi, lo] = [y + h * 0.3, y + h * 0.7]
    out.push({ k: 'path', id: `${id}.wave`, cls: 'cu-sign', d: line([a, lo], [a, hi], [a + q, hi], [a + q, lo], [a + 2 * q, lo], [a + 2 * q, hi], [a + 3 * q, hi], [a + 3 * q, lo], [a + 4 * q, lo]), tone })
    if (name) out.push(text('name', 'cu-name', mx, y - 9, name, 'middle'))
    return out
  }
  if (BIT.has(p.shape)) {
    const inside = name && onKey(p)
    if (v) out.push(text('v', `cu-digit-in cu-bit-${v}`, mx, inside ? my + 6.5 : my, v, 'middle'))
    if (inside) out.push(text('name', `cu-legend cu-bit-${v}`, mx, v ? my - 7.5 : my, name, 'middle'))
    else if (name) out.push(text('name', 'cu-name', p.shape === 'switch' ? x - 7 : x + w + 7, my, name, p.shape === 'switch' ? 'end' : undefined))
    return out
  }
  // The text of a slanted part stands a little towards its wide side.
  const lean = p.shape === 'alu' && (p.dir ?? 'right') === 'right' ? w * 0.06 : 0
  if (how === 'beside') out.push(text('name', 'cu-name', x + 8, my, name), ...(v ? [text('v', 'cu-value', x + w - 8, my, v, 'end')] : []))
  else if (how === 'under') out.push(text('name', 'cu-name', mx + lean, my - 8.5, name, 'middle'), ...(v ? [text('v', 'cu-value', mx + lean, my + 8.5, v, 'middle')] : []))
  else if (how === 'alone') { if (v) out.push(text('v', 'cu-value', mx + lean, my, v, 'middle')) }
  else if (name) out.push(GATES.has(p.shape) ? text('name', 'cu-name', mx, y - 9, name, 'middle') : text('name', 'cu-name', mx + lean, my, name, 'middle'))
  return out
}

/** What is wrong with one step of a board. */
export function problems(s: BoardPanel): string[] {
  const out: string[] = []
  for (const [size, d] of [['wide', s.wide], ['narrow', s.narrow]] as const) {
    if (!d) continue
    const ids = [...d.parts.map((p) => p.id), ...d.wires.map((w) => w.id)]
    const has = new Set(ids)
    if (has.size < ids.length) out.push(`the ${size} drawing uses the id “${ids.find((x, i) => ids.indexOf(x) !== i)}” twice`)
    for (const id of [...Object.keys(s.values ?? {}), ...Object.keys(s.tones ?? {}), ...Object.keys(s.bits ?? {}), ...Object.keys(s.taps ?? {}), ...(s.hide ?? []), ...(s.tokens ?? []).flatMap((t) => t.via.map((v) => v.replace(/^-/, '')))]) if (!has.has(id)) out.push(`the ${size} drawing has no “${id}”`)
    for (const p of d.parts) if (p.shape === 'photo' && (!d.plain || !/^[a-z0-9-]+$/.test(p.photo ?? '') || Math.abs(p.at[2] * 0.75 - p.at[3]) > 0.1)) out.push(`“${p.id}” in the ${size} drawing: a photo needs the name of its picture, 4 : 3, in a plain drawing`)
    for (const p of d.parts) if (p.at[0] < 0 || p.at[1] < 0 || p.at[0] + p.at[2] > d.cols + 0.01 || p.at[1] + p.at[3] > d.rows + 0.01) out.push(`“${p.id}” stands outside the ${size} drawing`)
    for (const w of d.wires) {
      if (w.pts.length < 2) out.push(`the wire “${w.id}” needs two points`)
      if (w.pts.some(([x, y]) => x < 0 || y < 0 || x > d.cols || y > d.rows)) out.push(`the wire “${w.id}” leaves the ${size} drawing`)
    }
    const spots = new Map(d.wires.map((w) => [w.id, w.pts]))
    for (const t of s.tokens ?? []) {
      let at: [number, number] | undefined
      for (const v of t.via) {
        const pts = [...(spots.get(v.replace(/^-/, '')) ?? [])]
        if (!pts.length) continue
        if (v.startsWith('-')) pts.reverse()
        if (at && Math.hypot(at[0] - pts[0][0], at[1] - pts[0][1]) > 4) out.push(`“${t.id}” jumps before “${v}” in the ${size} drawing: that wire does not start where the last one ends`)
        at = pts.at(-1)
      }
    }
  }
  if (s.wide.parts.filter((p) => s.tones?.[p.id] === 'now').length > 2) out.push('more than two parts are “now”; a step is about one thing')
  return out
}
