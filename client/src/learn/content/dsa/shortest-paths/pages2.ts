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
      t: 'why',
      problem: 'A courier company has 300 depots and wants a wall chart: the shortest distance between **every** two of them.',
      first: 'Run Dijkstra once from each depot.',
      hurts: 'That is 300 runs with a heap, and it fails if any weight is negative. You also need much more code than the question seems to deserve.',
      idea: 'Begin with direct roads only. Then allow **one more depot as a stop** at a time, and ask every pair: does this new stop help you?',
    },
    {
      t: 'terms',
      items: [
        { term: 'All pairs', md: 'The distance from every node to every other node.' },
        { term: 'Middle stop', md: 'Any node on a route except its two ends.' },
        { term: 'Distance table', md: 'A square of numbers, where row i and column j hold the best length from i to j so far.' },
      ],
    },
    { t: 'viz', algo: 'sp-courier-table', caption: 'At first only direct roads count. Then one hub opens at a time. Look at what each opening changes.' },
    {
      t: 'think',
      items: [
        { ask: 'What do I really want?', md: 'One number for each pair of towns: a table. So work on the table, not on the ways.' },
        { ask: 'Which numbers do I have for free?', md: 'The direct roads.' },
        { ask: 'What is the smallest change that could improve them?', md: 'Allow **one** town as a stop on the way. For each pair there is one question: is i → stop → j shorter?' },
        { ask: 'And when I allow a second stop?', md: 'The same question. Both halves are in the table, and they use the first stop already wherever that helped.' },
        { ask: 'So what is the method?', md: 'Open the stops one after the other, and ask every pair each time. When all are open, nothing is forbidden any more, and the table is right. That is **Floyd–Warshall**.' },
      ],
    },
    { t: 'viz', algo: 'sp-floyd', caption: 'The highlighted row and column belong to the town now allowed as a middle stop. Every improvement adds a cell from that column to a cell from that row.', ask: [{ at: 'k', nth: 3, q: 'sp-q-fw-ask' }] },
    {
      t: 'idea',
      md: 'Allow the middle stops one at a time. Once towns 1 … k are allowed, d[i][j] is the best route whose middle stops are all among them. Allowing town k + 1 only adds one choice: **go through it, or don\'t**.',
      points: ['d[i][j] = min(d[i][j], d[i][k] + d[k][j])', 'The k loop must be the outermost', 'O(n³) time, O(n²) memory: fine up to n ≈ 500', 'A negative d[i][i] at the end means a negative cycle through i'],
    },
    {
      t: 'steps',
      title: 'By hand: roads A–B 5, A–C 9, B–C 3, C–D 2, B–D 8',
      items: [
        { title: 'No stops', md: 'A–C is 9. A–D is ∞, because no direct road joins them.' },
        { title: 'Allow A', md: 'Nobody gains.' },
        { title: 'Allow B', md: 'A–B–C is 5 + 3 = 8, better than 9. A–B–D is 5 + 8 = 13, better than ∞.' },
        { title: 'Allow C', md: 'B–C–D is 3 + 2 = 5, better than 8. A–C–D is 8 + 2 = 10, and that 8 already goes through B.' },
        { title: 'Allow D', md: 'Nobody gains. The table is final, and A–D is 10, by the route A, B, C, D.' },
      ],
    },
    { t: 'code', title: 'Floyd–Warshall', code: codeOf(spFloyd) },
    {
      t: 'md',
      md: `## Who can reach whom

Swap min for **or** and + for **and**: if i reaches k and k reaches j, then i reaches j. The result is the reachability table, also called the *transitive closure*.`,
    },
    { t: 'viz', algo: 'sp-closure', caption: 'Each middle node spreads its row to everyone in its column.', ask: [{ at: 'k', nth: 3, q: 'sp-q-closure-ask' }] },
    {
      t: 'world',
      items: [
        { place: 'Distance charts', md: 'The triangle of distances printed in a road atlas is exactly this table.' },
        { place: 'Fare tables', md: 'The cheapest fare between every pair of cities, with changes allowed.' },
        { place: 'Who can reach whom', md: 'With yes and no in place of lengths, the table shows which web pages can lead to which.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'The best place to meet',
          ask: 'Distances: A–B 2, A–C 3, B–C 5, A–D 6, B–D 4, C–D 7. Everyone meets in one town. Which town has the smallest total?',
          work: [
            'Add up each row of the table.',
            'A: 2 + 3 + 6 = 11. B: 2 + 5 + 4 = 11.',
            'C: 3 + 5 + 7 = 15. D: 6 + 4 + 7 = 17.',
          ],
          answer: 'A or B, with 11 each',
        },
        {
          title: 'The size decides',
          ask: '300 depots, and later 10,000. Is n³ all right?',
          work: [
            '300³ = 27,000,000 simple steps, well under a second.',
            '10,000³ = 1,000,000,000,000.',
            'The table alone would have 100 million cells.',
          ],
          answer: 'fine for 300, hopeless for 10,000',
        },
      ],
    },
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
      t: 'why',
      problem: 'A trek climbs from the base camp to the peak. Every path goes only uphill. Which way costs the least effort, when some stretches even give energy back?',
      first: 'Bellman-Ford, because some weights are negative.',
      hurts: 'It passes over all the paths again and again. With 10⁵ camps and 10⁵ paths that may be 10¹⁰ steps.',
      idea: 'Uphill only means **no loops**. Visit the camps from low to high. When you stand at one, every path into it has already been counted, so one pass is enough.',
    },
    {
      t: 'terms',
      items: [
        { term: 'DAG', md: 'A graph of arrows with no cycle.' },
        { term: 'Topological order', md: 'The nodes in a line, with every arrow pointing forward. Here: from low to high.' },
        { term: 'Tie', md: 'Two routes with the same smallest length. Useful when we count routes.' },
      ],
    },
    { t: 'viz', algo: 'sp-river', caption: 'No boat comes back up. So when you stand at a stop, has every boat that ends there been counted?' },
    {
      t: 'think',
      items: [
        { ask: 'What makes shortest paths hard?', md: 'Not knowing when a number is final. Dijkstra needs a heap for that, Bellman-Ford needs many rounds.' },
        { ask: 'When is a town\'s number final in general?', md: 'When every road into it has made its offer.' },
        { ask: 'Here all roads go downhill. What does that give me?', md: 'All those roads come from higher up. If I go from top to bottom, they have all spoken before I arrive.' },
        { ask: 'Does a negative road spoil it?', md: 'No. I never rely on "smallest first", only on the order.' },
        { ask: 'So what is the method?', md: 'Put the towns in topological order and offer each road once. One pass, no heap, any weights.' },
      ],
    },
    { t: 'viz', algo: 'sp-dag', caption: 'Nodes are processed left to right in topological order. By the time a node is used, every arrow into it has been relaxed.', ask: [{ at: 'visit', nth: 3, q: 'sp-q-dag-ask' }] },
    {
      t: 'idea',
      md: 'Take nodes in **topological order** and relax their outgoing edges. Every edge into v comes from a node earlier in the order, so when v\'s turn comes, its distance is already final.',
      points: ['O(V + E), with negative weights', 'Longest path: negate the weights, or use max', 'Counting ties works like in Dijkstra: tie adds, improvement replaces'],
    },
    {
      t: 'steps',
      title: 'By hand: the order is S, A, B, C, D',
      items: [
        { title: 'S is 0', md: 'It offers 1 to A and 3 to B.' },
        { title: 'A is 1', md: 'It offers 3 to B, a tie, so B now has 2 routes. It offers 5 to C.' },
        { title: 'B is 3, by 2 routes', md: 'Its arrow to C costs −1, so C improves from 5 to 2. D gets 8.' },
        { title: 'C is 2', md: 'It offers 3 to D, better than 8.' },
        { title: 'D is 3', md: 'One pass, a negative arrow handled, and 2 cheapest routes counted.' },
      ],
    },
    { t: 'code', title: 'Cheapest routes in a DAG, and how many', code: codeOf(spDag) },
    {
      t: 'world',
      items: [
        { place: 'Project schedules', md: 'Tasks only point to later tasks, so the plan is a DAG.' },
        { place: 'Text layout', md: 'Breaking a paragraph into good lines is a cheapest path from the first word to the last. TeX does it this way.' },
        { place: 'Comparing files', md: 'The smallest set of changes between two versions is a shortest path on a grid of steps right, down and diagonal.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Cheapest climb',
          ask: 'From step 0 you may climb 1 or 2 steps at a time. Standing on steps 1 to 4 costs 3, 1, 5, 2. What is the cheapest way to stand on step 4?',
          work: [
            'Moves only go up, so there is no loop. The order is 0, 1, 2, 3, 4.',
            'Step 1: 3. Step 2: min(0, 3) + 1 = 1. Step 3: min(3, 1) + 5 = 6.',
            'Step 4: min(1, 6) + 2.',
          ],
          answer: '3, by steps 2 and 4',
        },
        {
          title: 'Longest instead of shortest',
          ask: 'In this kind of graph, can the longest path be found just as easily?',
          work: [
            'Turn the sign of every weight, and look for the shortest.',
            'Negative weights do no harm here, because there are no loops.',
            'In a graph with loops, this would go on for ever.',
          ],
          answer: 'yes, take max instead of min',
        },
      ],
    },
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
      t: 'why',
      problem: 'You fly from Agra to Delhi through other cities, and you hold **one** coupon that halves one ticket. What is the cheapest trip?',
      first: 'Find the cheapest route, then use the coupon on its dearest ticket.',
      hurts: 'Another route can be better: one that costs more in total, but has one very dear ticket to halve.',
      idea: 'Two travellers in the same city, one with the coupon and one without, have **different futures**. So give them different nodes, and run plain Dijkstra on this bigger map.',
    },
    {
      t: 'terms',
      items: [
        { term: 'State', md: 'Everything about your situation that changes what you can do next.' },
        { term: 'State graph', md: 'One node for each state, one edge for each legal move.' },
        { term: 'Bitmask', md: 'A number whose binary digits say which items you hold. 101 means keys 0 and 2.' },
      ],
    },
    { t: 'viz', algo: 'sp-fuel', caption: 'A row is a charge, a column is a place. Move the charger to Dock and see what becomes impossible.' },
    {
      t: 'think',
      items: [
        { ask: 'Why does the usual map fail?', md: 'It keeps one best number for each city. But arriving **with** the coupon for ₹400 and **without** it for ₹300 are both worth keeping.' },
        { ask: 'How do I notice that in general?', md: 'Ask: can two travellers in the same place have different futures? If yes, the place alone says too little.' },
        { ask: 'What is missing, then?', md: 'Exactly the thing that makes the difference: the coupon, the keys, the fuel. Write it beside the place.' },
        { ask: 'What does the new map look like?', md: 'Two copies of the city map, one above the other. Upstairs you still hold the coupon. Using it is a **staircase down**, at half the price. There is none back up, so "only once" is kept by itself.' },
        { ask: 'So what is the method?', md: 'A dot is (place, what matters). Then run the old algorithm on the bigger map. That is a **state graph**.' },
      ],
    },
    { t: 'viz', algo: 'sp-coupon', caption: 'Top row: the coupon is still in your pocket. Bottom row (′): it is spent. Spending it is the only way down.', ask: [{ at: 'pop', nth: 5, q: 'sp-q-coupon-ask' }] },
    {
      t: 'idea',
      md: 'A **state** is everything that matters about where you are: (city, coupon used?), (cell, keys held), (town, fuel left). Draw an edge for every legal move between states. Then run the usual algorithm on that bigger graph.',
      points: ['Nodes = places × extra facts', 'Pick the algorithm by edge weights: BFS, 0-1 BFS or Dijkstra', 'Keep the extra fact small: 2, k + 1, or 2^keys copies'],
    },
    {
      t: 'steps',
      title: 'By hand: A–B 4, B–D 6, A–C 2, C–D 12, B–C 1, from A to D',
      items: [
        { title: 'Without the coupon', md: 'A, B, D costs 4 + 6 = 10. That is the best on the upper floor.' },
        { title: 'Coupon on A–B', md: '2 + 6 = 8.' },
        { title: 'Coupon on B–D', md: '4 + 3 = 7.' },
        { title: 'By C', md: 'A, C, D costs 14 in full, and 2 + 6 = 8 with the coupon on the second flight.' },
        { title: 'Answer', md: 'The cheapest arrival on either floor is 7. Dijkstra finds it by itself, because every choice is a separate node.' },
      ],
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
      t: 'world',
      items: [
        { place: 'Electric cars', md: 'The state is (town, charge left). The same town with a full battery offers more roads.' },
        { place: 'Games', md: 'The state is (room, keys held). A locked door is an edge that exists only for some states.' },
        { place: 'Lifts and puzzles', md: 'A lock with four wheels has 10,000 states, and each turn of a wheel is an edge.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Two jugs',
          ask: 'You have a 3-litre and a 5-litre jug and a tap. How do you measure exactly 4 litres?',
          work: [
            'A dot is (litres in the small jug, litres in the large jug). Moves: fill, empty, pour over.',
            'BFS from (0, 0) finds (0,5), (3,2), (0,2), (2,0), (2,5), (3,4).',
            'In (3,4), the large jug holds 4 litres.',
          ],
          answer: '6 moves; there are at most 4 × 6 = 24 dots to look at',
        },
        {
          title: 'What belongs in the dot?',
          ask: 'You walk through a maze, and every third step has to be a jump. What must the state remember?',
          work: [
            'The cell, of course.',
            'Is the number of steps so far needed? 3 and 6 steps have the same future.',
            'Only the remainder after dividing by 3 matters.',
          ],
          answer: '(cell, steps mod 3): three copies of the maze',
        },
      ],
    },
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
