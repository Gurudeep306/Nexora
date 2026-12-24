import type { Page } from '../../../types'
import { codeOf } from '../graph-basics/kit'
import { spDijkstra } from './algorithms1'
import { sp01Bfs, spBellmanFord, spKStops, spNegCycle } from './algorithms2'

export const bfsDistances: Page = {
  id: 'bfs-distances',
  title: 'Shortest paths when every step costs the same',
  summary: 'BFS already finds shortest paths, as long as every edge costs 1. Small whole lengths can be cut into steps of 1.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: 'Fewest flights, fewest moves in a maze, fewest clicks between two pages. When **every step costs the same**, you already know the fastest way to answer: BFS. This chapter is about what to do when steps cost different amounts.',
    },
    {
      t: 'md',
      md: `## Short in which sense?

Going from home to college, "shortest" may mean different things:

- the fewest bus changes
- the fewest kilometres
- the least money, or the least time

Each one puts a number on every road and asks for the route with the smallest **total**. When you only count roads, every number is 1. That is the friendly case, and you have solved it already.`,
    },
    {
      t: 'md',
      md: `## Where counting roads goes wrong

A direct highway of 100 km, or three village roads of 10 km each. BFS sees 1 road against 3 roads and picks the highway: 100 km instead of 30.

BFS is not broken. It answered a different question, "fewest roads". **The rest of this chapter is about keeping the simple ring idea alive when roads have lengths.**`,
    },
    { t: 'viz', algo: 'sp-fewest-vs-cheapest', caption: 'One map, two questions. The route with the fewest roads and the route with the smallest total are different routes.' },
    {
      t: 'idea',
      md: 'BFS takes nodes in layers: everything 1 step away, then everything 2 steps away. So the first time BFS reaches a node is along a path with the **fewest edges**.',
      points: ['Edge count = length only when every edge costs 1', 'O(V + E), the fastest shortest path there is', 'Different weights break it: one long road can lose to three short ones'],
    },
    {
      t: 'md',
      md: `## Cutting long roads

If lengths are small whole numbers, cut a road of length 3 into three roads of length 1 with two new middle nodes. Now every edge costs 1 and plain BFS works again.`,
    },
    { t: 'viz', algo: 'sp-subdivide', caption: 'The small dots are the new middle nodes. BFS layers now follow true distance, not road count.', ask: [{ at: 'pop', nth: 2, q: 'sp-q-subdivide-ask' }] },
    {
      t: 'md',
      md: `## Portals and other free jumps

A move does not have to be a step between neighbours. In a maze with portals, a jump to any cell with the same letter is one more move. It is still BFS: every move costs 1. The one trick is to use each letter's jumps **once**, or a letter with many cells costs a lot of work.`,
    },
    { t: 'viz', algo: 'sp-portals', caption: 'The first cell of a letter to come out of the queue sends every other cell of that letter into the queue. After that the letter is used up.', ask: [{ at: 'pop', nth: 4, q: 'sp-q-portal-ask' }] },
    {
      t: 'callout',
      kind: 'interview',
      title: 'Spot it',
      md: '"Fewest moves", "minimum number of steps", "least number of flights": every move costs the same, so reach for **BFS**, not Dijkstra.',
    },
    { t: 'check', title: 'Check yourself', ids: ['sp-q-bfs-when', 'sp-q-bfs-weighted', 'sp-q-subdivide-cost', 'sp-q-hops-then-cost', 'sp-q-portal-once'] },
    {
      t: 'deeper',
      title: 'Why the first visit is the shortest, and the words of this chapter',
      blocks: [
        {
          t: 'md',
          md: `**Claim.** BFS takes nodes in order of distance: every node of distance d leaves the queue before any node of distance d + 1.

**Proof by induction.** The queue starts as [s], distance 0. Suppose the queue holds some nodes of distance d, followed by some of distance d + 1. Taking a node of distance d adds only unvisited neighbours, which have distance d + 1 (they cannot be closer, or they would have been reached from an earlier layer), to the back. So the queue keeps the shape "d's, then d + 1's" for ever, and each node is first reached through a parent one layer closer.

**Words used in this chapter.** A *path's length* is the sum of its edge weights. $\\text{dist}(s, v)$ is the smallest length of a path from s to v (∞ if none). To *relax* an edge u → v of weight w means: if $\\text{dist}(u) + w < \\text{dist}(v)$, lower $\\text{dist}(v)$. Every algorithm in this chapter is a different order of relaxing edges.`,
        },
      ],
    },
  ],
}

export const dijkstra: Page = {
  id: 'dijkstra',
  title: 'Dijkstra’s algorithm',
  summary: 'With weights of 0 or more, always finish the closest unfinished node. A heap finds it in O(log V).',
  minutes: 14,
  blocks: [
    {
      t: 'md',
      md: 'Maps apps, network routers and game AIs all ask the same question: **what is the cheapest way from here to everywhere**, when roads have different lengths? In 1956 Edsger Dijkstra answered it in twenty minutes at a café.',
    },
    {
      t: 'md',
      md: `## Pour water on the map

Open a tap at your home and let water run along every road at 1 km per minute. A town 7 km away gets wet at minute 7, even if a road there with fewer turns is 12 km long.

- The water always finds the shortest way. It simply arrives.
- Towns get wet **in order of distance**, nearest first.
- Once a town is wet, water coming later by another road changes nothing.`,
    },
    { t: 'viz', algo: 'sp-water', caption: 'Follow the clock. Each arrival is a promise: no later water can reach this town earlier.' },
    {
      t: 'md',
      md: `## From water to a program

A computer need not simulate each minute. It can jump from one arrival to the next, if it always knows **which town gets wet next**.

- When a town gets wet at time d, each road of length w leaving it promises an arrival at d + w.
- Keep all the promises. The smallest one happens next.
- "Give me the smallest, again and again" is what a **min-heap** is made for.

That is Dijkstra's algorithm: the water, without the waiting.`,
    },
    { t: 'viz', algo: 'sp-dijkstra', caption: 'Green nodes are final. The heap row shows waiting entries, cheapest on the left; an entry whose node is already final is stale and skipped.', ask: [{ at: 'pop', nth: 3, q: 'sp-q-dij-ask' }] },
    {
      t: 'idea',
      md: 'Keep a best-known distance for every node. Repeatedly take the **closest unfinished** node: its distance is final, because any other route to it would have to leave the finished nodes further away. Then relax its edges.',
      points: ['Needs every weight ≥ 0', 'A min-heap of (distance, node) finds the closest one', 'Pop an entry, skip it if its node is already final', 'O((V + E) log V)'],
    },
    {
      t: 'steps',
      title: 'The same idea as steps',
      items: [
        { title: 'Start', md: 'Distance 0 for the start, ∞ for everyone else. Put (0, start) in the heap.' },
        { title: 'Take the smallest promise', md: 'If that town is already final, the promise is old. Throw it away.' },
        { title: 'Make it final', md: 'Nothing still waiting is smaller, and roads only add, so no better route can appear.' },
        { title: 'Relax its roads', md: 'For each road of length w, if d + w beats the neighbour\'s best, write it down and push it.' },
        { title: 'Repeat', md: 'When the heap is empty, every reachable town is final.' },
      ],
    },
    { t: 'code', title: 'Dijkstra with a heap', code: codeOf(spDijkstra) },
    {
      t: 'md',
      md: `## Printing the route

Remember a **parent** per node, or find the distances **to** the target (Dijkstra from it on reversed edges). Then walk from the start, only taking steps where length + distance left stays equal to the best. Picking the smallest such step gives the route that is first in dictionary order.`,
    },
    { t: 'viz', algo: 'sp-dijkstra-path', caption: 'From each node, only steps that keep "length + distance left" equal to the total stay on a shortest route.' },
    {
      t: 'md',
      md: `## Counting the shortest routes

When a route **ties** a node's best distance, don't throw it away: add its count. A strict improvement replaces the count. The same merge gives the fewest or most edges on a cheapest route.`,
    },
    { t: 'viz', algo: 'sp-count-shortest', caption: 'Each badge reads price ×routes. Ties add, improvements replace.', ask: [{ at: 'pop', nth: 4, q: 'sp-q-count-ask' }] },
    {
      t: 'md',
      md: `## Many starting points

Nearest hospital, nearest exit, nearest shop: push **every** source into the heap at distance 0 and run Dijkstra once. It is as if one invisible node joined all the sources with roads of length 0.`,
    },
    { t: 'viz', algo: 'sp-multi-source', caption: 'Each town also remembers which hospital its distance came from.', ask: [{ at: 'pop', nth: 3, q: 'sp-q-multi-ask' }] },
    {
      t: 'callout',
      kind: 'warn',
      title: 'When not to use it',
      md: `Every weight must be 0 or more. The water picture shows why: a road of length −5 would make water arrive **before it left**. For such graphs use Bellman-Ford, two lessons ahead. And if all weights are equal, plain BFS does the job with no heap.`,
    },
    { t: 'check', title: 'Check yourself', ids: ['sp-q-dij-final', 'sp-q-dij-stale', 'sp-q-dij-order', 'sp-q-dij-complexity', 'sp-q-dij-reverse', 'sp-q-dij-dense'] },
    {
      t: 'deeper',
      title: 'The proof, the heap versions, and Dijkstra in practice',
      blocks: [
        {
          t: 'md',
          md: `**Why the popped node is final.** Let u be popped with value d. Take any path P from s to u. P starts inside the finished set F and must leave it somewhere: say at edge x → y, with x in F and y outside. When x was finished, y was relaxed, so $\\text{dist}(y) \\le \\text{len}(s \\leadsto x) + w(x, y)$. Since u was chosen as the smallest, $d \\le \\text{dist}(y)$. And every edge weight is ≥ 0, so the rest of P from y to u adds ≥ 0. Hence $\\text{len}(P) \\ge d$. With one negative edge, that last step fails, and so does the algorithm.

**Heap versions.** The "lazy" version above pushes a new entry on each improvement and skips stale ones: at most E entries, $O(E \\log E) = O(E \\log V)$. A heap with decrease-key keeps one entry per node. A Fibonacci heap brings it to $O(E + V \\log V)$, better in theory, slower in practice. For a dense graph ($E \\approx V^2$), the array version that scans for the minimum is $O(V^2)$ and beats any heap.`,
        },
        {
          t: 'md',
          md: `**In the real world.** Road maps have tens of millions of nodes, so routing services add tricks. *Bidirectional Dijkstra* searches from both ends and stops when they meet. *A\\** adds a lower bound on the distance left (straight-line distance) to the key, so it explores towards the target. *Contraction hierarchies* precompute shortcuts once, so each query touches only a few hundred nodes.

**Pitfalls.** Use 64-bit distances (10⁵ edges × 10⁹ length overflows 32 bits). Don't mark a node done when you *push* it, only when you *pop* it. In Java and C++, a heap of pairs compares the first element: put the distance first.`,
        },
      ],
    },
  ],
}

export const zeroOneBfs: Page = {
  id: 'zero-one-bfs',
  title: '0-1 BFS',
  summary: 'When every weight is 0 or 1, a deque replaces the heap: free edges to the front, paid edges to the back.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: 'Some roads are free and others cost one coin. Turning a one-way arrow round costs 1; following it costs 0. Dijkstra works, but **with only two weights you can drop the heap**.',
    },
    {
      t: 'md',
      md: `## Do we need the whole heap?

The heap exists to answer "which waiting node is the closest?" among many different distances. Now suppose every road costs 0 or 1, and you are standing at distance 4. What can you add to the waiting line?

- by a free road: a node at distance 4
- by a paid road: a node at distance 5

Only two values are ever waiting: 4s and 5s. **Keeping two values in order needs no heap.** Let the 4s stand in front and the 5s stand behind.`,
    },
    { t: 'viz', algo: 'sp-01-bfs', caption: 'The deque only ever holds two distances: d at the front, d + 1 at the back. So the front is always the cheapest node.', ask: [{ at: 'pop', nth: 2, q: 'sp-q-01-ask' }] },
    {
      t: 'idea',
      md: 'A free edge keeps the distance the same, so its node joins the **front**. A paid edge adds 1, so its node joins the **back**. The deque stays sorted by itself, and each pop gives the closest node, just as Dijkstra\'s heap would.',
      points: ['O(V + E): no log factor', 'A node may be pushed twice; skip it if it was already taken', 'Model the problem as 0/1 weights first: that is the real skill'],
    },
    { t: 'code', title: '0-1 BFS', code: codeOf(sp01Bfs) },
    {
      t: 'md',
      md: `## On a grid

Mazes where you may break walls are the classic case: stepping into an open cell is free, stepping into a wall costs 1. The answer is the fewest walls on any route.`,
    },
    { t: 'viz', algo: 'sp-01-grid', caption: 'Numbers are walls broken so far; # marks a broken wall. Free steps jump the queue.', ask: [{ at: 'pop', nth: 3, q: 'sp-q-01-grid-ask' }] },
    {
      t: 'callout',
      kind: 'interview',
      title: 'Spot it',
      md: '"Minimum number of changes", "fewest arrows to reverse", "fewest walls to break": doing what you are given is free, every change costs 1. Say **0-1 BFS**.',
    },
    { t: 'check', title: 'Check yourself', ids: ['sp-q-01-invariant', 'sp-q-01-complexity', 'sp-q-01-reverse', 'sp-q-01-signs', 'sp-q-01-weights'] },
    {
      t: 'deeper',
      title: 'Why the deque stays sorted, and Dial’s buckets',
      blocks: [
        {
          t: 'md',
          md: `**Invariant.** At every moment, the deque holds nodes with keys d, …, d, d + 1, …, d + 1 from front to back, for some d. Popping a node with key d and pushing a 0-neighbour (key d) to the front, or a 1-neighbour (key d + 1) to the back, keeps that shape. So the front is always a smallest key, which is exactly what Dijkstra needs. Each edge is relaxed at most once per pop of its tail, and each node is taken once, so the work is $O(V + E)$.

**Weights 0 … k.** Keep k + 1 buckets in a ring (*Dial's algorithm*): bucket $d \\bmod (k+1)$ holds nodes of distance d. Scan buckets in order. This is $O(V \\cdot k + E)$, good when k is small. 0-1 BFS is the case k = 1 with the deque playing both buckets.`,
        },
      ],
    },
  ],
}

export const bellmanFord: Page = {
  id: 'bellman-ford',
  title: 'Negative weights: Bellman-Ford',
  summary: 'Relax every edge, n − 1 times. Slower than Dijkstra, but negative weights are fine and negative cycles are found.',
  minutes: 14,
  blocks: [
    {
      t: 'md',
      md: 'Currency trades, money that flows both ways, a game where some tunnels give you points. **Weights can be negative.** Dijkstra quietly gives wrong answers there. Watch it happen.',
    },
    {
      t: 'md',
      md: `## What does a negative road mean?

Not a road shorter than nothing, but a step that **gives something back**:

- a cab driver spends fuel on most trips, but earns money on some
- a game level costs energy, but one tunnel has a health pack
- changing rupees to dollars to euros and back may gain or lose a little each time

The total along a route is still what we want to minimise. It can now go **down** as you walk further.`,
    },
    { t: 'viz', algo: 'sp-dijkstra-neg', caption: 'A negative arrow can make an already finished node cheaper, and Dijkstra never looks back.', ask: [{ at: 'pop', nth: 3, q: 'sp-q-neg-ask' }] },
    {
      t: 'md',
      md: `## Stop being clever

Dijkstra was fast because it dared to say "this node is finished". With negative roads nobody can say that early. So do the humble thing: **never declare anything finished.** Offer every road its chance, then do it all again.

How often? Think of news travelling along the best route. In one round it moves forward at least one road. The best route to any node has at most n − 1 roads. After n − 1 rounds, the news has reached the end.`,
    },
    {
      t: 'idea',
      md: '**Bellman-Ford** just relaxes every edge, again and again. After round k, every shortest path that uses at most k edges is correct. A shortest path never repeats a node, so it has at most n − 1 edges: **n − 1 rounds** are enough.',
      points: ['O(V · E)', 'Negative weights are fine', 'Stop early if a round changes nothing', 'If round n still improves something, a negative cycle is reachable'],
    },
    { t: 'viz', algo: 'sp-bellman-ford', caption: 'Every round goes through the arrows in the same listed order. A bad order just needs more rounds.', ask: [{ at: 'round', nth: 2, q: 'sp-q-bf-ask' }] },
    {
      t: 'callout',
      kind: 'insight',
      title: 'A loop that pays you for ever',
      md: `If going round a loop has a total below 0, each lap makes you richer, and "cheapest" has no answer. Bellman-Ford notices it: distances that should have settled **still improve in round n**. In currency trading such a loop is called arbitrage, and traders search for it exactly this way.`,
    },
    { t: 'code', title: 'Bellman-Ford with the negative-cycle check', code: codeOf(spBellmanFord) },
    {
      t: 'md',
      md: `## Finding a negative cycle anywhere

Start **every** node at 0 instead of just the source. Run n rounds. If round n still lowers some node x, step back along parents n times: you now stand on the cycle. Follow parents until you come back.`,
    },
    { t: 'viz', algo: 'sp-neg-cycle', caption: 'Each lap round the cycle lowers every node on it by the cycle\'s total.' },
    { t: 'code', title: 'Printing a negative cycle', code: codeOf(spNegCycle) },
    {
      t: 'md',
      md: `## At most k flights

Round r of Bellman-Ford adds at most one edge to every route, **if each round reads only last round's values**. So k + 1 rounds with a copied array give the cheapest price with at most k stops.`,
    },
    { t: 'viz', algo: 'sp-k-stops', caption: 'The row shows last round\'s prices. Every relaxation reads from it, never from prices written this round.', ask: [{ at: 'round', nth: 2, q: 'sp-q-k-ask' }] },
    { t: 'code', title: 'Cheapest with at most k stops', code: codeOf(spKStops) },
    { t: 'check', title: 'Check yourself', ids: ['sp-q-bf-rounds', 'sp-q-bf-detect', 'sp-q-bf-undirected', 'sp-q-bf-copy', 'sp-q-bf-shift', 'sp-q-bf-constraints'] },
    {
      t: 'deeper',
      title: 'Proof, SPFA, and difference constraints',
      blocks: [
        {
          t: 'md',
          md: `**Why n − 1 rounds.** Fix a shortest path $s = v_0, v_1, \\dots, v_k = v$ with $k \\le n - 1$ edges. By induction, after round i, $\\text{dist}(v_i)$ is correct: in round i the edge $v_{i-1} \\to v_i$ is relaxed when $v_{i-1}$ is already correct. If a negative cycle C is reachable, its nodes can never all settle: summing $\\text{dist}(u) + w \\ge \\text{dist}(v)$ round C would give $w(C) \\ge 0$. So some edge always improves.

**−∞ nodes.** An edge that still improves in round n is fed by a negative cycle; every node reachable from its head has distance −∞, not just the head itself.

**SPFA** relaxes only edges out of nodes whose distance just changed, using a queue. It is often fast, but its worst case is still O(V · E), and test makers write inputs that hit it.`,
        },
        {
          t: 'md',
          md: `**Difference constraints.** Rules $x_a - x_b \\le c$ look like the triangle inequality $\\text{dist}(a) \\le \\text{dist}(b) + c$. Make an arrow b → a of weight c for each rule and a hidden source with weight-0 arrows to everyone. If there is a negative cycle the rules contradict each other; otherwise the distances are a valid answer.

**Johnson's algorithm.** For all pairs on a sparse graph with negative edges, run Bellman-Ford once from a hidden source to get $h(v)$, reweight every edge to $w(u,v) + h(u) - h(v) \\ge 0$, then Dijkstra from every node: $O(V E \\log V)$.`,
        },
      ],
    },
  ],
}
