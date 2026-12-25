/* Distance vector figures: one update, rounds, a change, a break, who speaks first, and what is inside a message. */
import { net as run, type FormulaPanel, type NetLesson, type TablePanel, type UnitPanel } from '../picture.ts'
import { distances, dvChange, dvRun, dvSend, dvStart, follow, INF, neighbours, readNet, show, without, withCost, type Dv, type Horizon, type Net } from '../rules/routing.ts'
import { list, some, Stage, type NetData } from './stage.ts'

export interface UpdateData extends NetData {
  router: string
  /** Neighbour → cost of the link to it. */
  links: Record<string, number>
  /** Neighbour → destination → the distance it reports. */
  said: Record<string, Record<string, number>>
}
export function updateSteps(d: UpdateData): NetLesson {
  const via = Object.keys(d.links)
  const star: Net = { nodes: [d.router, ...via], links: via.map((v) => [d.router, v, d.links[v]]) }
  const mid = (via.length - 1) / 2
  const s = new Stage(`One update at ${d.router}`, star, { [d.router]: [mid, 0], ...Object.fromEntries(via.map((v, i) => [v, [i, 1] as [number, number]])) })
  const dests = Object.keys(d.said[via[0]])
  s.tabulate('v', 'What the neighbours report', ['To', ...via, 'Best'], dests.map((x) => [x, x, ...via.map((v) => String(d.said[v][x])), '']))
  s.node(d.router, 'now').packets = via.map((v) => ({ id: `v-${v}`, at: [v, d.router, 0.7] as [string, string, number], via: [v], name: v }))
  s.step('The vectors arrive', `Each column is one neighbour's own distances. The links cost ${list(via.map((v) => `${v} ${d.links[v]}`))}.`)
  via.forEach((v, c) => {
    s.calm().link(d.router, v, 'now')
    for (const x of dests) s.write(x, c + 1, String(d.said[v][x] + d.links[v]))
    s.step(`Add ${d.links[v]} to column ${v}`, `To use ${v}, a packet must first reach it. That costs ${d.links[v]} for every destination.`)
  })
  const rows = dests.map((x) => via.map((v) => d.said[v][x] + d.links[v]))
  const pick = (r: number) => { const best = Math.min(...rows[r]); return { best, c: rows[r].indexOf(best) } }
  const settle = (r: number) => { const { best, c } = pick(r); s.write(dests[r], via.length + 1, `${best} ${via[c]}`); s.tone(dests[r], c + 1, 'seen'); return { best, c } }
  // With many destinations the later rows go together.
  const alone = dests.length > 4 ? 2 : dests.length
  for (let r = 0; r < alone; r++) {
    s.calm()
    const { best, c } = settle(r)
    s.step(`${dests[r]}: ${best} through ${via[c]}`, `The smallest of ${list(rows[r].map(String))} is ${best}, so the next hop is ${via[c]}.`)
  }
  if (alone < dests.length) {
    s.calm()
    const rest = dests.slice(alone).map((x, i) => { const { best } = settle(alone + i); return `${x} ${best}` })
    s.step('The other rows go the same way', `${rest.join(', ')}. One smallest number in each row.`)
  }
  s.calm().step('The new table', `${dests.map((x, r) => `${x} ${pick(r).best}`).join(', ')}, and 0 to itself. The old table of ${d.router} plays no part: only the links and the vectors count.`)
  return s.done(d)
}

/** Where the Bellman-Ford equation comes from. `cv`, `cw`: the costs of X's own two links. */
export function equationSteps(cv: number, cw: number, d: NetData): NetLesson {
  const net = readNet([`X V ${cv}`, `X W ${cw}`, 'V Y 3', 'W Y 5'])
  const said = { V: distances(net, 'V').Y, W: distances(net, 'W').Y }
  const [v, w] = [cv + said.V, cw + said.W]
  const best = Math.min(v, w)
  const low = Math.min(said.V, said.W)
  const s = new Stage('The cheapest way starts with one link', net, { X: [0, 0.5], V: [1, 0], W: [1, 1], Y: [2, 0.5] }, { close: true })
  s.node('X', 'now').step('How does X reach Y?', 'X does not see the whole map. It knows its own links and what each neighbour says.')
  s.calm().link('X', 'V', 'now').tex(String.raw`\now{c(X, V)}`).outOf('l.X.V.label').step('Every way begins with one link', `Say the first stop is V. That link costs ${cv}.`)
  s.calm().link('X', 'V', 'seen').link('V', 'Y', 'now').tex(String.raw`c(X, V) + \now{D_V(Y)}`).step('V knows the rest', `From V on, nobody can do better than the cheapest way of V. V has told X its cost: ${said.V}.`)
  s.calm().link('X', 'W', 'now').link('W', 'Y', 'seen').tex(String.raw`\text{via V: } ${cv} + ${said.V} = ${v}`, String.raw`\now{c(X, W) + D_W(Y)}`, String.raw`\text{via W: } ${cw} + ${said.W} = ${w}`).outOf('l.X.W.label').step('The same through W', cw < cv && w > v ? 'The nearer neighbour is not the better one here: the link is cheaper, the rest is dearer.' : 'Any other first stop gives one more sum of the same kind: my link, plus what that neighbour says.')
  s.calm()
  const ways = [...(v === best ? ['V'] : []), ...(w === best ? ['W'] : [])]
  for (const x of ways) s.link('X', x, 'done').link(x, 'Y', 'done')
  s.tex(String.raw`D_X(Y) =`, String.raw`\now{\min_{v}} \{ c(X, v) + D_v(Y) \}`, String.raw`= \min\{${v}, ${w}\} = ${best}`).step('Take the smallest', 'The first link must go to some neighbour, so one of the sums is the cheapest way. This is the Bellman-Ford equation.', String(best))
  s.tex(String.raw`\min_{v} \{ c(X, v) + D_v(Y) \}`, String.raw`= ${best}`, String.raw`\text{not } \now{\min_v D_v(Y)} = ${low}`).step('The slip to avoid', `Taking the smallest report forgets the link to the neighbour. It gives ${low}, and no way that cheap exists.`)
  return s.done(d)
}

export function roundSteps(net: Net, d: NetData): NetLesson {
  const s = new Stage('Tables fill round by round', net, d.at)
  // The server's network in the course map only waits to be found; it keeps no table.
  const n = net.nodes
  const rows = n.filter((r) => r !== 'Web')
  const all = dvRun(dvStart(net))
  const row = (x: Dv, r: string) => n.map((y) => show(x.table[r][y].cost))
  const until = all.findLastIndex((x, k) => k > 0 && rows.some((r) => String(row(x, r)) !== String(row(all[k - 1], r))))
  const t = all.slice(0, until + 1)
  s.tabulate('dv', 'Cost from row to column', ['', ...n], rows.map((r) => [r, r, ...row(t[0], r)]))
  s.step('Round 0: only your own links', 'Every router writes 0 for itself and the link cost for each neighbour. Everything else is ∞.')
  t.slice(1).forEach((x, k) => {
    s.calm().packets = net.links.flatMap(([a, b]) => [[a, b], [b, a]]).filter(([a]) => rows.includes(a)).filter(([, b]) => rows.includes(b)).map(([a, b]) => ({ id: `${a}>${b}`, at: [a, b, 0.75] as [string, string, number] }))
    s.step(`Round ${k + 1}: send`, 'Every router sends its row to its direct neighbours, and to nobody else.')
    s.calm()
    const changed = rows.flatMap((r) => n.filter((_, j) => s.write(r, j + 1, row(x, r)[j])).map((y) => [r, y]))
    const [r, y] = changed[0]
    const { cost, next } = x.table[r][y]
    s.node(r, 'now').step(`Round ${k + 1}: ${changed.length === 1 ? 'one entry changes' : `${changed.length} entries change`}`, `For example ${r} to ${y}: the link to ${next} plus what ${next} said, ${neighbours(net, r).find((z) => z[0] === next)![1]} + ${show(t[k].table[next!][y].cost)} = ${cost}.`)
  })
  s.calm().step('One more round changes nothing', `The tables are stable after ${some(until, 'round')}. No router ever saw the whole map.`, some(until, 'round'))
  return s.done(d)
}

const way = (s: Stage, x: Dv, rows: string[], to: string) => s.tabulate('way', `Way to ${to}`, ['Router', 'Cost', 'Next'], rows.map((r) => [r, r, show(x.table[r][to].cost), x.table[r][to].next ?? '–']))
/** Writes the way to one destination and returns the routers whose entry changed. */
const put = (s: Stage, x: Dv, rows: string[], to: string) =>
  rows.filter((r) => {
    const { cost, next } = x.table[r][to]
    const a = s.write(r, 1, show(cost), cost === INF ? 'bad' : 'now')
    const b = s.write(r, 2, next ?? '–', cost === INF ? 'bad' : 'now')
    return a || b
  })

export function lossSteps(net: Net, lost: [string, string], to: string, horizon: Horizon, limit: number, d: NetData): NetLesson {
  const s = new Stage(`The way to ${to} is cut`, net, d.at)
  const rows = net.nodes.filter((n) => n !== to)
  const calm = dvRun(dvStart(net, { horizon, limit })).at(-1)!
  way(s, calm, rows, to).step('Everything works', `Every router knows a cost and a next hop to ${to}.`)
  const all = dvRun(dvChange(calm, without(net, ...lost)), 24)
  s.break(...lost)
  put(s, all[0], rows, to)
  const near = lost.find((x) => x !== to)!
  const own = all[0].table[near][to]
  s.node(near, 'now').step(`${lost[0]}–${lost[1]} breaks`, own.cost < INF ? `${near} notices at once. It still remembers a vector from ${own.next}, so it writes ${own.cost} through ${own.next}. ${own.next} never said that its way led through ${near}.` : `${near} notices at once and writes ∞. The others have not heard yet.`)
  // Long counts: the first rounds one by one, then the end.
  const shown = all.length > 8 ? [1, 2, 3, all.length - 2, all.length - 1] : all.slice(1).map((_, i) => i + 1)
  let told = false
  for (const [i, k] of shown.entries()) {
    s.calm()
    put(s, all[k], rows, to)
    const now = all[k].table
    const skipped = i > 0 && k > shown[i - 1] + 1 ? `Rounds ${shown[i - 1] + 1} to ${k - 1} go on in the same way. ` : ''
    if (rows.every((r) => now[r][to].cost === INF)) {
      s.step(`Round ${k}: everyone has ∞`, `${skipped}${all.length > 8 ? `The count stops only because ${limit} means infinite.` : 'The bad news has reached everybody.'}`, some(k, 'round'))
      continue
    }
    if (k === all.length - 1) {
      const last = rows.find((r) => now[r][to].cost !== all[k - 1].table[r][to].cost)!
      s.step(`Round ${k}: every table is right again`, `${skipped}${last} now has ${now[last][to].cost} through ${now[last][to].next}. A way to ${to} was left, and everyone has found it.`, some(k, 'round'))
      continue
    }
    const loop = rows.map((r) => follow(now, r, to)).find((f) => f.loop)
    const moved = rows.find((r) => now[r][to].cost !== all[k - 1].table[r][to].cost && now[r][to].cost < INF)
    const said = moved && now[moved][to].next && `${moved} hears ${show(all[k - 1].table[now[moved][to].next!][to].cost)} from ${now[moved][to].next} and writes ${now[moved][to].cost}. `
    if (loop) {
      const ring = loop.path.slice(loop.path.indexOf(loop.path.at(-1)!))
      ring.slice(1).forEach((x, j) => s.link(ring[j], x, 'bad'))
      // A packet for the lost place, caught in the ring.
      s.packets = [{ id: 'caught', at: ring[k % (ring.length - 1)], name: `to ${to}`, tone: 'bad' }]
    }
    s.step(`Round ${k}`, `${skipped}${said || ''}${loop && !told ? `A packet would now go ${loop.path.join(' → ')}: a loop.` : loop ? 'The loop is still there, and the cost climbs.' : 'No loop, but not everyone has heard yet.'}`)
    if (loop) told = true
  }
  return s.done(d)
}

export function changeSteps(net: Net, link: [string, string], cost: number, to: string, d: NetData): NetLesson {
  const old = net.links.find((l) => link.every((x) => l.includes(x)))![2]
  const s = new Stage(`${link.join('–')} goes from ${old} to ${cost}`, net, d.at)
  const rows = net.nodes.filter((n) => n !== to)
  const calm = dvRun(dvStart(net)).at(-1)!
  way(s, calm, rows, to).step('Stable tables', `Every router knows its way to ${to}. The link ${link.join('–')} costs ${old}.`)
  const all = dvRun(dvChange(calm, withCost(net, link[0], link[1], cost)), 80)
  s.relabel(...link, cost)
  const near = put(s, all[0], rows, to)[0]
  s.link(...link, 'now')
  const offer = near && all[0].table[near][to]
  s.step(`${link.join('–')} now costs ${cost}`, `Its ends notice at once. ${offer ? `${near} takes the cheapest offer it has: ${offer.cost} through ${offer.next}.${cost > old && offer.next !== to ? ' That offer is old, and it leads back.' : ''}` : `No way to ${to} changes yet.`}`)
  const shown = all.length > 7 ? [1, 2, 3, all.length - 1] : all.slice(1).map((_, i) => i + 1)
  shown.forEach((k, i) => {
    s.calm()
    const r = put(s, all[k], rows, to)[0]
    const now = r && all[k].table[r][to]
    s.step(`Round ${k}`, `${i > 0 && k > shown[i - 1] + 1 ? `Rounds ${shown[i - 1] + 1} to ${k - 1} climb in the same way. ` : ''}${now ? `${r} now has ${show(now.cost)} through ${now.next}.` : `No way to ${to} changes, but the news still goes round.`}`)
  })
  s.calm().step(`Stable after ${some(all.length - 1, 'round')}`, all.length === 1 ? 'Nobody uses this link, not even now: the way around is still cheaper. So no router has news to send.' : cost < old ? 'Good news is a smaller number, so everyone takes it at once. It travels one link per round.' : 'Bad news is a larger number. As long as an old smaller one is about, somebody believes it.', some(all.length - 1, 'round'))
  return s.done(d)
}

/** P – Q – R: the link to R breaks, and one of two updates leaves first. */
export function firstSteps(speaker: 'P' | 'Q', d: NetData, chance = true): NetLesson {
  const net = readNet(['P Q', 'Q R'])
  const s = new Stage(`${speaker} speaks first`, net, { P: [0, 0], Q: [1, 0], R: [2, 0] })
  let x = dvRun(dvStart(net)).at(-1)!
  way(s, x, ['P', 'Q'], 'R').step('Before the break', 'P reaches R through Q. Nobody told Q that this way leads through Q itself.')
  x = dvChange(x, without(net, 'Q', 'R'))
  // The question's rule: Q writes ∞ and keeps no old vector; what it hears next decides.
  x = { ...x, heard: { ...x.heard, Q: {} }, table: { ...x.table, Q: { ...x.table.Q, R: { cost: INF, next: null } } } }
  s.break('Q', 'R').node('Q', 'now')
  put(s, x, ['P', 'Q'], 'R')
  s.step('Q–R breaks', 'Q notices and writes ∞. P still has the old cost 2. Two updates are on their way: which one leaves first?')
  const other = speaker === 'P' ? 'Q' : 'P'
  const say = (from: string, to: string, title: string, why: (cost: string) => string) => {
    const word = show(x.table[from].R.cost)
    x = dvSend(x, [from])
    s.calm().packets = [{ id: `${from}-${title.length}`, at: to, via: [from], name: `R at ${word}` }]
    put(s, x, ['P', 'Q'], 'R')
    s.node(to, 'now').step(title, why(show(x.table[to].R.cost)))
  }
  if (speaker === 'P') {
    say('P', 'Q', 'P sends its vector', (c) => `P says “R at 2”. Q believes it and writes ${c} through P. Now P points to Q and Q points to P: a loop.`)
    say('Q', 'P', 'Q answers', (c) => `Q says “R at 3”, so P writes ${c}. The two will count up together.`)
  } else {
    say('Q', 'P', 'Q sends its vector', (c) => `Q says “R at ∞”. P had only this way, so it writes ${c} too. Both know the truth: no loop.`)
    say('P', other === 'P' ? 'Q' : 'P', 'P answers', () => 'P says “R at ∞”. Nothing false is left to believe.')
  }
  if (!chance) s.calm().step(speaker === 'P' ? 'A loop' : 'No loop', speaker === 'P' ? 'The old number of P came before the news of Q. That is all it takes.' : 'The news of Q came before the old number of P could be believed.', speaker === 'P' ? 'loop' : 'no loop')
  else s.calm().tex(String.raw`P(\text{loop}) = P(\text{P first})`, String.raw`= \now{\tfrac{1}{2}}`).step('A fair coin', 'Both send at random times with the same average rate, so each is first in half of the cases.', '0.5')
  return s.done(d)
}

/** Why routing has levels: a table with every network, then one row for each other area. */
export function levelSteps(areas: number, each: number, d: NetData): NetLesson {
  const n = areas * each
  const name = (a: number) => `Area ${a}`
  const all = Array.from({ length: areas }, (_, i) => i + 1)
  const net: Net = { nodes: ['R', ...all.map(name)], links: all.map((a) => ['R', name(a), 1]) }
  const s = new Stage(`${n} networks in ${areas} areas`, net, { R: [(Math.min(areas, 3) - 1) / 2, 0], ...Object.fromEntries(all.map((a, i) => [name(a), [i % 3, 1 + Math.floor(i / 3)] as [number, number]])) }, { plain: true, clouds: true })
  const rows = (closed: number) => all.flatMap((a): [string, string, string][] => (a > areas - closed ? [[`${a}`, `${a}.*`, name(a)]] : Array.from({ length: each }, (_, j) => [`${a}.${j + 1}`, `${a}.${j + 1}`, name(a)])))
  s.tabulate('flat', 'Table of R', ['Network', 'Towards'], rows(0))
  s.node('R', 'now').step('One row for each network', `R is a router of area 1. Without levels it lists all ${n} networks, and every change anywhere reaches it.`)
  for (let c = 1; c < areas; c++) {
    const a = areas - c + 1
    s.calm().link('R', name(a), 'now').tabulate('flat', 'Table of R', ['Network', 'Towards'], rows(c)).row(String(a)).tone = 'now'
    s.step(`Area ${a} becomes one row`, `All ${each} networks of area ${a} lie in the same direction. R needs one row for them; the routers of area ${a} know the rest.`)
  }
  const total = each + areas - 1
  s.calm().tex(String.raw`\text{rows} = \now{m} + (a - 1)`).step('Own area in full, the others in one row each', `With a areas of m networks: ${each} rows for area 1, and ${areas === 2 ? 'one for the other area' : `one for each of the ${areas - 1} others`}.`)
  s.tex(String.raw`\text{rows} = m + (a - 1)`, String.raw`= ${each} + ${areas - 1} = \now{${total}}`).step(`${total} rows in place of ${n}`, 'The price: R no longer sees the ways inside another area, so its path there may be a little longer than the best one.', String(total))
  return s.done(d)
}

/** Why the smallest table has as many areas as networks in each: all ways to cut n networks into equal areas. */
export function bestSteps(n: number, d: NetData): NetLesson {
  const l = run(`${n} networks in equal areas`)
  const cuts = Array.from({ length: n }, (_, i) => i + 1).filter((a) => n % a === 0)
  const rows = (a: number) => n / a + a - 1
  const least = Math.min(...cuts.map(rows))
  const good = cuts.filter((a) => rows(a) === least)
  const root = Math.sqrt(n)
  const table = (upTo: (a: number) => boolean, now: (a: number) => boolean): TablePanel => ({
    id: 'cuts', kind: 'table', cols: ['Areas', 'In each', 'Rows'],
    rows: cuts.map((a) => ({ id: String(a), cells: [String(a), String(n / a), upTo(a) ? String(rows(a)) : ''], tone: now(a) ? 'now' : undefined })),
  })
  const sum = (...tex: string[]): FormulaPanel => ({ id: 'sum', kind: 'formula', lines: tex.map((t, i) => ({ id: `l${i}`, tex: t })) })
  const no = () => false
  const f = String.raw`\text{rows} = m + a - 1`
  l.step('Which cut is the best?', `${n} networks can be cut into equal areas in ${cuts.length} ways. Areas times networks in each is always ${n}.`, [table(no, no), sum(String.raw`a \cdot m = \now{${n}}`)])
  l.step('One large area', `One area of ${n}: nothing is saved, R keeps all ${rows(1)} rows.`, [table((a) => a === 1, (a) => a === 1), sum(f, String.raw`= \now{${n}} + 1 - 1 = ${rows(1)}`)])
  l.step(`${n} tiny areas`, `One network in each area: now R keeps a row for every other area, again ${rows(n)}.`, [table((a) => a === 1 || a === n, (a) => a === n), sum(f, String.raw`= 1 + \now{${n}} - 1 = ${rows(n)}`)])
  l.step('The middle is smaller', `Write the other ways too. ${good.map((a) => `${a} areas of ${n / a}`).join(' and ')} give only ${least} rows.`, [table(() => true, (a) => a === good[0]), sum(f, String.raw`= ${n / good[0]} + ${good[0]} - 1 = \now{${least}}`)])
  l.step('Why the middle?', 'A square is never negative. So with a fixed product, the sum of two numbers is smallest when they are equal.', [table(() => true, no), sum(String.raw`(\sqrt{m} - \sqrt{a})^2 \ge 0`, String.raw`m + a \ge 2\sqrt{m a} = \now{2\sqrt{n}}`)])
  l.step('The rule', Number.isInteger(root) ? `The root of ${n} is ${root}: ${root} areas of ${root}.` : `The root of ${n} is about ${root.toFixed(1)}, so the best cut lies beside it: ${good.join(' or ')} areas.`, [table(() => true, (a) => a === good[0]), sum(String.raw`a = m = \now{\sqrt{n}}`, String.raw`\text{rows} \ge 2\sqrt{n} - 1`)], { result: String(least) })
  const out = l.done()
  if (d.can) out.frames.at(-1)!.note.text += ` ${d.can}`
  return out
}

/** Routers on one LAN: every pair, or only pairs with the designated router and its backup. */
export function lanSteps(n: number, d: NetData): NetLesson {
  const names = Array.from({ length: n }, (_, i) => `R${i + 1}`)
  const [dr, backup] = names
  const pairs = names.flatMap((a, i) => names.slice(i + 1).map((b): [string, string, number] => [a, b, 1]))
  // On a circle, so that every pair is a line of its own.
  const at = Object.fromEntries(names.map((r, i) => { const t = (2 * Math.PI * i) / n - Math.PI / 2; return [r, [1 + Math.cos(t), 1 + Math.sin(t)] as [number, number]] }))
  const s = new Stage(`${n} routers on one LAN`, { nodes: names, links: pairs }, at, { plain: true })
  const mark = (ok: (a: string, b: string) => boolean, tone: 'now' | 'done') => pairs.filter(([a, b]) => ok(a, b)).forEach(([a, b]) => s.link(a, b, tone))
  const all = (n * (n - 1)) / 2
  s.step('Everybody could talk to everybody', 'All routers hang on one LAN. Two routers that keep their databases in step are called adjacent.')
  mark(() => true, 'done')
  s.tex(String.raw`\text{pairs} = \frac{n(n - 1)}{\now{2}} = ${all}`).step('Every pair', `Each of the ${n} routers has ${n - 1} others. That counts each pair twice, so halve it.`)
  const first = (a: string, b: string) => a === dr || b === dr
  s.calm().only([])
  mark(first, 'now')
  s.node(dr, 'done').tex(String.raw`\text{pairs} = \now{(n - 1)}`).step(`${dr} is the designated router`, `All others keep in step with ${dr} only: ${n - 1} pairs. What one router tells ${dr}, ${dr} tells the rest.`)
  const second = (a: string, b: string) => !first(a, b) && (a === backup || b === backup)
  s.calm().only([])
  mark(first, 'done')
  mark(second, 'now')
  s.node(backup, 'done').tex(String.raw`\text{pairs} = (n - 1) + \now{(n - 2)}`).step(`${backup} is the backup`, `If ${dr} fails, ${backup} must know everything already. So it needs ${n - 2} more pairs; its pair with ${dr} is there.`)
  s.calm().only([])
  mark((a, b) => first(a, b) || second(a, b), 'done')
  s.tex(String.raw`\text{pairs} = (n - 1) + (n - 2)`, String.raw`= 2n - 3 = 2 \cdot ${n} - 3 = \now{${2 * n - 3}}`).step(`${2 * n - 3} pairs in place of ${all}`, `Not 2(n − 1) = ${2 * n - 2}: that counts the pair ${dr}–${backup} twice.`, String(2 * n - 3))
  return s.done(d)
}

/* ------------------------------------------------------- inside a message */

type Part = [name: string, layer: 'network' | 'transport' | 'app', note: string, title: string, why: string]
export const INSIDE: Record<string, { name: string; parts: Part[]; end: string }> = {
  rip: {
    name: 'RIP', end: 'RIP is a program on UDP port 520, although its job belongs to the network layer.',
    parts: [
      ['IP', 'network', 'protocol 17', 'The IP header', 'The protocol number says who gets the data. 17 is UDP.'],
      ['UDP', 'transport', 'port 520', 'The UDP header', 'Port 520 belongs to the RIP program. A lost message does no harm: the next one comes 30 seconds later.'],
      ['RIP', 'app', 'network, hops', 'The RIP entries', 'Up to 25 destinations with their hop counts. This is the distance vector.'],
    ],
  },
  ospf: {
    name: 'OSPF', end: 'No TCP and no UDP: OSPF sits directly on IP and does its own acknowledgements.',
    parts: [
      ['IP', 'network', 'protocol 89', 'The IP header', '89 is OSPF itself. No transport header follows.'],
      ['OSPF', 'network', 'type, area', 'The OSPF header', 'The type says hello, database, request, update or acknowledgement. The area keeps floods small.'],
      ['Links', 'network', 'links, costs', 'The link states', 'The links of one router with their costs, and a sequence number. This is flooded.'],
    ],
  },
  bgp: {
    name: 'BGP', end: 'BGP runs over a TCP connection, so it sends its table once and afterwards only changes.',
    parts: [
      ['IP', 'network', 'protocol 6', 'The IP header', '6 is TCP.'],
      ['TCP', 'transport', 'port 179', 'The TCP header', 'TCP delivers everything in order, so nothing has to be repeated every 30 seconds.'],
      ['BGP', 'app', 'prefix, path', 'The BGP update', 'A block of addresses and the list of networks on the way to it.'],
    ],
  },
}
export function insideSteps(which: string, d: NetData): NetLesson {
  const x = INSIDE[which]
  const n = run(`Inside a ${x.name} message`)
  const show = (upTo: number, now = -1): [UnitPanel, TablePanel] => [
    { id: 'msg', kind: 'unit', rows: [{ id: 'm', name: x.name, segs: x.parts.map(([name, layer], i) => ({ id: name, layer, name, tone: i === now ? 'now' : undefined })) }] },
    { id: 'says', kind: 'table', cols: ['Part', 'It says'], rows: x.parts.slice(0, upTo).map(([name, , note], i) => ({ id: name, cells: [name, note], tone: i === now ? 'now' : undefined })) },
  ]
  n.step('Open it from outside', 'Each header tells the receiver who gets the part behind it.', show(0))
  x.parts.forEach(([, , , title, why], i) => n.step(title, why, show(i + 1, i)))
  n.step('What to remember', x.end, show(3))
  const l = n.done()
  if (d.can) l.frames.at(-1)!.note.text += ` ${d.can}`
  return l
}
