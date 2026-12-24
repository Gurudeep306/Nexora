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
      t: 'why',
      problem: 'You want the shortest way from home to college. The map gives a length for every road.',
      first: 'Run BFS. It already finds the shortest route in a maze.',
      hurts: 'BFS counts **roads**, not kilometres. It prefers one highway of 100 km to three village roads of 10 km each, and answers 100 instead of 30.',
      idea: 'BFS is right whenever every step has the same length. So use it where that is true, and where it is not, **change the map until it is**.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Weight', md: 'The number on an edge: kilometres, minutes or rupees.' },
        { term: 'Path length', md: 'The sum of the weights along a path.' },
        { term: 'Hop', md: 'One edge, whatever its weight.' },
        { term: 'Shortest path', md: 'The path with the smallest length. It may use more hops than another.' },
      ],
    },
    { t: 'viz', algo: 'sp-fewest-vs-cheapest', caption: 'One map, two questions. The route with the fewest roads and the route with the smallest total are different routes.' },
    {
      t: 'think',
      items: [
        { ask: 'What does BFS really count?', md: 'Edges. It says "2 roads away". When every road is equally long, that is the same as the distance.' },
        { ask: 'Where does that break?', md: 'One road of 9 km is one edge, and two roads of 1 km are two. BFS prefers the 9 km.' },
        { ask: 'Is BFS wrong, or is my map wrong?', md: 'The map. It hides that the 9 km road is long. BFS did exactly what it promises.' },
        { ask: 'Can I draw a map that does not hide it?', md: 'Yes. Put a milestone on the road after every kilometre. Now nine steps lead over the long road, and every step is 1 km.' },
        { ask: 'So what is the method?', md: 'Change the graph until every step costs the same, then run plain BFS. When the lengths are large, that means far too many milestones, and the next lesson begins there.' },
      ],
    },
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
      md: `## The same thing by hand

From S, the road to A is 3 long. The road to B is 1 long, and from B to A it is 1.

- Counting roads: A is 1 road away, so BFS says 1. That is not a distance at all.
- After cutting: the road S–A holds two small nodes, so A by that road is 3 steps away.
- By B it is 2 steps. BFS reaches A in step 2, and **2 is the true shortest length**.`,
    },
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
    {
      t: 'world',
      items: [
        { place: 'Metro trips', md: '"Fewest changes" and "fewest stops" give every step the same cost, so BFS is enough.' },
        { place: 'Computer networks', md: 'Some routing methods choose the path with the fewest hops, whatever the speed of each cable.' },
        { place: 'Games', md: 'On a board where each move costs one turn, the fewest turns come from BFS.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Lifts and stairs',
          ask: 'In a tower the lift stops only at floors 0, 5 and 10. A lift ride takes 1 minute, and so does one floor by stairs. How long from floor 0 to floor 4?',
          work: [
            'Each move costs 1 minute, so plain BFS works. The dots are floors.',
            'Ring 1 from 0: floors 1, 5 and 10.',
            'Floor 4 is beside floor 5, so it is in ring 2.',
          ],
          answer: '2 minutes: lift to 5, then one floor down',
        },
        {
          title: 'When cutting is a bad idea',
          ask: 'One road in the map is 1,000,000 m long, and lengths are given in metres. What happens if you cut it?',
          work: [
            'Cutting makes one step for each metre.',
            'This one road becomes 999,999 new dots.',
            'BFS has to visit all of them.',
          ],
          answer: 'a million steps for a single road, so use Dijkstra instead',
        },
      ],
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
      t: 'why',
      problem: 'A map app must give the shortest drive from your home, on roads of very different lengths.',
      first: 'Cut every road into 1 km pieces and run BFS, as in the last lesson.',
      hurts: 'A road of 300 km becomes 300 pieces. Measured in metres, it becomes 300,000. A country turns into billions of tiny nodes, and at most of them nothing happens.',
      idea: 'Pour water in at your home and let it run at 1 km per minute. Only the **moments when it reaches a town** matter. So jump from one arrival straight to the next.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Tentative distance', md: 'The best length known so far. It may still improve.' },
        { term: 'Final', md: 'Proven smallest. It never changes again.' },
        { term: 'Relax an edge', md: 'Ask "is going through u shorter?", and if so write down the better length.' },
        { term: 'Min-heap', md: 'A box that always hands you the smallest thing in it.' },
      ],
    },
    { t: 'viz', algo: 'sp-water', caption: 'Follow the clock. Each first arrival is a promise: no later water can reach this town earlier.' },
    {
      t: 'think',
      items: [
        { ask: 'What happens between two arrivals?', md: 'Nothing worth knowing. The water is somewhere on a road. So do not simulate the minutes. Jump to the next arrival.' },
        { ask: 'How do I know which arrival is next?', md: 'When a town gets wet at minute d, each road of length w that leaves it promises an arrival at d + w. The **smallest promise** comes true first.' },
        { ask: 'Can that one still be beaten?', md: 'Only by water that arrives earlier. But every other promise is later already, and roads only add time.' },
        { ask: 'What gives me the smallest again and again?', md: 'A **min-heap**. That is the job it was made for.' },
        { ask: 'So what is the method?', md: 'Take the smallest promise. If the town is dry, it is final. Then add the promises of its roads. That is **Dijkstra\'s algorithm**: the water, without the waiting.' },
      ],
    },
    { t: 'viz', algo: 'sp-dijkstra', caption: 'A node is final the first time it leaves the heap. The heap row shows waiting entries, cheapest on the left; an entry whose node is already final is stale and skipped.', ask: [{ at: 'pop', nth: 3, q: 'sp-q-dij-ask' }] },
    {
      t: 'idea',
      md: 'Keep a best-known distance for every node. Repeatedly take the **closest unfinished** node: its distance is final, because any other route to it would have to leave the finished nodes further away. Then relax its edges.',
      points: ['Needs every weight ≥ 0', 'A min-heap of (distance, node) finds the closest one', 'Pop an entry, skip it if its node is already final', 'O((V + E) log V)'],
    },
    {
      t: 'steps',
      title: 'By hand, on the same map',
      items: [
        { title: 'A is final at 0', md: 'It offers 4 to B and 1 to C.' },
        { title: 'C is the closest, so C is final at 1', md: 'It offers 1 + 2 = 3 to B, better than 4. D gets 9 and E gets 11.' },
        { title: 'B is final at 3', md: 'It offers 3 + 5 = 8 to D, better than 9.' },
        { title: 'The heap still holds an old "B: 4"', md: 'B is final already, so throw it away.' },
        { title: 'D is final at 8', md: 'It offers 11 to E, which has 11 already.' },
        { title: 'E is final at 11', md: 'Compare with the water: the same minutes, in the same order.' },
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
      t: 'world',
      items: [
        { place: 'Map apps', md: 'Road length or driving time is the weight. Real services add shortcuts on top of this idea.' },
        { place: 'Internet routing', md: 'In the OSPF protocol, each router runs Dijkstra on a map of its network.' },
        { place: 'Games', md: 'A swamp costs more than a road, and characters look for the cheapest way across.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Longer in roads, shorter in minutes',
          ask: 'Home–Bridge 7, Home–Park 2, Park–Shop 3, Shop–Bridge 1. How long to Bridge, and in what order do the places get wet?',
          work: [
            'Promises: Bridge 7, Park 2. Take Park (2).',
            'Park promises Shop at 2 + 3 = 5. Take Shop (5).',
            'Shop promises Bridge at 5 + 1 = 6, which beats 7.',
          ],
          answer: '6 minutes; the order is Park, Shop, Bridge',
        },
        {
          title: 'The most reliable way',
          ask: 'Links work with a chance of 0.9 (S–A), 0.9 (A–T) and 0.8 (S–T). Which way to T is more reliable?',
          work: [
            'Chances are multiplied: by A it is 0.9 × 0.9 = 0.81.',
            'Directly it is 0.8.',
            'A chance never grows on the way, just as a length never shrinks. So Dijkstra works, if you always take the **largest** first.',
          ],
          answer: 'by A, with 0.81',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'warn',
      title: 'When not to use it',
      md: `Every weight must be 0 or more. A road of length −5 would make the water arrive **before it left**. For such graphs use Bellman-Ford, two lessons ahead.`,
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
      t: 'why',
      problem: 'A city has one-way streets. You may drive the wrong way, but each time costs a fine of ₹1 (in our puzzle). Reach the station with the fewest fines.',
      first: 'Dijkstra: a street the right way costs 0, the wrong way costs 1.',
      hurts: 'It works. But the heap reorders its entries at every push, and with a million cells that extra log factor is about 20.',
      idea: 'Standing at distance 4, you can only add 4s and 5s to the waiting line. **Two values need no heap**: let the 4s stand at the front and the 5s at the back.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Deque', md: 'A line where you can join or leave at both ends. Say "deck".' },
        { term: 'Free edge', md: 'Weight 0. The distance stays the same.' },
        { term: 'Paid edge', md: 'Weight 1. The distance grows by one.' },
      ],
    },
    { t: 'viz', algo: 'sp-toll-gates', caption: 'Read the line at the bottom from left to right. The numbers are always in order.' },
    {
      t: 'think',
      items: [
        { ask: 'What is Dijkstra\'s heap for?', md: 'It finds the smallest waiting number. That costs time, because the numbers may be anything.' },
        { ask: 'Which numbers can wait here?', md: 'I am standing at a place with 4 coins. A free road gives 4 again, a gate gives 5. There is nothing else.' },
        { ask: 'So what does the line look like?', md: 'Some 4s, then some 5s. It is sorted, as long as I put each newcomer on the right side.' },
        { ask: 'Where does a newcomer go?', md: 'A 4 to the front, a 5 to the back. No searching at all.' },
        { ask: 'So what is the method?', md: 'Dijkstra with a line that is open at both ends (a deque). Cost 0 joins the front, cost 1 joins the back. That is **0-1 BFS**.' },
      ],
    },
    { t: 'viz', algo: 'sp-01-bfs', caption: 'The deque only ever holds two distances: d at the front, d + 1 at the back. So the front is always the cheapest node.', ask: [{ at: 'pop', nth: 2, q: 'sp-q-01-ask' }] },
    {
      t: 'idea',
      md: 'A free edge keeps the distance the same, so its node joins the **front**. A paid edge adds 1, so its node joins the **back**. The deque stays sorted by itself, and each pop gives the closest node, just as Dijkstra\'s heap would.',
      points: ['O(V + E): no log factor', 'A node may be pushed twice; skip it if it was already taken', 'Model the problem as 0/1 weights first: that is the real skill'],
    },
    {
      t: 'steps',
      title: 'By hand, on the graph above',
      items: [
        { title: 'Take A, at 0', md: 'B by a paid road gets 1 and goes to the back. C by a free road gets 0 and goes to the front.' },
        { title: 'Take C, at 0', md: 'C → B is free, so B improves to 0 and goes to the front. D gets 1, at the back.' },
        { title: 'Take B, at 0', md: 'D improves to 0 and goes to the front. E gets 1, at the back.' },
        { title: 'Take D, at 0', md: 'E would cost 1, which is no better. Nothing changes.' },
        { title: 'Take E, at 1', md: 'F by a free road also costs 1.' },
        { title: 'Result', md: 'A, B, C and D cost 0, while E and F cost 1. No heap was used.' },
      ],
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
    {
      t: 'world',
      items: [
        { place: 'Mazes with walls', md: 'Walking is free, and breaking a wall costs 1. The answer is the fewest walls to break.' },
        { place: 'Repairing directions', md: 'Arrows on a grid may be turned at cost 1. How few must be turned to reach the corner?' },
        { place: 'Metro lines', md: 'Staying on a line is free and changing costs 1, when only the number of changes matters.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Changing trains',
          ask: 'Staying on your line costs nothing. Each change costs 1. You want the fewest changes. What are the dots?',
          work: [
            'A dot is (station, line).',
            'Riding to the next station on the same line: cost 0.',
            'Changing lines within a station: cost 1.',
          ],
          answer: 'dots are (station, line); 0-1 BFS gives the fewest changes',
        },
        {
          title: 'Three kinds of cost',
          ask: 'Now roads cost 0, 1 or 5. Does the trick still work?',
          work: [
            'From 4 coins you can reach 4, 5 and 9.',
            'The 9 goes to the back. The next place gives another 5, which has to stand **before** the 9.',
            'That place is in the middle of the line, neither front nor back.',
          ],
          answer: 'no; with more than two costs, take a heap',
        },
      ],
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
      t: 'why',
      problem: 'A driver pays for fuel on most roads, but on some a parcel **pays** ₹4. Which route costs the least in the end?',
      first: 'Run Dijkstra, with −4 on the parcel road.',
      hurts: 'Dijkstra calls a town final as soon as it is the closest. A −4 found later makes it cheaper, but nobody looks at it again. The answer is quietly wrong.',
      idea: '**Never call anything final early.** Offer every road its chance, then do it all again. After enough rounds, the good news has travelled the whole way.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Negative edge', md: 'A step that gives something back: money earned, energy gained.' },
        { term: 'Round', md: 'One pass over every edge of the graph.' },
        { term: 'Negative cycle', md: 'A loop whose total is below 0. Each lap makes you richer, so "cheapest" has no answer.' },
      ],
    },
    { t: 'viz', algo: 'sp-routers', caption: 'Nobody here sees the whole network. Watch how the short way to D becomes known one wire per round.' },
    {
      t: 'think',
      items: [
        { ask: 'What did Dijkstra promise that breaks here?', md: '"The smallest number is final." With a road of −4, a longer way can still become the cheaper one.' },
        { ask: 'What is always true, whatever the weights are?', md: 'If I know the best number of u, then u\'s number plus the road is a fair offer to v.' },
        { ask: 'In which order should I look at the roads?', md: 'I do not know. The right order would be the best way itself, road by road. So look at **all** of them, and then again.' },
        { ask: 'How often is enough?', md: 'After each round, one more road of the best way is right. A best way through n towns has at most n − 1 roads.' },
        { ask: 'So what is the method?', md: 'Offer every road n − 1 times. If one more round still finds something better, some loop makes money for ever. That is **Bellman-Ford**.' },
      ],
    },
    { t: 'viz', algo: 'sp-dijkstra-neg', caption: 'A negative arrow can make an already finished node cheaper, and Dijkstra never looks back.', ask: [{ at: 'pop', nth: 3, q: 'sp-q-neg-ask' }] },
    { t: 'viz', algo: 'sp-bellman-ford', caption: 'Every round goes through the arrows in the same listed order. A bad order just needs more rounds.', ask: [{ at: 'round', nth: 2, q: 'sp-q-bf-ask' }] },
    {
      t: 'idea',
      md: '**Bellman-Ford** just relaxes every edge, again and again. After round k, every shortest path that uses at most k edges is correct. A shortest path never repeats a node, so it has at most n − 1 edges: **n − 1 rounds** are enough.',
      points: ['O(V · E)', 'Negative weights are fine', 'Stop early if a round changes nothing', 'If round n still improves something, a negative cycle is reachable'],
    },
    {
      t: 'steps',
      title: 'By hand, on the graph above (5 nodes, so at most 4 rounds)',
      items: [
        { title: 'Round 1', md: 'The first three arrows start from towns not reached yet, so they do nothing. Then A gets 4, B gets 5 and D gets 11.' },
        { title: 'Round 2', md: 'C gets 6 through A, and D improves to 7. Then B → A costs −3, so A improves from 4 to 2.' },
        { title: 'Round 3', md: 'A\'s good news moves on: C becomes 4 and D becomes 5.' },
        { title: 'Round 4', md: 'Nothing changes, so everything is final: A 2, B 5, C 4, D 5.' },
        { title: 'What we saw', md: 'The gain on B → A needed one more round to reach C and D. That is why we repeat.' },
      ],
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
    {
      t: 'world',
      items: [
        { place: 'Currency trading', md: 'A round of exchanges that ends with more money than it began is a negative cycle, after taking logarithms.' },
        { place: 'Distance-vector routing', md: 'In protocols such as RIP, each router repeats what its neighbours tell it, round after round.' },
        { place: 'Timing rules', md: '"B starts at most 3 days after A" is an edge. A negative cycle means the rules contradict each other.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Changing money in a circle',
          ask: '1 A gives 2 B. 1 B gives 3 C. 1 C gives 0.2 A. Is there free money?',
          work: [
            'Start with 1 A: that is 2 B, then 6 C, then 6 × 0.2 = 1.2 A.',
            'Each round multiplies the money by 1.2.',
            'With −log(rate) as the length of a road, this loop has a negative length.',
          ],
          answer: 'yes, 20% a round; Bellman-Ford finds it as a negative cycle',
        },
        {
          title: 'Two rounds by hand',
          ask: 'Roads S→A 4, S→B 5, B→A −3, read in this order. What is A after each round?',
          work: [
            'Round 1: A = 4, B = 5, then B offers 5 − 3 = 2, so A = 2.',
            'Round 2: nothing gets better.',
            'Dijkstra would have called A final at 4.',
          ],
          answer: '2 after round 1, and it stays',
        },
      ],
    },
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
