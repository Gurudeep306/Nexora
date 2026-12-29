/* Where the states of a machine stand in its diagram. Without inputs every state has one arrow, so the diagram is made of rings with ways that lead into them; with inputs all states stand on one ring. */
export interface Arrow { from: string; to: string; x: string; out: string }
export interface Spots { w: number; h: number; at: Record<string, [x: number, y: number]>; r: number }

const TAU = Math.PI * 2
export function layout(states: string[], all: Arrow[], first: string, names?: Record<string, string>): Spots {
  const wide = Math.max(...states.map((s) => (names?.[s] ?? s).length))
  const r = 12 + wide * 3.4
  const step = r * 2 + 22
  const next = new Map(states.map((s) => [s, all.filter((a) => a.from === s)]))
  if (all.some((a) => a.x)) {
    const order: string[] = []
    const go = (s: string) => { if (order.includes(s)) return; order.push(s); for (const a of [...next.get(s)!].sort((a, b) => b.x.localeCompare(a.x))) go(a.to) }
    for (const s of [first, ...states]) go(s)
    const R = Math.max(order.length < 2 ? 0 : 78, ringOf(order.length, step + 24))
    const c = R + r + 44
    return { w: c * 2, h: c * 2, r, at: Object.fromEntries(order.map((s, i) => [s, on(c, c, R, i / order.length)])) }
  }
  const to = (s: string) => next.get(s)![0].to
  // The ring that each state ends in.
  const rings: string[][] = []
  const home = new Map<string, number>()
  for (const s of [first, ...states]) {
    const way: string[] = []
    let q = s
    while (!home.has(q) && !way.includes(q)) { way.push(q); q = to(q) }
    if (!home.has(q)) { rings.push(way.slice(way.indexOf(q))); for (const x of rings.at(-1)!) home.set(x, rings.length - 1) }
    for (const x of way) home.set(x, home.get(q)!)
  }
  const groups = rings.map((ring, k) => {
    const start = Math.max(0, ring.indexOf(first))
    const own = [...ring.slice(start), ...ring.slice(0, start)]
    const rest = states.filter((s) => home.get(s) === k && !own.includes(s))
    // How many ways end behind a state: so much of the circle belongs to it.
    const ends = (s: string): number => Math.max(1, rest.filter((x) => to(x) === s).reduce((n, x) => n + ends(x), 0))
    const total = own.reduce((n, s) => n + ends(s), 0)
    const put = (R: number) => {
      const at = new Map<string, [number, number]>()
      const grow = (s: string, turn: number, share: number, deep: number) => {
        at.set(s, own.length === 1 && !deep ? [0, 0] : on(0, 0, (own.length === 1 && !rest.length ? 0 : R) + deep * step, turn))
        const kids = rest.filter((x) => to(x) === s)
        let from = turn - share / 2
        for (const x of kids) { const part = (share * ends(x)) / ends(s); grow(x, from + part / 2, part, deep + 1); from += part }
      }
      let from = -ends(own[0]) / total / 2
      for (const s of own) { const share = ends(s) / total; grow(s, from + share / 2, share, 0); from += share }
      return at
    }
    let R = own.length === 1 ? 0 : Math.max(ringOf(own.length, step), rest.length ? r + 14 : 0)
    let at = put(R)
    const tight = () => { const p = [...at.values()]; return p.some(([x, y], i) => p.slice(i + 1).some(([a, b]) => Math.hypot(a - x, b - y) < 2 * r + 12)) }
    // Too close somewhere: the whole ring grows.
    while (tight()) { R += 6; at = put(R) }
    const p = [...at.values()]
    const pad = r + (own.length === 1 ? 20 : 9)
    const [x0, y0] = [Math.min(...p.map((q) => q[0])) - pad, Math.min(...p.map((q) => q[1])) - pad]
    return { at, x0, y0, w: Math.max(...p.map((q) => q[0])) + pad - x0, h: Math.max(...p.map((q) => q[1])) + pad - y0, main: k === home.get(first) }
  }).sort((a, b) => Number(b.main) - Number(a.main) || b.w * b.h - a.w * a.h)
  const W = Math.max(300, ...groups.map((q) => q.w))
  const at: Spots['at'] = {}
  let [x, y, high, w] = [0, 0, 0, 0]
  for (const q of groups) {
    if (x && x + q.w > W) { x = 0; y += high; high = 0 }
    for (const [s, [a, b]] of q.at) at[s] = [x + a - q.x0, y + b - q.y0]
    x += q.w
    high = Math.max(high, q.h)
    w = Math.max(w, x)
  }
  return { w, h: y + high, at, r }
}
const ringOf = (n: number, step: number) => (n < 2 ? 0 : Math.max(step / 2, step / 2 / Math.sin(Math.PI / n)))
const on = (cx: number, cy: number, r: number, turn: number): [number, number] => [cx + r * Math.sin(turn * TAU), cy - r * Math.cos(turn * TAU)]
