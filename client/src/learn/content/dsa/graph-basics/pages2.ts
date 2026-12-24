import type { Page } from '../../../types'
import { gbBfs } from './algorithms1'
import { gbCycleDirected, gbCycleUndirected, gbDfs } from './algorithms2'
import { gbBipartite, gbIslands, gbMaze, gbMultiSource, gbRotting } from './algorithms3'
import { codeOf } from './kit'

export const cycles: Page = {
  id: 'cycles',
  title: 'Finding cycles',
  summary: 'Undirected graphs: a visited neighbour that is not your parent. Directed graphs: an arrow into a node still on the path (white, grey, black).',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `Course A needs B, B needs C, and C needs A. Nobody can ever start. Spotting such a loop before it bites is one of the most asked graph questions.`,
    },
    {
      t: 'md',
      md: `## What a loop means in real life

- In **dependencies**, a loop is a disaster. A waits for B, B waits for A, and nothing ever starts. Programs that lock each other out this way are *deadlocked*.
- In **roads and cables**, a loop is a gift. If one road closes, there is another way round.

Either way you need to know: is there a way to leave a node and come back **without using the same road twice**?`,
    },
    {
      t: 'md',
      md: `## How a walker notices a loop

You explore a cave, chalking each room as you enter. You walk into a new-looking tunnel and find a room **with chalk on it**. You did not come from there just now. So there are two different ways to reach that room, and two ways make a loop.

One false alarm to avoid: the room you *just left* also has chalk. Going straight back through the same door is not a loop. So remember which room you came from, and ignore it.`,
    },
    { t: 'viz', algo: 'gb-cycle-undirected', caption: 'DFS remembers its parent. A visited neighbour that is not the parent means a second route: a cycle.', ask: [{ at: 'visit', nth: 5, q: 'gb-q-cyc-und-ask' }] },
    {
      t: 'idea',
      md: '**Undirected:** a cycle exists when DFS meets a visited node that is not its parent. **Directed:** when DFS follows an arrow into a **grey** node, one still on the current path.',
      points: ['White: not seen. Grey: entered, not left. Black: finished', 'An arrow into a black node is harmless', 'Both checks are one DFS: O(V + E)'],
    },
    { t: 'code', title: 'Undirected: DFS with a parent', code: codeOf(gbCycleUndirected) },
    {
      t: 'md',
      md: `## With arrows, "visited" is not enough

A→B, A→C, C→B: B is seen twice, yet there is no loop. What matters is whether the arrow points back into the **current path**. Colour nodes grey while they are on it.`,
    },
    { t: 'viz', algo: 'gb-cycle-directed', caption: 'Grey nodes form the current path. Watch for an arrow that points back into it.', ask: [{ at: 'grey', nth: 6, q: 'gb-q-cyc-dir-ask' }] },
    { t: 'code', title: 'Directed: three colours', code: codeOf(gbCycleDirected) },
    { t: 'check', title: 'Check yourself', ids: ['gb-q-why-parent', 'gb-q-visited-not-enough', 'gb-q-n-edges-one-cycle', 'gb-q-colour-order', 'gb-q-cycle-match'] },
    {
      t: 'deeper',
      title: 'Proofs, repeated edges, and printing the cycle',
      blocks: [
        {
          t: 'md',
          md: `**Undirected.** If DFS at $u$ sees a visited $v \\ne \\text{parent}(u)$, then $v$ is an ancestor of $u$ (in an undirected DFS every non-tree edge joins a node to an ancestor), so the tree path $v \\to … \\to u$ plus the edge $u – v$ is a cycle. Conversely, if a cycle exists, let $x$ be its first node DFS enters; DFS reaches the rest of the cycle below $x$, and the last of them sees $x$ along the cycle's closing edge, which is not a tree edge.

**Repeated edges.** Two separate edges u–v form a cycle of length 2. The parent check skips both. If repeats are possible and must count, skip the parent **edge** (by its index), not the parent node.`,
        },
        {
          t: 'md',
          md: `**Directed.** An arrow $u \\to v$ with $v$ grey means $v$ is an ancestor of $u$ on the stack, so stack path $v \\to … \\to u$ plus the arrow is a cycle. Conversely, if a cycle exists, let $x$ be its first node to turn grey. Every other cycle node is white at that moment and reachable from $x$, so each turns grey and black **inside** $x$'s call. The cycle node just before $x$ is therefore explored while $x$ is still grey, and its arrow to $x$ is found.

**Printing the cycle.** Keep \`parent[]\`. When the closing edge $u \\to v$ is found, walk parents from $u$ back to $v$ and reverse. That is exactly what the animations do.`,
        },
        {
          t: 'md',
          md: `**Which nodes are on the cycle?** When the graph is a tree plus one edge, peel leaves: a node with one edge cannot be on a cycle, and removing it may expose a new leaf. Whatever survives is the cycle ("The extra wire" practice problem).`,
        },
        { t: 'viz', algo: 'gb-leaf-peel', caption: 'Badges count the edges a node has left. Peel every leaf until none remain.' },
        {
          t: 'md',
          md: `**Safe nodes in a directed graph.** Run the same peeling backwards: dead ends are safe, and a node whose every arrow leads to safe nodes is safe too. Nodes never peeled can reach a cycle. This is Kahn's algorithm, the heart of the next chapter.`,
        },
        { t: 'viz', algo: 'gb-safe-nodes', caption: 'Badges count the arrows not yet proven safe. A node is safe when its badge reaches 0.' },
      ],
    },
  ],
}

export const bipartite: Page = {
  id: 'bipartite',
  title: 'Bipartite graphs',
  summary: 'Can the nodes be split into two sides so that every edge crosses between them? Two-colour with BFS and watch for a clash.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: `A class must split into two teams, and some pairs refuse to be on the same team. Is there a split that keeps every such pair apart?`,
    },
    {
      t: 'md',
      md: `## The slow way

With 30 children and two teams there are 2³⁰ splits, about a billion. Trying them all is hopeless.

But the first choice settles nearly everything. Put Asha in Red. Everyone who refuses to be with Asha **must** go to Blue. Everyone who refuses to be with *them* must go to Red. **After one free choice, nothing is a choice any more.** You only follow the consequences and see whether they clash.`,
    },
    {
      t: 'md',
      md: `## Following the consequences

"Consequences spread to neighbours" is a search. BFS or DFS both work:

- Colour the first node red.
- Each time you cross an edge, switch colour.
- If you meet a node that already has a colour, check it. Different from yours is fine. The same as yours is a **clash**.

A clash is final. Every colour was forced, so no other split could have worked.`,
    },
    { t: 'viz', algo: 'gb-bipartite', caption: 'Every neighbour gets the other colour. A clash is one edge with the same colour on both ends.', ask: [{ at: 'pop', nth: 3, q: 'gb-q-bip-ask' }] },
    {
      t: 'idea',
      md: 'A graph is **bipartite** when its nodes split into two sides with every edge going across. Colour with BFS: **neighbours get the other colour**, and a same-colour edge means no split exists.',
      points: ['Start a fresh colouring in every uncoloured component', 'Bipartite exactly when there is no odd-length cycle', 'O(V + E)'],
    },
    {
      t: 'viz',
      algo: 'gb-bipartite',
      initial: { edges: 'A-B B-C C-D D-E E-A' },
      caption: 'A cycle of five: going round, the colours alternate and come back wrong. Odd cycles always clash.',
    },
    {
      t: 'md',
      md: `## Where two sides appear

- **Matching:** drivers and riders, students and projects. Every edge joins one kind to the other.
- **Scheduling:** exams that share a student need different slots. With two slots, this is the whole question.
- **Chessboards:** a step sideways always changes the square's colour, so every grid is bipartite. Many tiling puzzles fall to this one fact.`,
    },
    { t: 'code', title: 'Two-colouring with BFS', code: codeOf(gbBipartite) },
    { t: 'check', title: 'Check yourself', ids: ['gb-q-odd-cycle', 'gb-q-bip-which', 'gb-q-bip-sides', 'gb-q-bip-components', 'gb-q-bip-fill'] },
    {
      t: 'deeper',
      title: 'Proof: bipartite exactly when there is no odd cycle',
      blocks: [
        {
          t: 'md',
          md: `**Odd cycle ⇒ not bipartite.** Along any cycle, the sides must alternate. A cycle of length $k$ returns to its start after $k$ switches, which lands on the same side only if $k$ is even.

**No odd cycle ⇒ the BFS colouring works.** Colour each node by the parity of its BFS distance from its component's start. Suppose an edge $u – v$ has both ends with the same parity. BFS distances of neighbours differ by at most 1, so $\\text{dist}(u) = \\text{dist}(v)$. The two BFS tree paths from the root to $u$ and to $v$ meet at a last common node $w$; together with the edge they form a cycle of length $2(\\text{dist}(u) − \\text{dist}(w)) + 1$, which is odd. Contradiction.

So the algorithm never answers wrongly: a clash means an odd cycle exists, and no clash means the colouring itself is a valid split.

**Where it appears:** two teams, scheduling into two rooms, "possible bipartition", matching problems (Advanced graphs), and grids, which are always bipartite (colour like a chessboard).`,
        },
      ],
    },
  ],
}

export const gridsAsGraphs: Page = {
  id: 'grids-as-graphs',
  title: 'Grids as graphs',
  summary: 'Every cell is a node joined to its neighbours. Flood fill counts islands, BFS solves mazes, and floods from the border find what is enclosed.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `A satellite photo as 1s (land) and 0s (water). How many islands? You never build a graph: **each cell is a node, and its neighbours are the cells beside it.**`,
    },
    {
      t: 'md',
      md: `## Where is the graph?

Nobody gave you nodes or edges, only a table of characters. Look at one cell. Which cells can you step to from it? The ones above, below, left and right.

That *is* a neighbour list. It is so regular that there is no point storing it: from (r, c) the neighbours are (r−1, c), (r+1, c), (r, c−1) and (r, c+1). **When neighbours can be worked out, the graph is already there.**`,
    },
    {
      t: 'md',
      md: `## Counting islands is an old friend

An island is land joined to land. As you saw two lessons ago, that is a **connected component**. So count it the same way:

- Read the grid like a page, left to right and top to bottom.
- When you meet land that nobody has claimed, you have found a new island. Add one.
- Claim all of it now, by searching from that cell, so that it is not counted again.`,
    },
    { t: 'viz', algo: 'gb-islands', caption: 'Each unclaimed land cell starts a flood fill that paints its whole island.', ask: [{ at: 'start', nth: 2, q: 'gb-q-isl-ask' }] },
    {
      t: 'idea',
      md: 'Treat a grid as an **implicit graph**: cell (r, c) is a node, and moves to the cells beside it are edges. Every search you know works unchanged.',
      points: ['Direction arrays: dr = {−1, 0, 1, 0}, dc = {0, 1, 0, −1}', 'Check bounds and walls before stepping', 'Cost O(rows × columns)'],
    },
    { t: 'code', title: 'Counting islands with flood fill', code: codeOf(gbIslands) },
    {
      t: 'md',
      md: `## Fewest moves: BFS

In a maze each move costs one step, so BFS gives the fewest moves and writes them into every cell.`,
    },
    { t: 'viz', algo: 'gb-maze', caption: 'Numbers are moves from S. The rings spread around the walls.', ask: [{ at: 'push', nth: 1, q: 'gb-q-maze-ask' }] },
    { t: 'code', title: 'Shortest path in a maze', code: codeOf(gbMaze) },
    {
      t: 'md',
      md: `## Flip the question

"Which O cells are surrounded?" is slow cell by cell. Instead, flood from the **border**: everything reached is safe, the rest is enclosed.`,
    },
    { t: 'viz', algo: 'gb-border-fill', caption: 'Floods start only on the edge of the board. Whatever stays dark is captured.', ask: [{ at: 'safe', nth: 4, q: 'gb-q-border-ask' }] },
    {
      t: 'md',
      md: `## Real grids

- The **paint bucket** in a drawing app: start at the clicked pixel and spread to neighbours of the same colour.
- **Minesweeper**: opening an empty square opens the whole empty region around it.
- A **robot vacuum** or a game character finding its way around furniture: BFS on floor tiles.

Before coding, settle three things: which cells may I enter, which moves are allowed, and what does "already visited" look like in this grid?`,
    },
    { t: 'check', title: 'Check yourself', ids: ['gb-q-grid-edges', 'gb-q-grid-recursion', 'gb-q-dirs', 'gb-q-diagonal'] },
    {
      t: 'deeper',
      title: 'Big grids, eight directions, and states beyond the cell',
      blocks: [
        {
          t: 'md',
          md: `**Big grids.** A 1000 × 1000 grid has 10⁶ nodes and about 2·10⁶ edges, which is fine for O(R·C), but a recursive flood fill can nest 10⁶ calls. Use BFS or an explicit stack, and store a cell as one number \`r * C + c\` to save memory.

**Eight directions.** Add the diagonals: dr = {−1,−1,−1,0,0,1,1,1}, dc = {−1,0,1,−1,1,−1,0,1}. A knight uses its own eight (±1, ±2). Read the problem for which moves are allowed.

**Marking in place.** Overwriting the grid (land → water) saves a visited array, but destroys the input; copy it if you need it later.

**More than position.** When the state also needs "keys collected" or "walls broken so far", the node becomes (r, c, extra). BFS still works on the bigger graph of states; the Shortest paths chapter covers this.`,
        },
        {
          t: 'md',
          md: `**Search backwards from the goal.** "Which cells can drain to the sea?" asked cell by cell is one search per cell. Asked from the sea, it is one flood: climb uphill from every coast cell at once ("Water to both seas").`,
        },
        { t: 'viz', algo: 'gb-two-coasts', caption: 'Two floods, one from each coast, each only stepping to equal or higher cells. Cells reached by both drain to both seas.' },
      ],
    },
  ],
}

export const multiSourceBfs: Page = {
  id: 'multi-source-bfs',
  title: 'Multi-source BFS',
  summary: 'Start BFS from many places at once: distance to the nearest exit, rotting oranges, spreading fire. One pass instead of one per source.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: `A city has three hospitals. For every house, how far is the **nearest** one? Running BFS from each hospital works, but repeats the whole map three times.`,
    },
    {
      t: 'md',
      md: `## The obvious way

For each house, search outward until a hospital appears. Or for each hospital, search the whole town. With 1,000 hospitals, that is 1,000 trips over the same streets. Most of that work measures distances to hospitals which are not even the nearest.`,
    },
    {
      t: 'md',
      md: `## Turn the question round

Do not ask each house to look for a hospital. Let **every hospital send out an ambulance at the same moment**, all driving one street per minute.

Which one reaches a house first? The nearest. When a second one arrives later, it is late, so ignore it.

That is ordinary BFS with one change: at minute 0 the queue holds all the hospitals instead of one start.`,
    },
    { t: 'viz', algo: 'gb-multi-source', caption: 'Both sources start in the queue at 0. The waves grow together, and each cell is claimed by the nearer one.', ask: [{ at: 'push', nth: 3, q: 'gb-q-ms-ask' }] },
    {
      t: 'idea',
      md: 'Put **every source in the queue at distance 0**, then run BFS as usual. Each node is reached first by its nearest source.',
      points: ['One pass: O(V + E), however many sources', 'Process one whole level at a time when you need "minutes"', 'Unreached nodes stay ∞ (often the answer is −1)'],
    },
    { t: 'code', title: 'Distance to the nearest 1', code: codeOf(gbMultiSource) },
    {
      t: 'md',
      md: `## Counting rounds

When the answer is "how many minutes", process the queue **one level at a time**: read its size, handle exactly that many, then count a minute.`,
    },
    { t: 'viz', algo: 'gb-rotting', caption: 'Each minute is one BFS level: every orange that rotted last minute spreads at once.', ask: [{ at: 'minute', nth: 2, q: 'gb-q-rot-ask' }] },
    { t: 'code', title: 'Rotting oranges, level by level', code: codeOf(gbRotting) },
    {
      t: 'md',
      md: `## Recognise it

Look for something that **spreads from several places at once**, or for the words "nearest of":

- fire starting in three rooms of a building
- distance from every shop to the closest warehouse
- an infection that begins with several patients
- walls closing in on a player from every side

All starts go in first. Nothing else in BFS changes.`,
    },
    { t: 'check', title: 'Check yourself', ids: ['gb-q-ms-why', 'gb-q-super-source', 'gb-q-rot-minus1', 'gb-q-level-size', 'gb-q-ms-1d'] },
    {
      t: 'deeper',
      title: 'Why it is correct: the imaginary super-source',
      blocks: [
        {
          t: 'md',
          md: `Add one imaginary node $z$ with an edge to every source. In this bigger graph, $\\delta(z, v) = 1 + \\min_{s} \\delta(s, v)$, because every path from $z$ first steps to some source. Ordinary BFS from $z$ pops $z$, then pushes all sources at distance 1. Multi-source BFS starts from exactly that queue, with every distance lowered by 1. So by BFS's own correctness proof, each node gets $\\min_s \\delta(s, v)$.

**Two kinds of spreaders.** "Escape before the fire reaches you": run multi-source BFS from all fires to get fire times, then BFS from the person, entering a cell only if you arrive strictly before the fire does.

**Which source won?** Store, with each queued node, the source it came from. When two waves meet, the cell takes the first to arrive; ties follow queue order, so state your tie rule if the problem cares.`,
        },
      ],
    },
  ],
}

export const cheatsheet: Page = {
  id: 'cheatsheet',
  title: 'Cheatsheet: graphs, BFS and DFS',
  summary: 'Every pattern of the chapter on one page: when to use it, the template, and the bugs to avoid.',
  minutes: 6,
  blocks: [
    {
      t: 'md',
      md: `| If the problem says… | Think | Cost |
|---|---|---|
| fewest moves, fewest steps, shortest (all steps equal) | BFS from the start | O(V + E) |
| nearest of many (exits, gates, fires, 0s) | multi-source BFS | O(V + E) |
| how many minutes / rounds until | BFS level by level | O(V + E) |
| how many groups, islands, provinces | components: search from every unseen node | O(V + E) |
| can we reach, is there a path | BFS or DFS from the start | O(V + E) |
| two teams, two colours, no conflicts | bipartite check | O(V + E) |
`,
    },
    {
      t: 'md',
      md: `| If the problem says… | Think | Cost |
|---|---|---|
| loop, deadlock, circular dependency | cycle check (parent / three colours) | O(V + E) |
| cells enclosed by others | flood from the border | O(R·C) |
| is it a tree? | connected and exactly n − 1 edges | O(V + E) |`,
    },
    {
      t: 'md',
      md: `| Bug | Fix |
|---|---|
| marking when popped | mark when pushed |
| searching only from node 1 | loop over every node |
| deep recursion on long paths | explicit stack, or BFS |
| 1-based input in 0-based arrays | subtract 1, or size n + 1 |
| undirected edge stored once | add both directions |`,
    },
    { t: 'code', title: 'Template: BFS', code: codeOf(gbBfs) },
    { t: 'code', title: 'Template: recursive DFS', code: codeOf(gbDfs) },
    { t: 'check', title: 'Check yourself', ids: ['gb-q-pick-tool', 'gb-q-cs-cost', 'gb-q-cs-bugs'] },
  ],
}

export const chapterTest: Page = {
  id: 'chapter-test',
  title: 'Chapter test',
  summary: 'Twenty questions across the whole chapter. Answer without looking back, then review what you missed.',
  minutes: 20,
  blocks: [
    {
      t: 'md',
      md: `Twenty questions from every lesson, mixed. Work them out on paper first; each explanation says why the tempting wrong answer is wrong.`,
    },
    {
      t: 'check',
      title: 'Chapter test',
      ids: [
        'gb-q-t-degree-sum', 'gb-q-t-matrix-row', 'gb-q-t-bfs-dist', 'gb-q-t-dfs-iter', 'gb-q-t-components',
        'gb-q-t-cycle-und', 'gb-q-t-dag', 'gb-q-t-bipartite', 'gb-q-t-grid-moves', 'gb-q-t-islands',
        'gb-q-t-multi', 'gb-q-t-storage', 'gb-q-t-order', 'gb-q-t-path-count', 'gb-q-t-judge',
        'gb-q-t-recursion', 'gb-q-bfs-order', 'gb-q-visited-not-enough', 'gb-q-unreachable-pairs', 'gb-q-bip-which',
      ],
    },
  ],
}
