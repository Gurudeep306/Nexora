import type { Page } from '../../../types'
import { codeOf } from '../graph-basics/kit'
import { agCover, agKuhn } from './algorithms2'
import { agDinic, agEdmondsKarp, agMinCut } from './algorithms3'

export const matching: Page = {
  id: 'matching',
  title: 'Bipartite matching',
  summary: 'People on one side, jobs on the other, each person can do some jobs. Kuhn\'s augmenting paths give as many pairs as possible.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: 'Four friends, four tasks, and each friend can do only some of them. How many tasks can be covered, one per person? Greedy can paint you into a corner; **asking someone to move over** gets you out.',
    },
    {
      t: 'why',
      problem: 'Ravi can cook or clean. Meena can only cook. Give each of them a different task.',
      first: 'First come, first served. Ravi arrives first and takes cooking.',
      hurts: 'Meena is left with nothing and cleaning stays undone, though a perfect plan existed. Trying every plan is no way out: 20 people and 20 tasks have about 2 × 10¹⁸.',
      idea: 'Let Meena **ask**: "Ravi, could you do something else?" Ravi moves to cleaning, Meena cooks, and there is one more pair than before.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Matching', md: 'A set of pairs in which nobody and nothing is used twice.' },
        { term: 'Maximum matching', md: 'A matching with as many pairs as possible.' },
        { term: 'Augmenting path', md: 'A chain of requests that ends at a free task. It adds one pair.' },
        { term: 'Vertex cover', md: 'Chosen nodes that touch every edge.' },
      ],
    },
    { t: 'viz', algo: 'ag-rides', caption: 'Ben has only one choice. Watch how the question travels from child to child.' },
    {
      t: 'think',
      items: [
        { ask: 'Why is "first come, first served" bad?', md: 'Ravi may take the only job that Meena can do, although another one would have been fine for Ravi.' },
        { ask: 'Do I have to start again then?', md: 'No. Everything can stay, except for one question: "Could you do something else?"' },
        { ask: 'And if that job is taken, too?', md: 'Then the question goes on, to the person who has it. A chain appears: wants, has, wants, has, and at the end something free.' },
        { ask: 'What does the chain change?', md: 'Everyone on it moves on by one, and there is one pair more. Nobody loses a job.' },
        { ask: 'When is it the most possible?', md: 'When no such chain exists any more. That is **Kuhn\'s algorithm**: for each person, look for a chain that ends at something free.' },
      ],
    },
    { t: 'viz', algo: 'ag-kuhn', caption: 'Solid pairs are matched; faded ones are not used. A busy job is still possible if its holder can move, asked the same way.', ask: [{ at: 'busy', nth: 1, q: 'ag-q-kuhn-ask' }] },
    {
      t: 'idea',
      md: 'An **augmenting path** starts at a free person, alternates unused and used pairs, and ends at a free job. Flipping it adds one pair. **No augmenting path means the matching is maximum.**',
      points: ['Kuhn: one DFS per person, O(n · m)', 'A job seen once per try is never tried again in that try', 'Hopcroft–Karp: many paths per round, O(m √n)'],
    },
    {
      t: 'steps',
      title: 'By hand: A does 1 or 2, B only 1, C does 2 or 3, D does 3 or 4',
      items: [
        { title: 'A', md: 'Task 1 is free. Take it.' },
        { title: 'B', md: 'Task 1 is taken by A. Ask A to move: task 2 is free, so A moves and B gets 1.' },
        { title: 'C', md: 'Task 2 belongs to A. A could go only to 1, held by B, who cannot move. So the answer is no, and C tries 3, which is free.' },
        { title: 'D', md: 'Task 3 belongs to C, and nobody along that chain can move. Task 4 is free. Take it.' },
        { title: 'Result', md: 'A–2, B–1, C–3, D–4. Everyone has a task.' },
      ],
    },
    { t: 'code', title: 'Kuhn\'s algorithm', code: codeOf(agKuhn) },
    {
      t: 'md',
      md: `## Guards for every pair

A **vertex cover** picks people and jobs so every pair touches one of them. Each matched pair needs its own guard, so a cover is never smaller than the matching. König proved the two are always equal in a bipartite graph.`,
    },
    { t: 'viz', algo: 'ag-cover', caption: 'Start at the people left without a job, walk free pairs to jobs and matched pairs back. Guards: people not reached and jobs reached.', ask: [{ at: 'reach', nth: 2, q: 'ag-q-cover-ask' }] },
    { t: 'code', title: 'A smallest cover from a maximum matching', code: codeOf(agCover) },
    {
      t: 'world',
      items: [
        { place: 'Cabs and riders', md: 'An edge means the driver is near enough. A matching gives each rider a different car.' },
        { place: 'Projects and students', md: 'Each student lists the projects they can do, and each project takes one student.' },
        { place: 'Kidney exchange', md: 'Donors and patients who do not fit each other are paired across families. That uses matching in general graphs.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Three lectures, three rooms',
          ask: 'Maths fits rooms 1 and 2. Art fits only room 1. Music fits rooms 2 and 3. Maths has been given room 1. Can all three take place?',
          work: [
            'Art wants room 1, and asks Maths to change.',
            'Maths can take room 2, which is free.',
            'Music then takes room 3.',
          ],
          answer: 'yes: Maths 2, Art 1, Music 3',
        },
        {
          title: 'Why four cannot work',
          ask: 'Five people. Four of them can do only the jobs A, B and C. The fifth can do D. How many jobs can be done at most?',
          work: [
            'The four share three jobs, so one of them always goes away empty.',
            'At most 3 of those 4 work, and also the fifth.',
            'No clever swapping can change that.',
          ],
          answer: '4 of the 5 people get a job',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'interview',
      title: 'Spot it',
      md: 'Two kinds of things and "each one used at most once": matching. Grid cells coloured like a chessboard are two kinds too, so dominoes on a board are a matching.',
    },
    { t: 'check', title: 'Check yourself', ids: ['ag-q-m-greedy', 'ag-q-m-aug', 'ag-q-m-konig', 'ag-q-m-indep', 'ag-q-m-board'] },
    {
      t: 'deeper',
      title: 'Berge\'s theorem, König\'s proof, and the faster method',
      blocks: [
        {
          t: 'md',
          md: `**Berge (1957).** A matching M is maximum exactly when there is no augmenting path. If a bigger matching M′ exists, the pairs in exactly one of M and M′ form paths and loops that alternate; one of those paths has more M′ pairs than M pairs, and that path is augmenting for M.

**König's cover.** Let Z be everything reached from free people by alternating paths. A pair from a reached person goes to a reached job (we would have walked it), so (people not reached) ∪ (jobs reached) touches every pair. Every reached job is matched, else an augmenting path exists; every unreached person is matched, since free people are all reached. Each matched pair has exactly one end in the cover, so its size equals the matching.

**Independent set.** The things not in a smallest cover share no pair: a largest independent set has n − (matching size) members.

**Hopcroft–Karp** finds a maximal set of shortest augmenting paths per BFS round; only O(√n) rounds are needed.`,
        },
      ],
    },
  ],
}

export const maxFlow: Page = {
  id: 'max-flow',
  title: 'Maximum flow',
  summary: 'Pipes with capacities carry water from S to T. Push along any route with room, allow undoing earlier pushes, and stop when no route is left.',
  minutes: 14,
  blocks: [
    {
      t: 'md',
      md: 'Water leaves tank S and must reach tank T through pipes, each carrying at most its capacity per second. How much arrives per second at most? Pushing along routes greedily can get stuck too early, unless a push may be **undone**.',
    },
    {
      t: 'why',
      problem: 'A city takes water from one lake through a web of pipes, each with its own limit. How much can reach the city every second?',
      first: 'Find a route with room and send as much as fits. Repeat until no route has room.',
      hurts: 'An early route may take a middle pipe that two better routes needed. You stop too soon, and nothing tells you so.',
      idea: 'Allow **regret**. If 5 units run from A to B, then "sending 5 from B to A" just cancels them, and that water takes another way.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Capacity', md: 'The most that a pipe can carry.' },
        { term: 'Flow', md: 'What it carries now. At every junction, what comes in goes out.' },
        { term: 'Source and sink', md: 'Where the flow begins (S) and where it ends (T).' },
        { term: 'Residual graph', md: 'The moves still possible: spare room forwards, and undoing backwards.' },
      ],
    },
    { t: 'viz', algo: 'ag-water-pipes', caption: 'The first route is a mistake. Look at how it is mended without starting again.' },
    {
      t: 'think',
      items: [
        { ask: 'What is the simplest thing to try?', md: 'Find a route with room, send what fits, and repeat.' },
        { ask: 'Why can that stop too early?', md: 'An early route may use up a pipe that a better plan needs for something else.' },
        { ask: 'Must I guess the right routes, then?', md: 'No. Let a later route **take back** what an earlier one did. If 5 run from A to B, then 5 "from B to A" just means: do not send them there.' },
        { ask: 'How do I write that down?', md: 'For each pipe, two numbers: how much more it can take, and how much can be taken back. Both count as roads for the next search.' },
        { ask: 'So what is the method?', md: 'Search for a route over both kinds of roads until there is none. That is **Ford–Fulkerson**. With BFS as the search it is called Edmonds–Karp.' },
      ],
    },
    { t: 'viz', algo: 'ag-augment', caption: 'Each pipe shows flow/capacity. The second route goes back against the first one\'s flow on A→B, which re-routes it.', ask: [{ at: 'search', nth: 2, q: 'ag-q-aug-ask' }] },
    {
      t: 'md',
      md: `## Pick the route well

Any route works, but a bad choice can take a number of rounds that grows with the capacities. **Edmonds–Karp** always takes the shortest route (BFS), which needs O(n · m) rounds whatever the numbers.`,
    },
    { t: 'viz', algo: 'ag-edmonds-karp', caption: 'BFS finds the route with the fewest pipes. Each push fills at least one of its pipes.', ask: [{ at: 'push', nth: 3, q: 'ag-q-ek-ask' }] },
    {
      t: 'idea',
      md: 'The **residual graph** has a move u→v with room cap − flow, and a back move v→u with room flow. **Augment along any S→T route in it until none exists.**',
      points: ['Push the route\'s smallest room', 'Back moves undo earlier choices', 'Whole-number capacities give a whole-number answer'],
    },
    {
      t: 'steps',
      title: 'By hand, on the network above',
      items: [
        { title: 'S, A, B, T', md: 'The narrowest pipe is A–B, with 4. Send 4. Total 4.' },
        { title: 'S, A, D, T', md: 'S–A has 10 − 4 = 6 left. Send 6. Total 10, and S–A is full.' },
        { title: 'S, C, D, T', md: 'D–T has 10 − 6 = 4 left. Send 4. Total 14, and D–T is full.' },
        { title: 'S, C, D, B, T', md: 'C–D has 9 − 4 = 5 left, and the other pipes have at least 5. Send 5. Total 19.' },
        { title: 'No route is left', md: 'S–A is full. From C, the only way on was C–D, and that is full too. The answer is 19.' },
      ],
    },
    { t: 'code', title: 'Edmonds–Karp', code: codeOf(agEdmondsKarp) },
    {
      t: 'md',
      md: `## Dinic: a layer at a time

Label every node with its BFS level. Push routes that step exactly one level forward until they are all blocked, then build the levels again. Each round the distance to T grows, so at most n rounds.`,
    },
    { t: 'viz', algo: 'ag-dinic', caption: 'Each node shows its level. Faded pipes do not step one level forward and wait for a later round.', ask: [{ at: 'push', nth: 3, q: 'ag-q-dinic-ask' }] },
    { t: 'code', title: 'Dinic', code: codeOf(agDinic) },
    {
      t: 'world',
      items: [
        { place: 'Road traffic', md: 'Lanes give the capacity. The question is how many cars an hour can leave the stadium.' },
        { place: 'Railways', md: 'T. E. Harris posed the problem in the 1950s while studying how much a rail network could carry.' },
        { place: 'Assigning work', md: 'Workers to jobs becomes flow, when S feeds the workers and the jobs drain into T.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Ways that share no road',
          ask: 'How many hikers can walk from S to T at the same time, if no path may be used by two of them? Paths: S–A, S–B, A–B, A–T, B–T.',
          work: [
            'Give each path the limit 1.',
            'The most flow is then the number of separate ways.',
            'S–A–T and S–B–T share nothing, and only two paths leave S.',
          ],
          answer: '2',
        },
        {
          title: 'Several sources',
          ask: 'Two lakes and three towns. Flow has one start and one end. What do you do?',
          work: [
            'Add a new start S, with a pipe to each lake. Its limit is what the lake can give.',
            'Add a new end T, with a pipe from each town. Its limit is what the town needs.',
            'Then ask for the most flow from S to T.',
          ],
          answer: 'one extra dot on each side, and the usual algorithm',
        },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['ag-q-f-residual', 'ag-q-f-greedy', 'ag-q-f-ek', 'ag-q-f-dinic', 'ag-q-f-unit', 'ag-q-f-fill'] },
    {
      t: 'deeper',
      title: 'Costs, and what makes routes run out',
      blocks: [
        {
          t: 'md',
          md: `**Ford–Fulkerson with any route** takes at most F rounds for whole-number capacities, where F is the answer, because each push adds at least 1. With capacities like 10⁹ that is far too slow, and with irrational capacities it may never stop.

**Edmonds–Karp.** With shortest routes, the distance from S to every node never decreases. Each push fills a "critical" pipe, and the same pipe can be critical again only after the distance to its tail grew by 2. So each pipe is critical O(n) times: O(n · m) rounds of O(m) BFS, O(n · m²) in all.

**Dinic.** Each round is O(n · m) with the "current pipe" pointer it[u], which skips pipes already found dead. The distance to T grows every round, so O(n² · m) in all. On unit capacities it is O(m √m), and on bipartite matching O(m √n), the same as Hopcroft–Karp.

**Undirected pipes.** Give each direction the full capacity: two arcs, each the other's reverse.`,
        },
      ],
    },
  ],
}

export const minCut: Page = {
  id: 'min-cut',
  title: 'Minimum cut and flow models',
  summary: 'The largest flow equals the cheapest set of pipes to cut. Many problems become flow once you draw the right network.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: 'Which pipes should a saboteur cut so nothing reaches T, cutting as little capacity as possible? Surprisingly, it is the same number as the maximum flow, and the last search of the flow algorithm tells you which pipes.',
    },
    {
      t: 'why',
      problem: 'The pipes bring 19 units to the city, and more are needed. **Which** pipes should be made wider?',
      first: 'Widen the pipes that are full.',
      hurts: 'Many full pipes are not to blame. If the real limit is elsewhere, widening them changes nothing.',
      idea: 'Draw a line with the lake on one side and the city on the other. All water must cross it, so the pipes that cross it limit the flow. **The tightest such line is the real bottleneck.**',
    },
    {
      t: 'terms',
      items: [
        { term: 'Cut', md: 'A division of the nodes into two sides, with S on one and T on the other.' },
        { term: 'Capacity of a cut', md: 'The sum of the pipes that go from S\'s side to T\'s side.' },
        { term: 'Minimum cut', md: 'The cut with the smallest capacity.' },
      ],
    },
    { t: 'viz', algo: 'ag-blockade', caption: 'Four ways to draw the line. The smallest sum turns out to be the most water that can arrive.' },
    {
      t: 'think',
      items: [
        { ask: 'What can never be beaten?', md: 'Draw any line between lake and city. All water has to cross it. So no more can arrive than the pipes over that line can carry.' },
        { ask: 'Which line says the most?', md: 'The one with the smallest sum. The others only say something weaker.' },
        { ask: 'Can the flow really be as large as that?', md: 'Look at the moment when no route is left. Colour everything that still has a route from the lake.' },
        { ask: 'What about the pipes that leave the coloured part?', md: 'They are all **full**. Otherwise one more place would be coloured. So the flow over this line is exactly its sum.' },
        { ask: 'So what is the method?', md: 'Run max flow, search once more from S, and the full pipes that leave the reached side are the **minimum cut**.' },
      ],
    },
    { t: 'viz', algo: 'ag-min-cut', caption: 'Bright nodes are what S still reaches through pipes with room. The pipes leaving that side are full, and they are the cut.', ask: [{ at: 'reach', nth: 4, q: 'ag-q-cut-ask' }] },
    {
      t: 'idea',
      md: '**Max flow = min cut.** Every unit of flow crosses every cut, so flow ≤ cut. When no route is left, the side S reaches has only full pipes leaving it, so the two are equal.',
      points: ['Side = nodes reachable in the residual graph', 'Cut pipes go from that side to the other', 'Count the capacities of pipes leaving it, not entering'],
    },
    {
      t: 'steps',
      title: 'By hand, on the network above',
      items: [
        { title: 'The flow is finished', md: '7 units leave S and 7 arrive at T.' },
        { title: 'Walk from S wherever there is room', md: 'To A (5 left), to B (3 left), to C and to D (1 left each).' },
        { title: 'We cannot enter T', md: 'C–T carries 3 of 3, and D–T carries 4 of 4. Both are full.' },
        { title: 'Draw the line there', md: '{S, A, B, C, D} on one side and T on the other. The cut is 3 + 4 = 7.' },
        { title: 'Compare', md: 'The flow is 7 and the cut is 7. Neither can be improved, because no flow is ever larger than a cut.' },
      ],
    },
    { t: 'code', title: 'Read the cut off the residual graph', code: codeOf(agMinCut) },
    {
      t: 'md',
      md: `## Drawing the network

| Problem | Network |
|---|---|
| matching | S → people → jobs → T, all capacity 1 |
| roads disjoint | each road capacity 1 |
| towns disjoint | split town v into v_in → v_out, capacity 1 |
| worker does at most c jobs | S → worker has capacity c |
| fewest roads to cut | min cut with capacities 1 |
| best set of projects | min cut: profit to S, cost to T |`,
    },
    {
      t: 'world',
      items: [
        { place: 'Finding the bottleneck', md: 'Widening any road outside the tightest cut does not get one more car through.' },
        { place: 'Cutting out a photo', md: 'Pixels are nodes, and similar neighbours have strong links. The cheapest cut separates the object from the background.' },
        { place: 'Network safety', md: 'The fewest cables whose loss separates two offices is a minimum cut with every capacity equal to 1.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Photo: person or background?',
          ask: 'Each pixel looks a bit like the person and a bit like the background. Neighbours should usually get the same answer. How is that a cut?',
          work: [
            'S means person, T means background. Each pixel is a dot, joined to both, and stronger where it fits better.',
            'Neighbouring pixels are joined too: it costs something to separate them.',
            'The cheapest cut puts each pixel on one side.',
          ],
          answer: 'a minimum cut separates the person from the background',
        },
        {
          title: 'Which pipe to widen?',
          ask: 'Lake–A 9, A–City 4, Lake–B 3, B–City 8. You may widen one pipe by 2. Which one?',
          work: [
            'By A at most 4 arrive, by B at most 3: together 7.',
            'The narrowest line crosses A–City (4) and Lake–B (3).',
            'Only pipes on that line help.',
          ],
          answer: 'A–City or Lake–B; then 9 arrive',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'interview',
      title: 'Spot it',
      md: '"How many at most can go through", "fewest to remove to disconnect", "assign with limits": flow or cut. Draw S, T and capacities first; the code is always the same.',
    },
    { t: 'check', title: 'Check yourself', ids: ['ag-q-c-bound', 'ag-q-c-side', 'ag-q-c-split', 'ag-q-c-model', 'ag-q-c-project'] },
    {
      t: 'deeper',
      title: 'The proof, and project selection',
      blocks: [
        {
          t: 'md',
          md: `**Weak duality.** For any flow and any cut (A, B) with S in A and T in B, the flow equals what goes from A to B minus what comes back, which is at most the capacity from A to B.

**Equality.** When no augmenting route exists, let A be what S reaches in the residual graph. Every pipe from A to B is full (or its end would be reached), and every pipe from B to A carries nothing (or its back move would reach it). So the flow equals the cut's capacity, and both are optimal.

**Menger.** With capacities 1, the most edge-disjoint S–T routes equals the fewest edges whose removal separates S and T; split nodes for the node version.

**Project selection.** Projects have profits p, tools have costs c, and a project needs some tools. Join S → project (p), tool → T (c), and project → tool (∞). A finite cut picks projects on S's side together with all their tools. Best profit = (sum of all p) − min cut.`,
        },
      ],
    },
  ],
}

export const cheatsheet: Page = {
  id: 'cheatsheet',
  title: 'Cheatsheet: advanced graphs',
  summary: 'Every method of the chapter on one page: what it finds, its cost, and the one condition to remember.',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: 'Every method of the chapter, with its cost and the line people get wrong.',
    },
    {
      t: 'idea',
      md: 'Most of the chapter is **one DFS with entry times and low-links**, or **augmenting paths**. Recognise which, and the code is a template.',
      points: ['DFS + low: SCCs, bridges, cut points', 'Augmenting paths: matching, max flow, min cut', 'Degrees + a stack: Euler paths'],
    },
    {
      t: 'md',
      md: `| Question | Method | Cost |
|---|---|---|
| mutually reachable groups | Tarjan or Kosaraju | O(n + m) |
| yes/no choices, rules on pairs | 2-SAT | O(n + m) |
| road whose loss splits the map | bridges, low[v] > tin[u] | O(n + m) |
| town whose loss splits the map | cut points, low[v] ≥ tin[u] | O(n + m) |
| use every edge once | degrees, Hierholzer | O(m) |
| most pairs | Kuhn | O(n · m) |
| most flow | Dinic | O(n² · m) |
| fewest to cut | min cut | one max flow |`,
    },
    { t: 'viz', algo: 'ag-tarjan', caption: 'The DFS with disc and low that powers the first four rows of the table.' },
    {
      t: 'md',
      md: `| Bug | Fix |
|---|---|
| Kosaraju pass 2 on the original arrows | reverse every arrow |
| low[u] from a node in a closed group | only nodes still on the stack |
| bridges miss parallel roads | skip the parent edge by index |
| root marked as a cut point | root needs two DFS children |
| Euler path with unreached roads | count the roads used |
| no reverse arcs in a flow | add each arc with its reverse |
| flow total overflows | 64-bit totals |`,
    },
    {
      t: 'callout',
      kind: 'interview',
      title: 'What to say first',
      md: '"I will model this as a graph: nodes are …, edges are …. The question asks for …, which is SCCs / a matching / a max flow, so the cost is …." Naming the model first is half the answer.',
    },
    { t: 'check', title: 'Check yourself', ids: ['ag-q-pick', 'ag-q-bug', 'ag-q-cost'] },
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
        'ag-q-t-scc', 'ag-q-t-kos', 'ag-q-t-low', 'ag-q-t-cond', 'ag-q-t-sat',
        'ag-q-t-bridge', 'ag-q-t-cut', 'ag-q-t-euler', 'ag-q-t-hier', 'ag-q-t-match',
        'ag-q-t-konig', 'ag-q-t-flow', 'ag-q-t-mincut', 'ag-q-t-model', 'ag-q-t-choose',
      ],
    },
  ],
}
