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
      t: 'why',
      problem: 'A college lists what each course needs first. Before printing it, someone must check that no set of courses waits for itself.',
      first: 'From each course, follow the arrows by hand and see whether you come back.',
      hurts: 'Arrows branch and join, so the number of trails can double at every step. And without care you walk round a loop for ever.',
      idea: 'Walk with DFS and remember **the trail you are on right now**. The moment the next step leads back onto that trail, you have found a loop.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Cycle', md: 'A walk that returns to its start without using the same edge twice.' },
        { term: 'Parent', md: 'The node you came from just now.' },
        { term: 'Back edge', md: 'An edge from where you stand to a node still on your trail. It closes a loop.' },
      ],
    },
    { t: 'viz', algo: 'gb-sheet', caption: 'Two cells are met twice. Only one of the two meetings is a loop. Watch which cells are still on the trail.' },
    {
      t: 'think',
      items: [
        { ask: 'How would I notice a loop on foot?', md: 'I put chalk in each room. One day I walk into a room that I have not just left, and it has chalk. Then there are two ways to it, and two ways make a loop.' },
        { ask: 'Why "not just left"?', md: 'The room behind me has chalk too. Going back through the same door is no loop, so I remember where I came from.' },
        { ask: 'Is chalk also enough when streets are one-way?', md: 'No. A → B, A → C, C → B meets B twice, and still nobody can drive in a circle.' },
        { ask: 'What does a real loop look like then?', md: 'The arrow leads to a room that is **still on my trail**. A room I have finished is harmless.' },
        { ask: 'So what is the method?', md: 'DFS with three states: untouched, on the trail, finished. An arrow to a node on the trail is a **cycle**.' },
      ],
    },
    { t: 'viz', algo: 'gb-cycle-undirected', caption: 'DFS remembers its parent. A visited neighbour that is not the parent means a second route: a cycle.', ask: [{ at: 'visit', nth: 5, q: 'gb-q-cyc-und-ask' }] },
    {
      t: 'idea',
      md: '**Undirected:** a cycle exists when DFS meets a visited node that is not its parent. **Directed:** when DFS follows an arrow into a **grey** node, one still on the current path.',
      points: ['White: not seen. Grey: entered, not left. Black: finished', 'An arrow into a black node is harmless', 'Both checks are one DFS: O(V + E)'],
    },
    {
      t: 'steps',
      title: 'By hand: A–B, B–C, B–D, D–E, E–C',
      items: [
        { title: 'Enter A, then B', md: 'B sees A, but A is where we came from. Ignore it.' },
        { title: 'Enter C, then E, then D', md: 'Each looks back at its parent and ignores it. The trail is A, B, C, E, D.' },
        { title: 'D looks at B', md: 'B has chalk, and D did not come from B. So there are two ways between B and D.' },
        { title: 'Read off the loop', md: 'Follow the trail from B to D and close it: B, C, E, D, B.' },
      ],
    },
    { t: 'code', title: 'Undirected: DFS with a parent', code: codeOf(gbCycleUndirected) },
    {
      t: 'md',
      md: `## With arrows, "visited" is not enough

A→B, A→C, C→B: B is seen twice, yet there is no loop. What matters is whether the arrow points back into the **current path**. Colour nodes grey while they are on it.`,
    },
    { t: 'viz', algo: 'gb-cycle-directed', caption: 'Grey nodes form the current path. Watch for an arrow that points back into it.', ask: [{ at: 'grey', nth: 6, q: 'gb-q-cyc-dir-ask' }] },
    { t: 'code', title: 'Directed: three colours', code: codeOf(gbCycleDirected) },
    {
      t: 'world',
      items: [
        { place: 'Deadlock', md: 'Program 1 holds a file and waits for program 2, which waits for program 1. In the drawing of who waits for whom, that is a cycle.' },
        { place: 'Spreadsheets', md: 'If A1 uses B1 and B1 uses A1, the sheet warns you of a circular reference.' },
        { place: 'Power and road networks', md: 'Here a loop is welcome: if one line fails, there is another way round.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Two programs that wait for ever',
          ask: 'P holds the printer and wants the scanner. Q holds the scanner and wants the printer. What happens?',
          work: [
            'Draw "waits for": P → Q, because Q has what P wants. And Q → P.',
            'Start at P, go to Q.',
            'Q\'s arrow leads to P, which is still on the trail.',
          ],
          answer: 'a loop, so neither ever goes on: a deadlock',
        },
        {
          title: 'Counting instead of searching',
          ask: 'A two-way road map has 6 towns, all joined together, and 6 roads. Is there a loop?',
          work: [
            'Joining 6 towns without a loop takes 5 roads, because each road brings in one new town.',
            'The sixth road therefore joins two towns that were connected already.',
          ],
          answer: 'yes, at least one',
        },
      ],
    },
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
      t: 'why',
      problem: 'Thirty children must form two teams. Some pairs have quarrelled and must be kept apart.',
      first: 'Try the splits one after another until one works.',
      hurts: 'Thirty children give 2³⁰ splits, more than a billion.',
      idea: 'Make **one** free choice: put Asha in Red. Everyone who quarrelled with Asha must go to Blue, and whoever quarrelled with them to Red. After the first choice, everything is forced.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Side', md: 'One of the two teams, or colours.' },
        { term: 'Bipartite', md: 'Able to be split into two sides so that every edge goes across. *Bi* means two, *partite* means parted.' },
        { term: 'Clash', md: 'An edge whose two ends have the same colour. It proves that no split exists.' },
      ],
    },
    { t: 'viz', algo: 'gb-buses', caption: 'Only the first seat is a free choice. Then try one more quarrel, Anu-Mia, and see where it breaks.' },
    {
      t: 'think',
      items: [
        { ask: 'How many splits are there to try?', md: 'Each of 30 children has two choices: 2³⁰, about a billion. Most of them break at the very first quarrel.' },
        { ask: 'What do I know once Anu has a seat?', md: 'Everyone who quarrels with Anu must be in the other bus. That was not a choice.' },
        { ask: 'And then?', md: 'Their rivals must be in the first bus again. The news runs along the quarrels, from neighbour to neighbour. That is a search.' },
        { ask: 'What if a child already has a seat?', md: 'Then I check it. The other bus is fine. The same bus is a clash, and it cannot be mended, because every seat was forced.' },
        { ask: 'So what is the method?', md: 'BFS that hands each neighbour the opposite colour. If no line joins two equal colours, the graph is **bipartite**.' },
      ],
    },
    { t: 'viz', algo: 'gb-bipartite', caption: 'Every neighbour gets the other colour. A clash is one edge with the same colour on both ends.', ask: [{ at: 'pop', nth: 3, q: 'gb-q-bip-ask' }] },
    {
      t: 'viz',
      algo: 'gb-bipartite',
      initial: { edges: 'A-B B-C C-D D-E E-A' },
      caption: 'A cycle of five: going round, the colours alternate and come back wrong. Odd cycles always clash.',
    },
    {
      t: 'idea',
      md: 'A graph is **bipartite** when its nodes split into two sides with every edge going across. Colour with BFS: **neighbours get the other colour**, and a same-colour edge means no split exists.',
      points: ['Start a fresh colouring in every uncoloured component', 'Bipartite exactly when there is no odd-length cycle', 'O(V + E)'],
    },
    {
      t: 'steps',
      title: 'By hand: A–B, A–D, B–C, C–D, C–E, E–F',
      items: [
        { title: 'A is free', md: 'Put it on side 1.' },
        { title: 'A\'s neighbours', md: 'B and D must go on side 2.' },
        { title: 'B\'s neighbour C', md: 'C must go on side 1. D, on side 2, also touches C and agrees.' },
        { title: 'C\'s neighbour E', md: 'Side 2. Then F goes on side 1.' },
        { title: 'Check', md: 'Sides {A, C, F} and {B, D, E}. Every edge goes across, so the split works.' },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Rides and orders', md: 'Drivers on one side, riders on the other. An edge means "this driver can take this rider".' },
        { place: 'Two exam slots', md: 'Join two exams if a student takes both. A two-colouring is a timetable without clashes.' },
        { place: 'Chessboard', md: 'One step sideways always changes the colour of the square, so every grid is bipartite.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Three who all quarrel',
          ask: 'Anu, Raj and Mia all quarrel with each other. Are two buses enough?',
          work: [
            'Anu takes bus 1, so Raj must take bus 2.',
            'Mia quarrels with Anu, so not bus 1. She also cannot take bus 2.',
          ],
          answer: 'no, a ring of three needs three buses',
        },
        {
          title: 'Rings of four and five',
          ask: 'Children in a ring, each quarrelling with the two beside them. Do 4 work? Do 5?',
          work: [
            'Seat them in turn: 1, 2, 1, 2. The last (2) sits beside the first (1). Fine.',
            'With five: 1, 2, 1, 2, 1. The last (1) sits beside the first (1). Clash.',
          ],
          answer: '4 works and 5 does not: only rings of odd length are a problem',
        },
      ],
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
      t: 'why',
      problem: 'A satellite photo of 1,000 × 1,000 squares marks each one as land (1) or water (0). How many islands are there?',
      first: 'Count the 1s, or look along each row for groups.',
      hurts: 'A crooked island spreads over many rows. Row by row you count it several times, and there is no simple rule for "this piece belongs to that one".',
      idea: 'You already know how to count groups: search from one member and claim everyone it reaches. **Only the neighbours are new: the squares above, below, left and right.**',
    },
    {
      t: 'terms',
      items: [
        { term: 'Cell (r, c)', md: 'The square in row r and column c, both counted from 0.' },
        { term: 'Implicit graph', md: 'A graph you never store, because the neighbours of a node can be worked out.' },
        { term: 'Flood fill', md: 'A search that spreads from a cell to all joined cells of the same kind, like spilt water.' },
      ],
    },
    { t: 'viz', algo: 'gb-paint', caption: 'Click another square, and see which squares the paint can reach.' },
    {
      t: 'think',
      items: [
        { ask: 'Have I solved something like this before?', md: 'Yes. Counting groups of villages joined by roads. An island is a group too.' },
        { ask: 'What are the dots here?', md: 'The squares of land.' },
        { ask: 'And the lines?', md: 'Two squares of land that share a side.' },
        { ask: 'Must I write all the lines down?', md: 'No. From (r, c) there are only four places to go: one row up or down, one column left or right. I can work them out when I need them.' },
        { ask: 'What is new, then?', md: 'Only that a step may leave the picture, so I test that first. After that it is the old search. On a grid it is called **flood fill**.' },
      ],
    },
    { t: 'viz', algo: 'gb-islands', caption: 'Each unclaimed land cell starts a flood fill that paints its whole island.', ask: [{ at: 'start', nth: 2, q: 'gb-q-isl-ask' }] },
    {
      t: 'idea',
      md: 'Treat a grid as an **implicit graph**: cell (r, c) is a node, and moves to the cells beside it are edges. Every search you know works unchanged.',
      points: ['Direction arrays: dr = {−1, 0, 1, 0}, dc = {0, 1, 0, −1}', 'Check bounds and walls before stepping', 'Cost O(rows × columns)'],
    },
    {
      t: 'steps',
      title: 'By hand: rows 11000, 11010, 00011, 10001',
      items: [
        { title: 'Scan like a page', md: '(0, 0) is unclaimed land. Island 1. Its flood claims (0, 1), (1, 1) and (1, 0).' },
        { title: 'Keep scanning', md: 'The rest of row 0 is water. In row 1, (1, 0) and (1, 1) are claimed, so skip them.' },
        { title: '(1, 3) is unclaimed', md: 'Island 2. Its flood claims (2, 3), (2, 4) and (3, 4), across three rows.' },
        { title: '(3, 0) is unclaimed', md: 'Island 3, a single cell. (3, 4) is claimed already.' },
        { title: 'Count the starts', md: 'Three floods were started, so there are 3 islands.' },
      ],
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
      t: 'world',
      items: [
        { place: 'Paint bucket', md: 'The fill tool in a drawing app floods from the clicked pixel to its joined neighbours.' },
        { place: 'Minesweeper', md: 'Opening an empty square floods open the empty region around it.' },
        { place: 'Robots and games', md: 'Floor tiles are nodes, and BFS finds a short way round the furniture.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Minesweeper',
          ask: 'You open a square with no mine around it, and a large area opens by itself. Which search is that?',
          work: [
            'A square with no mine around it has eight safe neighbours. Here corners count.',
            'Each of them is opened. If it also has no mine around it, it opens its own neighbours.',
            'A square with a number is opened, but it does not spread.',
          ],
          answer: 'flood fill with 8 neighbours, which stops at the numbers',
        },
        {
          title: 'Counting by hand',
          ask: 'Rows 110, 010, 001 (1 is land). How many islands, if only sides count? And if corners count too?',
          work: [
            'The three 1s at the top left touch by their sides: one island.',
            'The 1 at the bottom right has 0s above it and to its left.',
            'By a corner, it touches the 1 in the middle.',
          ],
          answer: '2 islands by sides, 1 if corners count',
        },
      ],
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
      t: 'why',
      problem: 'A city wants a map that shows, for every house, the distance to its **nearest** hospital. There are 1,000 hospitals.',
      first: 'Run BFS from each hospital, and keep the smallest distance at every house.',
      hurts: 'That covers the same streets 1,000 times, mostly measuring distances to hospitals that are not the nearest.',
      idea: 'Let all the hospitals send out an ambulance **at the same moment**, one street per minute. The first to arrive at a house is the nearest. Later ones do not matter.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Source', md: 'A node where the search starts, at distance 0. Now there are many.' },
        { term: 'Wave', md: 'All the nodes reached in the same minute.' },
        { term: 'Nearest source', md: 'The start whose wave touches the node first.' },
      ],
    },
    { t: 'viz', algo: 'gb-taps', caption: 'All taps open together. Move a tap, and see which squares change hands.' },
    {
      t: 'think',
      items: [
        { ask: 'Can I solve it for one hospital?', md: 'Yes, BFS does it: ring 1, ring 2, and so on.' },
        { ask: 'What is wasted when I repeat it for each hospital?', md: 'At every house I keep the smallest number and throw all the others away.' },
        { ask: 'When could I have known that a number is useless?', md: 'The moment another hospital had reached that house sooner.' },
        { ask: 'How do I notice that in time?', md: 'Let all the searches run side by side: ring 1 of every hospital, then ring 2 of every hospital. The first to arrive wins.' },
        { ask: 'So what is the method?', md: 'One queue, with **every** hospital in it at distance 0. The rest of BFS does not change. That is **multi-source BFS**.' },
      ],
    },
    { t: 'viz', algo: 'gb-multi-source', caption: 'Both sources start in the queue at 0. The waves grow together, and each cell is claimed by the nearer one.', ask: [{ at: 'push', nth: 3, q: 'gb-q-ms-ask' }] },
    {
      t: 'idea',
      md: 'Put **every source in the queue at distance 0**, then run BFS as usual. Each node is reached first by its nearest source.',
      points: ['One pass: O(V + E), however many sources', 'Process one whole level at a time when you need "minutes"', 'Unreached nodes stay ∞ (often the answer is −1)'],
    },
    {
      t: 'steps',
      title: 'By hand: a 4 × 5 grid with 1s at (1, 1) and (3, 4)',
      items: [
        { title: 'Minute 0', md: 'Both 1s go into the queue with distance 0.' },
        { title: 'Minute 1', md: 'From (1, 1): four neighbours get 1. From (3, 4): (2, 4) and (3, 3) get 1.' },
        { title: 'Minute 2', md: 'The waves grow to cells such as (0, 0), (2, 2) and (3, 2). Whichever wave comes first writes the number.' },
        { title: 'Minute 3', md: 'The last cells, (0, 3), (3, 0) and (0, 4), get 3. The whole map took one pass.' },
      ],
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
      t: 'world',
      items: [
        { place: 'Fire drill maps', md: 'From every exit at once, the waves give each room its nearest exit.' },
        { place: 'Spreading illness or fire', md: 'Several starting points spread together. The wave number is the time of arrival.' },
        { place: 'Delivery areas', md: 'Each address belongs to the shop whose wave reaches it first, when all streets take equal time.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Where should the new shop open?',
          ask: 'Houses 0 to 9 stand in a row, with shops at 1 and 8. Who walks furthest?',
          work: [
            'Fill from both shops together: 1 0 1 2 3 3 2 1 0 1.',
            'The largest number is 3, at houses 4 and 5.',
            'With a new shop at 4 it becomes 1 0 1 1 0 1 2 1 0 1.',
          ],
          answer: 'houses 4 and 5; a shop at 4 brings the longest walk from 3 down to 2',
        },
        {
          title: 'Fire in a field',
          ask: 'A 3 × 3 field burns at two opposite corners, and fire moves one square a minute (not by corners). When is everything burning?',
          work: [
            'Minute 0: 2 squares.',
            'Minute 1: each corner lights 2 neighbours, so 6 squares burn.',
            'Minute 2: the middle and the other two corners follow.',
          ],
          answer: 'after 2 minutes; from one corner it would take 4',
        },
      ],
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
