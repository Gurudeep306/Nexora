import type { Page } from '../../../types'
import { codeOf } from '../graph-basics/kit'
import { dsuBySize, dsuRedundant } from './algorithms1'
import { mstKruskal, mstPrim } from './algorithms2'

export const disjointSets: Page = {
  id: 'disjoint-sets',
  title: 'Union-find: who is in my group?',
  summary: 'Two operations: join two groups, and ask whether two people are in the same group. A forest of parent links answers both.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: 'Friendships arrive one by one, and after each one someone asks: are Asha and Ravi connected yet? A BFS per question is far too slow. **Union-find** answers in almost O(1), however many questions come.',
    },
    {
      t: 'idea',
      md: 'Store every group as a **tree**. Each person points to a parent; the root is the group\'s name. Two people are in one group exactly when they have the same root.',
      points: ['find(x): follow parents up to the root', 'union(a, b): hang one root under the other', 'Only roots matter; the shape of a tree is free'],
    },
    { t: 'viz', algo: 'dsu-quick-union', caption: 'The forest on top, parent[] below. A union changes one cell: the old root now points to the new root.', ask: [{ at: 'link', nth: 4, q: 'mst-q-qu-ask' }] },
    {
      t: 'md',
      md: `## Groups only merge

Union-find can join groups, never split them. That is exactly what "edges arrive over time" needs. It also spots loops: if an edge's two ends already share a root, there was a path between them, so the edge closes a cycle.`,
    },
    { t: 'viz', algo: 'dsu-redundant', caption: 'Solid edges joined two groups; faded ones are not added yet. The first edge whose ends share a root is the extra one.', ask: [{ at: 'join', nth: 4, q: 'mst-q-red-ask' }] },
    { t: 'code', title: 'Find the edge that closes a loop', code: codeOf(dsuRedundant) },
    {
      t: 'callout',
      kind: 'interview',
      title: 'Spot it',
      md: '"Are x and y connected?" asked again and again while edges are added: **union-find**. "Which edge makes a cycle?" or "how many groups now?": union-find too.',
    },
    { t: 'check', title: 'Check yourself', ids: ['mst-q-ds-what', 'mst-q-ds-parent', 'mst-q-ds-groups', 'mst-q-ds-vs-bfs', 'mst-q-ds-cycle'] },
    {
      t: 'deeper',
      title: 'Why the naive version is slow, and counting groups',
      blocks: [
        {
          t: 'md',
          md: `**The bad case.** With "hang a's root under b's root", the unions (1, 2), (2, 3), …, (n − 1, n) build a chain: 1 under 2 under 3 … under n. find(1) then climbs n − 1 links. n finds cost $O(n^2)$. The next lesson brings every operation down to almost O(1) with two small changes.

**Counting groups.** Start with n groups. Each union that joins two *different* roots removes exactly one group; a union inside one group changes nothing. So keep a counter and subtract one on every successful union.

**Group sizes.** Keep size[root]; on a union add the smaller size into the bigger one. Only roots need correct sizes.`,
        },
      ],
    },
  ],
}

export const fastDsu: Page = {
  id: 'fast-dsu',
  title: 'Making union-find fast',
  summary: 'Path compression flattens trees as find walks them; union by size keeps them short to begin with. Together: α(n), effectively constant.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: 'A chain of n nodes makes each find cost n. Two small changes fix it, and each is one line of code.',
    },
    {
      t: 'idea',
      md: '**Path compression**: when find reaches the root, point every node it passed straight at the root. **Union by size**: hang the smaller tree under the bigger one.',
      points: ['Compression: the next find from those nodes takes one step', 'By size: no tree grows taller than log₂ n', 'Both together: about 4 steps per operation, for any n'],
    },
    { t: 'viz', algo: 'dsu-compress', caption: 'find climbs to the root, then every waiting call re-points its node on the way back.', ask: [{ at: 'root', nth: 1, q: 'mst-q-comp-ask' }] },
    {
      t: 'md',
      md: `## Union by size

A node gets one step deeper only when its tree is hung under a tree at least as big. Its group then at least doubles. A group can double only log₂ n times, so no node is ever more than log₂ n steps from its root.`,
    },
    { t: 'viz', algo: 'dsu-by-size', caption: 'The size sits under each root. The smaller root always goes under the bigger one.', ask: [{ at: 'link', nth: 4, q: 'mst-q-size-ask' }] },
    { t: 'code', title: 'Union-find with both tricks', code: codeOf(dsuBySize) },
    {
      t: 'callout',
      kind: 'interview',
      title: 'Say it in one line',
      md: '"Union-find with path compression and union by size: every operation is O(α(n)), the inverse Ackermann function, which is at most 4 for any input that fits in the universe."',
    },
    { t: 'check', title: 'Check yourself', ids: ['mst-q-fast-height', 'mst-q-fast-fill', 'mst-q-fast-alpha', 'mst-q-fast-rank', 'mst-q-fast-deep', 'mst-q-fast-only-one'] },
    {
      t: 'deeper',
      title: 'Rank, halving, and how small α(n) is',
      blocks: [
        {
          t: 'md',
          md: `**Rank instead of size.** Union by rank keeps an upper bound on each tree's height and hangs the lower-rank root under the higher; on a tie, the new root's rank grows by 1. Size and rank give the same bounds; size is handy when the problem asks for group sizes anyway.

**Path halving.** Instead of recursion, \`while (p[x] != x) { p[x] = p[p[x]]; x = p[x]; }\` points every other node at its grandparent. It is iterative (no stack overflow on a million-node chain) and has the same bound.

**α(n).** Tarjan proved that m operations cost $O(m\\,\\alpha(n))$, where α grows so slowly that $\\alpha(n) \\le 4$ for $n < 2^{2^{2^{65536}}}$. Either trick alone already gives $O(\\log n)$ per operation.`,
        },
      ],
    },
  ],
}

export const kruskal: Page = {
  id: 'kruskal',
  title: 'Kruskal: the cheapest network',
  summary: 'Join all towns with the least total road cost. Take the cheapest roads first, skipping any that would close a loop.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: 'Lay fibre between n offices so every office is connected, for the least money. The answer is a tree, since a loop always has a road you could drop. It is called a **minimum spanning tree** (MST).',
    },
    {
      t: 'idea',
      md: 'Sort roads by cost. Go through them cheapest first; take a road if its two ends are in **different** groups, skip it if they are already joined.',
      points: ['"Already joined?" is find(u) = find(v)', 'Taking a road is union(u, v)', 'Stop at n − 1 roads; cost O(E log E) for the sort'],
    },
    { t: 'viz', algo: 'mst-kruskal', caption: 'Solid roads are in the tree; faded ones are not, or not yet. The sorted row underneath shows which were taken and which were skipped.', ask: [{ at: 'add', nth: 3, q: 'mst-q-kr-ask' }] },
    { t: 'code', title: 'Kruskal with union-find', code: codeOf(mstKruskal) },
    {
      t: 'md',
      md: `## Why greedy is right: the cut rule

Split the towns into two sides in any way. The cheapest road crossing between the sides belongs to some minimum spanning tree. When Kruskal takes a road, it is the cheapest one leaving its group, so it is always safe.`,
    },
    {
      t: 'md',
      md: `## Stop early for clusters

Stop Kruskal when k groups remain and you have **k clusters** whose closest pair, across clusters, is as far apart as possible.`,
    },
    { t: 'viz', algo: 'mst-clusters', caption: 'The closest pairs join first. When k groups remain, the next road between groups is the gap.', ask: [{ at: 'add', nth: 4, q: 'mst-q-cl-ask' }] },
    {
      t: 'callout',
      kind: 'interview',
      title: 'Spot it',
      md: '"Connect everything at minimum cost", "cheapest network", "join all points": **MST**. "Split into k groups as far apart as possible": Kruskal, stopped at k groups.',
    },
    { t: 'check', title: 'Check yourself', ids: ['mst-q-kr-total', 'mst-q-kr-cost', 'mst-q-kr-cut', 'mst-q-kr-max', 'mst-q-kr-disconnected', 'mst-q-kr-built'] },
    {
      t: 'deeper',
      title: 'The proof of the cut rule, and variations',
      blocks: [
        {
          t: 'md',
          md: `**Cut rule, proved.** Let e be the cheapest edge across a cut (S, V − S) and T any MST. If e ∉ T, add it: T + e has a cycle, which must cross the cut a second time through some edge f. Since e is cheapest across, w(e) ≤ w(f), so T + e − f is a spanning tree no more expensive than T. It is an MST containing e.

**Kruskal is the cut rule.** When it takes (u, v), take S = u's group. No cheaper edge leaves S, or it would have been taken earlier.

**Variations.** Maximum spanning tree: sort from dearest. Some roads already built: union them first at no cost. A disconnected graph gives a minimum spanning *forest*.`,
        },
      ],
    },
  ],
}

export const prim: Page = {
  id: 'prim',
  title: 'Prim: grow one tree',
  summary: 'Start anywhere and keep adding the cheapest road that leaves the tree. A heap for sparse graphs, a plain table for dense ones.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: 'Kruskal grows many small trees that merge. **Prim** grows a single tree from a start town, like Dijkstra, always reaching out along the cheapest road that leaves it.',
    },
    {
      t: 'idea',
      md: 'The tree is one side of a cut. The cheapest road crossing it is safe (the cut rule), so take it, and the new town\'s roads become candidates.',
      points: ['Heap of (cost, town); skip towns already in the tree', 'Dijkstra\'s shape, but the key is the road\'s cost, not the distance', 'O(E log E) with a heap, O(V²) with a table'],
    },
    { t: 'viz', algo: 'mst-prim', caption: 'Roads leaving the tree wait in the heap, cheapest on the left. A popped road into the tree is stale.', ask: [{ at: 'push', nth: 4, q: 'mst-q-prim-ask' }] },
    { t: 'code', title: 'Prim with a heap', code: codeOf(mstPrim) },
    {
      t: 'md',
      md: `## Dense graphs: drop the heap

When every pair of towns has a road (points on a map, a cost table), E is about V². Keep key[v], the cheapest road from the tree to v, and scan for the smallest key each round: V rounds of V work, O(V²), with no sorting at all.`,
    },
    { t: 'viz', algo: 'mst-prim-dense', caption: 'The key row is the whole state. Each round picks the smallest key, then lowers its neighbours\' keys.', ask: [{ at: 'pick', nth: 4, q: 'mst-q-dense-ask' }] },
    {
      t: 'callout',
      kind: 'interview',
      title: 'Which one?',
      md: 'Edge list, sparse graph: **Kruskal** (short with union-find). Adjacency list: **Prim with a heap**. All pairs connected, like points on a plane: **Prim with a table**, O(V²).',
    },
    { t: 'check', title: 'Check yourself', ids: ['mst-q-prim-vs', 'mst-q-prim-dense-when', 'mst-q-prim-neg', 'mst-q-prim-wells', 'mst-q-prim-points'] },
    {
      t: 'deeper',
      title: 'A virtual town, and the right complexity',
      blocks: [
        {
          t: 'md',
          md: `**A virtual node.** "Each house can dig its own well for w[i], or pipe water from a neighbour": add town 0 with a road of cost w[i] to every house. Every network of wells and pipes is a spanning tree of the new graph, so the answer is its MST.

**Points on a plane.** n points, cost = distance: E = n(n − 1)/2. Building and sorting every pair is $O(n^2 \\log n)$; Prim's table is $O(n^2)$ and needs no edge list in memory.

**Negative costs** are fine for both algorithms: they only compare costs, never add them up along a path.`,
        },
      ],
    },
  ],
}
