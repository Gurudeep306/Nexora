import type { Page } from '../../../types'
import { codeOf } from '../graph-basics/kit'
import { spCoupon, spDag, spFloyd, spKeys, spMinEffort } from './algorithms3'

export const floydWarshall: Page = {
  id: 'floyd-warshall',
  title: 'All pairs: Floyd–Warshall',
  summary: 'Three nested loops give the distance between every pair of nodes in O(n³). Negative edges are fine.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: 'A delivery company with 300 depots wants a table: **the distance from every depot to every other one**. Running Dijkstra 300 times works, but there is a five-line answer.',
    },
    {
      t: 'md',
      md: `## Start with what you have

Write a table. For each pair, put the direct road if there is one, and ∞ if there is none. This table is already right for one narrow rule: **no stops allowed on the way**.

Now relax the rule a little. Say: *you may change at Nagpur.* For every pair (i, j), is i → Nagpur → j better than what the table says? If so, write the better number.`,
    },
    {
      t: 'md',
      md: `## One new stop at a time

Next allow Bhopal too. The question is again tiny: is i → Bhopal → j better? Both halves are read from the table, and they **already make use of Nagpur wherever that helped**.

When every town has been allowed once, there are no rules left, so the table holds the true shortest distances. We never searched for a route. We only asked, n times over: *does this one extra stop help anybody?*`,
    },
    { t: 'viz', algo: 'sp-floyd', caption: 'The highlighted row and column belong to the town now allowed as a middle stop. Every improvement adds a cell from that column to a cell from that row.', ask: [{ at: 'k', nth: 3, q: 'sp-q-fw-ask' }] },
    {
      t: 'idea',
      md: 'Allow the middle stops one at a time. Once towns 1 … k are allowed, d[i][j] is the best route whose middle stops are all among them. Allowing town k + 1 only adds one choice: **go through it, or don\'t**.',
      points: ['d[i][j] = min(d[i][j], d[i][k] + d[k][j])', 'The k loop must be the outermost', 'O(n³) time, O(n²) memory: fine up to n ≈ 500', 'A negative d[i][i] at the end means a negative cycle through i'],
    },
    { t: 'code', title: 'Floyd–Warshall', code: codeOf(spFloyd) },
    {
      t: 'md',
      md: `## Who can reach whom

Swap min for **or** and + for **and**: if i reaches k and k reaches j, then i reaches j. The result is the reachability table, also called the *transitive closure*.`,
    },
    { t: 'viz', algo: 'sp-closure', caption: 'Each middle node spreads its row to everyone in its column.', ask: [{ at: 'k', nth: 3, q: 'sp-q-closure-ask' }] },
    {
      t: 'callout',
      kind: 'interview',
      title: 'Spot it',
      md: 'Many questions about **many pairs**, and n is a few hundred at most: run Floyd–Warshall once, then answer each question by lookup.',
    },
    { t: 'check', title: 'Check yourself', ids: ['sp-q-fw-order', 'sp-q-fw-complexity', 'sp-q-fw-neg', 'sp-q-fw-when', 'sp-q-fw-new-road'] },
    {
      t: 'deeper',
      title: 'Why the k loop goes outside, and the shortest loop',
      blocks: [
        {
          t: 'md',
          md: `**The recurrence.** Let $D_k[i][j]$ be the shortest length using only middle nodes from $\\{1..k\\}$. A best such route either avoids k, giving $D_{k-1}[i][j]$, or passes k exactly once (no negative cycles), splitting into $i \\leadsto k$ and $k \\leadsto j$ that both use only $\\{1..k-1\\}$. So $D_k[i][j] = \\min(D_{k-1}[i][j], D_{k-1}[i][k] + D_{k-1}[k][j])$. One table is enough, because row k and column k don't change during round k ($D[k][k] = 0$).

Put the i loop outside and the table is wrong: d[i][j] is finalised before d[i][k] has its own best value.

**Shortest loop.** Before round k, every d[i][j] uses only middle nodes below k. So $d[i][j] + w(j, k) + w(k, i)$ for i, j < k is a loop with k as its largest node. Taking the minimum over all k finds the shortest loop, in the same O(n³).`,
        },
      ],
    },
  ],
}

export const dagPaths: Page = {
  id: 'dag-paths',
  title: 'Shortest paths in a DAG',
  summary: 'With no cycles, one pass in topological order is enough. Negative weights are fine, and counting comes free.',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: 'Tasks that depend on each other, courses with prerequisites, a project plan. These graphs have **no cycles**. That makes shortest paths easier than in any other graph: no heap, no rounds.',
    },
    {
      t: 'md',
      md: `## Why no cycles makes life easy

In Dijkstra we worry: *could a better route to this node still turn up later?* The heap exists to settle that worry.

In a graph with no loops you can line the nodes up so that every arrow points right. Stand on a node. Everything that can lead into it is on your left, and you have **already walked past all of it**. Nothing new can arrive. So there is no worry, and no heap.`,
    },
    { t: 'viz', algo: 'sp-dag', caption: 'Nodes are processed left to right in topological order. By the time a node is used, every arrow into it has been relaxed.', ask: [{ at: 'visit', nth: 3, q: 'sp-q-dag-ask' }] },
    {
      t: 'idea',
      md: 'Take nodes in **topological order** and relax their outgoing edges. Every edge into v comes from a node earlier in the order, so when v\'s turn comes, its distance is already final.',
      points: ['O(V + E), with negative weights', 'Longest path: negate the weights, or use max', 'Counting ties works like in Dijkstra: tie adds, improvement replaces'],
    },
    { t: 'code', title: 'Cheapest routes in a DAG, and how many', code: codeOf(spDag) },
    {
      t: 'md',
      md: `## Pick the lightest tool that works

| The graph | Use | Cost |
|---|---|---|
| all steps cost the same | BFS | O(V + E) |
| costs 0 or 1 | 0-1 BFS | O(V + E) |
| no cycles, any weights | topological order | O(V + E) |
| weights 0 or more | Dijkstra | O(E log V) |
| negative weights | Bellman-Ford | O(V · E) |`,
    },
    {
      t: 'callout',
      kind: 'interview',
      title: 'Spot it',
      md: 'If the edges can only go "forward" (in time, in index, uphill), the graph is a DAG. **Dynamic programming in topological order** is then the whole answer.',
    },
    { t: 'check', title: 'Check yourself', ids: ['sp-q-dag-neg', 'sp-q-dag-longest', 'sp-q-dag-wrong-order', 'sp-q-dag-dp'] },
    {
      t: 'deeper',
      title: 'Every DP is a shortest path in a DAG',
      blocks: [
        {
          t: 'md',
          md: `A dynamic programme has states and transitions, and the transitions never loop back (otherwise the DP would have no order to fill in). That is a DAG. Minimum-cost DPs are shortest paths in it, maximum-score DPs are longest paths, and counting DPs count paths.

For example, coin change ("fewest coins making 11") is a shortest path from 0 to 11 where each coin c adds an edge $x \\to x + c$ of weight 1. Edit distance is a shortest path on a grid DAG. Seeing a DP as a graph tells you which algorithm applies when the transitions *do* loop: then you need Dijkstra or Bellman-Ford over the states, as in the next lesson.`,
        },
      ],
    },
  ],
}

export const stateGraphs: Page = {
  id: 'state-graphs',
  title: 'State graphs: shortest paths with extra rules',
  summary: 'A coupon, keys, fuel, parity: put the extra fact into the node, and the rule becomes an ordinary shortest path.',
  minutes: 13,
  blocks: [
    {
      t: 'md',
      md: 'You have one coupon that halves one flight. Or keys that open doors. Or a fuel tank. "Where am I?" is no longer enough to know your situation. **So make the node say more.**',
    },
    {
      t: 'md',
      md: `## Two people in the same city are not the same

Both stand in Pune. One still has the half-price coupon and the other has used it. From here on, the best plan for them is **different**. If your program stores only one number for "Pune", it must throw one of them away, and sometimes it throws away the wrong one.

So give them different nodes: *Pune, coupon in hand* and *Pune, coupon used*.`,
    },
    {
      t: 'md',
      md: `## A map with two floors

Print the city map twice and stack the copies.

- Upper floor: you still have the coupon. Flights cost the full price.
- Lower floor: the coupon is gone. Flights cost the full price here too.
- Using the coupon is a **staircase down**: it takes you to the next city, at half price, one floor lower.

There is no staircase up, so the "only once" rule enforces itself. What remains is an ordinary map and an ordinary shortest path.`,
    },
    { t: 'viz', algo: 'sp-coupon', caption: 'Top row: the coupon is still in your pocket. Bottom row (′): it is spent. Spending it is the only way down.', ask: [{ at: 'pop', nth: 5, q: 'sp-q-coupon-ask' }] },
    {
      t: 'idea',
      md: 'A **state** is everything that matters about where you are: (city, coupon used?), (cell, keys held), (town, fuel left). Draw an edge for every legal move between states. Then run the usual algorithm on that bigger graph.',
      points: ['Nodes = places × extra facts', 'Pick the algorithm by edge weights: BFS, 0-1 BFS or Dijkstra', 'Keep the extra fact small: 2, k + 1, or 2^keys copies'],
    },
    { t: 'code', title: 'Dijkstra over (city, coupon)', code: codeOf(spCoupon) },
    {
      t: 'md',
      md: `## Keys and doors

With different keys in your pocket, the same cell is a different situation. A state is (cell, set of keys), the set stored as a bitmask. Picking up a key moves you to a fresh copy of the maze.`,
    },
    { t: 'viz', algo: 'sp-keys', caption: 'Marked cells are visited with the keys held right now. A new key starts a fresh copy of the maze.', ask: [{ at: 'pop', nth: 8, q: 'sp-q-keys-ask' }] },
    { t: 'code', title: 'BFS over (cell, keys)', code: codeOf(spKeys) },
    {
      t: 'callout',
      kind: 'interview',
      title: 'Spot it',
      md: '"At most k times", "you may once", "with a key", "an even number of": the rule needs **memory**. Add that memory to the node.',
    },
    { t: 'check', title: 'Check yourself', ids: ['sp-q-state-size', 'sp-q-state-even', 'sp-q-state-k-coupons', 'sp-q-state-algo', 'sp-q-state-trains'] },
    {
      t: 'deeper',
      title: 'How big may a state graph get?',
      blocks: [
        {
          t: 'md',
          md: `Multiply: places × values of each extra fact. A 30 × 30 maze with 6 keys has $900 \\cdot 2^6 = 57{,}600$ states and four moves each: easy. With 20 keys it would be 943 million: too many. When the product is too large, look for a fact you don't need (often only the *set* of something matters, not its order) or a smaller encoding.

**Time as a state.** For trains that leave every k minutes, the state is just the station, keyed by arrival time: arriving earlier never hurts (you can always wait), so Dijkstra's greedy choice still holds. If arriving earlier *could* hurt (a door that closes), time itself must go into the state.

**Edges you never build.** You rarely store the state graph. Generate a state's neighbours when it is popped; the "graph" exists only inside the loop.`,
        },
      ],
    },
  ],
}

export const cheatsheet: Page = {
  id: 'cheatsheet',
  title: 'Cheatsheet: shortest paths',
  summary: 'Which algorithm for which graph, what it costs, and the bugs to avoid.',
  minutes: 7,
  blocks: [
    {
      t: 'md',
      md: `| The graph | Use | Cost |
|---|---|---|
| every edge costs 1 | BFS | O(V + E) |
| weights 0 or 1 | 0-1 BFS (deque) | O(V + E) |
| weights ≥ 0 | Dijkstra (heap) | O(E log V) |
| weights ≥ 0, very dense | Dijkstra (array) | O(V²) |
| negative weights | Bellman-Ford | O(V · E) |
| no cycles (DAG) | relax in topological order | O(V + E) |
| all pairs, n ≤ 500 | Floyd–Warshall | O(n³) |`,
    },
    {
      t: 'md',
      md: `| The question says… | Trick |
|---|---|
| many sources | push them all at 0 |
| distances to one target | reverse the edges |
| must pass through k | dist(1, k) + dist(k, n) |
| is edge on a shortest path | d₁(u) + w + dₙ(v) = best |
| at most k edges | k + 1 rounds, copied array |
| coupon, keys, parity | state = (node, extra fact) |
| route cost = largest step | Dijkstra with max |`,
    },
    {
      t: 'md',
      md: `## The same Dijkstra, a different "+"

A route's cost does not have to be a sum. If it is the **largest** step (the steepest climb, the busiest link) or the **smallest** capacity (the widest bridge), Dijkstra still works, because extending a route can never make it better.`,
    },
    { t: 'viz', algo: 'sp-min-effort', caption: 'Each cell shows the gentlest steepest step needed to reach it.', ask: [{ at: 'pop', nth: 5, q: 'sp-q-effort-ask' }] },
    { t: 'code', title: 'The gentlest hike', code: codeOf(spMinEffort) },
    {
      t: 'md',
      md: `| Bug | Fix |
|---|---|
| int overflow | 64-bit distances |
| ∞ + w overflows | skip relaxing from ∞ |
| marked done on push | mark on pop |
| no stale check | skip if d > dist[u] |
| Dijkstra with a negative edge | Bellman-Ford |
| k-stops reading this round | copy last round |`,
    },
    {
      t: 'callout',
      kind: 'interview',
      title: 'What to say first',
      md: '"What are the edge weights? All equal: BFS. Zero or one: 0-1 BFS. Non-negative: Dijkstra. Negative: Bellman-Ford. No cycles: one pass in topological order."',
    },
    { t: 'check', title: 'Check yourself', ids: ['sp-q-pick', 'sp-q-widest', 'sp-q-meet'] },
  ],
}

export const chapterTest: Page = {
  id: 'chapter-test',
  title: 'Chapter test',
  summary: 'Fifteen questions across the whole chapter. Answer without looking back, then review what you missed.',
  minutes: 20,
  blocks: [
    {
      t: 'md',
      md: 'Fifteen questions from every lesson, mixed. Work each one out on paper first; every explanation says why the tempting wrong answer is wrong.',
    },
    {
      t: 'check',
      title: 'Chapter test',
      ids: [
        'sp-q-t-bfs', 'sp-q-t-dij-trace', 'sp-q-t-dij-neg', 'sp-q-t-01', 'sp-q-t-bf-rounds',
        'sp-q-t-bf-cycle', 'sp-q-t-k-stops', 'sp-q-t-fw', 'sp-q-t-fw-loop', 'sp-q-t-dag',
        'sp-q-t-count', 'sp-q-t-state', 'sp-q-t-reverse', 'sp-q-t-choose', 'sp-q-t-complexity',
      ],
    },
  ],
}
