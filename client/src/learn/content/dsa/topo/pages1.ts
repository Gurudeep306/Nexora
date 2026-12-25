import type { Page } from '../../../types'
import { codeOf } from '../graph-basics/kit'
import { topoKahn, topoOrderCheck } from './algorithms1'
import { topoDfs } from './algorithms2'

export const dags: Page = {
  id: 'dags',
  title: 'DAGs and topological order',
  summary: 'Arrows that never loop back, and lining tasks up so every arrow points forward.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: 'Getting dressed: socks before shoes, shirt before tie, trousers before belt. Some pairs have a rule, some don\'t. **Can you line everything up so no rule is broken?** That line is a topological order.',
    },
    {
      t: 'why',
      problem: 'Building a house has hundreds of small rules: foundation before walls, wiring before plaster. The workers need **one list** to follow.',
      first: 'Write the jobs down in any order, and swap two whenever a rule is broken.',
      hurts: 'Each swap can break another rule. With 100 jobs you may go round and round, and you cannot tell whether a good list even exists.',
      idea: 'Draw each job as a dot and each "before" as an arrow. The rules become a graph, and the question becomes: **can the dots stand in a line with every arrow pointing right?**',
    },
    {
      t: 'terms',
      items: [
        { term: 'Directed graph', md: 'A graph whose edges are arrows: u → v says u comes before v.' },
        { term: 'Cycle', md: 'Arrows that lead back to where they began. Every job on it waits for itself.' },
        { term: 'DAG', md: 'Directed acyclic graph: arrows, and no cycle.' },
        { term: 'Topological order', md: 'A line of all the nodes in which every arrow points forward.' },
      ],
    },
    { t: 'viz', algo: 'topo-dressing', caption: 'A rushed morning, and then a careful one. Every arrow has to point to the right.' },
    {
      t: 'think',
      items: [
        { ask: 'What does a rule really say?', md: '"Socks before shoes" says nothing about the shirt. It fixes the order of **two** things only.' },
        { ask: 'So is there one right answer?', md: 'Usually many. Shirt, socks, shoes and socks, shirt, shoes both keep the rule.' },
        { ask: 'How do I check an answer then?', md: 'Not against a solution, but against the rules. Give each thing its place in the line, and compare two numbers for each rule.' },
        { ask: 'Can it happen that there is no answer?', md: 'Yes. You need experience to get a job, and a job to get experience. In a loop, nobody can be first.' },
        { ask: 'So what are we looking for?', md: 'A line of the dots in which every arrow points right. It is called a **topological order**, and it exists exactly when there is no loop.' },
      ],
    },
    { t: 'viz', algo: 'topo-order-check', caption: 'Line the tasks up and every arrow must point to the right. One arrow pointing left is enough to reject the order.' },
    {
      t: 'idea',
      md: 'A **DAG** is a directed graph with no cycle. A **topological order** lists its nodes so that every arrow u → v has u before v. A graph has one exactly when it is a DAG.',
      points: ['Most DAGs have many valid orders', 'A cycle means no order at all: each task waits for the next one round the loop', 'Checking an order: store each node\'s position, then test every arrow once, O(V + E)'],
    },
    {
      t: 'steps',
      title: 'By hand: is B A D C E F a valid order?',
      items: [
        { title: 'Write the places', md: 'B is at 0, A at 1, D at 2, C at 3, E at 4, F at 5.' },
        { title: 'Arrow A → C', md: '1 is less than 3, so it points forward.' },
        { title: 'Arrows B → C and B → D', md: '0 is less than 3 and less than 2. Both are fine.' },
        { title: 'Arrows C → E, D → E, E → F', md: '3 < 4, 2 < 4 and 4 < 5. All are fine.' },
        { title: 'Answer', md: 'All six arrows point forward, so it is valid. A B D C E F is valid too, so there can be more than one.' },
      ],
    },
    { t: 'code', title: 'Checking a proposed order', code: codeOf(topoOrderCheck) },
    {
      t: 'md',
      md: `## Every DAG has a place to start

Follow arrows from any node. In a DAG you can never come back to a node, so the walk must stop, at a node with no arrow out: a **sink**. Walk the arrows backwards and you reach a **source**, a node nothing points into. That source can go first.`,
    },
    { t: 'viz', algo: 'topo-sink-walk', caption: 'The walk visits a new node every step, so it ends within n − 1 steps.', ask: [{ at: 'step', nth: 2, q: 'topo-q-walk-ask' }] },
    {
      t: 'world',
      items: [
        { place: 'Compiling a program', md: 'A file is built after the files it uses.' },
        { place: 'Spreadsheets', md: 'A cell is worked out after the cells in its formula.' },
        { place: 'Course plans', md: 'A course is taken after its prerequisites.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Is this lesson plan in order?',
          ask: 'Plan: Loops, Variables, Arrays, Sorting. Rules: Variables before Loops, Loops before Arrays, Arrays before Sorting.',
          work: [
            'Places: Loops 1, Variables 2, Arrays 3, Sorting 4.',
            'Variables (2) before Loops (1)? No.',
            'The other two rules hold: 1 < 3 and 3 < 4.',
          ],
          answer: 'one rule is broken; swap the first two and all three hold',
        },
        {
          title: 'How many good orders?',
          ask: 'Four jobs: A before B, and C before D. Nothing else. In how many orders can they be done?',
          work: [
            'Without rules there are 4 × 3 × 2 × 1 = 24 orders.',
            'In half of them A comes before B: 12.',
            'In half of those C comes before D.',
          ],
          answer: '6 orders',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'interview',
      title: 'Spot it',
      md: 'Prerequisites, build steps, dependencies, "X must happen before Y", spreadsheet cells that use other cells: all DAGs. When a problem gives you "before" rules, think **topological sort**.',
    },
    { t: 'check', title: 'Check yourself', ids: ['topo-q-dag-def', 'topo-q-which-dag', 'topo-q-valid-orders', 'topo-q-source-exists', 'topo-q-count-orders', 'topo-q-real-dags'] },
    {
      t: 'deeper',
      title: 'Why "DAG" and "has a topological order" are the same thing',
      blocks: [
        {
          t: 'md',
          md: `**Order ⇒ no cycle.** Suppose a cycle $v_1 \\to v_2 \\to \\dots \\to v_k \\to v_1$ had a topological order. Each arrow points forward, so $pos(v_1) < pos(v_2) < \\dots < pos(v_k) < pos(v_1)$, which is impossible.

**No cycle ⇒ order.** By induction on n. A DAG has a source s (walk arrows backwards: no node repeats, so the walk stops at a node with no incoming arrow). Put s first. Removing s leaves a DAG on n − 1 nodes, which by induction has an order; append it. No arrow points into s, so every arrow is still forward.

This proof *is* Kahn's algorithm, the next lesson: repeatedly take a source.`,
        },
        {
          t: 'md',
          md: `**How many orders?** Anything from 1 (a chain) to n! (no arrows at all). Counting them exactly is #P-complete in general; for n ≤ 20 a bitmask DP over "which nodes are already placed" does it in $O(2^n n)$, as in the judged problem *How many orders?*.

**Where DAGs appear.** Build systems (make, Bazel) order compile steps; spreadsheets recompute cells in topological order; package managers install dependencies first; a git history is a DAG of commits; neural networks are DAGs of operations, and backpropagation walks one in reverse topological order.`,
        },
      ],
    },
  ],
}

export const kahn: Page = {
  id: 'kahn',
  title: "Kahn's algorithm",
  summary: 'Take a task that waits for nothing, cross out its arrows, repeat. It orders a DAG and catches cycles.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: 'Which course can you take on day one? One that needs nothing. Pass it, and some other courses now need one thing fewer. **Keep taking whatever is free.**',
    },
    {
      t: 'why',
      problem: 'You have 100,000 jobs and their "before" rules. Produce a valid order.',
      first: 'Read the list from the top, do the first job that waits for nothing, and start reading again.',
      hurts: 'The blocked jobs are asked "are you free yet?" on every round. In the worst case that is about 10¹⁰ questions, nearly all answered "no".',
      idea: 'A job becomes free only when another job **finishes**. So let the finished job tell the jobs that waited for it. Nobody is ever asked again.',
    },
    {
      t: 'terms',
      items: [
        { term: 'In-degree', md: 'How many arrows come into a node: the number of things it still waits for.' },
        { term: 'Free', md: 'In-degree 0. It can be done now.' },
        { term: 'Source', md: 'A node with no arrow coming in. Every DAG has at least one.' },
      ],
    },
    { t: 'viz', algo: 'topo-rescan', caption: 'The obvious way. The scan reads the list from the top every time, and most looks find a task that is still blocked.' },
    {
      t: 'think',
      items: [
        { ask: 'Which jobs can go first?', md: 'One that waits for nothing. Any of them will do, because no rule speaks against it.' },
        { ask: 'What does the obvious way repeat?', md: 'After each job it asks every other job "are you free now?", and nearly all of them say no, again.' },
        { ask: 'When does a "no" turn into a "yes"?', md: 'Only when the last thing the job was waiting for is finished. Nothing else can change it.' },
        { ask: 'Who knows that this has just happened?', md: 'The job that finished. Its arrows point to exactly the jobs that were waiting for it.' },
        { ask: 'What does a waiting job have to remember?', md: 'Not whom it waits for, only **how many**. One number, lowered by 1 each time.' },
        { ask: 'So what is the method?', md: 'Count the arrows into each job. Do a job with 0, lower the count of those behind it, and queue whoever reaches 0. That is **Kahn\'s algorithm**.' },
      ],
    },
    { t: 'viz', algo: 'topo-kahn', caption: 'The grid counts the arrows still coming into each task. When a count hits 0, the task joins the queue.', ask: [{ at: 'push', nth: 2, q: 'topo-q-kahn-ask' }] },
    {
      t: 'idea',
      md: '**Kahn\'s algorithm**: count every node\'s incoming arrows. Queue the nodes with count 0. Pop one, write it down, and lower the count of everything it points to; any count that reaches 0 joins the queue.',
      points: ['Each node is queued once and each arrow lowers one count once: O(V + E)', 'Written fewer than n nodes? The rest sit on a cycle or behind one', 'No recursion, so no stack overflow on long chains'],
    },
    {
      t: 'steps',
      title: 'By hand, on the graph above',
      items: [
        { title: 'Count', md: 'D 0, A 0, B 2, C 1, E 2, F 1. So D and A are free: the queue is [D, A].' },
        { title: 'Do D', md: 'Its arrow goes to B, whose count drops from 2 to 1. B is not free yet.' },
        { title: 'Do A', md: 'B drops to 0 and C drops to 0. Both join: the queue is [B, C].' },
        { title: 'Do B, then C', md: 'E drops from 2 to 1, then to 0, and joins.' },
        { title: 'Do E, then F', md: 'F drops to 0 after E and goes last.' },
        { title: 'Check', md: 'Six written out of six, so there was no loop. The order is D A B C E F.' },
      ],
    },
    { t: 'code', title: "Kahn's algorithm", code: codeOf(topoKahn) },
    {
      t: 'md',
      md: `## When several tasks are free

The queue picks whichever came first. To get the **alphabetically smallest** order, use a min-heap instead and always take the smallest free task. The cost becomes O((V + E) log V).`,
    },
    { t: 'viz', algo: 'topo-kahn-heap', caption: 'The free list stays sorted, so the smallest free task always goes next.', ask: [{ at: 'push', nth: 1, q: 'topo-q-heap-ask' }] },
    {
      t: 'md',
      md: `## When there is a cycle

Tasks on a cycle wait for each other, so none of their counts ever reaches 0. The queue empties early and some tasks are never written. **"Fewer than n written" is the cycle test.**`,
    },
    { t: 'viz', algo: 'topo-kahn-cycle', caption: 'B, C and D wait for each other in a loop; E waits behind them.', ask: [{ at: 'pop', nth: 2, q: 'topo-q-cycle-ask' }] },
    {
      t: 'world',
      items: [
        { place: 'Package installers', md: 'A package is installed once everything it depends on is in place.' },
        { place: 'Build tools', md: 'Files with nothing left to wait for can be compiled at the same time on several cores.' },
        { place: 'Kitchens', md: '"Chop" and "boil" can start now. "Mix" waits for both, and starts when the second one ends.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'How a spreadsheet calculates',
          ask: 'A1 = 5, B1 = A1 × 2, C1 = A1 + B1, D1 = C1 − 1. In what order, and with what results?',
          work: [
            'They wait for: A1 0, B1 1, C1 2, D1 1.',
            'A1 is free: 5. Now B1 waits for 0 and C1 for 1.',
            'B1 = 10 frees C1, and C1 = 15 frees D1.',
          ],
          answer: 'A1, B1, C1, D1, and D1 = 14',
        },
        {
          title: 'Stuck half way',
          ask: 'Jobs A → B → C → B, and A → D. What does Kahn write?',
          work: [
            'Counts: A 0, B 2, C 1, D 1.',
            'Do A. B falls to 1, D falls to 0. Do D.',
            'B still waits for C, and C for B. The queue is empty.',
          ],
          answer: 'only A and D: 2 of 4, so there is a loop among the rest',
        },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['topo-q-kahn-first', 'topo-q-kahn-order', 'topo-q-kahn-count', 'topo-q-kahn-cycle-test', 'topo-q-kahn-fill', 'topo-q-unique', 'topo-q-kahn-complexity'] },
    {
      t: 'deeper',
      title: 'Why it works, and three variations',
      blocks: [
        {
          t: 'md',
          md: `**Correctness.** Invariant: a node is written only after every node pointing into it, because its count reaches 0 only when all of them have been written. So the output never breaks a rule. If the graph is a DAG, the unwritten nodes always form a DAG, which has a source, whose count is 0: the queue can't empty early. If there is a cycle, its first node to be written would need its predecessor on the cycle written before it, and so on round the loop, which is impossible. So no node on a cycle is ever written.`,
        },
        {
          t: 'md',
          md: `**Is the order unique?** Exactly when the queue never holds two nodes at once. Two free nodes can be taken in either order, so there are at least two orders. Equivalently, consecutive nodes of the output are always joined by an arrow (the order is a Hamiltonian path).

**Layers.** Take the whole queue at once as one round; the number of rounds is the length of the longest chain. That is the *Fewest semesters* problem in the scheduling lesson.

**Online cycle detection.** If rules arrive one at a time, "the first rule that creates a cycle" can be found by binary search over the prefix length, running Kahn's algorithm per guess: $O((V + E)\\log E)$.`,
        },
      ],
    },
  ],
}

export const dfsOrder: Page = {
  id: 'dfs-order',
  title: 'Topological order with DFS',
  summary: 'A node finishes after everything it reaches. Reverse the finish order and every arrow points forward.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: 'To get dressed, start with your shoes and ask what must come first: socks. What comes before socks? Nothing. **Finish the deepest things first, then work your way back up.** That is DFS.',
    },
    {
      t: 'why',
      problem: 'You need to publish a set of code libraries. Each must come out after the ones it is built on, and you are already exploring them with DFS.',
      first: 'Write each node down when DFS first **enters** it.',
      hurts: 'Say A → C and B → C. DFS from A enters A, then C, and only later B. The list A C B puts C before B, which breaks a rule.',
      idea: 'Write a node when DFS **leaves** it. By then, everything that must come after it is already on paper. So the list, read backwards, is a valid order.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Enter', md: 'The moment DFS first steps into a node.' },
        { term: 'Finish', md: 'The moment DFS leaves it, with nothing left to explore from it.' },
        { term: 'Finish order', md: 'The nodes in the order in which they finished.' },
      ],
    },
    { t: 'viz', algo: 'topo-supper', caption: 'Ask for the last thing first. Then watch the order in which things are finished.' },
    {
      t: 'think',
      items: [
        { ask: 'Who can surely go last?', md: 'A job that nothing else has to follow. Put it at the end of the line and forget it.' },
        { ask: 'How do I find such a job?', md: 'Follow the arrows until there is none left. That is what DFS does when it goes in deep.' },
        { ask: 'And who takes the second last place?', md: 'Step back one arrow. If everything after this job has its place already, it is this one.' },
        { ask: 'When exactly is that true?', md: 'When DFS **leaves** a node. On the way in, some of what must follow is still missing. On the way out, nothing is.' },
        { ask: 'So what is the method?', md: 'Write each node down when its call returns, and read the list backwards. That is the **reverse finish order**.' },
      ],
    },
    { t: 'viz', algo: 'topo-dfs', caption: 'A node joins the finish list only when everything it points to is already there.', ask: [{ at: 'finish', nth: 3, q: 'topo-q-dfs-ask' }] },
    {
      t: 'idea',
      md: 'Run DFS from every unvisited node. Write each node down when it **finishes**. For every arrow u → v, v finishes before u, so the **reversed** finish list is a topological order.',
      points: ['Same O(V + E) as Kahn\'s algorithm', 'Writing nodes when entered (preorder) does not work', 'Deep graphs overflow the call stack: use your own stack, or Kahn\'s algorithm'],
    },
    {
      t: 'steps',
      title: 'By hand: A→B, A→C, B→D, C→D, D→E, F→C',
      items: [
        { title: 'From A, go deep', md: 'A, B, D, E. E points to nothing, so it finishes first.' },
        { title: 'Come back up', md: 'D finishes second and B third. Everything after them is already written.' },
        { title: 'A\'s other arrow', md: 'Into C. D is finished, so C finishes fourth, and then A fifth.' },
        { title: 'F is still unvisited', md: 'Start there. C is finished, so F finishes sixth.' },
        { title: 'Read it backwards', md: 'E D B C A F becomes F A C B D E. Check F → C and A → B: both point forward.' },
      ],
    },
    { t: 'code', title: 'Reverse finish order', code: codeOf(topoDfs) },
    {
      t: 'md',
      md: `## Kahn or DFS?

| | Kahn's algorithm | DFS finish order |
|---|---|---|
| Finds a cycle | fewer than n written | an arrow into a grey node |
| Smallest order | swap queue for min-heap | not easily |
| Rounds / layers | natural | needs extra work |
| Recursion | none | deep on long chains |`,
    },
    {
      t: 'world',
      items: [
        { place: 'The `make` tool', md: 'To build a file, it first goes and builds what the file needs, then the file itself.' },
        { place: 'Loading modules', md: 'When a program imports a module, that module\'s own imports are loaded first.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Installing one app',
          ask: 'The app needs a photo library and a login library. Both need a network library. In what order are they installed?',
          work: [
            'App → photo → network. Network needs nothing, so it finishes first.',
            'Back in photo: all it needs is there.',
            'Login finds network installed already. Then the app.',
          ],
          answer: 'network, photo, login, app; here an arrow means "needs", so the list does not have to be turned round',
        },
        {
          title: 'Entering is not enough',
          ask: 'Arrows A → B, A → C, C → B. DFS from A tries B before C. Compare the order of entering with the reverse finish order.',
          work: [
            'It enters A, B, C. But C must come before B, so this order is wrong.',
            'It finishes B first, then C, then A.',
            'Backwards: A, C, B.',
          ],
          answer: 'A C B keeps all three arrows, A B C breaks one',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Only on a DAG',
      md: 'On a graph with a cycle, reversed finish order still prints n nodes, but some arrows point backwards. Check for a cycle (three colours) before trusting it.',
    },
    { t: 'check', title: 'Check yourself', ids: ['topo-q-dfs-reverse', 'topo-q-dfs-preorder', 'topo-q-dfs-result', 'topo-q-dfs-first-finish', 'topo-q-dfs-vs-kahn', 'topo-q-dfs-stack'] },
    {
      t: 'deeper',
      title: 'Proof, and the four kinds of arrow',
      blocks: [
        {
          t: 'md',
          md: `**Proof.** Take an arrow u → v and look at the moment DFS examines it from u (u is grey). Three cases for v:
- **white**: DFS enters v now, and v finishes before control returns to u;
- **black**: v has already finished;
- **grey**: v is an ancestor of u on the current path, so v reaches u and u → v closes a cycle, impossible in a DAG.

In both possible cases v finishes first, so in the reversed list u comes before v.`,
        },
        {
          t: 'md',
          md: `**Arrow types.** DFS sorts every arrow into one of four kinds: **tree** (to a white node), **back** (to a grey ancestor: a cycle), **forward** (to a black descendant) and **cross** (to a black node in another branch). A directed graph is a DAG exactly when DFS finds no back arrow.

**Without recursion.** Keep a stack of (node, index of the next neighbour). Look at the top: if it has a neighbour left, advance the index and push that neighbour if it is unvisited; otherwise the node finishes and is popped. The judged solutions all do this, because chains of 2·10⁵ nodes overflow the default stack in Java, Python and often C++.`,
        },
      ],
    },
  ],
}
