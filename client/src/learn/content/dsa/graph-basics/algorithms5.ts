import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { adjacency, needNode, parseEdges } from './kit'

/*
 * Graphs, BFS and DFS — part 5: the pictures that come before the algorithms.
 * A story first (news spreading through friends), and the two searches side
 * by side on one graph.
 */

/* ───────────────────────── News spreading, day by day ───────────────────────── */

const FRIENDS: [string, string][] = [
  ['Asha', 'Ravi'], ['Asha', 'Meena'], ['Ravi', 'Meena'], ['Ravi', 'Kabir'],
  ['Meena', 'Tara'], ['Kabir', 'Tara'], ['Tara', 'Dev'],
]

export const gbRumour: Algorithm = {
  id: 'gb-rumour',
  story: true,
  title: 'News spreading through friends',
  blurb: 'Each day, everyone who heard the news yesterday tells all their friends. The day you first hear it is your distance from the start.',
  legend: { active: 'speaking now', new: 'hears it for the first time', found: 'heard it', compare: 'knew already' },
  inputs: [{ name: 'start', label: 'Who hears it first?', type: 'string', default: 'Asha', hint: 'Asha, Ravi, Meena, Kabir, Tara or Dev' }],
  code: {
    pseudo: `
day 0: the first person knows            // @init
while someone heard the news yesterday   // @day
  each of them tells every friend
    a friend who did not know hears it   // @tell
    a friend who knew ignores it         // @knew
nobody new yesterday: the news stops     // @done`,
  },
  run: ({ start }) => {
    const people = [...new Set(FRIENDS.flat())]
    const s = people.find((p) => p.toLowerCase() === String(start).trim().toLowerCase())
    if (!s) throw new Error(`Choose one of: ${people.join(', ')}.`)
    const friends = (p: string) => FRIENDS.filter((f) => f.includes(p)).map(([a, b]) => (a === p ? b : a))
    return trace((t) => {
      const G = t.graph('g', people, FRIENDS.map(([from, to]) => ({ from, to })), { label: 'who is friends with whom' })
      const day: Record<string, number> = { [s]: 0 }
      const paint = (speaker: string | null) => {
        G.clear()
        for (const p of people) if (day[p] !== undefined) G.role(p, 'found')
        if (speaker) G.role(speaker, 'active')
      }
      paint(null)
      G.note(s, 'day 0')
      t.step('init', `${s} gets the news on day 0. Nobody else knows yet.`, { day: 0, know: 1 })
      let today = [s]
      let d = 0
      while (today.length) {
        d++
        paint(null)
        t.step('day', `Day ${d}: ${today.join(' and ')} heard it on day ${d - 1}, so today they tell all their friends.`, { day: d, know: Object.keys(day).length })
        const next: string[] = []
        for (const p of today)
          for (const f of friends(p)) {
            if (day[f] === undefined) {
              day[f] = d
              next.push(f)
              paint(p)
              G.role(f, 'new').edgeRole(p, f, 'active').note(f, `day ${d}`)
              t.step('tell', `${p} tells ${f}, who did not know. ${f} is ${d} step${d > 1 ? 's' : ''} from ${s}.`, { day: d, know: Object.keys(day).length })
            } else if (day[f] >= d - 1) {
              paint(p)
              G.role(f, 'compare').edgeRole(p, f, 'compare')
              t.step('knew', `${p} tells ${f}, who heard it on day ${day[f]}. Old news changes nothing.`, { day: d, know: Object.keys(day).length })
            }
          }
        today = next
      }
      paint(null)
      t.step('done', `Nobody new heard it, so the news stops. Each badge is the fewest introductions from ${s}: that is exactly what BFS computes.`, { day: d, know: Object.keys(day).length })
    })
  },
}

/* ───────────────────────── Rings against one long dive ───────────────────────── */

export const gbRingVsDive: Algorithm = {
  id: 'gb-ring-vs-dive',
  title: 'The same graph: BFS, then DFS',
  blurb: 'Both searches visit every node once. Only the order differs: BFS takes the oldest waiting node, DFS dives into the newest.',
  legend: { active: 'visited now', done: 'visited earlier' },
  inputs: [
    { name: 'edges', label: 'Edges', type: 'string', default: 'A-B A-C A-D B-E B-F C-G D-H', hint: 'Edges like A-B C-D' },
    { name: 'start', label: 'Start', type: 'string', default: 'A' },
  ],
  code: {
    pseudo: `
keep a list of found nodes, holding the start   // @init
BFS: visit the one that has waited longest      // @bfs
start again on a clean graph                    // @again
DFS: go into an unvisited neighbour at once,
     and back up only when there is none        // @dfs
compare the two orders                          // @done`,
  },
  run: ({ edges, start }) => {
    const { nodes, edges: E } = parseEdges(String(edges), { maxNodes: 10 })
    const s = needNode(nodes, start)
    const adj = adjacency(nodes, E, false)
    const depth: Record<string, number> = { [s]: 0 }
    const bfs = [s]
    for (let i = 0; i < bfs.length; i++)
      for (const v of adj.get(bfs[i])!) if (depth[v] === undefined) {
        depth[v] = depth[bfs[i]] + 1
        bfs.push(v)
      }
    const dfs: { v: string; from: string | null }[] = []
    const seen = new Set<string>()
    const dive = (v: string, from: string | null) => {
      seen.add(v)
      dfs.push({ v, from })
      for (const w of adj.get(v)!) if (!seen.has(w)) dive(w, v)
    }
    dive(s, null)
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: 'graph' })
      const O = t.grid('order', [bfs.map(() => ''), bfs.map(() => '')], { label: 'visiting order', rowLabels: ['BFS', 'DFS'], colLabels: bfs.map((_, i) => String(i + 1)) })
      G.role(s, 'found')
      t.step('init', `Two walkers will explore this graph from ${s}. First BFS.`, { search: 'BFS' })
      bfs.forEach((v, i) => {
        G.clear()
        bfs.slice(0, i).forEach((x) => G.role(x, 'done'))
        G.role(v, 'active').note(v, `#${i + 1}`)
        O.clear()
        O.set(0, i, v)
        O.role(0, i, 'found')
        t.step('bfs', depth[v] === 0 ? `BFS visits ${v} first: ring 0.` : `BFS visits ${v}, in ring ${depth[v]}. ${depth[bfs[i + 1]] === depth[v] ? 'This ring is not finished yet.' : 'This ring is finished.'}`, { search: 'BFS', ring: depth[v] })
      })
      G.clear()
      O.clear()
      for (const n of nodes) G.note(n, null)
      t.step('again', 'Clean graph, same start. Now DFS.', { search: 'DFS' })
      dfs.forEach(({ v, from }, i) => {
        G.clear()
        dfs.slice(0, i).forEach((x) => G.role(x.v, 'done'))
        G.role(v, 'active').note(v, `#${i + 1}`)
        O.clear()
        O.set(1, i, v)
        O.role(1, i, 'found')
        const prev = i ? dfs[i - 1].v : null
        t.step('dfs', !from ? `DFS also visits ${v} first.` : from === prev ? `From ${from}, DFS goes straight on into ${v}.` : `${prev} has nowhere new to go. DFS backs up to ${from} and goes into ${v}.`, { search: 'DFS' })
      })
      G.clear()
      O.clear()
      t.step('done', `Both visited ${bfs.length} nodes. BFS: ${bfs.join(' ')} (ring by ring). DFS: ${dfs.map((x) => x.v).join(' ')} (branch by branch).`, { visited: bfs.length })
    })
  },
}

export const algorithms5: Algorithm[] = [gbRumour, gbRingVsDive]
