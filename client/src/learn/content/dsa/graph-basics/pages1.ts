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
      t: 'why',
      problem: 'You land in a new city of 300 metro stations and want to know: can I get from here to there, and which station is the busiest?',
      first: 'Write the stations in a list, one after another, the way you store marks or names.',
      hurts: 'A list knows only who comes **next**. But one station leads to four others, and those lead back round. The links are the real information, and a list has no place for them.',
      idea: 'Store two things and nothing more: **the dots, and which pairs of dots are joined.** Any story that fits those two words can use the same programs.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Node', md: 'One dot: a station, a person, a web page. Also called a *vertex*.' },
        { term: 'Edge', md: 'One link between two nodes: a track, a friendship, a click.' },
        { term: 'Neighbour', md: 'A node you can reach by one edge.' },
        { term: 'Degree', md: 'How many edges touch a node. A person\'s degree is their number of friends.' },
      ],
    },
    { t: 'viz', algo: 'gb-story', caption: 'Listen to the story and draw. At the end, look at what is left on the page: only places and tracks.' },
    {
      t: 'think',
      items: [
        { ask: 'What do the stories have in common?', md: 'A train map, a class of friends, a list of courses. In each there are **things**, and some **pairs** of things belong together.' },
        { ask: 'What may I forget?', md: 'Whether the thing is a station or a student. Its colour, its size, where it lies on the paper. None of that decides who can reach whom.' },
        { ask: 'What must I keep?', md: 'The things, and the pairs. If one pair is lost, a road is lost.' },
        { ask: 'What changes from story to story?', md: 'Does a link work both ways? Does it carry a number, such as a length? Two small notes are enough for that.' },
        { ask: 'So what is the method?', md: 'Name the dots, name the lines, note the direction and the number. This drawing is a **graph**, and every program in this chapter works on it.' },
      ],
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
      t: 'md',
      md: `## Arrows change the count

With arrows, a node has two counts: arrows **in** and arrows **out**. A node with nothing coming in is a **source**; nothing going out, a **sink**. "Who does everyone trust?" is just "in-degree n − 1, out-degree 0".`,
    },
    { t: 'viz', algo: 'gb-in-out', caption: 'Each arrow adds one to the out-count of its tail and one to the in-count of its head.', ask: [{ at: 'arrow', nth: 5, q: 'gb-q-judge-ask' }] },
    {
      t: 'idea',
      md: 'A **graph** is a set of **nodes** (vertices) joined by **edges**. A node\'s **degree** is how many edges touch it.',
      points: ['Edges can be two-way (undirected) or one-way arrows (directed)', 'Edges can carry a weight: a distance, a cost, a time', 'Sum of all degrees = 2 × number of edges'],
    },
    {
      t: 'steps',
      title: 'By hand: five roads, A–B, A–C, B–C, C–D, D–E',
      items: [
        { title: 'Start', md: 'Write 0 beside each of A, B, C, D, E.' },
        { title: 'Road A–B', md: 'It touches A and B, so each becomes 1. The numbers now add up to 2.' },
        { title: 'Roads A–C and B–C', md: 'A becomes 2, B becomes 2, C becomes 2. The total is 6 after three roads.' },
        { title: 'Roads C–D and D–E', md: 'C becomes 3, D becomes 2, E becomes 1.' },
        { title: 'Read it', md: '2 + 2 + 3 + 2 + 1 = 10, twice the five roads. C, with 3, is the busiest junction, and E is a dead end.' },
      ],
    },
    { t: 'code', title: 'Counting degrees from a list of edges', code: codeOf(gbDegree) },
    {
      t: 'md',
      md: `## Three switches describe any graph

- **Direction.** Friendship goes both ways. "Follows" goes one way: you follow a star, the star does not follow you.
- **Weight.** "Is there a road?" needs no number. "How long is it?" puts a number on each line.
- **Loops.** A family tree never returns to where it began. A city map does, all the time.

Read every graph problem with these three in hand. They decide which algorithm is allowed, and the rest of this level is built on them.`,
    },
    {
      t: 'world',
      items: [
        { place: 'Maps', md: 'Junctions are nodes and roads are edges, with the length written on each edge.' },
        { place: 'Social networks', md: 'Accounts are nodes. A friendship is a two-way edge, and a "follow" is an arrow.' },
        { place: 'The web', md: 'Pages are nodes and links are arrows. A link takes you there but does not bring you back.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Who hears the news first?',
          ask: 'A club of 200 people has one message and time for one phone call. Meena tells 14 people, everyone else fewer. What do you measure, and what does it not tell you?',
          work: [
            'People are dots. "Tells" is an arrow, because telling goes one way.',
            'The number of people somebody tells is the out-degree. The largest is 14, so call Meena.',
            'But whom do those 14 tell? One count per dot cannot say.',
          ],
          answer: 'the out-degree; how far the news travels after that needs a search',
        },
        {
          title: 'A tournament',
          ask: 'Six teams each play every other team once. How many matches are there?',
          work: [
            'Teams are dots and matches are lines.',
            'Each of the 6 dots has 5 lines, which gives 6 × 5 = 30 line ends.',
            'Every line has two ends.',
          ],
          answer: '30 / 2 = 15 matches',
        },
        {
          title: 'Shaking hands',
          ask: 'Five people say how many hands they shook: 3, 3, 2, 2, 1. Can that be true?',
          work: [
            'Each handshake is a line with two ends, so all the counts together must be even.',
            '3 + 3 + 2 + 2 + 1 = 11.',
          ],
          answer: 'no, somebody has miscounted',
        },
      ],
    },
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
      t: 'why',
      problem: 'A road map arrives as 100,000 lines, each naming two towns. A route finder stands in town 2 and needs its neighbours, now.',
      first: 'Read all the lines and keep the ones that mention 2.',
      hurts: 'That is 100,000 looks for one town. A search asks the same thing for every town, so 100,000 towns cost about 10¹⁰ looks.',
      idea: 'Do what your phone does. **Each person keeps their own contact list.** Read the lines once, write every link into the right lists, and from then on just open a list.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Edge list', md: 'The raw input: one pair of nodes per line.' },
        { term: 'Adjacency list', md: 'For each node, the list of its neighbours. *Adjacent* only means "side by side".' },
        { term: 'Adjacency matrix', md: 'A table with a row and a column for every node, and a 1 where two nodes are joined.' },
        { term: 'V and E', md: 'The number of nodes (vertices) and the number of edges.' },
      ],
    },
    { t: 'viz', algo: 'gb-contacts', caption: 'The same question, asked of a list and of a page. Count how many reads were for nothing.' },
    {
      t: 'think',
      items: [
        { ask: 'What will the program ask, all day long?', md: '"I am at this node. Who is next to it?" A search asks almost nothing else.' },
        { ask: 'What does the obvious way read for nothing?', md: 'Every line that names two other towns. With 100,000 roads and 4 at your town, 99,996 reads are wasted.' },
        { ask: 'Where should the answer lie, so that nothing is wasted?', md: 'All in one place, under the node\'s own name.' },
        { ask: 'What does it cost to put it there?', md: 'One walk over the roads at the start. A two-way road is written twice, once for each end.' },
        { ask: 'So what is the method?', md: 'One list for each node, filled in a single pass. That is an **adjacency list**.' },
      ],
    },
    { t: 'viz', algo: 'gb-adj-list', caption: 'One list per node. An undirected edge is written into both lists.', ask: [{ at: 'edge', nth: 2, q: 'gb-q-list-ask' }] },
    {
      t: 'idea',
      md: 'Store a graph as an **adjacency list**: for each node, the list of its neighbours. It costs **O(V + E)** memory and lets a search walk a node\'s neighbours directly.',
      points: ['Undirected edge: add it to both lists', 'Directed edge: only to the tail\'s list', 'Use a matrix only when V is small (a few thousand at most)'],
    },
    {
      t: 'steps',
      title: 'By hand: the roads A–B, A–C, B–D, C–D, D–E',
      items: [
        { title: 'Before reading', md: 'Five towns, so five empty lists.' },
        { title: 'A–B', md: 'Write B in A\'s list and A in B\'s list. The road works both ways, so it is written twice.' },
        { title: 'A–C', md: 'A\'s list becomes B, C. C\'s list becomes A.' },
        { title: 'B–D, C–D, D–E', md: 'D\'s list grows to B, C, E.' },
        { title: 'Ask a question', md: '"Where can I go from D?" Open one list: B, C, E. No other town was looked at.' },
        { title: 'Count the memory', md: 'Five roads, ten entries: two per road.' },
      ],
    },
    { t: 'code', title: 'Building adjacency lists', code: codeOf(gbAdjList) },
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
      t: 'world',
      items: [
        { place: 'Phone contacts', md: 'Every phone holds only its owner\'s contacts. That is an adjacency list spread over people.' },
        { place: 'Flight fares', md: 'Among 200 airports, a 200 × 200 fare table is small, and any fare is one look away. That is a matrix.' },
        { place: 'Web crawlers', md: 'For every page they store the pages it links to: one list per page.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'A city map in memory',
          ask: '1,000,000 junctions, about 4 roads at each. How much memory do a table and lists need?',
          work: [
            'The table has 1,000,000 × 1,000,000 cells. With 1 byte each, that is a million megabytes.',
            'The lists hold 4 numbers of 4 bytes for each junction: 16 bytes.',
            '16 bytes × 1,000,000 junctions.',
          ],
          answer: 'about 16 MB for the lists; the table fits in no ordinary computer',
        },
        {
          title: 'Flights between 200 airports',
          ask: 'You ask thousands of times whether there is a direct flight from X to Y. Which storage?',
          work: [
            'The table has 200 × 200 = 40,000 cells, which is tiny.',
            'Each question is then a single look.',
            'With lists, each question walks along the flights of X, and there may be over a hundred.',
          ],
          answer: 'the table',
        },
      ],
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
      t: 'why',
      problem: 'You want to meet someone you don\'t know, through friends of friends. How **few** introductions will do?',
      first: 'Try every chain of people and keep the shortest one.',
      hurts: 'Chains branch. If each person offers just two ways on, chains of 20 people already number about a million, and many of them walk in circles.',
      idea: 'Let the news spread by itself. Friends hear on day 1, their friends on day 2. **The day somebody first hears it is their distance**, and nobody needs to hear it twice.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Distance', md: 'Here, the fewest edges from the start. Lengths of roads do not count yet.' },
        { term: 'Ring (or level)', md: 'All the nodes at the same distance: ring 1 is your friends, ring 2 is their friends.' },
        { term: 'Queue', md: 'A waiting line. Whoever came first is served first.' },
        { term: 'Visited', md: 'A mark on a node that has been found, so that it is not found again.' },
      ],
    },
    { t: 'viz', algo: 'gb-rumour', caption: 'News starts with Asha. Watch the days: everyone told today was told by someone who heard it yesterday, and repeated news is ignored.' },
    {
      t: 'think',
      items: [
        { ask: 'When do I know somebody\'s distance for certain?', md: 'On the day they first hear the news. Any other way to them would have told them earlier.' },
        { ask: 'Who must speak first?', md: 'Those who heard it yesterday, before those who hear it today. If somebody jumped the line, a longer way could arrive first.' },
        { ask: 'What keeps people in the order they came?', md: 'A waiting line: join at the back, leave from the front. In a program that is a **queue**.' },
        { ask: 'What goes wrong now?', md: 'Two friends keep telling each other for ever. So put a mark on everyone the moment they hear it, and never tell a marked person again.' },
        { ask: 'So what is the method?', md: 'Take the front of the queue, tell its unmarked neighbours, mark them, and let them join the back. That is **breadth-first search**.' },
      ],
    },
    { t: 'viz', algo: 'gb-bfs', caption: 'Badges show each node\'s distance from A. The queue keeps the waves in order.', ask: [{ at: 'pop', nth: 4, q: 'gb-q-bfs-ask' }] },
    {
      t: 'idea',
      md: 'BFS takes nodes from a **queue** in the order they were found, so it reaches every node by the **fewest edges** possible.',
      points: ['Set the distance and mark the node when you push it', 'Each node is pushed once; each list is scanned once: O(V + E)', 'Only for unweighted graphs (or all weights equal)'],
    },
    {
      t: 'steps',
      title: 'By hand, on the graph above',
      items: [
        { title: 'Start at A', md: 'A gets 0 and stands in the queue: [A].' },
        { title: 'Take A', md: 'B and C are new, so both get 1. The queue is [B, C]. Ring 1 is waiting.' },
        { title: 'Take B', md: 'A is marked, skip it. D is new and gets 2. The queue is [C, D].' },
        { title: 'Take C', md: 'D already has 2, so leave it. E is new and gets 2. The queue is [D, E].' },
        { title: 'Take D, then E', md: 'D finds F and gives it 3. E sees F marked already.' },
        { title: 'Take F, then G', md: 'G gets 4. The queue is empty, so every distance is known and is the smallest possible.' },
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
      t: 'world',
      items: [
        { place: 'People you may know', md: 'Accounts two steps away are friends of your friends: ring 2.' },
        { place: 'Metro planner', md: '"Fewest stops" counts edges, so rings from your station give the answer.' },
        { place: 'Puzzles', md: 'Each position of a sliding puzzle is a node and each move is an edge. Rings give the fewest moves.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'A knight on a chessboard',
          ask: 'What is the fewest number of moves from the corner a1 to d4?',
          work: [
            'The squares are dots. Two are joined if a knight can jump between them.',
            'Ring 1 from a1 is b3 and c2.',
            'From b3 the knight can jump to d4, so d4 is in ring 2.',
          ],
          answer: '2 moves',
        },
        {
          title: 'One letter at a time',
          ask: 'Change CAT into DOG, one letter per step, with only these words allowed: CAT, COT, DOT, COG, DOG. How many steps?',
          work: [
            'Words are dots. A line joins two words that differ in one letter.',
            'Ring 1 is COT. Ring 2 is DOT and COG.',
            'Both are one letter away from DOG, so it is in ring 3.',
          ],
          answer: '3 steps, and there are two shortest ways',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'warn',
      title: 'When not to use it',
      md: `When steps cost different amounts. Three short roads can beat one long highway, and BFS counts only how many roads. That needs Dijkstra, in the shortest paths chapter.`,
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
      t: 'why',
      problem: 'You must check every room of a large old building, alone, with only a piece of chalk.',
      first: 'Explore in rings, as BFS does: look into every near room before any far one.',
      hurts: 'One person cannot be in many places. After room 1 of this wing you would walk back for room 1 of the next, crossing the building again and again.',
      idea: 'Go in deep. Take one corridor to its end, come back to the last junction, try its next door. **You need to remember only the way back, and which rooms have chalk.**',
    },
    {
      t: 'terms',
      items: [
        { term: 'Dead end', md: 'A node whose neighbours have all been visited. Time to step back.' },
        { term: 'Backtrack', md: 'Return to the node you came from and try its next neighbour.' },
        { term: 'Stack', md: 'A pile. The last thing put on is the first taken off, like the way back out of a building.' },
        { term: 'Recursion', md: 'A function that calls itself. The caller waits until the inner call is done.' },
      ],
    },
    { t: 'viz', algo: 'gb-thread', caption: 'Watch the thread. It grows while you go on, and shrinks when you step back.' },
    {
      t: 'think',
      items: [
        { ask: 'In rings, what do I have to remember?', md: 'Every room that is seen and not yet explored. In a large building that is a long list, and I run back and forth between far places.' },
        { ask: 'What if I simply walk on?', md: 'Then I only carry the way back. The next room is always next door.' },
        { ask: 'What do I do at a dead end?', md: 'Go back one room and look for another door there. The room I left **last** is the first one I come back to.' },
        { ask: 'What remembers "last in, first out"?', md: 'A stack. And function calls already are one: while `dfs(B)` runs, `dfs(A)` waits for it.' },
        { ask: 'So what is the method?', md: 'Mark the room, call yourself for each unmarked neighbour, and return when there is none. That is **depth-first search**.' },
      ],
    },
    { t: 'viz', algo: 'gb-dfs', caption: 'The call stack is the thread. Badges show when each node was entered and left.', ask: [{ at: 'leave', nth: 1, q: 'gb-q-dfs-ask' }] },
    {
      t: 'idea',
      md: 'DFS goes **as deep as possible** before backing up. The call stack (or your own stack) remembers the way back.',
      points: ['Visit u, then for each unvisited neighbour, DFS into it', 'O(V + E), like BFS, but no shortest distances', 'Its stack holds the current path, which is what cycle checks need'],
    },
    {
      t: 'steps',
      title: 'By hand, on the graph above',
      items: [
        { title: 'Enter A', md: 'Mark it. Its neighbours are B and C. Go into B at once and leave C for later.' },
        { title: 'Enter B, then D', md: 'D has only B behind it, which is marked. Dead end: leave D and return to B.' },
        { title: 'B\'s next door is E', md: 'Enter E, then F, then C. We reached C from the far side, not from A.' },
        { title: 'C is stuck', md: 'A and F are both marked. Leave C, then F, then E, then B, in that order.' },
        { title: 'Back in A', md: 'The next neighbour was C, but it has chalk now. Nothing is left, so the search ends: A B D E F C.' },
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
    { t: 'viz', algo: 'gb-ring-vs-dive', caption: 'One graph, two searches. BFS numbers the nodes ring by ring; DFS runs down one branch first.' },
    {
      t: 'md',
      md: `## BFS or DFS?

| You need | Use | Because |
|---|---|---|
| fewest steps, nearest | BFS | it goes in rings |
| is there any path at all | either | both reach everything |
| loops, dependencies | DFS | the stack *is* the current path |
| try a choice, then undo it | DFS | backing up is built in |
| a very long, thin graph | BFS or your own stack | recursion may overflow |`,
    },
    {
      t: 'world',
      items: [
        { place: 'Folder size', md: 'To add up a folder, go into each folder inside it first, then come back with the total.' },
        { place: 'Solving a Sudoku', md: 'Fill one cell and follow it as far as it goes. If it fails, step back and try the next digit.' },
        { place: 'Installing a program', md: 'Install what it needs first, and what *that* needs, before the program itself.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'How big is this folder?',
          ask: 'Photos holds 100 MB of its own and a folder Trip with files of 300 MB and 200 MB. In which order are the sizes known?',
          work: [
            'Photos cannot answer before Trip does, so go into Trip.',
            'Trip adds 300 + 200 = 500 and gives it back.',
            'Photos adds its own 100.',
          ],
          answer: 'Trip 500 MB first, then Photos 600 MB: an answer comes on the way back',
        },
        {
          title: 'Order of the visit',
          ask: 'Edges A–B, A–C, B–D, C–D. DFS from A takes neighbours in alphabetical order. Which order?',
          work: [
            'A goes into B, its first neighbour.',
            'B\'s unmarked neighbour is D, and D\'s is C.',
            'C has only marked neighbours, so everything returns.',
          ],
          answer: 'A B D C, although C is right beside A',
        },
      ],
    },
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
      t: 'why',
      problem: 'Heavy rain has washed away some roads between 1,000 villages. How many separate relief teams are needed, if a team can reach only the villages joined by road?',
      first: 'For every pair of villages, search for a route between them.',
      hurts: 'There are about 500,000 pairs, and one search each. Most of them discover the same thing again and again.',
      idea: 'One search from a village already finds **its whole group**. Give them all one colour. Only a village with no colour can start a new group.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Reachable', md: 'You can get there by following edges.' },
        { term: 'Connected component', md: 'A group in which everyone can reach everyone, and nobody outside can be reached.' },
        { term: 'Label', md: 'The colour or number written on each node to name its group.' },
      ],
    },
    { t: 'viz', algo: 'gb-generators', caption: 'Before each new generator, ask why this village needs one.' },
    {
      t: 'think',
      items: [
        { ask: 'What is the smallest question here?', md: 'Which villages belong together with Ava? One search from Ava answers it.' },
        { ask: 'What did that search tell me that I did not ask for?', md: 'The whole group. Everyone it reached can also reach each other, so not one of those pairs needs a search of its own.' },
        { ask: 'How do I keep that?', md: 'Write the number of the group on each village the search touches.' },
        { ask: 'Who still needs a search?', md: 'Only a village without a number. No search so far has reached it, so it must be a new group.' },
        { ask: 'So what is the method?', md: 'Walk through the list once, and start a search at every village without a number. The number of searches is the number of **connected components**.' },
      ],
    },
    { t: 'viz', algo: 'gb-components', caption: 'Each unlabelled node starts a new search, and its search paints one whole component.', ask: [{ at: 'start', nth: 3, q: 'gb-q-comp-ask' }] },
    {
      t: 'idea',
      md: 'Loop over every node; each node **not yet labelled** starts a new search, and everything it reaches gets the same label.',
      points: ['The number of searches started is the number of components', 'Still O(V + E) in total: each node is searched once', 'After labelling, "are u and v connected?" is one comparison'],
    },
    {
      t: 'steps',
      title: 'By hand: A–B, B–C, D–E, F alone, G–H, G–I',
      items: [
        { title: 'A has no label', md: 'New group 1. Search from A: it reaches B and C. All three get 1.' },
        { title: 'B and C', md: 'They already have labels, so nothing starts here.' },
        { title: 'D has no label', md: 'New group 2, which reaches E.' },
        { title: 'F has no label', md: 'New group 3. It reaches nobody, and a lone node is a group too.' },
        { title: 'G has no label', md: 'New group 4, with H and I. No node is left, so there are 4 groups and 4 teams.' },
      ],
    },
    { t: 'code', title: 'Labelling components with BFS', code: codeOf(gbComponents) },
    {
      t: 'world',
      items: [
        { place: 'Photo tools', md: 'Touching pixels of the same colour form one component. That is what a "magic wand" selects.' },
        { place: 'Broken networks', md: 'After a cable is cut, each component is a set of machines that can still talk to each other.' },
        { place: 'Duplicate accounts', md: 'Join accounts that share a phone number. Each component is probably one person.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'One person, many accounts',
          ask: 'Account 1 has mail p and phone 7. Account 2 has phone 7 and mail q. Account 3 has mail q. Account 4 has mail z. How many people?',
          work: [
            '1 and 2 share a phone, so draw a line. 2 and 3 share a mail, so draw another.',
            'A search from 1 reaches 2, and through 2 also 3.',
            'Account 4 has no line at all.',
          ],
          answer: '2 people, although accounts 1 and 3 have nothing in common',
        },
        {
          title: 'Joining the islands',
          ask: '9 villages form 4 groups. How many new roads are needed so that everyone can reach everyone?',
          work: [
            'One new road joins two groups into one.',
            'So each road lowers the number of groups by 1 at most.',
            'From 4 groups to 1 is three steps.',
          ],
          answer: '3 roads',
        },
      ],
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
