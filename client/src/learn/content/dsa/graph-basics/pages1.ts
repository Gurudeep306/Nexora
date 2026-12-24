import type { Page } from '../../../types'
import { gbAdjList, gbBfs, gbDegree } from './algorithms1'
import { gbComponents, gbDfs, gbDfsIter } from './algorithms2'
import { codeOf } from './kit'

export const whatIsAGraph: Page = {
  id: 'what-is-a-graph',
  title: 'What a graph is',
  summary: 'Dots and lines: nodes, edges, directions, weights and degrees, and the rule that degrees always add up to twice the edges.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: `Draw your city's metro map: stations are dots, tracks are lines. Draw your friends: people are dots, friendships are lines. Draw prerequisites: courses are dots, "take this first" is an arrow. **All three are the same thing: a graph.**`,
    },
    {
      t: 'md',
      md: `## What an array cannot tell you

An array knows who comes **next**. A tree knows who is **above** and **below**. Real life is messier:

- Your friend knows your cousin, who knows your teacher, who knows your friend.
- From Hyderabad you can go to Pune, Delhi or Chennai, and from each of those to many more.

There is no first, no last and no boss. What matters is only **which pairs are linked**. A graph is the structure that stores exactly that and nothing extra.`,
    },
    {
      t: 'md',
      md: `## Turning a story into a graph

Ask two questions, in this order.

| Story | What are the dots? | What joins two dots? |
|---|---|---|
| Instagram | accounts | "follows", one way |
| Google Maps | junctions | roads, with a length |
| Web pages | pages | links, one way |
| WhatsApp contacts | people | both saved each other |
| A maze | open squares | squares side by side |

Once the story is dots and lines, the story no longer matters. **The same code finds a route in a city, a maze and a friend circle.**`,
    },
    {
      t: 'md',
      md: `## The first thing to measure

Before searching a graph, we want a feel for it. Who is well connected? Who is alone? The simplest answer is to count the lines at each dot. That count is the **degree**: a person's number of friends, or a station's number of tracks.`,
    },
    { t: 'viz', algo: 'gb-degree', caption: 'Watch each edge add 1 to both of its ends. The total always lands on twice the number of edges.', ask: [{ at: 'edge', nth: 3, q: 'gb-q-deg-ask' }] },
    {
      t: 'idea',
      md: 'A **graph** is a set of **nodes** (vertices) joined by **edges**. A node\'s **degree** is how many edges touch it.',
      points: ['Edges can be two-way (undirected) or one-way arrows (directed)', 'Edges can carry a weight: a distance, a cost, a time', 'Sum of all degrees = 2 × number of edges'],
    },
    {
      t: 'md',
      md: `## Arrows change the count

With arrows, a node has two counts: arrows **in** and arrows **out**. A node with nothing coming in is a **source**; nothing going out, a **sink**. "Who does everyone trust?" is just "in-degree n − 1, out-degree 0".`,
    },
    { t: 'viz', algo: 'gb-in-out', caption: 'Each arrow adds one to the out-count of its tail and one to the in-count of its head.', ask: [{ at: 'arrow', nth: 5, q: 'gb-q-judge-ask' }] },
    {
      t: 'md',
      md: `## Three switches describe any graph

- **Direction.** Friendship goes both ways. "Follows" goes one way: you follow a star, the star does not follow you.
- **Weight.** "Is there a road?" needs no number. "How long is it?" puts a number on each line.
- **Loops.** A family tree never returns to where it began. A city map does, all the time.

Read every graph problem with these three in hand. They decide which algorithm is allowed, and the rest of this level is built on them.`,
    },
    { t: 'code', title: 'Counting degrees from a list of edges', code: codeOf(gbDegree) },
    {
      t: 'callout',
      kind: 'interview',
      title: 'Spot the hidden graph',
      md: 'Interviewers rarely say "graph". They say cities and flights, people and friendships, words that differ by one letter, cells of a grid. Ask yourself: **what are the dots, and what joins two dots?**',
    },
    { t: 'check', title: 'Check yourself', ids: ['gb-q-handshake', 'gb-q-odd-degree', 'gb-q-max-edges', 'gb-q-terms', 'gb-q-model', 'gb-q-tree-edges'] },
    {
      t: 'deeper',
      title: 'Words you will meet, and why the degree sum is even',
      blocks: [
        {
          t: 'md',
          md: `**The handshake lemma.** In any undirected graph, $\\sum_v \\deg(v) = 2|E|$. Proof: count pairs (node, edge touching it). Grouped by node, there are $\\sum \\deg(v)$ pairs. Grouped by edge, each edge has exactly two ends, giving $2|E|$. The same pairs, counted twice, so the totals agree. Corollary: the number of odd-degree nodes is even, because the odd terms must add up to an even number.

For directed graphs: $\\sum \\text{in}(v) = \\sum \\text{out}(v) = |E|$, since every arrow has one tail and one head.`,
        },
        {
          t: 'md',
          md: `| Word | Meaning |
|---|---|
| Simple graph | No self-loops (u–u) and no repeated edges |
| Path | Nodes $v_0, v_1, …, v_k$ with each $v_{i}$–$v_{i+1}$ an edge; its length is $k$ |
| Cycle | A path of length ≥ 3 (undirected) that returns to its start |
| Connected | Every node can reach every other |
| Tree | Connected with no cycle; always exactly $n − 1$ edges |
| Dense / sparse | $E$ close to $V^2$ / $E$ close to $V$ |

A simple undirected graph has at most $\\binom{n}{2} = n(n-1)/2$ edges, a simple directed graph at most $n(n − 1)$.`,
        },
        {
          t: 'md',
          md: `**Why a tree has n − 1 edges.** Build it one edge at a time from $n$ separate nodes. Each edge that does not close a cycle joins two different pieces, so the number of pieces drops by exactly one. Going from $n$ pieces to 1 takes exactly $n − 1$ such edges; any further edge joins two nodes already in one piece and closes a cycle.`,
        },
      ],
    },
  ],
}

export const storingGraphs: Page = {
  id: 'storing-graphs',
  title: 'Storing a graph',
  summary: 'Adjacency lists, adjacency matrices and edge lists: what each costs and when to use it.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: `A problem gives you lines like \`1 2\`, \`2 5\`, \`1 3\`. Before any search can run, the program must answer one question fast: **"from this node, where can I go?"**`,
    },
    {
      t: 'md',
      md: `## The computer cannot see your drawing

You look at a map and see the neighbours at once. A program sees only a list of pairs, in the order they were typed.

Suppose it wants the neighbours of 2. With the plain list it must read **every pair** and keep those containing 2. One lookup costs E looks. A search asks this for every node, so the cost is about V × E. With 10⁵ nodes and 10⁵ edges that is 10¹⁰ looks, far too slow.`,
    },
    {
      t: 'md',
      md: `## Do what your phone does

Your phone does not search every friendship in the world to show your contacts. **Each person keeps their own contact list.**

Do the same for nodes. Give each one a list, and read the edges once, writing each friend into the right list. After that, "who are the neighbours of 2?" means opening one list. We pay once while reading the input, and every later question is direct.`,
    },
    { t: 'viz', algo: 'gb-adj-list', caption: 'One list per node. An undirected edge is written into both lists.', ask: [{ at: 'edge', nth: 2, q: 'gb-q-list-ask' }] },
    {
      t: 'idea',
      md: 'Store a graph as an **adjacency list**: for each node, the list of its neighbours. It costs **O(V + E)** memory and lets a search walk a node\'s neighbours directly.',
      points: ['Undirected edge: add it to both lists', 'Directed edge: only to the tail\'s list', 'Use a matrix only when V is small (a few thousand at most)'],
    },
    { t: 'code', title: 'Building adjacency lists', code: codeOf(gbAdjList) },
    {
      t: 'md',
      md: `## What the code is doing

- Make V empty contact lists.
- For an edge \`u v\`, write v in u's list. If the road is two-way, write u in v's list as well.
- That is all. The order inside a list is just the order in which the edges came.

A list of lists looks plain, but it is the starting line of almost every graph program you will write.`,
    },
    {
      t: 'md',
      md: `## The other way: a table

An **adjacency matrix** is a V × V table with a 1 where an edge exists. "Is u joined to v?" is one look, but the table costs V² cells even when almost all of them are 0.`,
    },
    { t: 'viz', algo: 'gb-adj-matrix', caption: 'For undirected graphs every 1 has a mirror across the diagonal.' },
    {
      t: 'md',
      md: `| | Adjacency list | Adjacency matrix |
|---|---|---|
| Memory | O(V + E) | O(V²) |
| Neighbours of u | O(deg u) | O(V) |
| Is u–v an edge? | O(deg u) | O(1) |`,
    },
    {
      t: 'md',
      md: `## Choosing in real life

A social network has a billion people with a few hundred friends each. A table would need a billion × a billion cells, nearly all 0. **Lists win when each node has few links**, which is most real networks.

A table wins when there are few nodes and you keep asking about pairs: flight fares between 200 airports, or who has played whom in a league.`,
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Numbered from 1',
      md: 'Most problems number nodes 1 to n. Either allocate n + 1 lists, or subtract 1 from every node as you read it. Mixing the two is the classic off-by-one.',
    },
    { t: 'check', title: 'Check yourself', ids: ['gb-q-matrix-space', 'gb-q-list-entries', 'gb-q-directed-entries', 'gb-q-edge-check', 'gb-q-symmetric', 'gb-q-fill-adj'] },
    {
      t: 'deeper',
      title: 'Edge lists, weights, and graphs you never build',
      blocks: [
        {
          t: 'md',
          md: `**Edge list.** Just the pairs, \`(u, v, w)\`. Useless for walking neighbours, perfect for algorithms that sort or scan all edges (Kruskal's MST, Bellman–Ford, both later in this level).

**Weights.** Store pairs in the list: \`adj[u]\` holds \`(v, w)\`. In a matrix, store the weight itself and use a sentinel such as ∞ for "no edge" (0 may be a real weight).

**Compressed lists (CSR).** In C, or when speed matters, count each node's degree, take prefix sums to get \`start[u]\`, then place neighbours into one flat array. Neighbours of u are \`to[start[u] … start[u+1]−1]\`. One allocation, cache friendly; the C code above uses it.`,
        },
        {
          t: 'md',
          md: `**Implicit graphs.** Many graphs are never stored at all. A grid cell's neighbours are computed from its row and column; a word's neighbours are the words that differ by one letter; a lock's states are 0000 to 9999 with one wheel turned. You write a function \`neighbours(state)\` and search the graph as it is discovered. The cost is the same O(V + E), but V counts states.`,
        },
      ],
    },
  ],
}

export const bfs: Page = {
  id: 'bfs',
  title: 'Breadth-first search',
  summary: 'Explore in rings: everything 1 edge away, then 2, then 3. BFS gives fewest-edge distances and the paths themselves.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `Drop a stone in still water. The ripple reaches everything 1 metre away, then 2, then 3. Nothing at 3 metres gets wet before everything at 2. **BFS explores a graph the same way.**`,
    },
    {
      t: 'md',
      md: `## The question BFS answers

You want to meet someone you don't know. You ask your friends. If none of them knows the person, they ask *their* friends, and so on. **How few introductions do you need?**

The same question appears as fewest metro stops, fewest moves in a puzzle, or fewest hops for a message between two computers. In all of them each step costs the same, and we want the fewest steps.`,
    },
    {
      t: 'md',
      md: `## The first idea, and why it fails

Try every route and keep the shortest. In a graph with loops the number of routes explodes: 20 junctions with two choices each already give about a million.

But notice how people really spread a message. On day 1 it reaches your friends. On day 2, *their* friends. **Nobody needs to hear it twice**, because the first time they heard it was already the earliest possible.`,
    },
    { t: 'viz', algo: 'gb-rumour', caption: 'News starts with Asha. Watch the days: everyone told today was told by someone who heard it yesterday, and repeated news is ignored.' },
    {
      t: 'md',
      md: `## Two rules turn this into an algorithm

- **Finish today before tomorrow.** People who heard first must also speak first. A line where the first to arrive is the first to be served is a **queue**.
- **Never tell anyone twice.** Mark a node the moment it is found. Without the mark, two friends would keep telling each other for ever.

That is all of BFS. Now watch the same thing on a plain graph.`,
    },
    { t: 'viz', algo: 'gb-bfs', caption: 'Badges show each node\'s distance from A. The queue keeps the waves in order.', ask: [{ at: 'pop', nth: 4, q: 'gb-q-bfs-ask' }] },
    {
      t: 'idea',
      md: 'BFS takes nodes from a **queue** in the order they were found, so it reaches every node by the **fewest edges** possible.',
      points: ['Set the distance and mark the node when you push it', 'Each node is pushed once; each list is scanned once: O(V + E)', 'Only for unweighted graphs (or all weights equal)'],
    },
    {
      t: 'steps',
      title: 'The same idea as steps',
      items: [
        { title: 'Start', md: 'Give the start distance 0, mark it, and put it in the queue.' },
        { title: 'Take the front', md: 'Remove the node that has waited longest. Nothing still in the queue is closer than it.' },
        { title: 'Look at its neighbours', md: 'Each unmarked one gets distance + 1, a mark, and a place at the back.' },
        { title: 'Repeat', md: 'When the queue is empty, everything reachable has its fewest-edge distance. Nodes with no distance cannot be reached.' },
      ],
    },
    { t: 'code', title: 'BFS distances from one start', code: codeOf(gbBfs) },
    {
      t: 'md',
      md: `## The route, not just the length

Let every node remember **who found it** (its parent). Walking parents back from the target, then reversing, gives a shortest path.`,
    },
    { t: 'viz', algo: 'gb-bfs-path', caption: 'Badges say who discovered each node. The walk back from G traces the route.', ask: [{ at: 'walk', nth: 1, q: 'gb-q-path-ask' }] },
    {
      t: 'md',
      md: `## Where you will meet BFS

- "People you may know": accounts two steps away from you.
- Fewest moves to solve a small sliding puzzle: positions are nodes, moves are edges.
- A web crawler visiting pages close to the home page first.

**Do not use it** when steps cost different amounts. Three short roads can beat one long highway, and BFS counts only roads. That problem has its own chapter.`,
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Mark when you push',
      md: 'If you mark a node only when it leaves the queue, every neighbour that sees it meanwhile pushes it again. Answers stay right, but the queue can grow to O(E) copies and time out.',
    },
    { t: 'check', title: 'Check yourself', ids: ['gb-q-bfs-order', 'gb-q-bfs-why-queue', 'gb-q-mark-on-push', 'gb-q-bfs-cost', 'gb-q-bfs-weighted', 'gb-q-dist-diff'] },
    {
      t: 'deeper',
      title: 'Why BFS distances are shortest, and its cost',
      blocks: [
        {
          t: 'md',
          md: `Let $\\delta(v)$ be the true fewest-edge distance from $s$.

**Claim 1 (the queue is sorted).** At any moment the queue holds nodes with distances $d, …, d, d+1, …, d+1$ in that order. True at the start ($[s]$). Popping a node of distance $d$ and pushing its new neighbours at $d + 1$ to the back keeps it true.

**Claim 2.** $\\text{dist}(v) = \\delta(v)$ for every reached $v$. Suppose not, and take the wrong node $v$ with the smallest $\\delta(v)$. Let $u$ be the node before $v$ on a shortest path, so $\\delta(u) = \\delta(v) − 1$ and $\\text{dist}(u) = \\delta(u)$. When $u$ was popped, $v$ was either new (then $\\text{dist}(v) = \\delta(u) + 1 = \\delta(v)$) or already discovered by a node popped no later than $u$, which by Claim 1 has distance at most $\\delta(u)$, giving $\\text{dist}(v) ≤ \\delta(v)$. A real path of that length exists, so $\\text{dist}(v) ≥ \\delta(v)$. Either way they are equal, a contradiction.`,
        },
        {
          t: 'md',
          md: `**Cost.** Each node is pushed at most once (it is marked as it is pushed), so there are at most $V$ pops. Popping $u$ scans $\\deg(u)$ entries; over all pops that is $\\sum \\deg(u) = 2E$ (undirected) or $E$ (directed). Total $O(V + E)$ time and $O(V)$ extra memory for the queue and distances.

**Counting shortest paths.** Keep \`ways[s] = 1\`. When an edge $u \\to v$ has $\\text{dist}(v) = \\text{dist}(u) + 1$, add \`ways[u]\` to \`ways[v]\`. This counts every shortest path once, in the same $O(V + E)$.`,
        },
        { t: 'viz', algo: 'gb-count-paths', caption: 'Badges show distance and number of shortest routes. A node adds in every neighbour from the ring before it.' },
        {
          t: 'md',
          md: `**Graphs you never build.** A chessboard, a lock's 10,000 combinations, a word list: the nodes are states and the edges are moves worked out on the fly. BFS needs only "what are the neighbours of this state?", never a stored list.`,
        },
        { t: 'viz', algo: 'gb-knight', caption: 'Each square shows the fewest knight moves from the start. No edge is ever stored.' },
      ],
    },
  ],
}

export const dfs: Page = {
  id: 'dfs',
  title: 'Depth-first search',
  summary: 'Follow one road to its end, then back up and try the next. DFS with recursion, with your own stack, and with entry and exit times.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `Lost in a maze with a ball of thread: walk until you hit a dead end, follow the thread back to the last junction with an untried path, take it. **That is depth-first search.**`,
    },
    {
      t: 'md',
      md: `## Two ways to explore a new building

BFS is like sending a helper through every door at once. Alone, you cannot do that. You pick one corridor and walk to its end. Only then do you come back and try the next door.

One walker needs to remember just two things: **the way back**, and **which rooms are done**. That is the whole of depth-first search.`,
    },
    {
      t: 'md',
      md: `## Why go deep at all?

Some questions are not about "nearest". They are about **following a chain to its end**:

- Does this chain of prerequisites come back to where it began?
- What sits inside this folder, and inside its folders?
- If I fill this Sudoku cell, does everything after it work out?

For these you must finish one line of thought before starting another. Spreading out in rings would mix a hundred half-finished chains.`,
    },
    {
      t: 'md',
      md: `## The way back is free

When you enter a room from another room, the last one you left is the first one you return to. Last in, first out: that is a **stack**.

A function call already works this way. When \`dfs(A)\` calls \`dfs(B)\`, A waits, frozen, until B is done. So recursion keeps the thread for you. **Entering a node is a call, and backing up is a return.**`,
    },
    { t: 'viz', algo: 'gb-dfs', caption: 'The call stack is the thread. Badges show when each node was entered and left.', ask: [{ at: 'leave', nth: 1, q: 'gb-q-dfs-ask' }] },
    {
      t: 'idea',
      md: 'DFS goes **as deep as possible** before backing up. The call stack (or your own stack) remembers the way back.',
      points: ['Visit u, then for each unvisited neighbour, DFS into it', 'O(V + E), like BFS, but no shortest distances', 'Its stack holds the current path, which is what cycle checks need'],
    },
    {
      t: 'steps',
      title: 'What each call does',
      items: [
        { title: 'Enter', md: 'Mark the node, so that a loop cannot bring you in again. Note the time you came in.' },
        { title: 'Try each neighbour', md: 'If it is unmarked, go in now, before looking at the others.' },
        { title: 'Leave', md: 'No neighbour is left. Note the time and return to whoever called.' },
      ],
    },
    { t: 'code', title: 'Recursive DFS with entry and exit times', code: codeOf(gbDfs) },
    {
      t: 'md',
      md: `## No recursion

Replace BFS's queue with a stack and pop the newest node first. Pushing neighbours in reverse keeps the same order as the recursive version.`,
    },
    { t: 'viz', algo: 'gb-dfs-iter', caption: 'The top of the stack is always the road to try next.', ask: [{ at: 'push', nth: 2, q: 'gb-q-dfs-iter-ask' }] },
    { t: 'code', title: 'DFS with an explicit stack', code: codeOf(gbDfsIter) },
    {
      t: 'md',
      md: `## BFS or DFS?

| You need | Use | Because |
|---|---|---|
| fewest steps, nearest | BFS | it goes in rings |
| is there any path at all | either | both reach everything |
| loops, orderings, dependencies | DFS | the stack *is* the current path |
| try a choice, then undo it | DFS | backing up is built in |
| a very long, thin graph | BFS or own stack | recursion may overflow |`,
    },
    { t: 'viz', algo: 'gb-ring-vs-dive', caption: 'One graph, two searches. BFS numbers the nodes ring by ring; DFS runs down one branch first.' },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Deep graphs crash recursion',
      md: 'A path of 10⁵ nodes means 10⁵ nested calls. Python stops near 1,000 by default; C++ and Java may overflow too. Use the explicit stack, or raise the limit and run on a thread with a big stack.',
    },
    { t: 'check', title: 'Check yourself', ids: ['gb-q-dfs-order', 'gb-q-dfs-stack', 'gb-q-tin-tout', 'gb-q-bfs-or-dfs', 'gb-q-dfs-edge-looks'] },
    {
      t: 'deeper',
      title: 'Entry and exit times, and the four kinds of edges',
      blocks: [
        {
          t: 'md',
          md: `**Parenthesis theorem.** Write "(u" when DFS enters u and "u)" when it leaves. The result is always properly nested, like brackets. So for any two nodes the intervals $[t_{in}(u), t_{out}(u)]$ and $[t_{in}(v), t_{out}(v)]$ are either disjoint or one contains the other, and $v$ is a descendant of $u$ in the DFS tree exactly when $u$'s interval contains $v$'s. Reason: a call to $v$ that starts during $u$'s call must also end before $u$'s call ends, because calls return in reverse order of starting.

This gives an O(1) ancestor test after one DFS, used later for trees and for bridges.`,
        },
        {
          t: 'md',
          md: `**Edge types in a directed graph.** Looking at $u \\to v$ during DFS:

| Kind | When | Colour of v |
|---|---|---|
| Tree edge | DFS goes into v from u | white |
| Back edge | v is an ancestor of u, still on the path | grey |
| Forward edge | v is an already-finished descendant of u | black, $t_{in}(v) > t_{in}(u)$ |
| Cross edge | v finished in another branch | black, $t_{in}(v) < t_{in}(u)$ |

A directed graph has a cycle exactly when DFS finds a back edge. In an undirected graph only tree and back edges exist.`,
        },
      ],
    },
  ],
}

export const connectedComponents: Page = {
  id: 'connected-components',
  title: 'Connected components',
  summary: 'Split a graph into its separate pieces with one search per piece, and answer "are these two connected?" instantly.',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: `Some islands have bridges between them, some do not. How many separate groups can a traveller never cross between? **Each group is a connected component.**`,
    },
    {
      t: 'md',
      md: `## One search is not always enough

So far a search began somewhere and reached everything. Real networks come in pieces. Two villages with no road between them. Two friend circles with nobody in common.

Start a search in one piece and it stops at that piece's edge. **That is not a failure. It is information:** everything it touched belongs together, and everything it missed is somewhere else.`,
    },
    {
      t: 'md',
      md: `## Counting groups by hand

Imagine a school hall full of children, each holding hands with their friends. To count the groups:

- Go to any child without a sticker. Give a red sticker to everyone linked to that child, hand to hand.
- Find the next child with no sticker. That is a **new** group: use blue.
- When everyone has a sticker, the number of colours is the number of groups.

The colour is the group's name. Two children are in the same group exactly when their colours match.`,
    },
    { t: 'viz', algo: 'gb-components', caption: 'Each unlabelled node starts a new search, and its search paints one whole component.', ask: [{ at: 'start', nth: 3, q: 'gb-q-comp-ask' }] },
    {
      t: 'idea',
      md: 'Loop over every node; each node **not yet labelled** starts a new search, and everything it reaches gets the same label.',
      points: ['The number of searches started is the number of components', 'Still O(V + E) in total: each node is searched once', 'After labelling, "are u and v connected?" is one comparison'],
    },
    { t: 'code', title: 'Labelling components with BFS', code: codeOf(gbComponents) },
    {
      t: 'md',
      md: `## Where this is useful

- **Image tools:** touching pixels of one colour form an object. The "magic wand" selects one component.
- **Network checks:** after a cable is cut, which machines can still talk to each other?
- **Duplicate accounts:** two accounts that share a phone number are linked, so each group is probably one person.

The pattern is always the same: decide what links two things, then ask for the groups.`,
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Useful counts',
      md: 'Connecting c components needs exactly **c − 1** new edges. A forest (no cycles) on n nodes with m edges has **n − m** components.',
    },
    { t: 'check', title: 'Check yourself', ids: ['gb-q-forest-comps', 'gb-q-connect-roads', 'gb-q-comp-outer', 'gb-q-unreachable-pairs', 'gb-q-same-comp', 'gb-q-comp-fill'] },
    {
      t: 'deeper',
      title: 'Why the outer loop is still linear, and directed graphs',
      blocks: [
        {
          t: 'md',
          md: `The outer loop runs $V$ times, but a search starts only at unlabelled nodes and labels everything it reaches, so across all searches every node is pushed once and every list is scanned once. Total $O(V + E)$, not $O(V \\cdot (V + E))$.

**Correctness.** "Reachable from" is an equivalence relation in an undirected graph: every node reaches itself, reachability is symmetric (walk the path backwards), and transitive (join two paths). Its classes are the components, and a search from any node of a class labels exactly that class.

**Directed graphs.** Arrows break symmetry. Ignoring directions gives *weakly* connected components. Groups where everyone can reach everyone following the arrows are *strongly* connected components, found by Kosaraju's or Tarjan's algorithm in the Advanced graphs chapter.

**Another tool.** When edges arrive one at a time and you must answer connectivity between arrivals, union-find (the MST and DSU chapter) does it in almost O(1) per operation.`,
        },
      ],
    },
  ],
}
