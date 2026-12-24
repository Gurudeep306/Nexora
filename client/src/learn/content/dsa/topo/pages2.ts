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
      t: 'why',
      problem: 'A new syllabus has 80 courses. The office needs to know: does it work, and if so, how many semesters does it take?',
      first: 'Run Kahn\'s algorithm. It says "impossible", or it gives an order.',
      hurts: '"Impossible" does not say **which** rules to fix. And an order of 80 courses does not say how many can be taken side by side.',
      idea: 'The searches already know more than they tell. DFS holds the whole loop on its trail, and Kahn\'s queue holds everything that can be taken **together**.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Grey node', md: 'Entered but not finished: it is on the trail right now.' },
        { term: 'Black node', md: 'Finished. Nothing bad was found beyond it.' },
        { term: 'Round', md: 'Everything that is free at the same time. Here, one semester.' },
        { term: 'Critical path', md: 'The chain of tasks that decides the finish day.' },
      ],
    },
    { t: 'viz', algo: 'topo-house', caption: 'One row for each job, one column for each day. Look at what each bar has to wait for.' },
    {
      t: 'think',
      items: [
        { ask: '"Impossible" is no help. What would help?', md: 'To see the loop itself, so that somebody can take out one rule.' },
        { ask: 'Where is the loop while DFS runs?', md: 'On the trail. The arrow leads back to a course my finger is still on, and the loop is the trail from there to here.' },
        { ask: 'Why not look at every course I have met?', md: 'A course that is finished led nowhere bad. Meeting it again is harmless.' },
        { ask: 'And if there is no loop, how long does it take?', md: 'Everything that is free now can be done in the same semester. What becomes free by that waits for the next one.' },
        { ask: 'So what are the methods?', md: 'Keep the **trail on a stack** to print a loop. Run Kahn **in rounds** to count semesters: the rounds are as many as the longest chain.' },
      ],
    },
    { t: 'viz', algo: 'topo-cycle-report', caption: 'Grey nodes are on the current path. An arrow into a grey node closes a cycle, and the stack spells it out.', ask: [{ at: 'enter', nth: 6, q: 'topo-q-cycle-report-ask' }] },
    {
      t: 'idea',
      md: 'To **report** a cycle, run DFS with three colours and keep the current path on a stack. When an arrow u → v reaches a grey v, the cycle is the stack from v up to u, plus that arrow.',
      points: ['White: not seen; grey: on the path; black: finished', 'An arrow to a black node is never a cycle', 'No grey hit at all: the graph is a DAG'],
    },
    {
      t: 'steps',
      title: 'By hand, on the graph above',
      items: [
        { title: 'Walk from A', md: 'A, B, C, E, F, D. All six are grey, because none has finished.' },
        { title: 'D points to C', md: 'C is grey, so it is still on the trail. That is a loop.' },
        { title: 'Cut the trail at C', md: 'Drop A and B. What is left is C, E, F, D.' },
        { title: 'Close it', md: 'Add the last arrow: C → E → F → D → C. Removing any one of these four rules breaks the loop.' },
      ],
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
    {
      t: 'world',
      items: [
        { place: 'Project planning', md: 'The critical path shows which delay moves the whole deadline, and which does not.' },
        { place: 'Databases', md: 'When transactions wait for each other in a loop, the database finds the loop and cancels one of them.' },
        { place: 'Import errors', md: 'A "circular import" message in Python means that modules need each other in a loop.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Which delay hurts?',
          ask: 'Ground work 2 days, then walls 3, then roof 2. The garden (1 day) waits only for the ground work. What if the garden is 2 days late? And the walls?',
          work: [
            'The long chain is 2 + 3 + 2 = 7 days. The garden is ready on day 3.',
            'The garden 2 days late: day 5, still before day 7.',
            'The walls 2 days late: the roof moves too.',
          ],
          answer: 'the garden changes nothing; the walls move the end from day 7 to day 9',
        },
        {
          title: 'Counting semesters',
          ask: 'A → C, B → C, C → D, B → E. All courses are offered each semester. How many semesters?',
          work: [
            'Free at the start: A and B. Semester 1.',
            'That frees C and E. Semester 2.',
            'C frees D. Semester 3.',
          ],
          answer: '3, the length of the chain A → C → D',
        },
      ],
    },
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
      t: 'why',
      problem: 'A project has 100 tasks and plenty of workers. What is the earliest day it can end?',
      first: 'Follow every chain of tasks from start to end, and take the longest.',
      hurts: 'Chains branch and join. Thirty places with two ways on already give about a billion chains.',
      idea: 'Ask each task one small question: **what is the longest chain that ends at me?** The answer comes from the tasks just before it. In topological order they are always answered first.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Longest path', md: 'The path with the most arrows, or the largest total of weights.' },
        { term: 'Predecessor', md: 'A node with an arrow into this one.' },
        { term: 'Relax', md: 'Offer a node a better value along an arrow. It keeps the better of the two.' },
      ],
    },
    { t: 'viz', algo: 'topo-ski', caption: 'Every slope goes down, so nobody can ski in a circle. Read each badge as "the best way to arrive here".' },
    {
      t: 'think',
      items: [
        { ask: 'What do all the ways to one place have in common?', md: 'Each ends with one last arrow, and that arrow comes from some place just before.' },
        { ask: 'If I knew the best way to each of those places, what would be left?', md: 'Almost nothing: add the last arrow to each, and take the largest.' },
        { ask: 'So which question should I ask at every place?', md: '"What is the longest chain that ends **here**?" One number per place is enough. The way itself I can forget.' },
        { ask: 'When may I ask it?', md: 'When all the places before it have answered. A topological order promises exactly that.' },
        { ask: 'So what is the method?', md: 'One walk along the topological order, each node taking the best of the nodes before it. That is **dynamic programming on a DAG**.' },
      ],
    },
    { t: 'viz', algo: 'topo-longest', caption: 'Each node offers "my length + 1" along its arrows. In topological order every offer has arrived before a node is used.', ask: [{ at: 'visit', nth: 4, q: 'topo-q-long-ask' }] },
    {
      t: 'idea',
      md: '**DP on a DAG**: put the nodes in topological order. Each node\'s answer is built from the answers of the nodes pointing into it, which are already final.',
      points: ['Longest path: len[v] = max(len[u] + 1)', 'Count paths: ways[v] = sum of ways[u]', 'Shortest path, negative weights allowed: dist[v] = min(dist[u] + w)'],
    },
    {
      t: 'steps',
      title: 'By hand: line the nodes up as A B D C E F',
      items: [
        { title: 'A', md: 'Nothing comes before it: 0. It offers 1 to B and to D.' },
        { title: 'B is 1', md: 'It offers 2 to C and to F.' },
        { title: 'D is 1', md: 'It offers 2 to C, which already has 2, and 2 to E.' },
        { title: 'C is 2', md: 'It offers 3 to E. That beats E\'s 2.' },
        { title: 'E is 3', md: 'It offers 4 to F. That beats F\'s 2.' },
        { title: 'F is 4', md: 'The longest chain has 4 arrows. Walking back gives A, B, C, E, F.' },
      ],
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
      md: `All three animations walk the nodes in the same order. Only the way of combining changes: **max** for longest, **sum** for counting, **min** for cheapest.`,
    },
    {
      t: 'world',
      items: [
        { place: 'Deadlines', md: 'The longest chain of tasks is the shortest time in which a project can finish.' },
        { place: 'Processors', md: 'The slowest chain of gates in a chip limits how fast its clock can tick.' },
        { place: 'Version history', md: 'Commits form a DAG, and tools walk it in order to draw the log.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'A staircase of boxes',
          ask: 'Boxes of width 5, 3, 8, 4, 2 stand in a row. Pick as many as you can from left to right, each smaller than the one before.',
          work: [
            'Draw an arrow from each box to every smaller one on its right. There is no loop.',
            'Longest chain ending at 5: 1. At 3: 2. At 8: 1. At 4: 2.',
            'At 2: one more than the best before it, 2 + 1.',
          ],
          answer: '3 boxes: 5, 3, 2',
        },
        {
          title: 'Why the largest step is a bad guide',
          ask: 'From S: to A for 5, to B for 1. From A to T for 1, from B to T for 9. Longest way from S to T?',
          work: [
            'Taking the largest step first gives 5 + 1 = 6.',
            'Ask T instead: by A it is 5 + 1 = 6, by B it is 1 + 9 = 10.',
          ],
          answer: '10, by B',
        },
      ],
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
