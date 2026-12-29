/*
  NOT, NAND and NOR from transistors, as they are really built (CMOS): the upper
  ones join the output to the supply, the lower ones to the ground, and never
  both at once. In a NAND the upper ones stand side by side and the lower ones
  in a row; a NOR is the same picture upside down.
*/
import type { Bit } from './net.ts'
import type { Pt } from './place.ts'

export interface Fet { id: string; type: 'n' | 'p'; /** Which input works it. */ by: number; /** The nodes at its upper and lower end. */ ends: [string, string]; x: number; y: number; /** Its plate is at the right. */ flip?: boolean }
export interface Cmos { w: number; h: number; fets: Fet[]; pins: Pt[]; tip: Pt; /** Wires of the ways the current can take. `node`: vdd, gnd, out, m1, … */ rails: { node: string; pts: Pt[] }[]; /** From each input to its two gates. */ leads: { by: number; ways: Pt[][]; dot: Pt }[] }
export const FET = 3.2

export function cmos(op: 'not' | 'nand' | 'nor', n: number): Cmos {
  const px = (i: number) => 6 + i * 6
  const [top, bar] = [2.2, 7]
  const low = (j: number) => 8.4 + j * 4.4
  const x = px(n - 1)
  const h = low(n - 1) + FET + 2.2
  const fets: Fet[] = []
  const rails: Cmos['rails'] = [{ node: 'vdd', pts: [[2, 1], [x + 3.4, 1]] }, { node: 'gnd', pts: [[2, h - 1], [x + 3.4, h - 1]] }, { node: 'out', pts: [[px(0), bar], [x + 5, bar]] }]
  const leads: Cmos['leads'] = []
  for (let i = 0; i < n; i++) {
    const y = low(i)
    const [up, down] = [i ? `m${i}` : 'out', i < n - 1 ? `m${i + 1}` : 'gnd']
    fets.push({ id: `p${i}`, type: 'p', by: i, ends: ['vdd', 'out'], x: px(i) - FET / 2, y: top }, { id: `n${i}`, type: 'n', by: i, ends: [up, down], x: x - FET / 2, y })
    rails.push({ node: 'vdd', pts: [[px(i), 1], [px(i), top]] }, { node: 'out', pts: [[px(i), top + FET], [px(i), bar]] })
    rails.push({ node: up, pts: [[x, i ? low(i - 1) + FET : bar], [x, y]] })
    if (i === n - 1) rails.push({ node: 'gnd', pts: [[x, y + FET], [x, h - 1]] })
    const [t, gy, py] = [px(i) - 3.2, y + FET / 2, top + FET / 2]
    leads.push({ by: i, dot: [t, gy], ways: [[[0, gy], [x - FET / 2, gy]], [[0, gy], [t, gy], [t, py], [px(i) - FET / 2, py]]] })
  }
  const flip = op === 'nor'
  const Y = (y: number) => (flip ? h - y : y)
  const F = (p: Pt): Pt => [p[0], Y(p[1])]
  const node = (s: string) => (!flip ? s : s === 'vdd' ? 'gnd' : s === 'gnd' ? 'vdd' : s)
  const c: Cmos = {
    w: x + 5, h, tip: F([x + 5, bar]),
    fets: fets.map((f) => ({ ...f, y: flip ? h - f.y - FET : f.y, type: flip ? (f.type === 'n' ? 'p' : 'n') : f.type, ends: flip ? [node(f.ends[1]), node(f.ends[0])] : f.ends })),
    rails: rails.map((r) => ({ node: node(r.node), pts: r.pts.map(F) })),
    leads: leads.map((l) => ({ by: l.by, dot: F(l.dot), ways: l.ways.map((w) => w.map(F)) })),
    pins: leads.map((l) => F(l.ways[0][0])),
  }
  if (flip) {
    // Upside down the last input would stand on top: number them from the top again.
    const re = (i: number) => n - 1 - i
    c.fets.forEach((f) => { f.by = re(f.by); f.id = `${f.type}${f.by}` })
    c.leads.forEach((l) => { l.by = re(l.by) })
    c.leads.reverse()
    c.pins.reverse()
  }
  return c
}

export const conducts = (f: Fet, v: Bit[]) => v[f.by] === (f.type === 'n' ? 1 : 0)
/** What each node is joined to: 1 the supply, 0 the ground, null nothing. */
export function nodes(c: Cmos, v: Bit[]): Map<string, Bit | null> {
  const at = new Map<string, Bit | null>(c.rails.map((r) => [r.node, null]))
  at.set('vdd', 1)
  at.set('gnd', 0)
  for (let moved = true; moved; ) {
    moved = false
    for (const f of c.fets) {
      if (!conducts(f, v)) continue
      for (const [a, b] of [f.ends, [f.ends[1], f.ends[0]]]) {
        if (at.get(a) === null || at.get(a) === at.get(b)) continue
        if (at.get(b) !== null) throw new Error('The supply is joined to the ground.')
        at.set(b, at.get(a)!)
        moved = true
      }
    }
  }
  return at
}
