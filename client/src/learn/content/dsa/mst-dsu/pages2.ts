import type { Page } from '../../../types'
import { codeOf } from '../graph-basics/kit'
import { mstPathMax } from './algorithms2'
import { dsuParity, dsuReverse, dsuSwim } from './algorithms3'

export const mstProperties: Page = {
  id: 'mst-properties',
  title: 'What a minimum spanning tree knows',
  summary: 'The tree path between two towns has the smallest possible largest edge. Every other tree is reachable by swaps, and the second best is one swap away.',
  minutes: 13,
  blocks: [
    {
      t: 'md',
      md: 'The MST is more than a cheap network. It answers questions about **every pair** of towns, and about what changes when a road is added or removed.',
    },
    {
      t: 'why',
      problem: 'The cheapest network is built. Now a truck with a delicate load asks: which route from A to F has the gentlest *steepest* road?',
      first: 'List all the routes from A to F, and compare the steepest road of each.',
      hurts: 'The number of routes explodes as the map grows, and tomorrow somebody will ask about B and E.',
      idea: 'The tree holds the answer already. Each of its roads was the **cheapest way to join two sides**, so no detour can avoid a road at least that steep.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Bottleneck', md: 'The largest edge on a path: the one that decides whether the truck can pass.' },
        { term: 'Minimax path', md: 'The path whose largest edge is as small as possible.' },
        { term: 'Swap', md: 'Adding one edge to a tree and removing another from the loop it closes.' },
      ],
    },
    {
      t: 'idea',
      md: '**Cycle rule**: the most expensive edge of any cycle (if it is the only one that expensive) is in no MST. So adding a road u–v to the tree closes one loop, and its dearest edge must go.',
      points: ['Tree path u…v: the smallest possible largest edge from u to v', 'Adding road u–v: swap it with the largest edge on the path if cheaper', 'All costs different: exactly one MST'],
    },
    {
      t: 'md',
      md: `## The gentlest route

A truck wants the route between two towns whose steepest road is as gentle as possible. That route is the path in the MST: no other route avoids a road at least as steep as the tree path's steepest.`,
    },
    { t: 'viz', algo: 'mst-path-max', caption: 'Walk the tree from A, carrying the largest edge so far as a badge.', ask: [{ at: 'visit', nth: 4, q: 'mst-q-pm-ask' }] },
    {
      t: 'steps',
      title: 'By hand: from A to F in the tree of the last lessons',
      items: [
        { title: 'The tree', md: 'It has A–C 3, B–C 2, B–D 5, D–E 1 and D–F 4.' },
        { title: 'Walk from A', md: 'To C the largest so far is 3. To B it stays 3, because 2 is smaller.' },
        { title: 'To D', md: 'The road costs 5, so the largest is now 5.' },
        { title: 'To F', md: 'The road costs 4, so it stays 5. The answer for A to F is 5.' },
        { title: 'Try to beat it', md: 'The other roads between {A, B, C} and {D, E, F} cost 6 and 7. So no route does better than 5.' },
      ],
    },
    { t: 'code', title: 'Largest edge on every tree path', code: codeOf(mstPathMax) },
    {
      t: 'md',
      md: `## The second-best tree

Every spanning tree can be reached from the MST by swapping edges one at a time, and the second best needs just **one** swap. Try each road outside the tree; remove the largest tree edge on its loop that is strictly cheaper.`,
    },
    { t: 'viz', algo: 'mst-swap', caption: 'Each road outside the tree closes one loop. The marked tree edge on that loop is the one swapped out.', ask: [{ at: 'best', nth: 1, q: 'mst-q-swap-ask' }] },
    {
      t: 'world',
      items: [
        { place: 'Heavy trucks', md: 'Sorted the other way, the tree finds the route whose weakest bridge is as strong as possible.' },
        { place: 'Network speed', md: 'Between two computers, the path with the widest narrowest link lies in the *maximum* spanning tree.' },
        { place: 'A new road offer', md: 'Compare its price with the dearest tree road on the loop it closes. If it is cheaper, swap.' },
      ],
    },
    {
      t: 'callout',
      kind: 'interview',
      title: 'Spot it',
      md: '"Minimise the largest edge on a route" (bottleneck, minimax): **MST path**. "What if this road is added?": the largest edge on the tree path. "Is the MST unique?": compare equal-cost edges.',
    },
    { t: 'check', title: 'Check yourself', ids: ['mst-q-prop-cycle', 'mst-q-prop-unique', 'mst-q-prop-minimax', 'mst-q-prop-add', 'mst-q-prop-scale', 'mst-q-prop-edges'] },
    {
      t: 'deeper',
      title: 'Proofs, uniqueness, and faster path queries',
      blocks: [
        {
          t: 'md',
          md: `**Minimax path.** Let e (weight L) be the largest edge on the tree path a…b. Removing e cuts the tree into a side with a and a side with b; Kruskal took e, so e was the cheapest edge across that cut. Every route from a to b crosses it, using an edge of weight ≥ L.

**Uniqueness.** If all weights differ, the cut rule picks one edge per cut and the MST is unique. With ties, process each weight group in Kruskal: if more edges in a group could join different components than the group actually uses, two different MSTs exist.

**Fast path maximum.** For many queries on large trees, binary lifting stores the 2^k-th ancestor and the largest edge on that jump: $O(\\log n)$ per query after $O(n \\log n)$ setup.

**Critical and optional edges.** An edge is in every MST if removing it raises the cost; in some MST if forcing it in keeps the cost.`,
        },
      ],
    },
  ],
}

export const connectivity: Page = {
  id: 'connectivity',
  title: 'Connectivity problems with union-find',
  summary: 'Deletions played backwards, offline questions sorted by limit, and union-find that remembers how each node relates to its root.',
  minutes: 14,
  blocks: [
    {
      t: 'md',
      md: 'Union-find only joins. Many problems look like they need more: roads closing, rules like "these two differ", weights between items. A small change of view brings each one back to plain joins.',
    },
    {
      t: 'why',
      problem: 'During a flood, roads close one after another. After each closure, the control room wants the number of separate areas.',
      first: 'Keep a union-find, and remove a road when it closes.',
      hurts: 'Union-find cannot un-join. Once 3 hangs under 5, it has forgotten which roads led to that. Counting from scratch after every closure is far too slow.',
      idea: 'Play the film **backwards**. Then roads *open* one by one, and opening is a join. Collect the answers from the last to the first.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Offline', md: 'All the questions are known before you start, so you may answer them in any order.' },
        { term: 'Parity', md: 'Odd or even, written as 1 or 0.' },
        { term: 'Xor', md: 'The sum of two parities: same gives 0, different gives 1.' },
        { term: 'Offset', md: 'How much more a node has than its parent.' },
      ],
    },
    {
      t: 'idea',
      md: 'Three tricks cover most of them: **play deletions backwards**, **sort the questions** so allowed edges only grow, and **store a relation to the parent** (a parity or an offset) on every node.',
      points: ['Closing roads in order = opening them in reverse', 'Questions with a limit L: sort by L, add edges as L grows', 'Xor or add along the path to compare any two nodes in a group'],
    },
    { t: 'viz', algo: 'dsu-reverse', caption: 'Start from the end with every road closed and reopen them backwards. Answers fill in from the right.', ask: [{ at: 'open', nth: 4, q: 'mst-q-rev-ask' }] },
    {
      t: 'steps',
      title: 'By hand: six towns, five roads, closing in the order 4, 1, 5, 2, 3',
      items: [
        { title: 'The end of the film', md: 'Everything is closed, so there are 6 areas. Write 6 last.' },
        { title: 'Reopen road 3 (3–1)', md: 'Two areas join: 5.' },
        { title: 'Reopen road 2 (2–3), then road 5 (5–6)', md: '4, and then 3.' },
        { title: 'Reopen road 1 (1–2)', md: 'The two were joined already, through 3. Still 3.' },
        { title: 'Read it forwards', md: 'After the closures there are 3, 3, 4, 5 and 6 areas.' },
      ],
    },
    { t: 'code', title: 'Closures, answered backwards', code: codeOf(dsuReverse) },
    {
      t: 'md',
      md: `## Union-find with parities

"Bits a … b hold an odd number of 1s" says two prefix parities differ. Each node stores whether it differs from its parent; xor along the path gives its relation to the root. A statement inside one group either matches or is a contradiction.`,
    },
    { t: 'viz', algo: 'dsu-parity', caption: 'The number under a node says whether it differs from its parent (1) or equals it (0).', ask: [{ at: 'join', nth: 4, q: 'mst-q-par-ask' }] },
    { t: 'code', title: 'Union-find with parities', code: codeOf(dsuParity) },
    {
      t: 'md',
      md: `## Offsets instead of parities

Store "how much heavier than my parent" and add along the path: any two samples in one group can be compared.`,
    },
    { t: 'viz', algo: 'dsu-weights', caption: 'The number under a node is how much heavier it is than its parent.', ask: [{ at: 'join', nth: 3, q: 'mst-q-wt-ask' }] },
    {
      t: 'md',
      md: '## A grid is a graph too\n\nEach cell is a node; a new land cell unions with its land neighbours.',
    },
    { t: 'viz', algo: 'dsu-islands', caption: 'Letters name the islands. When a new cell touches an island, it takes that island\'s letter.', ask: [{ at: 'land', nth: 4, q: 'mst-q-isl-ask' }] },
    {
      t: 'world',
      items: [
        { place: 'Exchange rates', md: '"1 dollar is 80 rupees" is an offset by multiplication. Follow the links to compare any two currencies.' },
        { place: 'Friends and rivals', md: '"The enemy of my enemy is my friend" is a parity: two "different" links make "same".' },
        { place: 'Rising water', md: 'Sort the ground by height and flood it from the lowest. Joins happen as the water rises.' },
      ],
    },
    {
      t: 'callout',
      kind: 'interview',
      title: 'Spot it',
      md: '"Remove edges, ask about connectivity": **reverse time**. "Can you go from a to b using edges below L?": **sort queries by L**. "Two teams", "odd or even", "a / b = 2": **union-find with a relation**.',
    },
    { t: 'check', title: 'Check yourself', ids: ['mst-q-conn-reverse', 'mst-q-conn-limits', 'mst-q-conn-bip', 'mst-q-conn-prefix', 'mst-q-conn-grid'] },
    {
      t: 'deeper',
      title: 'Why the relation trick is correct, and when you need more',
      blocks: [
        {
          t: 'md',
          md: `**Parities.** Inside a group every node's value is fixed relative to the root, so the relation between any two members is forced: the xor of their parities to the root. Joining two groups leaves one free choice (flip one whole group or not), and exactly one choice makes the new statement true. Two teams is the same with every statement saying "different"; an odd cycle is the contradiction.

**Offsets.** The same with addition: weight[x] = weight[root] + off[x]. It works for any group, e.g. ratios with multiplication ("a / b = 2.5").

**Deletions online.** If deletions and questions must be answered as they come, union-find is not enough: offline divide and conquer over time with a union-find that can undo (no compression, union by size) handles it in $O(m \\log m \\log n)$.`,
        },
      ],
    },
  ],
}

export const cheatsheet: Page = {
  id: 'cheatsheet',
  title: 'Cheatsheet: union-find and MST',
  summary: 'The operations, both MST algorithms, the properties you can use, and the bugs to avoid.',
  minutes: 7,
  blocks: [
    {
      t: 'md',
      md: `| Task | Tool | Cost |
|---|---|---|
| same group? join groups | union-find | α(n) each |
| connect all, least cost, edge list | Kruskal | O(E log E) |
| connect all, adjacency list | Prim + heap | O(E log E) |
| connect all, every pair has a road | Prim + table | O(V²) |
| largest edge on best route | MST path | O(V) per query |
| roads closing over time | reverse, then join | O(m α(n)) |
| questions with a limit L | sort by L | O((m + q) log) |`,
    },
    {
      t: 'md',
      md: `| Property | Use it for |
|---|---|
| cut: cheapest edge across is safe | proving greedy |
| cycle: dearest edge on a cycle is out | skipping edges |
| tree path = minimax path | bottleneck queries |
| second best = one swap | runner-up network |
| distinct costs → one MST | uniqueness |`,
    },
    {
      t: 'md',
      md: `## Minimax on a grid

"The smallest possible largest height on a route" is the MST idea again: open cells from lowest to highest and stop when the two ends join.`,
    },
    { t: 'viz', algo: 'dsu-swim', caption: 'Cells go under water from lowest to highest. Bright cells are still dry; dashed ones are under water; quiet solid ones are under water and joined to the start.', ask: [{ at: 'open', nth: 8, q: 'mst-q-swim-ask' }] },
    { t: 'code', title: 'Swim when the water rises', code: codeOf(dsuSwim) },
    {
      t: 'md',
      md: `| Bug | Fix |
|---|---|
| forgot parent[x] = x at the start | initialise every node |
| union(a, b) without find | link the roots, not a and b |
| sizes read at a non-root | read size[find(x)] |
| recursion depth on a long chain | iterative find |
| total cost overflows | 64-bit total |
| graph not connected | check n − 1 edges taken |`,
    },
    {
      t: 'callout',
      kind: 'interview',
      title: 'What to say first',
      md: '"I will keep groups in a union-find with path compression and union by size, so each operation is almost O(1). For the cheapest network, Kruskal: sort the edges and join different groups."',
    },
    { t: 'check', title: 'Check yourself', ids: ['mst-q-pick', 'mst-q-bug', 'mst-q-all-friends'] },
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
        'mst-q-t-find', 'mst-q-t-size', 'mst-q-t-compress', 'mst-q-t-kruskal', 'mst-q-t-order',
        'mst-q-t-prim', 'mst-q-t-cut', 'mst-q-t-cycle', 'mst-q-t-minimax', 'mst-q-t-second',
        'mst-q-t-reverse', 'mst-q-t-parity', 'mst-q-t-union-fill', 'mst-q-t-choose', 'mst-q-t-complexity',
      ],
    },
  ],
}
