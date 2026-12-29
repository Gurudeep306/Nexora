/*
  The opened computer (whole/board.ts) with the programs that run on it. One camera: a tap on a part goes closer, and what is
  too small to read from afar appears. A process, a page and the arm of the drive are the same things in every view, so they
  glide there and nothing has to be found again.
*/
import { textWidth } from '../../layout.ts'
import { armTurn, DRIVE } from '../../computer/rules/disk.ts'
import { line, type Item, type Layout } from '../../network/panels/item.ts'
import type { Look, WholePanel } from '../picture.ts'
import { CHIPS, chip, CORE, flash, TALL, WIDE, type Rect } from '../whole/board.ts'

const TABS: [Look, string, string][] = [['all', 'Whole', 'the whole computer'], ['cpu', 'Processor', 'the processor'], ['ram', 'Memory', 'the memory'], ['disk', 'Disk', 'the disk'], ['kernel', 'Kernel', 'the lists of the kernel']]
const BAR = 38
/** The outermost and the innermost track in use, in cm. */
const [OUT, IN] = [4.3, 1.9]
const bold = (t: string) => textWidth(t, 12.5, true, 600)
const small = (t: string) => textWidth(t, 11, false, 500)
/** A long sentence in lines. */
const wrap = (t: string, w: number) => t.split(' ').reduce<string[]>((ls, word) => {
  const more = ls.length ? `${ls.at(-1)} ${word}` : word
  if (ls.length && small(more) * 1.04 <= w) ls[ls.length - 1] = more
  else ls.push(word)
  return ls
}, [])
const n = (ms: number) => `${ms} ms`

export const layout: Layout<WholePanel> = (steps, width) => {
  const phone = width < 480
  const W = phone ? width : Math.min(width, 640)
  const left = (width - W) / 2
  const B = phone ? TALL : WIDE
  const one = W / B.size[0]
  const H = B.size[1] * one
  const cut = new Set<string>()

  return {
    need: Math.min(width, 520), h: BAR + H,
    // Beside the programs only where the wide picture still has room.
    tight: width < 520,
    steps: steps.map((s) => {
      const out: Item[] = []
      const taps: Item[] = []
      const rect = (id: string, cls: string, r: Rect, more: Partial<Extract<Item, { k: 'rect' }>> = {}) => void out.push({ k: 'rect', id, cls, ...r, ...more })
      const text = (id: string, cls: string, x: number, y: number, t: string, more: Partial<Extract<Item, { k: 'text' }>> = {}) => void out.push({ k: 'text', id, cls, x, y, t, ...more })
      const go = (id: string, r: Rect, look: Look, label: string) => void taps.push({ k: 'tap', id: `x.${id}`, ...r, label, set: { key: 'look', value: `${look} ${s.here}` }, pressed: s.look === look })

      // The bar above: where the reader looks.
      const tw = Math.min(104, (W - 8 * 4) / 5)
      TABS.forEach(([look, name, long], i) => {
        const r = { x: left + i * (tw + 8), y: 0, w: tw, h: 28 }
        const tone = look === s.look ? 'now' : undefined
        rect(`tab.${look}`, 'sy-tab', r, { r: 7, tone })
        text(`tab.${look}.t`, 'sy-tab-t', r.x + tw / 2, 14.5, phone && look === 'cpu' ? 'CPU' : name, { anchor: 'middle', tone })
        go(`tab.${look}`, r, look, look === 'all' ? 'Look at the whole computer' : `Look into ${long}`)
      })

      // The camera: which place of the picture stands where, and how large.
      const view = ((): { z: number; at: [number, number]; to: [number, number] } => {
        const mid = (r: Rect): [number, number] => [r.x + r.w / 2, r.y + r.h / 2]
        if (s.look === 'cpu') return phone ? { z: 2.9, at: mid(B.cpu), to: [0.5, 0.3] } : { z: 3.4, at: mid(B.cpu), to: [0.28, 0.47] }
        if (s.look === 'ram') return phone ? { z: 1.02, at: mid(B.ram), to: [0.5, 0.16] } : { z: 1.78, at: mid(B.ram), to: [0.5, 0.19] }
        if (s.look === 'disk') return s.disk.ssd ? (phone ? { z: 1.7, at: mid(B.ssd), to: [0.5, 0.72] } : { z: 1.75, at: mid(B.ssd), to: [0.7, 0.42] }) : phone ? { z: 1.3, at: [B.hdd.x + DRIVE.hub[0], B.hdd.y + DRIVE.hub[1]], to: [0.5, 0.68] } : { z: 1.3, at: [B.hdd.x + DRIVE.hub[0], B.hdd.y + DRIVE.hub[1]], to: [0.71, 0.43] }
        if (s.look === 'kernel') return { z: 1.25, at: [B.desk.x + B.desk.w / 2, B.desk.y + B.desk.h / 2], to: [0.5, 0.6] }
        return { z: 1, at: [0, 0], to: [0, 0] }
      })()
      const k = one * view.z
      // The picture always fills the stage.
      const keep = (v: number, room: number, size: number) => Math.min(0, Math.max(room - size, v))
      const ox = left + keep(view.to[0] * W - view.at[0] * k, W, B.size[0] * k)
      const oy = BAR + keep(view.to[1] * H - view.at[1] * k, H, B.size[1] * k)
      const P = (r: Rect): Rect => ({ x: ox + r.x * k, y: oy + r.y * k, w: r.w * k, h: r.h * k })
      const pic = P({ x: 0, y: 0, w: B.size[0], h: B.size[1] })
      const all = s.look === 'all'
      const stage = { x: left, y: BAR, w: W, h: H }
      out.push({ k: 'window', id: 'win', ...stage })
      out.push({ k: 'img', id: 'pic', cls: 'sy-board', ...pic, href: `/coa/${B.src}.webp`, clip: 'win' })
      const hdd = P(B.hdd)
      rect('veil', s.look === 'kernel' ? 'sy-veil sy-veil-more' : 'sy-veil', stage, { clip: 'win' })
      // What the reader looks into stands in the light: the same picture once more, only there.
      const lit = { all: stage, cpu: P(B.cpu), ram: P(B.ram), disk: s.disk.ssd ? P(B.ssd) : hdd, kernel: { x: left + W / 2, y: BAR + H / 2, w: 0, h: 0 } }[s.look]
      const [l, t] = [Math.max(left, lit.x), Math.max(BAR, lit.y)]
      out.push({ k: 'window', id: 'spot', x: l, y: t, w: Math.min(lit.x + lit.w, left + W) - l, h: Math.min(lit.y + lit.h, BAR + H) - t })
      out.push({ k: 'img', id: 'lit', cls: 'sy-board', ...pic, href: `/coa/${B.src}.webp`, clip: 'spot' })
      // From near, the drive alone in its full size; it lies exactly on the one of the picture.
      if (s.look === 'disk' && !s.disk.ssd) out.push({ k: 'img', id: 'case', cls: 'sy-board', ...hdd, href: '/coa/memory/disk.webp', clip: 'win' })
      const r = OUT - (OUT - IN) * s.disk.at
      const hub: [number, number] = [hdd.x + DRIVE.hub[0] * k, hdd.y + DRIVE.hub[1] * k]
      const busy = s.disk.requests[0]
      const ring = (q: number) => { const c = q * 0.5523; const [x, y] = hub; return `M${x - q} ${y}C${x - q} ${y - c} ${x - c} ${y - q} ${x} ${y - q}C${x + c} ${y - q} ${x + q} ${y - c} ${x + q} ${y}C${x + q} ${y + c} ${x + c} ${y + q} ${x} ${y + q}C${x - c} ${y + q} ${x - q} ${y + c} ${x - q} ${y}Z` }
      if (!s.disk.ssd && (all || s.look === 'disk')) {
        if (busy) out.push({ k: 'path', id: 'ring', cls: 'sy-track-lit', d: ring(r * k), clip: 'win' })
        out.push({ k: 'img', id: 'arm', cls: 'cu-over', ...hdd, href: '/coa/memory/arm.webp', spin: [armTurn(r), hdd.x + DRIVE.pivot[0] * k, hdd.y + DRIVE.pivot[1] * k], clip: 'win' })
      }
      if (busy && s.disk.ssd && (all || s.look === 'disk')) out.push({ k: 'rect', id: 'flash', cls: 'sy-lit', ...P(flash(B, s.disk.at < 0.5 ? 0 : 1)), r: 3, clip: 'win' })
      rect('edge', 'sy-frame-edge', stage, { r: 10 })

      const card = (id: string, name: string, c: Rect, o: { tone?: WholePanel['jobs'][number]['tone']; sub?: string; cls?: string } = {}) => {
        rect(id, o.cls ?? 'sy-card', c, { r: 6, tone: o.tone })
        text(`${id}.n`, 'sy-card-n', c.x + c.w / 2, c.y + (o.sub ? c.h / 2 - 7 : c.h / 2 + 0.5), name, { anchor: 'middle', tone: o.tone })
        if (o.sub) text(`${id}.s`, 'sy-card-s', c.x + c.w / 2, c.y + c.h / 2 + 8, o.sub, { anchor: 'middle', tone: o.tone })
        if (Math.max(bold(name), o.sub ? small(o.sub) : 0) > c.w) cut.add(o.sub ?? name)
      }
      const pill = (id: string, x: number, y: number, t: string, tone?: 'seen') => {
        const w = small(t) * 1.08 + 16
        rect(id, 'sy-pill', { x: x - w / 2, y: y - 9, w, h: 18 }, { r: 9, tone })
        text(`${id}.t`, 'sy-lab', x, y + 0.5, t, { anchor: 'middle', tone })
      }
      const by = (id: string) => s.jobs.find((j) => j.id === id)!
      const runs = s.jobs.find((j) => j.at === 'cpu')

      /* ---- pages in their chips: from afar a small card on each chip, from near a large one */
      const near = s.look === 'ram'
      if (all || near) {
        const pad = near ? (phone ? 0.11 : 0.12) : 0.14
        for (let i = 0; i < CHIPS; i++) {
          const c0 = chip(B, i)
          const c = P({ x: c0.x - pad, y: c0.y - (near ? 0.18 : 0), w: c0.w + pad * 2, h: c0.h + (near ? 0.3 : 0) })
          const f = s.frames[i]
          if (!f) { rect(`f.${i}`, 'sy-off', c, { r: 4 }); continue }
          rect(`f.${i}`, 'sy-frame', c, { r: 4, tone: f.coming ? 'seen' : undefined })
          const roomy = near && !phone
          if (!i) {
            text('f.0.k', near ? 'sy-card-n' : 'sy-frame-n', c.x + c.w / 2, c.y + c.h / 2 - (roomy ? 7 : 0), 'K', { anchor: 'middle' })
            if (roomy) text('f.0.s', 'sy-card-s', c.x + c.w / 2, c.y + c.h / 2 + 8, 'kernel', { anchor: 'middle' })
            continue
          }
          if (!f.page || f.coming) {
            if (near) text(`f.${i}.no`, 'sy-frame-n', c.x + c.w / 2, c.y + c.h / 2 + (roomy ? 8 : 0), roomy ? `frame ${i}` : `${i}`, { anchor: 'middle' })
            continue
          }
          const name = f.file && c.w < bold(f.page) + 2 ? 'doc' : f.page
          card(`pg.${f.page}`, name, { x: c.x + 1.5, y: c.y + 1.5, w: c.w - 3, h: c.h - 3 }, { tone: f.tone, sub: near ? (phone ? `${i}` : `frame ${i}`) : undefined })
        }
      }
      /* ---- requests: on the bay of the drive, or in a list beside it */
      const listAt = phone ? { x: left + 12, y: BAR + 30 } : { x: left + 16, y: BAR + 40 }
      const cardW = Math.max(56, ...steps.flatMap((q) => q.disk.requests.map((x) => bold(x.page) + 14)))
      s.disk.requests.forEach((q, i) => {
        const spot: Rect | null = all
          ? s.disk.ssd ? (() => { const a = P(B.ssd); return { x: a.x + 6 + i * (cardW + 6), y: a.y + a.h + 4, w: cardW, h: 24 } })() : { x: hdd.x + hdd.w / 2 - cardW / 2, y: phone ? hdd.y + 5.3 * k + i * 27 - 27 * (s.disk.requests.length - 1) : hdd.y + 10 * k + i * 28, w: cardW, h: 24 }
          : s.look === 'disk' ? { x: listAt.x, y: listAt.y + i * 40, w: cardW, h: 28 } : null
        if (!spot) return
        card(`pg.${q.page}`, q.page, spot, { tone: i ? undefined : 'now' })
        if (s.look === 'disk') text(`rq.${q.page}`, 'sy-pick-t', spot.x + cardW + 10, spot.y + 14.5, `${q.who} ${i ? 'waits' : `waits, ${n(s.disk.left)}`}`)
      })

      if (all) {
        /* The whole: labels, the running process on its chip, the lists of the kernel on the free desk. */
        const [cpu, ram, ssd, d] = [P(B.cpu), P(B.ram), P(B.ssd), P(B.desk)]
        const lens = (id: string, x: number, y: number) => {
          rect(`lens.${id}`, 'sy-lens', { x: x - 10, y: y - 10, w: 20, h: 20 }, { r: 10 })
          out.push({ k: 'path', id: `lens.${id}.p`, cls: 'sy-lens-p', d: line([x - 4.5, y], [x + 4.5, y]) + line([x, y - 4.5], [x, y + 4.5]) })
        }
        lens('cpu', cpu.x + cpu.w - 5, cpu.y + 5)
        lens('ram', ram.x + ram.w - 7, ram.y + 3)
        if (s.disk.ssd) lens('disk', ssd.x + ssd.w - 7, ssd.y + 4)
        else lens('disk', hdd.x + hdd.w - 12, hdd.y + (phone ? 12 : 26))
        go('cpu', cpu, 'cpu', 'Look into the processor')
        go('ram', ram, 'ram', 'Look into the memory')
        go('disk', s.disk.ssd ? ssd : { ...hdd, h: Math.min(hdd.h, BAR + H - hdd.y) }, 'disk', 'Look into the disk')
        go('kernel', d, 'kernel', 'Look into the lists of the kernel')
        const cw = Math.min(64, cpu.w - 14)
        if (runs) card(`job.${runs.id}`, runs.name, { x: cpu.x + (cpu.w - cw) / 2, y: cpu.y + cpu.h / 2 - 14, w: cw, h: 28 }, { tone: s.cpu.mode === 'program' ? 'now' : undefined })
        pill('mode', cpu.x + cpu.w / 2, cpu.y + cpu.h - (phone ? 13 : 16), s.cpu.mode === 'nothing' ? 'idle' : s.cpu.mode, s.cpu.mode === 'kernel' ? 'seen' : undefined)
        // Three trays: who could run, who sleeps, and what the screen shows.
        // On a small phone the desk is lower than the rows would like: they share what there is.
        const gap = phone ? Math.min(6, d.h / 20) : 9
        const tall = phone ? Math.min(40, d.h * 0.42) : 42
        const rowH = phone ? Math.min(28, (d.h - tall - 2 * gap) / 2) : 32
        const rim = rowH < 26 ? 2 : 4
        const lw = phone && W < 300 ? 44 : 50
        const tray = (id: string, name: string, y: number, h: number) => {
          text(`tr.${id}.n`, 'sy-place-n', d.x, y + h / 2, name)
          rect(`tr.${id}`, 'sy-tray', { x: d.x + lw, y, w: d.w - lw, h }, { r: 8 })
        }
        const y0 = d.y
        const [y1, y2] = [y0 + rowH + gap, y0 + rowH + tall + gap * 2]
        tray('ready', 'Ready', y0, rowH)
        tray('sleep', 'Asleep', y1, tall)
        tray('screen', 'Screen', y2, rowH)
        const jw = Math.min(66, (d.w - lw - 5) / 4 - 5)
        for (const j of s.jobs) {
          if (j.at === 'cpu') continue
          const asleep = j.at === 'asleep'
          card(`job.${j.id}`, j.name, { x: d.x + lw + 5 + j.slot * (jw + 5), y: (asleep ? y1 : y0) + rim, w: jw, h: (asleep ? tall : rowH) - 2 * rim }, { sub: asleep ? j.why : undefined, tone: j.tone })
        }
        s.screen.slice(-3).forEach((t, i, a) => text(`sc.${s.screen.length - a.length + i}`, 'sy-screen', d.x + lw + 12 + a.slice(0, i).reduce((w, q) => w + bold(q) + 14, 0), y2 + rowH / 2 + 0.5, t))
        const lock = s.locks.map((l) => `${l.name}: ${l.by ? `held by ${by(l.by)?.name ?? l.by}` : 'free'}`).join('   ')
        if (!phone) {
          text('clock', 'sy-clock', d.x + d.w, y2 + rowH + 22, n(s.t), { anchor: 'end' })
          if (lock) {
            text('locks.n', 'sy-place-n', d.x, y2 + rowH + 22, s.locks.length > 1 ? 'Locks' : 'Lock')
            text('locks', 'sy-pick-t', d.x + lw, y2 + rowH + 22, lock, { tone: s.locks.some((l) => l.line.length) ? 'bad' : undefined })
          }
        } else text('clock', 'sy-clock', left + W - 10, ram.y - 14, n(s.t), { anchor: 'end' })
      }

      if (s.look === 'cpu') {
        const cpu = P(B.cpu)
        // The lid is off: one core, its parts where they are on the chip.
        const [w0, h0] = [2.95 * k, 2.95 * k * (CORE.size[1] / CORE.size[0])]
        const core: Rect = { x: cpu.x + (cpu.w - w0) / 2, y: cpu.y + (cpu.h - h0) / 2 - 0.1 * k, w: w0, h: h0 }
        const u = w0 / CORE.size[0]
        const on = (q: Rect): Rect => ({ x: core.x + q.x * u, y: core.y + q.y * u, w: q.w * u, h: q.h * u })
        out.push({ k: 'img', id: 'core', cls: 'sy-core', ...core, href: '/coa/system/core.webp' })
        const idle = s.cpu.mode === 'nothing'
        if (!idle) rect('unit', 'sy-lit', on(CORE.parts[s.cpu.unit]), { r: 3 })
        const c = on(CORE.card)
        if (runs) card(`job.${runs.id}`, runs.name, { x: c.x + 6, y: c.y + c.h / 2 - 20, w: c.w - 12, h: 40 }, { tone: s.cpu.mode === 'program' ? 'now' : undefined, sub: `line ${runs.line}` })
        const does = { work: 'calculates', regs: 'changes the registers', memory: 'finds no frame for the page', call: 'works for a system call' }[s.cpu.unit]
        pill('mode', cpu.x + cpu.w / 2, cpu.y + cpu.h + 14, idle ? 'nothing to do' : `${s.cpu.mode} mode: ${does}`, s.cpu.mode === 'kernel' ? 'seen' : undefined)
        // Beside it: how much of the turn is gone, and what was saved of the others.
        const x = phone ? left + 14 : left + W * 0.59
        const w = left + W - 16 - x
        let y = phone ? cpu.y + cpu.h + 42 : BAR + 60
        text('tu.n', 'sy-place-n', x, y, 'This turn')
        text('tu.v', 'sy-pick-v', x + w, y, `${s.cpu.used} of ${s.cpu.turn} ms`, { anchor: 'end' })
        const cell = Math.min(46, (w + 4) / s.cpu.turn - 4)
        for (let i = 0; i < s.cpu.turn; i++) rect(`tu.${i}`, 'sy-slot-full', { x: x + i * (cell + 4), y: y + 13, w: cell, h: 12 }, { r: 3, tone: i < s.cpu.used ? 'now' : undefined })
        y += phone ? 44 : 56
        text('sv.n', 'sy-place-n', x, y, 'Saved for later')
        y += 14
        const others = s.jobs.filter((j) => j.at !== 'cpu')
        others.forEach((j, i) => {
          const yy = y + i * (phone ? 32 : 38)
          card(`job.${j.id}`, j.name, { x, y: yy, w: 66, h: 28 }, { tone: j.tone })
          text(`sv.${j.id}`, 'sy-pick-t', x + 76, yy + 14.5, j.line === '–' ? 'has ended' : `goes on at line ${j.line}`)
        })
      }

      if (near) {
        const top = P(B.ram)
        const x = left + (phone ? 8 : 24)
        let y = top.y + top.h + (phone ? 22 : 34)
        text('pt.n', 'sy-place-n', x, y, 'Page tables: page and frame')
        y += 16
        const floor = BAR + H - (phone ? 30 : 34)
        text('next', 'sy-pick-t', x, floor + 14, s.next ? `Next to go: page ${s.next}, unused for the longest time` : 'A frame is still free, so nothing has to go')
        const rows = s.jobs.filter((j) => j.pages.length)
        const step = Math.min(phone ? 48 : 40, (floor - 6 - y) / Math.max(1, rows.length))
        const [a, b] = phone ? [28, 20] : [40, 28]
        rows.forEach((j, i) => {
          const yy = y + i * step
          text(`pt.${j.id}`, 'sy-pick-n', x, yy + 15, j.name)
          j.pages.forEach((p, q) => {
            const px = x + (phone ? 46 : 62) + q * (a + b + (phone ? 5 : 14))
            rect(`pt.${j.id}.${q}`, 'sy-pte', { x: px, y: yy, w: a + b, h: 28 }, { r: 5, tone: p.tone })
            text(`pt.${j.id}.${q}.p`, 'sy-pte-p', px + a / 2, yy + 14.5, p.name, { anchor: 'middle', tone: p.tone })
            rect(`pt.${j.id}.${q}.b`, 'sy-pte-f', { x: px + a, y: yy + 2, w: b - 2, h: 24 }, { r: 4, tone: p.frame ? undefined : 'gone' })
            text(`pt.${j.id}.${q}.f`, 'sy-pick-v', px + a + b / 2 - 1, yy + 14.5, p.frame ?? '–', { anchor: 'middle' })
          })
        })
      }

      if (s.look === 'disk') {
        const wide = phone ? W - 24 : W * 0.4
        text('dk.n', 'sy-place-n', listAt.x, BAR + 20, s.disk.requests.length ? (phone ? 'The disk reads' : 'The disk reads, one after the other') : 'The disk has nothing to do')
        if (!s.disk.requests.length) wrap('It is asked when a page is missing, or when a program reads a file that is not in memory yet.', wide - 20).forEach((t, i) => text(`dk.${i}`, 'sy-pick-t', listAt.x, BAR + 44 + i * 16, t))
      }

      if (s.look === 'disk') {
        // Every page and file at its own track, or on its flash chip.
        const q = s.disk.requests[0]?.page
        if (s.disk.ssd) for (const i of [0, 1]) {
          const f = P(flash(B, i))
          wrap(s.disk.holds.filter((h) => (h.at < 0.5 ? 0 : 1) === i).map((h) => h.page).join(' '), f.w - 6).forEach((t, j, a) => text(`on.${i}.${j}`, 'sy-lab-light', f.x + f.w / 2, f.y + f.h / 2 + (j - (a.length - 1) / 2) * 15, t, { anchor: 'middle' }))
        } else s.disk.holds.forEach((h, i) => {
          const rr = (OUT - (OUT - IN) * h.at) * k
          const a = ((phone ? -92 + i * (150 / Math.max(1, s.disk.holds.length - 1)) : -150 + i * (225 / Math.max(1, s.disk.holds.length - 1))) * Math.PI) / 180
          const [px, py] = [hub[0] + rr * Math.sin(a), hub[1] - rr * Math.cos(a)]
          const w = bold(h.page) + 10
          rect(`on.${h.page}`, 'sy-stored', { x: px - w / 2, y: py - 10, w, h: 20 }, { r: 5, tone: h.page === q ? 'now' : undefined })
          text(`on.${h.page}.t`, 'sy-lab-light', px, py + 0.5, h.page, { anchor: 'middle' })
        })
      }

      if (s.look === 'kernel') {
        const x = left + 12
        const w = W - 24
        const nameW = phone ? 60 : 104
        const cw = (w - nameW) / 3
        const y0 = BAR + 14
        const rh = phone ? 58 : 52
        ;['Running', 'Ready', 'Asleep'].forEach((t, i) => {
          text(`kc.${i}`, 'sy-place-n', x + nameW + cw * (i + 0.5), y0 + 7, t, { anchor: 'middle' })
          rect(`kb.${i}`, 'sy-tray', { x: x + nameW + cw * i + 3, y: y0 + 20, w: cw - 6, h: rh * 4 + 4 }, { r: 8 })
        })
        s.jobs.forEach((j, i) => {
          const y = y0 + 24 + i * rh
          text(`kn.${j.id}`, 'sy-pick-n', x, y + (j.parent ? 15 : 23), j.name)
          if (j.parent) wrap(phone ? `of ${by(j.parent)?.name ?? '–'}` : `child of ${by(j.parent)?.name ?? '–'}`, nameW).forEach((t, q) => text(`kp.${j.id}.${q}`, 'nt-row-n', x, y + 31 + q * 13, t))
          const col = j.at === 'cpu' ? 0 : j.at === 'ready' ? 1 : 2
          card(`job.${j.id}`, j.name, { x: x + nameW + cw * col + 8, y: y + 2, w: cw - 16, h: rh - 8 }, { sub: j.why ?? (j.at === 'ready' ? `place ${j.slot + 1}` : undefined), tone: j.at === 'cpu' ? 'now' : j.tone })
        })
        const y = y0 + 24 + rh * 4 + 22
        s.locks.forEach((l, i) => {
          const yy = y + i * (phone ? 38 : 24)
          text(`kl.${l.name}`, 'sy-place-n', x, yy, `Lock ${l.name}`, { tone: l.tone })
          const who = l.by ? `held by ${by(l.by)?.name ?? l.by}` : 'free'
          text(`kl.${l.name}.v`, 'sy-pick-t', phone ? x + 100 : x + nameW + 6, yy, who + (l.line.length ? `, ${l.line.map((q) => by(q)?.name ?? q).join(' and ')} waits` : ''))
        })
        text('clock', 'sy-clock', x + w, BAR + H - 16, n(s.t), { anchor: 'end' })
      }
      return [...out, ...taps]
    }),
    cut: [...cut],
  }
}

export function problems(s: WholePanel): string[] {
  const out: string[] = []
  if (s.jobs.filter((j) => j.at === 'cpu').length > 1) out.push('two processes on one processor')
  if (s.frames.length > CHIPS) out.push(`the module has ${CHIPS} chips; there are ${s.frames.length} frames`)
  for (const at of ['ready', 'asleep']) { const xs = s.jobs.filter((j) => j.at === at).map((j) => j.slot); if (new Set(xs).size < xs.length) out.push(`two cards stand in one slot of ${at}`) }
  const pages = s.frames.filter((f) => !f.coming).map((f) => f.page).filter(Boolean)
  if (new Set(pages).size < pages.length) out.push('one page lies in two frames')
  return out
}
