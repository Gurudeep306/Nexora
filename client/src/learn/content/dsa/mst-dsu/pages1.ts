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
      t: 'why',
      problem: 'On a social app, 100,000 friendships arrive one after another. Between them people ask: are these two in the same circle now?',
      first: 'Give everyone a group number. Two people are together when their numbers match.',
      hurts: 'Asking is instant. But when two circles merge, everyone in one of them needs a new number. Joining 50,000 people to 50,000 costs 50,000 changes, for a single friendship.',
      idea: 'When two companies merge, nobody prints new badges for all the staff. **One boss starts reporting to the other boss.** One change, and everyone below comes along.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Set', md: 'A group. *Disjoint* sets share no member.' },
        { term: 'Parent', md: 'The one person directly above you.' },
        { term: 'Root', md: 'Someone with nobody above. The root\'s name is the name of the group.' },
        { term: 'Find and union', md: '*Find* climbs to the root. *Union* joins two groups.' },
      ],
    },
    { t: 'viz', algo: 'dsu-labels', caption: 'The obvious way. Asking is instant, but look at how many labels one merge has to rewrite.' },
    {
      t: 'think',
      items: [
        { ask: 'What is slow about the group numbers?', md: 'The merge. Joining two groups means writing a new number on everyone in one of them.' },
        { ask: 'Do I have to tell everybody?', md: 'Not really. It is enough that everybody **can find out**, when somebody asks.' },
        { ask: 'What is the least I can write down?', md: 'One line: "the boss of group 7 now reports to the boss of group 3". All the people below still know their own boss.' },
        { ask: 'And how do I answer a question then?', md: 'Follow the bosses up to the top, for both people. Same top, same group.' },
        { ask: 'So what is the method?', md: 'Each person stores one name, the parent. *Find* climbs to the root, and *union* hangs one root under another. That is **union-find**.' },
      ],
    },
    { t: 'viz', algo: 'dsu-quick-union', caption: 'The forest on top, parent[] below. A union changes one cell: the old root now points to the new root.', ask: [{ at: 'link', nth: 4, q: 'mst-q-qu-ask' }] },
    {
      t: 'md',
      md: `## Groups only merge

Union-find can join groups, never split them. That is exactly what "edges arrive over time" needs. It also spots loops: if an edge's two ends already share a root, there was a path between them, so the edge closes a cycle.`,
    },
    { t: 'viz', algo: 'dsu-redundant', caption: 'Solid edges joined two groups; faded ones are not added yet. The first edge whose ends share a root is the extra one.', ask: [{ at: 'join', nth: 4, q: 'mst-q-red-ask' }] },
    {
      t: 'idea',
      md: 'Store every group as a **tree**. Each person points to a parent; the root is the group\'s name. Two people are in one group exactly when they have the same root.',
      points: ['find(x): follow parents up to the root', 'union(a, b): hang one root under the other', 'Only roots matter; the shape of a tree is free'],
    },
    {
      t: 'steps',
      title: 'By hand: edges 1–2, 2–3, 4–5, 1–4, 3–5, 2–5',
      items: [
        { title: '1–2', md: 'Two different roots, so 1 goes under 2. ' },
        { title: '2–3', md: '2 goes under 3. The root of {1, 2, 3} is now 3.' },
        { title: '4–5', md: '4 goes under 5.' },
        { title: '1–4', md: 'From 1 climb to 3. From 4 climb to 5. The roots differ, so 3 goes under 5: one link changed, and all five are together.' },
        { title: '3–5', md: 'Both climb to 5. They were joined already, so **this edge closes a loop**.' },
      ],
    },
    { t: 'code', title: 'Find the edge that closes a loop', code: codeOf(dsuRedundant) },
    {
      t: 'world',
      items: [
        { place: 'Friend circles', md: 'As new friendships arrive, each one is at most one change of parent.' },
        { place: 'Photo tools', md: 'Neighbouring pixels of the same colour are joined, one pair at a time, into objects.' },
        { place: 'Laying cables', md: 'Before paying for a cable, ask whether its two offices are connected already.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Equal and not equal',
          ask: 'a = b, b = c, d = e, a ≠ c. Can all of this be true at once?',
          work: [
            'Join for each "=": {a, b, c} and {d, e}.',
            'Now test each "≠": are a and c in different groups?',
            'Both have the same root.',
          ],
          answer: 'no, a ≠ c is against a = b = c',
        },
        {
          title: 'How many circles are left?',
          ask: '10 people. These friendships come in: 1–2, 3–4, 2–3, 1–4, 5–6. How many circles are there?',
          work: [
            'Start with 10 circles. A join of two different roots takes away one.',
            '1–2, 3–4 and 2–3 join: 7 left.',
            '1–4 are together already, so nothing changes. 5–6 join.',
          ],
          answer: '6',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'warn',
      title: 'What it cannot tell you',
      md: `Union-find knows **whether** two people are connected, never **how**. For the route itself you still need BFS or DFS. And it can only join: it cannot take a friendship back.`,
    },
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
      t: 'why',
      problem: 'You have a million people, and each question climbs from a person up to the root.',
      first: 'Always hang the left group under the right one, as in the last lesson.',
      hurts: 'Unions like 1–2, 2–3, 3–4 build a single chain. The person at the bottom climbs a million steps, again and again.',
      idea: 'Two habits fix it. **Remember the answer**: after a climb, point straight at the root. **Let the smaller side move**: a shop of 5 joins a firm of 5,000, not the other way round.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Depth', md: 'How many steps a node is below its root. This is the cost of a find.' },
        { term: 'Path compression', md: 'During a find, pointing every node you passed directly at the root.' },
        { term: 'Union by size', md: 'Hanging the smaller tree under the root of the bigger one.' },
        { term: 'α(n)', md: 'A function that grows so slowly that it is at most 4 for any input you can store.' },
      ],
    },
    { t: 'viz', algo: 'dsu-chain-of-command', caption: 'The first question is slow. What do the people on the phone do, so that the second one is fast?' },
    {
      t: 'think',
      items: [
        { ask: 'What is slow now?', md: 'The climb. If each join hangs the tall tree under the short one, the tree becomes a chain.' },
        { ask: 'What do I learn on a long climb?', md: 'The root. And not only for myself: it is the root of everyone I passed.' },
        { ask: 'So why let them climb again?', md: 'Write the root beside each of them, right away. That is **path compression**.' },
        { ask: 'And can I keep the tree flat from the start?', md: 'Look at who goes one step deeper in a join: everyone in the tree that is hung below. So let that be the **smaller** one.' },
        { ask: 'So what is the method?', md: 'Union by size, and path compression. Each is one line, and together a question takes almost constant time.' },
      ],
    },
    { t: 'viz', algo: 'dsu-compress', caption: 'find climbs to the root, then every waiting call re-points its node on the way back.', ask: [{ at: 'root', nth: 1, q: 'mst-q-comp-ask' }] },
    {
      t: 'md',
      md: `## Union by size

A node gets one step deeper only when its tree is hung under a tree at least as big. Its group then at least doubles. A group can double only log₂ n times, so no node is ever more than log₂ n steps from its root.`,
    },
    { t: 'viz', algo: 'dsu-by-size', caption: 'The size sits under each root. The smaller root always goes under the bigger one.', ask: [{ at: 'link', nth: 4, q: 'mst-q-size-ask' }] },
    {
      t: 'idea',
      md: '**Path compression**: when find reaches the root, point every node it passed straight at the root. **Union by size**: hang the smaller tree under the bigger one.',
      points: ['Compression: the next find from those nodes takes one step', 'By size: no tree grows taller than log₂ n', 'Both together: about 4 steps per operation, for any n'],
    },
    {
      t: 'steps',
      title: 'By hand: eight people, joined with care',
      items: [
        { title: '1–2 and 3–4', md: 'Two pairs, with roots 1 and 3.' },
        { title: '1–3', md: 'Both have size 2, so either may win. 3 goes under 1, and the group has 4.' },
        { title: '5–6, then 6–1', md: 'Root 5 has size 2 and root 1 has size 4. The smaller moves: 5 goes under 1.' },
        { title: '7–8, then 8–4', md: 'The find on 4 climbs two steps to 1, and then points 4 straight at 1. Root 7 goes under 1.' },
        { title: 'Look at the tree', md: 'Eight people, and nobody is more than two steps from the root.' },
      ],
    },
    { t: 'code', title: 'Union-find with both tricks', code: codeOf(dsuBySize) },
    {
      t: 'world',
      items: [
        { place: 'Office transfers', md: 'After asking your way up to the head office once, you save its number and call directly next time.' },
        { place: 'Grid puzzles and images', md: 'A picture of 1,000 × 1,000 needs about two million unions. That is quick only with short trees.' },
        { place: 'Kruskal\'s algorithm', md: 'The next lesson asks one question per road, so fast finds make sorting the slowest part.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'How deep can it get?',
          ask: 'With union by size only (no compression), how deep can a tree of 1,000,000 people be?',
          work: [
            'You go one step deeper only when your group is joined to one at least as large.',
            'So your group at least doubles each time.',
            '2²⁰ is just over a million.',
          ],
          answer: 'at most 19 steps',
        },
        {
          title: 'Which one goes below?',
          ask: 'Group X has 5 people, group Y has 5,000. Compare both ways to join them.',
          work: [
            'Y below X: 5,000 people get one step further from the root.',
            'X below Y: only 5 people do.',
            'The work of the join is the same, one line.',
          ],
          answer: 'X goes below Y',
        },
      ],
    },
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
      t: 'why',
      problem: 'Six offices need fibre. You know the price of each possible cable. Connect them all for the least money.',
      first: 'Buy the cheapest cable at each office.',
      hurts: 'Offices pair up into islands: A with B, C with D. Everyone has a cable, but the islands are not joined.',
      idea: 'Go through the **whole price list** from the cheapest. Buy a cable if it joins two parts that are still separate. Skip it if its ends can already reach each other.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Spanning tree', md: 'Edges that connect all the nodes and contain no loop. With n nodes there are always n − 1 of them.' },
        { term: 'Minimum spanning tree', md: 'The spanning tree with the smallest total cost. Short: MST.' },
        { term: 'Greedy', md: 'Taking the best-looking choice now, and never taking it back.' },
      ],
    },
    { t: 'viz', algo: 'mst-drop-loops', caption: 'Begin with every road and drop the dearest road that is not needed. Everyone stays connected to the end.' },
    {
      t: 'think',
      items: [
        { ask: 'What does a good network look like?', md: 'It has no loop. On a loop, one cable can go and everyone is still joined, by the other way round.' },
        { ask: 'Which cable of a loop goes?', md: 'The dearest one. So I could start with all cables, and take the dearest out of each loop until none is left.' },
        { ask: 'What is slow about that?', md: 'Looking for loops again and again in a full network.' },
        { ask: 'Can I do the same thing from the other side?', md: 'Yes. Start with **no** cables and go through the price list from the cheapest. A cable that would close a loop is the dearest of that loop, because all the others are in already. So skip it.' },
        { ask: 'How do I know that it closes a loop?', md: 'Its two ends are in one group. **Union-find** answers that. Together this is **Kruskal\'s algorithm**.' },
      ],
    },
    { t: 'viz', algo: 'mst-kruskal', caption: 'Solid roads are in the tree; faded ones are not, or not yet. The sorted row underneath shows which were taken and which were skipped.', ask: [{ at: 'add', nth: 3, q: 'mst-q-kr-ask' }] },
    {
      t: 'idea',
      md: 'Sort roads by cost. Go through them cheapest first; take a road if its two ends are in **different** groups, skip it if they are already joined.',
      points: ['"Already joined?" is find(u) = find(v)', 'Taking a road is union(u, v)', 'Stop at n − 1 roads; cost O(E log E) for the sort'],
    },
    {
      t: 'steps',
      title: 'By hand, on the map above',
      items: [
        { title: 'D–E costs 1', md: 'Different groups. Buy it.' },
        { title: 'B–C costs 2, A–C costs 3', md: 'Buy both. A, B and C are now one group. Total 6.' },
        { title: 'A–B costs 4', md: 'A and B can already meet through C. Skip it.' },
        { title: 'D–F costs 4', md: 'Buy it. D, E and F are one group. Total 10.' },
        { title: 'B–D costs 5', md: 'It joins the two groups. Total 15, five cables for six offices, and we can stop.' },
      ],
    },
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
      t: 'world',
      items: [
        { place: 'Power and fibre', md: 'Otakar Borůvka described the first MST method in 1926, to plan an electricity network in Moravia.' },
        { place: 'Grouping data', md: 'Join the closest points first and stop early, and the pieces are clusters.' },
        { place: 'Rough tours', md: 'An MST gives a quick lower bound for the shortest round trip through all the cities.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Four villages',
          ask: 'Prices: A–B 1, B–C 2, A–C 3, C–D 4, B–D 5. Which cables are bought, and for how much?',
          work: [
            'A–B (1) and B–C (2): both join something new.',
            'A–C (3): A and C are joined already, so skip it.',
            'C–D (4) joins D. Three cables for four villages, so stop.',
          ],
          answer: 'A–B, B–C, C–D for 7',
        },
        {
          title: 'A cable that is there already',
          ask: 'In the same map, C–D exists already and is free. What changes?',
          work: [
            'Join C and D first, for 0.',
            'Then go on as before: A–B (1) and B–C (2).',
            'Now all four are together.',
          ],
          answer: '3 instead of 7; a finished road is an edge of price 0',
        },
      ],
    },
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
      t: 'why',
      problem: 'A water company starts with one tank and must reach every village, adding one pipe at a time. Water has to flow from the first day.',
      first: 'Kruskal: lay the cheapest pipe in the district first.',
      hurts: 'That pipe may join two dry villages far from the tank. The total is right in the end, but for months the pipes stand empty.',
      idea: 'Grow **one** network from the tank. At each step, look only at pipes that leave it, and lay the cheapest of those.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Tree so far', md: 'The villages that already have water.' },
        { term: 'Cut', md: 'A line that divides the villages into two sides. Here: with water, and without.' },
        { term: 'Crossing edge', md: 'A pipe with one end on each side of the cut.' },
        { term: 'Key', md: 'For a village without water, the price of the cheapest pipe that would connect it.' },
      ],
    },
    { t: 'viz', algo: 'mst-village-water', caption: 'After each pipe the choice changes. Start in another village: does the total change?' },
    {
      t: 'think',
      items: [
        { ask: 'What is wrong with Kruskal here?', md: 'Its first pipes may lie far away from the tank. They are cheap, but no water flows in them.' },
        { ask: 'What must be true after every step?', md: 'There is **one** network, and it holds the tank.' },
        { ask: 'Which pipe can be next, then?', md: 'One that starts in the network and ends in a dry village. Every plan needs at least one of those.' },
        { ask: 'Which of them?', md: 'The cheapest. If a plan used a dearer one to cross over, I could swap the two and save money.' },
        { ask: 'So what is the method?', md: 'Keep the pipes that leave the network in a min-heap. Take the cheapest, add the new village and its pipes. That is **Prim\'s algorithm**.' },
      ],
    },
    { t: 'viz', algo: 'mst-prim', caption: 'Roads leaving the tree wait in the heap, cheapest on the left. A popped road into the tree is stale.', ask: [{ at: 'push', nth: 4, q: 'mst-q-prim-ask' }] },
    {
      t: 'idea',
      md: 'The tree is one side of a cut. The cheapest road crossing it is safe (the cut rule), so take it, and the new town\'s roads become candidates.',
      points: ['Heap of (cost, town); skip towns already in the tree', 'Dijkstra\'s shape, but the key is the road\'s cost, not the distance', 'O(E log E) with a heap, O(V²) with a table'],
    },
    {
      t: 'steps',
      title: 'By hand, on the same map, starting at A',
      items: [
        { title: 'From A', md: 'Pipes to C for 3 and to B for 4. Take C. Total 3.' },
        { title: 'C\'s pipes join the list', md: 'B for 2, E for 6, D for 7. Take B. Total 5.' },
        { title: 'The old A–B for 4', md: 'Both ends have water already. Throw it away.' },
        { title: 'B\'s pipe to D for 5', md: 'Take it. Total 10.' },
        { title: 'D\'s pipes', md: 'E for 1, then F for 4. Total 15.' },
        { title: 'Compare', md: 'The same 15 as Kruskal, and here even the same five edges, found in another order.' },
      ],
    },
    { t: 'code', title: 'Prim with a heap', code: codeOf(mstPrim) },
    {
      t: 'md',
      md: `## Dense graphs: drop the heap

When every pair of towns has a road (points on a map, a cost table), E is about V². Keep key[v], the cheapest road from the tree to v, and scan for the smallest key each round: V rounds of V work, O(V²), with no sorting at all.`,
    },
    { t: 'viz', algo: 'mst-prim-dense', caption: 'The key row is the whole state. Each round picks the smallest key, then lowers its neighbours\' keys.', ask: [{ at: 'pick', nth: 4, q: 'mst-q-dense-ask' }] },
    {
      t: 'md',
      md: `## It looks like Dijkstra, but asks something else

| | Dijkstra | Prim |
|---|---|---|
| Question | how far is each town **from the start**? | how cheaply can each town **join**? |
| Number kept | the total length from the start | the cost of the last road only |
| Result | shortest routes | the cheapest network |`,
    },
    {
      t: 'world',
      items: [
        { place: 'Growing networks', md: 'Pipes, cables and roads that must work from the first day spread from what is already built.' },
        { place: 'Mazes', md: 'Give the walls random costs and run Prim. The tree is a maze with exactly one way between any two cells.' },
        { place: 'Dense maps', md: 'When every pair of points can be joined, Prim with a table avoids sorting millions of pairs.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Points on a plan',
          ask: 'Lamps stand at (0,0), (3,0), (3,4) and (0,1). A cable costs its length. What does the cheapest net cost?',
          work: [
            'Start at (0,0). Nearest: (0,1), length 1.',
            'Next: (3,0) is 3 away from (0,0).',
            'Then (3,4) is 4 away from (3,0), and √18 ≈ 4.24 from (0,1).',
          ],
          answer: '1 + 3 + 4 = 8',
        },
        {
          title: 'Prim or Dijkstra?',
          ask: 'Roads S–A 2, A–B 2, S–B 3. Which roads does each of them keep, starting from S?',
          work: [
            'Both take S–A first.',
            'Dijkstra asks how far B is from S: 3 directly, 4 by A. It keeps S–B.',
            'Prim asks what it costs to join B: 2 from A, 3 from S. It keeps A–B.',
          ],
          answer: 'Dijkstra: S–A, S–B. Prim: S–A, A–B',
        },
      ],
    },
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
