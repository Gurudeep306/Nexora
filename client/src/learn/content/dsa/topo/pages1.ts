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
      t: 'md',
      md: `## Order is hidden in the rules

Nobody hands you the full order of getting dressed. You only know small facts: *this before that*. Cooking, building a house and installing software are the same.

- Each fact is about **two** things only.
- Many pairs have no rule at all. Shirt or socks first? It does not matter.
- We want **one line** that respects every fact at once.

Draw each task as a dot and each "before" as an arrow. The puzzle is now a graph.`,
    },
    {
      t: 'md',
      md: `## Two things to notice before any algorithm

- **Several answers can be right.** Socks, shirt, shoes and shirt, socks, shoes are both fine. So a program is judged by whether any rule is broken, not by one fixed answer.
- **Sometimes no answer exists.** If you need experience to get a job, and a job to get experience, you can never begin. A loop of "before" rules has no first task.

Let us first learn to **check** a line somebody proposes. Finding one comes next.`,
    },
    { t: 'viz', algo: 'topo-order-check', caption: 'Line the tasks up and every arrow must point to the right. One arrow pointing left is enough to reject the order.' },
    {
      t: 'idea',
      md: 'A **DAG** is a directed graph with no cycle. A **topological order** lists its nodes so that every arrow u → v has u before v. A graph has one exactly when it is a DAG.',
      points: ['Most DAGs have many valid orders', 'A cycle means no order at all: each task waits for the next one round the loop', 'Checking an order: store each node\'s position, then test every arrow once, O(V + E)'],
    },
    { t: 'code', title: 'Checking a proposed order', code: codeOf(topoOrderCheck) },
    {
      t: 'md',
      md: `## Every DAG has a place to start

Follow arrows from any node. In a DAG you can never come back to a node, so the walk must stop, at a node with no arrow out: a **sink**. Walk the arrows backwards and you reach a **source**, a node nothing points into. That source can go first.`,
    },
    { t: 'viz', algo: 'topo-sink-walk', caption: 'The walk visits a new node every step, so it ends within n − 1 steps.', ask: [{ at: 'step', nth: 2, q: 'topo-q-walk-ask' }] },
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
      t: 'md',
      md: `## The first attempt

Look through the whole task list for one whose needs are all met. Do it. Then look through the whole list again, and again.

It gives a right answer, but it is wasteful. With n tasks you scan the list n times, and on every scan you re-check needs you have already checked. For 10⁵ tasks that is about 10¹⁰ checks.`,
    },
    { t: 'viz', algo: 'topo-rescan', caption: 'The scan reads the list from the top every time. Watch the counter: most looks find a task that is still blocked.' },
    {
      t: 'md',
      md: `## Let the finished task tell the others

When a task becomes free, *something just happened*: the last thing it was waiting for got finished. So there is no need to search. **The finished task knows exactly who was waiting for it**, because its arrows point to them.

- Each task keeps one number: how many things it still waits for.
- Finishing a task lowers that number for each task it points to.
- A number that reaches 0 says "I am free now".`,
    },
    { t: 'viz', algo: 'topo-kahn', caption: 'The grid counts the arrows still coming into each task. When a count hits 0, the task joins the queue.', ask: [{ at: 'push', nth: 2, q: 'topo-q-kahn-ask' }] },
    {
      t: 'idea',
      md: '**Kahn\'s algorithm**: count every node\'s incoming arrows. Queue the nodes with count 0. Pop one, write it down, and lower the count of everything it points to; any count that reaches 0 joins the queue.',
      points: ['Each node is queued once and each arrow lowers one count once: O(V + E)', 'Written fewer than n nodes? The rest sit on a cycle or behind one', 'No recursion, so no stack overflow on long chains'],
    },
    {
      t: 'steps',
      title: 'The same idea as steps',
      items: [
        { title: 'Count', md: 'Read every arrow u → v once and add 1 to v\'s waiting count.' },
        { title: 'Collect the free ones', md: 'Every task with count 0 goes into the queue. In a DAG there is always at least one.' },
        { title: 'Take one and write it down', md: 'Everything it needed is already written, so it is safe here.' },
        { title: 'Tell the others', md: 'Lower the count of each task it points to. A count that reaches 0 joins the queue.' },
        { title: 'Compare at the end', md: 'If fewer than n tasks were written, the rest are stuck behind a loop.' },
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
      t: 'md',
      md: `## The same goal, from the other end

Kahn asks "who can go **first**?" and works forward. DFS asks "who can go **last**?" and works backward.

A task that nothing else depends on can safely be put at the very end. Put it there and forget it. Now some other task has nothing left after it, so it takes the second-last place. **The line fills up from right to left.**`,
    },
    {
      t: 'md',
      md: `## Why "finish time" is the right moment

DFS leaves a node only when it has explored everything that node leads to. At that moment, every task that must come *after* it is already placed.

So "DFS leaves u" means exactly "u can now be put in front of everything placed so far". We need no counts and no queue: the order in which calls return *is* the answer, read backwards.`,
    },
    { t: 'viz', algo: 'topo-dfs', caption: 'A node joins the finish list only when everything it points to is already there.', ask: [{ at: 'finish', nth: 3, q: 'topo-q-dfs-ask' }] },
    {
      t: 'idea',
      md: 'Run DFS from every unvisited node. Write each node down when it **finishes**. For every arrow u → v, v finishes before u, so the **reversed** finish list is a topological order.',
      points: ['Same O(V + E) as Kahn\'s algorithm', 'Writing nodes when entered (preorder) does not work', 'Deep graphs overflow the call stack: use your own stack, or Kahn\'s algorithm'],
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
      t: 'md',
      md: `## Which one to reach for

- Asked "can all of this be done?" or "how many rounds?": **Kahn**. The counts answer it directly.
- Already writing a DFS for something else, such as finding a loop or a DP with memory: take the **finish order**, it costs one extra line.

A build tool works this way: to build a file, it first builds what the file needs, and then the file itself.`,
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
