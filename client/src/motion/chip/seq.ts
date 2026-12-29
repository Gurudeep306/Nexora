/*
  A synchronous circuit from its equations: "Q1 = X ^ Q1 ; Q0 = Q1' ; Z = Q1Q0".
  A name that starts with Q is a flip-flop and its formula is what the clock
  brings into it next; every other name is a lamp. The gates stand in columns,
  the flip-flops on the right, and route.ts finds the wires back to the left.
*/
import { read, rest, begin, type Bit, type Circuit, type Gate } from './net.ts'
import { bin, g, type Board } from './kit.ts'
import { plan } from './scene.ts'

const made = new Map<string, Circuit>()
/** `word`: what the state is called when it is read as a number; without it the states are only bits. */
export function sequential(text: string, start = '', word?: string): Circuit {
  const key = `${text}|${start}|${word ?? ''}`
  if (made.has(key)) return made.get(key)!
  const lines = text.split(';').map((l) => l.trim()).filter(Boolean).map((l) => { const m = /^(\w+)\s*=(.*)$/s.exec(l); if (!m) throw new Error(`“${l}” has no name in front.`); return [m[1], m[2].trim()] })
  const qs = lines.filter(([n]) => /^Q\d*$/.test(n)).map(([n]) => n)
  if (!qs.length || qs.length > 4) throw new Error('One to four flip-flops, named Q0, Q1, …')
  const lamps = lines.filter(([n]) => !qs.includes(n)).map(([n]) => n)
  const logic = read(lines.map(([n, f]) => `${n.replace(/^Q/, 'D')} = ${f}`).join(' ; '), 'plain', false, 6, qs)
  const xs = logic.ins.filter((n) => !qs.includes(n))
  // A flip-flop has its own inverted output: no NOT gate for that.
  const same = new Map<string, string>()
  const gates = logic.gates.flatMap((x): Gate[] => (x.op === 'not' && qs.includes(x.in[0]) ? (same.set(x.id, `${x.in[0]}'`), []) : [x])).map((x) => ({ ...x, in: x.in.map((n) => same.get(n) ?? n) }))
  const from = (n: string) => { const f = logic.outs.find((o) => o.name === n)?.from; if (f === undefined) throw new Error(`${n} is used by another line.`); return same.get(f) ?? f }
  const flops = qs.map((q) => g(`f${q}`, 'dff', `${from(q.replace(/^Q/, 'D'))} CLK`, `${q} ${q}'`))
  const outs = [...qs.map((q) => ({ name: q, from: q })), ...lamps.map((n) => ({ name: n, from: from(n) }))]
  const begun = Object.fromEntries(qs.map((q, i): [string, Bit] => [q, start[i] === '1' ? 1 : 0]))
  for (const air of [0, 2, 4, 7]) {
    const c: Circuit = { ins: [...xs, 'CLK'], gates: [...gates, ...flops], outs, loop: begun, board: stand(xs, gates, flops, lamps, from, air, word) }
    try { plan(c) } catch { continue }
    made.set(key, c)
    return c
  }
  throw new Error('There is no room for the wires of this circuit.')
}

function stand(xs: string[], gates: Gate[], flops: Gate[], lamps: string[], from: (n: string) => string, air: number, word?: string): Board {
  const at: Board['at'] = {}
  const sides: Board['sides'] = {}
  const level = new Map<string, number>()
  for (const x of gates) level.set(x.id, 1 + Math.max(0, ...x.in.map((n) => level.get(n) ?? 0)))
  const deep = Math.max(0, ...level.values())
  const high = (x: Gate) => 2 * (x.in.length + 1)
  const left = (xs.length ? 12 : 7) + air
  const GAP = 3 + air, WIDE = 15 + air, PITCH = 15 + air
  // Each gate at the height of what it feeds, as far as there is room.
  const wants = new Map<string, number>()
  const top = 8 + air
  flops.forEach((f, i) => { const y = top + PITCH * i; at[f.id] = [left + WIDE * deep, y]; wants.set(f.in[0], y + 2) })
  let low = top + PITCH * flops.length - 5
  for (let l = deep; l > 0; l--) {
    const col = gates.filter((x) => level.get(x.id) === l)
    const mid = (x: Gate) => wants.get(x.id) ?? low
    col.sort((a, b) => mid(a) - mid(b))
    let y = 4 + air
    const ys = col.map((x) => { const at0 = Math.max(y, Math.round(mid(x) - high(x) / 2)); y = at0 + high(x) + GAP; return at0 })
    // Pushed out at the bottom: the whole column moves up again.
    const over = Math.max(0, y - GAP - Math.max(low, 0))
    for (let i = 0; i < ys.length && over; i++) ys[i] = Math.max(i ? ys[i - 1] + high(col[i - 1]) + GAP : 4 + air, ys[i] - over)
    col.forEach((x, i) => { at[x.id] = [left + WIDE * (l - 1), ys[i]]; x.in.forEach((n, k) => { if (!wants.has(n)) wants.set(n, ys[i] + 2 * (k + 1)) }); low = Math.max(low, ys[i] + high(x)) })
  }
  const right = left + WIDE * deep + 10
  flops.forEach((_, i) => { const id = `out:${flops[i].out![0]}`; at[id] = [right + 8 + air, top + PITCH * i]; sides[id] = 'l' })
  let y = 4
  for (const x of xs) { at[x] = [2, Math.max(y, Math.round((wants.get(x) ?? y + 2) - 2))]; sides[x] = 'r'; y = at[x][1] + 6 }
  low = Math.max(low, y) + 4 + 2 * flops.length
  lamps.forEach((n, i) => { const id = `out:${n}`; at[id] = [right + 8 + air, Math.max(top + PITCH * flops.length + 1, Math.min(low, at[from(n)]?.[1] ?? 0)) + 6 * i]; sides[id] = 'l'; low = Math.max(low, at[id][1] + 6) })
  at.CLK = [2, low]
  sides.CLK = 'r'
  const bits = flops.map((f) => f.out![0])
  return {
    w: right + 16 + air, h: low + 7 + air, at, sides, clock: 'CLK', beat: 9, show: ['CLK', ...xs, ...bits, ...lamps.map(from)],
    words: word ? [{ name: word, bits }] : [], state: { bits, ins: xs, ...(lamps.length === 1 ? { out: lamps[0] } : {}) },
    tell: (v) => {
      const now = bits.map((b) => v(b)).join('')
      const next = flops.map((f) => v(f.in[0])).join('')
      return { title: `The state is ${now}${word ? `, so ${word} = ${parseInt(now, 2)}` : ''}${lamps.map((n) => `, ${n} = ${v(n)}`).join('')}.`, text: now === next ? 'The gates ask for the same state again.' : `The gates have worked out ${next}. It stands at the D inputs and waits for the next edge of the clock.` }
    },
  }
}

/** One edge of the clock, without the time in between: the state that follows, and the lamps before the edge. */
export function after(c: Circuit, state: string, x: Record<string, Bit>): { next: string; out: string } {
  const { clock, state: s } = c.board!
  const at = { ...x, [clock!]: 0 as Bit }
  const low = rest(c, at, begin(c, at, Object.fromEntries(s!.bits.map((b, i): [string, Bit] => [b, state[i] === '1' ? 1 : 0]))))
  const high = rest(c, { ...at, [clock!]: 1 }, low.all)
  return { next: s!.bits.map((b) => high.nets.get(b)).join(''), out: s!.out ? String(low.nets.get(c.outs.find((o) => o.name === s!.out)!.from)) : '' }
}
/** Every arrow of the state diagram. */
export function arrows(c: Circuit): { from: string; x: string; to: string; out: string }[] {
  const { bits, ins = [] } = c.board!.state!
  return Array.from({ length: 2 ** (bits.length + ins.length) }, (_, r) => {
    const all = bin(r, bits.length + ins.length)
    const [from, x] = [all.slice(0, bits.length), all.slice(bits.length)]
    const { next, out } = after(c, from, Object.fromEntries(ins.map((n, i): [string, Bit] => [n, x[i] === '1' ? 1 : 0])))
    return { from, x, to: next, out }
  })
}

/** The smallest sum of products for a column of a table: "01X1", one character for every row, X where it does not matter. */
export function smallest(column: string, vars: string[]): string {
  const n = vars.length
  const rows = [...column].map((_, r) => r)
  const ones = rows.filter((r) => column[r] === '1')
  if (!ones.length) return '0'
  const cubes: { care: number; bits: number; has: number[] }[] = []
  for (let care = 0; care < 2 ** n; care++) for (let bits = 0; bits < 2 ** n; bits++) {
    if (bits & ~care) continue
    const has = rows.filter((r) => (r & care) === bits)
    if (has.every((r) => column[r] !== '0') && has.some((r) => column[r] === '1')) cubes.push({ care, bits, has })
  }
  const prime = cubes.filter((c) => !cubes.some((d) => d !== c && (d.care & c.care) === d.care && (c.bits & d.care) === d.bits))
  const size = (c: { care: number }) => bin(c.care).replaceAll('0', '').length
  let best: typeof prime | null = null
  const cost = (cs: typeof prime) => cs.length * 10 + cs.reduce((s, c) => s + size(c), 0)
  const search = (left: number[], taken: typeof prime) => {
    if (best && cost(taken) >= cost(best)) return
    if (!left.length) { best = taken; return }
    for (const c of prime) if (c.has.includes(left[0])) search(left.filter((r) => !c.has.includes(r)), [...taken, c])
  }
  search(ones, [])
  return best!.map((c) => vars.flatMap((v, i) => { const m = 1 << (n - 1 - i); return c.care & m ? [c.bits & m ? v : `${v}'`] : [] }).join('') || '1').join(' + ')
}
/** The equations of a counter whose next states are given, one word such as "01X" for every state. */
export function designed(next: string[]): string {
  const n = Math.log2(next.length)
  if (!Number.isInteger(n) || n < 1 || n > 4 || next.some((w) => w.length !== n || /[^01X]/.test(w))) throw new Error('One next state for each state, from 0, 1 and X.')
  const vars = Array.from({ length: n }, (_, i) => `Q${n - 1 - i}`)
  return vars.map((v, i) => `${v} = ${smallest(next.map((w) => w[i]).join(''), vars)}`).join(' ; ')
}
