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
      t: 'md',
      md: `## First come, first served goes wrong

Ravi can cook or clean. Meena can only cook. Ravi chooses first and takes cooking. Now Meena has nothing, and cleaning is left undone.

A perfect plan existed. It was spoiled by one early choice. We could try every assignment, but with 20 people that is an astronomical number.`,
    },
    {
      t: 'md',
      md: `## Ask politely

Meena goes to Ravi: *"Could you do something else?"* Ravi moves to cleaning, Meena takes cooking, and now both have work. Nobody lost a job, and there is **one more pair** than before.

If Ravi's other job were taken as well, Ravi would ask its holder in the same way. The request travels along a chain until somebody finds a free job. If every chain ends in "no", then no plan can do better.`,
    },
    { t: 'viz', algo: 'ag-kuhn', caption: 'Solid pairs are matched; faded ones are not used. A busy job is still possible if its holder can move, asked the same way.', ask: [{ at: 'busy', nth: 1, q: 'ag-q-kuhn-ask' }] },
    {
      t: 'idea',
      md: 'An **augmenting path** starts at a free person, alternates unused and used pairs, and ends at a free job. Flipping it adds one pair. **No augmenting path means the matching is maximum.**',
      points: ['Kuhn: one DFS per person, O(n · m)', 'A job seen once per try is never tried again in that try', 'Hopcroft–Karp: many paths per round, O(m √n)'],
    },
    {
      t: 'steps',
      title: 'What one round does',
      items: [
        { title: 'Pick a person with no job', md: 'Look at the jobs they can do, one by one.' },
        { title: 'The job is free', md: 'Take it. The round has succeeded.' },
        { title: 'The job is taken', md: 'Ask its holder to move, by running these same steps for the holder.' },
        { title: 'Avoid going in circles', md: 'Mark each job once it has been asked about in this round, and do not ask again.' },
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
      t: 'md',
      md: `## What flows in real life

Water in pipes, cars on roads, data through cables, goods through warehouses. Three facts are common to all of them:

- Every link has a **limit**.
- At a junction, what comes in must go out. Nothing is stored there.
- We care about the total that gets from the source to the end.

One thin pipe can hold up the whole city, and adding capacity elsewhere does not help. Finding that limit is what this lesson is about.`,
    },
    {
      t: 'md',
      md: `## Greedy, and the regret

Find a route with room, and send as much as fits. Repeat until no route has room. It sounds right, but an early route may use a middle pipe that two better routes needed.

So allow regret. If 5 units go from A to B, then "sending 5 from B to A" just means **cancelling them** and letting that water take another way. Add this backward option to every used pipe. Now no early choice can trap us.`,
    },
    { t: 'viz', algo: 'ag-augment', caption: 'Each pipe shows flow/capacity. The second route goes back against the first one\'s flow on A→B, which re-routes it.', ask: [{ at: 'search', nth: 2, q: 'ag-q-aug-ask' }] },
    {
      t: 'idea',
      md: 'The **residual graph** has a move u→v with room cap − flow, and a back move v→u with room flow. **Augment along any S→T route in it until none exists.**',
      points: ['Push the route\'s smallest room', 'Back moves undo earlier choices', 'Whole-number capacities give a whole-number answer'],
    },
    {
      t: 'md',
      md: `## Pick the route well

Any route works, but a bad choice can take a number of rounds that grows with the capacities. **Edmonds–Karp** always takes the shortest route (BFS), which needs O(n · m) rounds whatever the numbers.`,
    },
    { t: 'viz', algo: 'ag-edmonds-karp', caption: 'BFS finds the route with the fewest pipes. Each push fills at least one of its pipes.', ask: [{ at: 'push', nth: 3, q: 'ag-q-ek-ask' }] },
    { t: 'code', title: 'Edmonds–Karp', code: codeOf(agEdmondsKarp) },
    {
      t: 'md',
      md: `## Dinic: a layer at a time

Label every node with its BFS level. Push routes that step exactly one level forward until they are all blocked, then build the levels again. Each round the distance to T grows, so at most n rounds.`,
    },
    { t: 'viz', algo: 'ag-dinic', caption: 'Each node shows its level. Faded pipes do not step one level forward and wait for a later round.', ask: [{ at: 'push', nth: 3, q: 'ag-q-dinic-ask' }] },
    { t: 'code', title: 'Dinic', code: codeOf(agDinic) },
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
      t: 'md',
      md: `## Look for the bottleneck

Draw a line across the map with S on one side and T on the other. Every drop must cross the line somewhere. So the total flow can never be more than **the capacity of the pipes crossing that line**.

This holds for *every* line you can draw. The tightest line gives the strictest limit. The surprise is that this limit can always be reached: the best flow exactly fills the tightest line.`,
    },
    { t: 'viz', algo: 'ag-min-cut', caption: 'Bright nodes are what S still reaches through pipes with room. The pipes leaving that side are full, and they are the cut.', ask: [{ at: 'reach', nth: 4, q: 'ag-q-cut-ask' }] },
    {
      t: 'idea',
      md: '**Max flow = min cut.** Every unit of flow crosses every cut, so flow ≤ cut. When no route is left, the side S reaches has only full pipes leaving it, so the two are equal.',
      points: ['Side = nodes reachable in the residual graph', 'Cut pipes go from that side to the other', 'Count the capacities of pipes leaving it, not entering'],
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
