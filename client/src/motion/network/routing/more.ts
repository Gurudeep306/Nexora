/*
  Routing pictures, second file: a cost that changes, who speaks first, the two
  methods side by side, what is inside a routing message, and paths between
  networks. The first file is pictures.ts; the numbers come from engine.ts.
*/
import type { Lesson } from '../../model.ts'
import { motion } from '../../record.ts'
import { view, type Views } from '../../compiler/view.ts'
import { answer, draw, list, netControl, netOf, rest, type NetData } from './draw.ts'
import { dvChange, dvRun, dvSend, dvStart, INF, pathVector, race, readNet, show, without, withCost, type Net } from './engine.ts'

/* --------------------------------------------------------- a cost changes */

export function changeSteps(net: Net, link: [string, string], cost: number, to: string, at?: NetData['at']): Lesson {
  const old = net.links.find((l) => link.every((x) => l.includes(x)))![2]
  const m = motion({ id: 'route-change', eyebrow: 'Distance vector', title: `${link.join('–')} goes from ${old} to ${cost}` })
  const pic = draw(m, net, at)
  const rows = net.nodes.filter((n) => n !== to)
  const calm = dvRun(dvStart(net)).at(-1)!
  const t = m.table('way', ['Router', 'Cost', 'Next'], rows.map((r) => [r, show(calm.table[r][to].cost), calm.table[r][to].next ?? '–']), { title: `Way to ${to}` })
  const ids = t.ids()
  m.step('Stable tables', `Every router knows its way to ${to}. The link ${link.join('–')} costs ${old}.`)
  const run = dvRun(dvChange(calm, withCost(net, link[0], link[1], cost)), 80)
  m.links[pic.edgeId(...link)].label = String(cost)
  const put = (before: typeof calm, now: typeof calm) =>
    rows.filter((r, i) => {
      const [a, b] = [before.table[r][to], now.table[r][to]]
      t.set(ids[i], 'Cost', show(b.cost)).set(ids[i], 'Next', b.next ?? '–')
      if (a.cost === b.cost && a.next === b.next) return false
      t.mark(ids[i], 'active')
      return true
    })
  const first = put(calm, run[0])
  pic.markEdge(...link, 'focus')
  const near = first[0]
  m.step(`${link.join('–')} now costs ${cost}`, near ? `Its ends notice at once. ${near} takes the cheapest offer it has: ${run[0].table[near][to].cost} through ${run[0].table[near][to].next}.${cost > old && run[0].table[near][to].next !== to ? ' That offer is old, and it leads back.' : ''}` : 'Its ends notice at once, but no way changes.')
  const shown = run.length > 7 ? [1, 2, 3, run.length - 1] : run.slice(1).map((_, i) => i + 1)
  shown.forEach((k, i) => {
    rest(m, pic, net)
    const moved = put(run[k - 1], run[k])
    const jump = i > 0 && k > shown[i - 1] + 1
    if (jump) t.ids().forEach((id) => t.mark(id, 'active'))
    const r = moved[0]
    const now = r && run[k].table[r][to]
    m.step(`Round ${k}`, `${jump ? `Rounds ${shown[i - 1] + 1} to ${k - 1} climb in the same way. ` : ''}${now ? `${r} now has ${show(now.cost)} through ${now.next}.` : `No way to ${to} changes, but the news still goes round.`}`)
  })
  rest(m, pic, net)
  const n = run.length - 1
  m.step(`Stable after ${n} ${n === 1 ? 'round' : 'rounds'}`, cost < old ? 'Good news is a smaller number, so everyone takes it at once. It travels one link per round.' : 'Bad news is a larger number. As long as an old smaller one is about, somebody believes it.')
  return m.done()
}

/* ------------------------------------------------------- who speaks first */

export function firstSteps(speaker: 'P' | 'Q'): Lesson {
  const net = readNet(['P Q', 'Q R'])
  const m = motion({ id: 'route-first', eyebrow: 'Distance vector', title: `${speaker} speaks first` })
  const pic = draw(m, net, { P: [0, 0], Q: [1, 0], R: [2, 0] })
  const t = m.table('way', ['Router', 'Cost', 'Next'], [['P', 2, 'Q'], ['Q', 1, 'R']], { title: 'Way to R' })
  const [p, q] = t.ids()
  m.step('Before the break', 'P reaches R through Q. Nobody told Q that this way leads through Q itself.')
  let s = dvChange(dvRun(dvStart(net)).at(-1)!, without(net, 'Q', 'R'))
  // The question's rule: Q writes ∞ and keeps no old vectors; what it hears next decides.
  s = { ...s, heard: { ...s.heard, Q: {} }, table: { ...s.table, Q: { ...s.table.Q, R: { cost: INF, next: null } } } }
  m.unlink(pic.edgeId('Q', 'R'))
  t.set(q, 'Cost', '∞').set(q, 'Next', '–').mark(q, 'error')
  m.step('Q–R breaks', 'Q notices and writes ∞. P still has the old cost 2. Now two updates are on their way: which one is sent first?')
  const put = () => (['P', 'Q'] as const).forEach((r, i) => { const x = s.table[r].R; t.set([p, q][i], 'Cost', show(x.cost)).set([p, q][i], 'Next', x.next ?? '–') })
  s = dvSend(s, [speaker])
  m.calm(false)
  pic.markEdge('P', 'Q', 'active')
  put()
  const heard = speaker === 'P' ? q : p
  t.mark(heard, speaker === 'P' ? 'error' : 'active')
  m.step(`${speaker} sends its vector`, speaker === 'P' ? 'P says “R at 2”. Q believes it and writes 3 through P. Now P points to Q and Q points to P: a loop.' : 'Q says “R at ∞”. P had only this way, so it writes ∞ too. Both know the truth: no loop.')
  if (speaker === 'P') {
    s = dvSend(s, ['Q'])
    put()
    m.calm(false)
    t.mark(p, 'active')
    m.step('Q answers', `Q says “R at 3”, so P writes ${s.table.P.R.cost}. The two will count up together.`)
  } else {
    s = dvSend(s, ['P'])
    put()
    m.calm(false)
    m.step('P answers', 'P says “R at ∞”. Nothing is left to believe.')
  }
  m.step('A fair coin', 'Both routers send at random times with the same average rate, so each is first in half of the cases. The probability of the loop is 1/2.', { result: '0.5' })
  return m.done()
}

/* -------------------------------------------------------- the two methods */

export function raceSteps(net: Net, lost: [string, string], at?: NetData['at']): Lesson {
  const now = without(net, ...lost)
  const run = race(net, now)
  const m = motion({ id: 'route-race', eyebrow: 'Two methods', title: `${lost.join('–')} breaks: who knows?` })
  const pic = draw(m, net, at)
  const t = m.table('race', ['After', 'DV', 'LS'], [], { title: 'Routers with the final table' })
  m.step('The same break, two methods', 'DV: neighbours exchange vectors. LS: both ends of the broken link flood a new packet. Count the routers that already have their final table.')
  m.unlink(pic.edgeId(...lost))
  const n = net.nodes.length
  const shown = run.length > 7 ? [0, 1, 2, 3, run.length - 1] : run.map((_, i) => i)
  shown.forEach((k, i) => {
    const { dv, ls } = run[k]
    m.calm(false)
    const row = t.add([k === 0 ? 'break' : `hop ${k}`, `${dv.length} of ${n}`, `${ls.length} of ${n}`])
    t.mark(row, 'active')
    const done = run.findIndex((x) => x.ls.length === n)
    const skip = i > 0 && k > shown[i - 1] + 1 ? `Hops ${shown[i - 1] + 1} to ${k - 1}: distance vector is still counting. ` : ''
    m.step(k === 0 ? 'At the break' : `After ${k} ${k === 1 ? 'hop' : 'hops'}`, `${skip}${ls.length === n ? (k === done ? 'Link state is finished: every router has the new packets and runs Dijkstra once.' : 'Link state has long been finished.') : `Link state: ${ls.length ? `${list(ls)} ${ls.length === 1 ? 'has' : 'have'}` : 'nobody has'} both new packets.`} Distance vector: ${dv.length === n ? 'everyone is right now.' : `${n - dv.length} still wrong.`}`)
  })
  return m.done()
}

/* ------------------------------------------------------- inside a message */

const INSIDE: Record<string, { name: string; rows: [string, string, string][]; end: string }> = {
  rip: {
    name: 'RIP', end: 'RIP is an application on UDP port 520, although its job belongs to the network layer.',
    rows: [
      ['IP header', 'protocol 17', 'The protocol number says who gets the data. 17 is UDP.'],
      ['UDP header', 'port 520', 'Port 520 belongs to the RIP process. A lost message does no harm: the next one comes 30 seconds later.'],
      ['RIP entries', 'network, hops', 'Up to 25 destinations with their hop counts. This is the distance vector.'],
    ],
  },
  ospf: {
    name: 'OSPF', end: 'No TCP and no UDP: OSPF sits directly on IP and does its own acknowledgements.',
    rows: [
      ['IP header', 'protocol 89', '89 is OSPF itself. There is no transport header.'],
      ['OSPF header', 'type, area', 'The type says hello, database, request, update or acknowledgement. The area keeps floods small.'],
      ['Link states', 'links, costs', 'The links of one router with their costs, plus a sequence number. This is flooded.'],
    ],
  },
  bgp: {
    name: 'BGP', end: 'BGP uses a TCP connection, so it sends the table once and afterwards only changes.',
    rows: [
      ['IP header', 'protocol 6', '6 is TCP.'],
      ['TCP header', 'port 179', 'TCP delivers everything in order, so nothing has to be repeated every 30 seconds.'],
      ['BGP update', 'prefix, path', 'A block of addresses and the list of networks on the way to it.'],
    ],
  },
}
export function insideSteps(which: string): Lesson {
  const x = INSIDE[which]
  const m = motion({ id: 'route-inside', eyebrow: 'Protocols', title: `Inside a ${x.name} message` })
  const t = m.table('msg', ['Part', 'What it says'], [], { title: `A ${x.name} message on the wire` })
  t.s.textMode = 'wrap'
  m.step('Open it from outside', 'Each header tells the receiver who gets the part behind it.')
  for (const [part, says, why] of x.rows) {
    m.calm(false)
    t.mark(t.add([part, says]), 'active')
    m.step(part, why)
  }
  m.calm(false)
  m.step('What to remember', x.end)
  return m.done()
}

/* ------------------------------------------------- paths between networks */

export function pathSteps(net: Net, origin: string, at?: NetData['at']): Lesson {
  const m = motion({ id: 'route-paths', eyebrow: 'BGP', title: `${origin} announces its addresses` })
  const pic = draw(m, net, at, true)
  const run = pathVector(net, origin)
  const t = m.table('paths', ['Network', 'Path it uses'], net.nodes.map((n) => [n, n === origin ? 'own' : '–']), { title: `Paths to ${origin}` })
  const ids = t.ids()
  m.mark(origin, 'focus')
  m.step('One network owns the addresses', `Each circle is a whole network (an AS), not a router. ${origin} tells its neighbours: “these addresses are mine”.`)
  run.slice(1).forEach((r, k) => {
    rest(m, pic, net)
    const fresh = net.nodes.filter((n) => JSON.stringify(r.paths[n]) !== JSON.stringify(run[k].paths[n]))
    for (const n of fresh) {
      const i = net.nodes.indexOf(n)
      t.set(ids[i], 'Path it uses', r.paths[n]!.slice(1).join(' ')).mark(ids[i], 'active')
      pic.markEdge(n, r.paths[n]![1], 'active')
    }
    const no = r.refused.find((x) => x.to !== origin)
    if (no && !fresh.length) pic.markEdge(no.from, no.to, 'error')
    const learned = fresh[0] ? `${fresh[0]} hears “${r.paths[fresh[0]]!.slice(1).join(' ')}”${fresh.length > 1 ? `, and ${list(fresh.slice(1))} ${fresh.length === 2 ? 'learns its' : 'learn their'} path too` : ''}. A network puts its own name in front before it passes a path on.` : ''
    m.step(fresh.length ? `The path grows, step ${k + 1}` : 'A loop is refused', learned || (no ? `${no.from} offers ${no.to} the path “${no.path.join(' ')}”. ${no.to} finds its own name in it and throws it away. That is the whole loop check.` : 'Nothing new to tell.'))
  })
  rest(m, pic, net)
  const last = run.at(-1)!.paths
  answer(pic, net, net.nodes.filter((n) => last[n] && n !== origin).map((n) => [n, last[n]![1]]))
  m.step('Paths, not costs', 'A cost cannot show a loop; a list of names can. And each network may prefer a longer path for its own reasons, such as money.')
  return m.done()
}

export const moreViews: Views = {
  change: view<NetData & { link: [string, string]; costs: number[] }>({
    controls: (d) => [{ kind: 'choice', key: 'cost', label: 'New cost', options: d.costs.map((c) => [String(c), `New cost ${c}`]) }],
    make: (d, i) => { const net = readNet(d.nets[0].lines); return changeSteps(net, d.link, Number(i.cost), d.to ?? net.nodes.at(-1)!, d.at) },
  }),
  first: view({ controls: () => [{ kind: 'choice', key: 'who', label: 'Who sends first', options: [['P', 'P first'], ['Q', 'Q first']] }], make: (_, i) => firstSteps(i.who as 'P' | 'Q') }),
  race: view<NetData & { lost: [string, string] }>({ make: (d) => raceSteps(readNet(d.nets[0].lines), d.lost, d.at) }),
  inside: view<{ protocols?: string[] }>({
    controls: (d) => [{ kind: 'choice', key: 'which', label: 'Protocol', options: (d.protocols ?? Object.keys(INSIDE)).map((k) => [k, INSIDE[k].name]) }],
    make: (_, i) => insideSteps(i.which),
  }),
  paths: view<NetData>({ controls: (d) => [netControl(d)], make: (d, i) => { const net = netOf(i.net); return pathSteps(net, d.from && net.nodes.includes(d.from) ? d.from : net.nodes[0], d.at) } }),
}
