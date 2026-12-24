import type { Page } from '../../../types'
import { codeOf } from '../graph-basics/kit'
import { topoCycleReport, topoSemesters } from './algorithms2'
import { topoLongest } from './algorithms3'

export const schedule: Page = {
  id: 'schedule',
  title: 'Course schedules and cycle reports',
  summary: 'Print the cycle that blocks a plan, count the semesters a plan needs, and find the critical path of a project.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: 'A university finds that Algorithms needs Data Structures, which needs Discrete Maths, which needs Algorithms. Saying "impossible" is not enough: **show them the loop** so they can fix it.',
    },
    {
      t: 'md',
      md: `## From yes or no to a useful answer

So far we could say "this plan is possible" or "it is not". People need more than that:

- **It is impossible. Which rules are fighting?** Somebody has to remove one of them.
- **It is possible. How long will it take?** Some tasks can run side by side, others cannot.

Both answers are already inside the searches you know. We only have to write down a little more while they run.`,
    },
    {
      t: 'md',
      md: `## Catching the loop in the act

Imagine following prerequisites with a finger: Algorithms needs Data Structures, needs Discrete Maths, needs … Algorithms. You are back at a course **your finger is still tracing**. The loop is precisely the part of the trail from that course to here.

A course you finished checking *earlier* is different. It led nowhere bad, so meeting it again is fine. That is why DFS needs three colours and not two.`,
    },
    { t: 'viz', algo: 'topo-cycle-report', caption: 'Grey nodes are on the current path. An arrow into a grey node closes a cycle, and the stack spells it out.', ask: [{ at: 'enter', nth: 6, q: 'topo-q-cycle-report-ask' }] },
    {
      t: 'idea',
      md: 'To **report** a cycle, run DFS with three colours and keep the current path on a stack. When an arrow u → v reaches a grey v, the cycle is the stack from v up to u, plus that arrow.',
      points: ['White: not seen; grey: on the path; black: finished', 'An arrow to a black node is never a cycle', 'No grey hit at all: the graph is a DAG'],
    },
    { t: 'code', title: 'Finding and printing a cycle', code: codeOf(topoCycleReport) },
    {
      t: 'md',
      md: `## How many semesters?

Take every free course at once. Courses freed during a semester wait for the next. The number of rounds is the fewest semesters, and it equals the number of courses on the **longest chain** of prerequisites.`,
    },
    { t: 'viz', algo: 'topo-semesters', caption: 'Each round takes the whole free set. A freed course always waits for the next round.', ask: [{ at: 'round', nth: 2, q: 'topo-q-sem-ask' }] },
    { t: 'code', title: 'Kahn in rounds', code: codeOf(topoSemesters) },
    {
      t: 'md',
      md: `## Tasks with durations

With unlimited workers, a task starts when its **slowest** requirement finishes. Walk a topological order, pushing start times later. The finish day is decided by the longest chain of durations, the **critical path**.`,
    },
    { t: 'viz', algo: 'topo-critical', caption: 'Each node shows start → finish. The critical path has no slack.', ask: [{ at: 'pop', nth: 4, q: 'topo-q-crit-ask' }] },
    { t: 'check', title: 'Check yourself', ids: ['topo-q-grey-black', 'topo-q-print-cycle', 'topo-q-sem-count', 'topo-q-crit-day', 'topo-q-arrow-way', 'topo-q-alien-rule', 'topo-q-alien-prefix'] },
    {
      t: 'deeper',
      title: 'The alien dictionary, and limits per semester',
      blocks: [
        {
          t: 'md',
          md: `**Hidden rules.** Sometimes the arrows are not given. In the *alien dictionary*, a list of words is sorted in an unknown alphabet. Each pair of neighbouring words gives one rule: at their first differing letter, the upper word's letter comes first. Letters after that tell you nothing. One trap: if a word is followed by its own prefix (\`abc\` then \`ab\`), no alphabet works.`,
        },
        { t: 'viz', algo: 'topo-alien', caption: 'Four pairs give four rules; Kahn\'s algorithm on the letters gives the alphabet.' },
        {
          t: 'md',
          md: `**At most k courses per semester.** Now the greedy "take any k free courses" fails, because which ones you take decides what opens up next. The problem is NP-hard in general (it is multiprocessor scheduling with precedence). For small n, a bitmask DP over the set of passed courses works: from each set, try every way to pick k of the free courses. See the judged problem *At most k per semester*.

**Critical path method.** Project managers compute, for each task, the earliest start (forward pass, as above) and the latest start that doesn't delay the end (backward pass in reverse order). The difference is the task's **slack**; tasks with zero slack form the critical path.`,
        },
      ],
    },
  ],
}

export const longestPath: Page = {
  id: 'longest-path',
  title: 'Longest paths and DP on a DAG',
  summary: 'In topological order every node sees its predecessors finished, so longest paths, path counts and even negative-weight shortest paths take one pass.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: 'Finding the **longest** path is one of the hardest problems on a general graph: loops let you wander forever. On a DAG it takes one pass. **The topological order hands you each node after everything that leads into it.**',
    },
    {
      t: 'md',
      md: `## What "longest" means in real work

You have 100 tasks and unlimited helpers. How many days? Adding all the durations is wrong, since helpers work side by side. What cannot be squeezed is a **chain**: A before B before C must run one after another. The longest chain decides the finish day.

So "longest path" is not a strange question. It is how project deadlines are worked out.`,
    },
    {
      t: 'md',
      md: `## Building the answer from the left

Ask one node: *what is the longest chain that ends at me?* It has to arrive through one of the arrows into me. So it is the best chain ending at one of those earlier nodes, plus one more step.

That is easy, **if those earlier nodes already know their answers**. A topological order guarantees precisely this: everything that points into you has been handled before you. One walk from left to right is enough.`,
    },
    { t: 'viz', algo: 'topo-longest', caption: 'Each node offers "my length + 1" along its arrows. In topological order every offer has arrived before a node is used.', ask: [{ at: 'visit', nth: 4, q: 'topo-q-long-ask' }] },
    {
      t: 'idea',
      md: '**DP on a DAG**: put the nodes in topological order. Each node\'s answer is built from the answers of the nodes pointing into it, which are already final.',
      points: ['Longest path: len[v] = max(len[u] + 1)', 'Count paths: ways[v] = sum of ways[u]', 'Shortest path, negative weights allowed: dist[v] = min(dist[u] + w)'],
    },
    { t: 'code', title: 'Longest path in a DAG', code: codeOf(topoLongest) },
    {
      t: 'md',
      md: `## Counting routes

Every route to v ends with one arrow u → v. So the number of routes to v is the sum of the routes to each such u. Same order, a plus instead of a max.`,
    },
    { t: 'viz', algo: 'topo-count-paths', caption: 'Each node passes its count along every arrow out.', ask: [{ at: 'visit', nth: 4, q: 'topo-q-paths-ask' }] },
    {
      t: 'md',
      md: `## Shortest paths with negative arrows

Dijkstra breaks on negative weights. In a DAG, relax each arrow once in topological order: when a node's turn comes, every route into it has been tried. O(V + E), faster than Dijkstra.`,
    },
    { t: 'viz', algo: 'topo-dag-shortest', caption: 'B→A costs −3, which undercuts the direct S→A. The order makes sure A waits for B.' },
    {
      t: 'callout',
      kind: 'insight',
      title: 'One order, many questions',
      md: `All three animations walk the nodes in the same order. Only the way of combining changes: **max** for longest, **sum** for counting, **min** for cheapest. Learn the walk once, then ask what each node should collect from the arrows that enter it.`,
    },
    { t: 'check', title: 'Check yourself', ids: ['topo-q-long-why-dag', 'topo-q-long-value', 'topo-q-paths-count', 'topo-q-neg-dijkstra', 'topo-q-dp-direction', 'topo-q-game', 'topo-q-dp-match'] },
    {
      t: 'deeper',
      title: 'Every DP is a walk over a DAG',
      blocks: [
        {
          t: 'md',
          md: `**States and arrows.** A dynamic program has states and "this state is built from those" links. Those links can never loop (or the recurrence would never finish), so they form a DAG, and filling the table in loop order is processing that DAG in topological order. Longest increasing subsequence, grid paths and knapsack are all longest or shortest paths in some DAG.

**Grids.** In *Longest climb on a grid*, the arrows go from a cell to a strictly larger neighbour. Sorting the cells by value gives a topological order for free.`,
        },
        {
          t: 'md',
          md: `**Games.** On a DAG of positions where the player who can't move loses, a position is winning exactly when some move reaches a losing position. Settle positions in **reverse** topological order: each needs the positions it can move to.

**Why longest path is hard elsewhere.** On a general graph, a longest simple path through all n nodes is a Hamiltonian path, an NP-complete problem. Negating weights and running Bellman-Ford doesn't help: a positive cycle becomes a negative one and distances run off to −∞. The DAG is what makes it easy.`,
        },
      ],
    },
  ],
}

export const cheatsheet: Page = {
  id: 'cheatsheet',
  title: 'Cheatsheet: topological sort',
  summary: 'Every pattern of the chapter on one page: when to use it, the tool, and the bugs to avoid.',
  minutes: 6,
  blocks: [
    {
      t: 'md',
      md: `| If the problem says… | Think | Cost |
|---|---|---|
| before, after, prerequisite, depends on | topological sort | O(V + E) |
| can everything be done? | Kahn: written = n? | O(V + E) |
| print the loop | DFS, three colours, path stack | O(V + E) |
| smallest order | Kahn with a min-heap | O(E log V) |
| fewest rounds / semesters | Kahn in layers | O(V + E) |`,
    },
    {
      t: 'md',
      md: `| If the problem says… | Think | Cost |
|---|---|---|
| finish time with durations | longest path by duration | O(V + E) |
| longest chain, most points | DP in topological order | O(V + E) |
| how many routes | sum DP, mod 10⁹+7 | O(V + E) |
| shortest with negative weights, no loops | relax in topological order | O(V + E) |
| order from sorted words | arrows from neighbour pairs | O(total length) |`,
    },
    {
      t: 'md',
      md: `| Bug | Fix |
|---|---|
| arrow drawn the wrong way | "a before b" is a → b |
| starting the queue with node 1 only | queue every node with count 0 |
| preorder DFS | write nodes when they finish, then reverse |
| no cycle check | compare the count written with n |
| deep recursion | Kahn, or DFS with your own stack |`,
    },
    {
      t: 'callout',
      kind: 'interview',
      title: 'What to say first',
      md: '"The rules form a directed graph. If it has a cycle, there is no answer; otherwise any topological order works. Kahn\'s algorithm gives one in O(V + E) and detects the cycle for free."',
    },
  ],
}

export const chapterTest: Page = {
  id: 'chapter-test',
  title: 'Chapter test',
  summary: 'Fifteen questions across the whole chapter. Answer without looking back, then review what you missed.',
  minutes: 18,
  blocks: [
    {
      t: 'md',
      md: 'Fifteen questions from every lesson, mixed. Work each one out on paper first; every explanation says why the tempting wrong answer is wrong.',
    },
    {
      t: 'check',
      title: 'Chapter test',
      ids: [
        'topo-q-t-orders', 'topo-q-t-kahn-queue', 'topo-q-t-cycle', 'topo-q-t-dfs', 'topo-q-t-semesters',
        'topo-q-t-critical', 'topo-q-t-longest', 'topo-q-t-paths', 'topo-q-t-shortest', 'topo-q-t-alien',
        'topo-q-t-unique', 'topo-q-t-reach', 'topo-q-t-heap', 'topo-q-t-model', 'topo-q-t-complexity',
      ],
    },
  ],
}
