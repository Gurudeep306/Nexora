import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { parseEdges, randomEdges } from '../graph-basics/kit'
import { needCount, parsePairs, randomPairs, upTo } from './kit'

/*
 * Union-find and MST — part 4: the plain first attempts. A label on every
 * person (quick to ask, slow to merge), and dropping dear roads from a full map.
 */

export const dsuLabels: Algorithm = {
  id: 'dsu-labels',
  story: true,
  title: 'A group label on every person',
  blurb: 'Asking is one comparison. Merging must rewrite the label of everybody in one of the two groups.',
  legend: { compare: 'the two people', write: 'label being rewritten', done: 'already rewritten' },
  inputs: [
    { name: 'n', label: 'People (1 to n)', type: 'number', default: '8', min: 3, max: 9 },
    { name: 'pairs', label: 'Friendships', type: 'string', default: '1-2 2-3 3-4 4-5 5-1 5-6', hint: 'Pairs like 1-2 2-3' },
  ],
  random: () => ({ n: '8', pairs: randomPairs(8, 6) }),
  code: {
    pseudo: `
label[x] ← x for everyone                 // @init
for each friendship (a, b)
  compare label[a] and label[b]           // @ask
  if they differ
    for every person x with label[a]
      label[x] ← label[b]                 // @write
count the rewrites                        // @done`,
  },
  run: ({ n, pairs }) => {
    const N = needCount(n, 3, 9)
    const P = parsePairs(String(pairs), N, 8)
    const ids = upTo(N)
    return trace((t) => {
      const L: Record<string, string> = Object.fromEntries(ids.map((x) => [x, x]))
      const G = t.grid('label', [ids.map((x) => x)], { label: 'group label', rowLabels: ['label'], colLabels: ids })
      let writes = 0
      t.step('init', `${N} people, each in a group of their own, so each label is the person's own number.`, { rewrites: 0 })
      for (const [a, b] of P) {
        G.clear()
        G.role(0, Number(a) - 1, 'compare')
        G.role(0, Number(b) - 1, 'compare')
        const la = L[a]
        const lb = L[b]
        const group = ids.filter((x) => L[x] === la)
        t.step('ask', la === lb ? `${a} and ${b} both carry label ${la}. One comparison tells us they are already together.` : `${a} and ${b} become friends, but their labels are ${la} and ${lb}. ${group.length} label${group.length > 1 ? 's' : ''} must change to ${lb}.`, { rewrites: writes })
        if (la === lb) continue
        G.clear()
        group.forEach((x) => {
          for (const y of group) if (y !== x && L[y] === lb) G.role(0, Number(y) - 1, 'done')
          L[x] = lb
          writes++
          G.set(0, Number(x) - 1, lb)
          G.role(0, Number(x) - 1, 'write')
          t.step('write', `Person ${x} gets label ${lb}. Rewrites so far: ${writes}.`, { rewrites: writes })
          G.clear()
        })
      }
      G.clear()
      t.step('done', `${writes} rewrites for ${P.length} friendships. The bigger the group, the more every merge costs. What if a merge changed only one thing?`, { rewrites: writes })
    })
  },
}

export const mstDropLoops: Algorithm = {
  id: 'mst-drop-loops',
  story: true,
  title: 'Start with every road, drop the dear ones',
  blurb: 'Go from the dearest road to the cheapest. If everyone stays connected without it, it was on a loop and can go.',
  legend: { active: 'road being tried', dim: 'dropped', done: 'needed: kept' },
  inputs: [{ name: 'edges', label: 'Roads with costs', type: 'string', default: 'A-B:4 B-C:8 C-D:7 D-E:9 A-E:2 B-E:6 C-E:3', hint: 'Roads like A-B:4' }],
  random: () => ({ edges: randomEdges(5, 3, { weights: [1, 12] }) }),
  code: {
    pseudo: `
build every road                                 // @init
for each road, from the dearest to the cheapest
  can its two ends still meet without it?        // @try
    yes: it is on a loop, so drop it             // @drop
    no: someone would be cut off, so keep it     // @keep
the roads left form a tree                       // @done`,
  },
  run: ({ edges }) => {
    const { nodes, edges: E } = parseEdges(String(edges), { weighted: true, maxNodes: 7, maxEdges: 11 })
    const joined = (list: typeof E, a: string, b: string) => {
      const seen = new Set([a])
      const st = [a]
      while (st.length) {
        const u = st.pop()!
        for (const e of list) for (const [x, y] of [[e.from, e.to], [e.to, e.from]]) if (x === u && !seen.has(y)) {
          seen.add(y)
          st.push(y)
        }
      }
      return seen.has(b)
    }
    if (nodes.some((x) => !joined(E, nodes[0], x))) throw new Error('Join all the towns first, so that there is something to keep connected.')
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: 'roads and their costs' })
      let left = [...E]
      const kept = new Set<string>()
      const total = () => left.reduce((n, e) => n + Number(e.w), 0)
      const paint = () => {
        G.clear()
        for (const e of E) {
          if (!left.includes(e)) G.edgeRole(e.from, e.to, 'dim')
          else if (kept.has(`${e.from}-${e.to}`)) G.edgeRole(e.from, e.to, 'done')
        }
      }
      t.step('init', `All ${E.length} roads are built. Total cost ${total()}. Everyone is connected, but we pay too much.`, { roads: left.length, cost: total() })
      for (const e of [...E].sort((a, b) => Number(b.w) - Number(a.w))) {
        paint()
        G.edgeRole(e.from, e.to, 'active')
        t.step('try', `The dearest road not tried yet is ${e.from}–${e.to}, cost ${e.w}. Without it, can ${e.from} and ${e.to} still reach each other?`, { roads: left.length, cost: total() })
        const rest = left.filter((x) => x !== e)
        if (joined(rest, e.from, e.to)) {
          left = rest
          paint()
          t.step('drop', `Yes, there is another way round. Drop it and save ${e.w}.`, { roads: left.length, cost: total() })
        } else {
          kept.add(`${e.from}-${e.to}`)
          paint()
          t.step('keep', `No. ${e.from}–${e.to} is the only link between two parts, so it stays.`, { roads: left.length, cost: total() })
        }
      }
      paint()
      t.step('done', `${left.length} roads join ${nodes.length} towns, for ${total()}. No loop is left, so no road can be spared: a minimum spanning tree.`, { roads: left.length, cost: total() })
    })
  },
}

export const algorithms4: Algorithm[] = [dsuLabels, mstDropLoops]
