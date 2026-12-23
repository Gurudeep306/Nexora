import type { Page } from '../../../types'
import { codeOf } from '../graph-basics/kit'
import { agArticulation, agBridges, agCondense, agTarjan, agTwoSat } from './algorithms1'
import { agHierholzer } from './algorithms2'

export const scc: Page = {
  id: 'scc',
  title: 'Strongly connected components',
  summary: 'Groups of nodes where everyone can reach everyone along the arrows. Kosaraju finds them with two DFS passes, Tarjan with one.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: 'One-way streets: from A you can drive to B, but can you get back? Nodes that can all reach each other form a **strongly connected component** (SCC). Every directed graph splits into these groups, and finding them takes one or two DFS passes.',
    },
    { t: 'viz', algo: 'ag-kosaraju', caption: 'Pass 1 writes the finish order. Pass 2 walks arrows backwards, starting from the last to finish. Each backward walk is exactly one group.', ask: [{ at: 'flip', nth: 1, q: 'ag-q-kos-ask' }] },
    {
      t: 'idea',
      md: 'The node that finishes last sits in a group nothing else points into. **Walking arrows backwards from it can never leave its group.**',
      points: ['Pass 1: DFS, record finish order', 'Pass 2: reversed arrows, latest finisher first', 'Each pass-2 tree is one SCC; O(n + m)'],
    },
    {
      t: 'md',
      md: `## Tarjan: one pass

Give every node an entry time, disc. Its **low** is the smallest disc it can climb back to through nodes still on a stack. When low[u] = disc[u], nothing below u escapes upward: pop the stack down to u, and that is one group.`,
    },
    { t: 'viz', algo: 'ag-tarjan', caption: 'Each node shows disc/low. A node whose low equals its own disc closes a group, and the group leaves the stack.', ask: [{ at: 'tree', nth: 3, q: 'ag-q-tar-ask' }] },
    { t: 'code', title: 'Tarjan\'s algorithm', code: codeOf(agTarjan) },
    {
      t: 'callout',
      kind: 'interview',
      title: 'Spot it',
      md: '"Mutually reachable", "cycles of dependencies", "can everyone reach everyone": find SCCs first. Kosaraju is easier to get right; Tarjan needs one pass and no reversed graph.',
    },
    { t: 'check', title: 'Check yourself', ids: ['ag-q-scc-what', 'ag-q-scc-count', 'ag-q-scc-dag', 'ag-q-scc-low', 'ag-q-scc-cross'] },
    {
      t: 'deeper',
      title: 'Why Kosaraju works, and Tarjan\'s stack',
      blocks: [
        {
          t: 'md',
          md: `**Finish times.** Take two groups C and D with an arrow from C to D. Then the latest finish time in C is later than every finish time in D. If DFS enters C first, it reaches all of D before C's first node finishes. If it enters D first, it cannot reach C at all, so D finishes completely before C starts.

**So** the overall latest finisher is in a group with no arrow coming in from another group. In the reversed graph that group has no arrow going out, so the backward walk stays inside it. Remove it and repeat: the next latest finisher among the rest is again in such a group.

**Tarjan's stack.** A node stays on the stack until its group closes. low[u] only looks at nodes on the stack, because a node in a closed group cannot reach back (its group had no way up). Cross arrows into closed groups are ignored for that reason. Groups close in reverse topological order, which 2-SAT uses in the next lesson.

**Iterative versions.** Recursion depth can reach n. For n = 10⁵ in C++ or Java, raise the stack size or write the DFS with an explicit stack.`,
        },
      ],
    },
  ],
}

export const sccUses: Page = {
  id: 'scc-uses',
  title: 'Using SCCs: shrink the graph, solve 2-SAT',
  summary: 'Squash every group to one dot and the graph has no cycles. That answers "how many arrows to add" and powers 2-SAT.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: 'Some cities are joined by one-way flights. How many new flights make every city reachable from every other? Shrink each group of mutually reachable cities to one dot first; the answer is then a simple count.',
    },
    { t: 'viz', algo: 'ag-condense', caption: 'Arrows inside a group fade away. Only arrows between groups are counted, in and out, for each group.', ask: [{ at: 'count', nth: 3, q: 'ag-q-cond-ask' }] },
    {
      t: 'idea',
      md: 'Shrinking every SCC to a dot leaves a **DAG, the condensation**. Questions about reachability, sources and sinks, or best paths through cycles become DAG questions.',
      points: ['Arrows to add: max(sources, sinks), or 0 if one group', 'Best path with cycles: sum each group, then DP on the DAG', 'Tarjan already numbers groups in reverse topological order'],
    },
    {
      t: 'md',
      md: `## 2-SAT

Each clause "a or b" becomes two arrows: not a → b, and not b → a. If x and not x land in the same group, each forces the other and no answer exists. Otherwise one always does: set x true when x's group comes later in arrow order.`,
    },
    { t: 'viz', algo: 'ag-two-sat', caption: 'Every clause adds two arrows. After the groups are found, each letter is checked once.', ask: [{ at: 'scc', nth: 1, q: 'ag-q-sat-ask' }] },
    { t: 'code', title: '2-SAT on top of SCCs', code: codeOf(agTwoSat) },
    { t: 'code', title: 'Arrows needed to make everything reachable', code: codeOf(agCondense) },
    {
      t: 'callout',
      kind: 'interview',
      title: 'Spot 2-SAT',
      md: 'Every choice is yes or no, and every rule talks about **two** choices: "at least one of", "not both", "exactly one". Each rule is one or two clauses.',
    },
    { t: 'check', title: 'Check yourself', ids: ['ag-q-uses-dag', 'ag-q-uses-zero', 'ag-q-uses-coins', 'ag-q-sat-clauses', 'ag-q-sat-xor'] },
    {
      t: 'deeper',
      title: 'Why max(sources, sinks) is enough, and why 2-SAT\'s rule is safe',
      blocks: [
        {
          t: 'md',
          md: `**Lower bound.** Every source group needs at least one new arrow in, and every sink group one new arrow out. One arrow ends at one place and starts at one place, so at least max(sources, sinks) arrows.

**Enough.** Pair sinks with sources and add an arrow from each sink to a source of a *different* chain, closing everything into one big loop; leftover sources or sinks get one arrow each. The careful pairing is in Eswaran and Tarjan (1976); for counting, the formula is all you need.

**Writing rules as clauses.** "Not both a and b" is (¬a or ¬b). "Exactly one" is (a or b) and (¬a or ¬b). "a means b" is (¬a or b). "a must be true" is (a or a).

**2-SAT's rule.** Tarjan numbers groups in reverse topological order. If comp[x] < comp[¬x], x's group is later in arrow order, so nothing that x forces can force ¬x back. Picking every literal this way never makes a clause false (Aspvall, Plass and Tarjan, 1979). With three literals per clause the problem is NP-complete.`,
        },
      ],
    },
  ],
}

export const bridgesPage: Page = {
  id: 'bridges',
  title: 'Bridges and articulation points',
  summary: 'Which single road, or which single town, would split the map if it closed? One DFS with entry times and low-links finds all of them.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: 'A storm closes one road. Can you still drive between any two towns? Roads whose loss splits the map are **bridges**; towns whose loss splits it are **articulation points** (cut points). One DFS finds both.',
    },
    { t: 'viz', algo: 'ag-bridges', caption: 'Each town shows tin/low. Dashed roads are not walked yet; a back edge is a detour. A tree road u–v with low[v] > tin[u] is a bridge.', ask: [{ at: 'child', nth: 1, q: 'ag-q-br-ask' }] },
    {
      t: 'idea',
      md: 'low[v] is the earliest entry time reachable from v\'s subtree using one back edge. **u–v is a bridge exactly when low[v] > tin[u]**: nothing below v gets around it.',
      points: ['Skip the edge to the parent, not every edge to it', 'Bridges: low[v] > tin[u]', 'Cut points: low[v] ≥ tin[u], plus a root rule'],
    },
    { t: 'code', title: 'Find every bridge', code: codeOf(agBridges) },
    {
      t: 'md',
      md: `## Cut points

The test becomes low[v] ≥ tin[u]: v's subtree can climb back at best to u itself, so removing u strands it. The root has no "above", so it needs its own rule: it is a cut point when it has two or more DFS children.`,
    },
    { t: 'viz', algo: 'ag-articulation', caption: 'The same DFS. A warm mark means a town whose removal strands a part of the map.', ask: [{ at: 'child', nth: 6, q: 'ag-q-ap-ask' }] },
    { t: 'code', title: 'Find every cut point', code: codeOf(agArticulation) },
    {
      t: 'callout',
      kind: 'interview',
      title: 'Spot it',
      md: '"Critical connections", "single point of failure", "which link must never break": bridges or cut points. Say the condition aloud: greater-than for bridges, greater-or-equal for cut points.',
    },
    { t: 'check', title: 'Check yourself', ids: ['ag-q-br-what', 'ag-q-br-tree', 'ag-q-br-parent', 'ag-q-ap-root', 'ag-q-ap-vs'] },
    {
      t: 'deeper',
      title: 'Why the low test is right, and two-edge-connected groups',
      blocks: [
        {
          t: 'md',
          md: `**No cross edges.** In an undirected DFS every non-tree edge joins a node to one of its ancestors. So the only way out of v's subtree, other than the tree edge u–v, is a back edge from the subtree to an ancestor. low[v] records the highest such ancestor. If low[v] > tin[u], every back edge from the subtree lands inside the subtree, and removing u–v cuts it off.

**Parallel roads.** If two roads join u and v, neither is a bridge. Skip the parent by *edge index*, not by node, so the second road counts as a back edge.

**Two-edge-connected groups.** Delete every bridge; the pieces left are groups where any one road can close without splitting them. Shrink each to a dot and the bridges form a tree, the bridge tree.

**Cost.** One DFS: O(n + m). Like Tarjan, it is recursive; use an explicit stack for deep graphs.`,
        },
      ],
    },
  ],
}

export const euler: Page = {
  id: 'euler',
  title: 'Euler paths',
  summary: 'A walk that uses every road exactly once. Degrees say whether one exists; Hierholzer\'s walk builds it in O(m).',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: 'Can a postman walk every street exactly once? Euler asked this about the seven bridges of Königsberg in 1736. The answer depends only on **degrees**, the number of roads at each town.',
    },
    { t: 'viz', algo: 'ag-euler-degrees', caption: 'Each town shows its degree. Even towns are quiet; odd towns are marked, because the walk must start or end there.', ask: [{ at: 'degree', nth: 5, q: 'ag-q-deg-ask' }] },
    {
      t: 'idea',
      md: 'Every pass through a town uses two roads. **So all degrees must be even (a circuit), or exactly two odd (a path between them)**, and the roads must be joined.',
      points: ['Arrows: in = out everywhere, or one start (+1) and one end (−1)', 'Isolated towns do not matter', 'Check that every road is reachable'],
    },
    {
      t: 'md',
      md: `## Building the walk

Walk along unused roads until you are stuck. The town where you are stuck is the end of the remaining walk, so write it down and step back. Back at a town with unused roads, walk again: that detour slots in right there.`,
    },
    { t: 'viz', algo: 'ag-hierholzer', caption: 'The stack is the walk so far. A town with no unused arrow is popped onto the path. The path is written backwards.', ask: [{ at: 'stuck', nth: 1, q: 'ag-q-hier-ask' }] },
    { t: 'code', title: 'Hierholzer\'s algorithm', code: codeOf(agHierholzer) },
    {
      t: 'callout',
      kind: 'interview',
      title: 'Spot it',
      md: '"Use every ticket once", "reconstruct the itinerary", "arrange dominoes in a line", "shortest string containing every code": an Euler path. Nodes are places, and each item to use once is an edge.',
    },
    { t: 'check', title: 'Check yourself', ids: ['ag-q-eu-why', 'ag-q-eu-directed', 'ag-q-eu-strokes', 'ag-q-eu-order', 'ag-q-eu-vs-ham'] },
    {
      t: 'deeper',
      title: 'Why the walk always works',
      blocks: [
        {
          t: 'md',
          md: `**Stuck only at the end.** In a circuit graph, a walk leaving the start enters every other town by one road and leaves by another, so it can only get stuck back at the start. The first town popped is therefore the end of the walk.

**Splicing.** When we step back to a town with unused roads, those roads form closed loops (every remaining degree is even). Walking one and popping it puts the loop in the path at exactly that town.

**Path case.** With one +1 town and one −1 town, start at the +1 town. The first pop is the −1 town, the only place the walk can get stuck first.

**Smallest first.** Taking the smallest unused arrow each time gives the lexicographically smallest itinerary, which is what "reconstruct itinerary" asks.

**Not Hamiltonian.** Visiting every *node* once is a different problem with no known fast method. Euler paths are about edges.`,
        },
      ],
    },
  ],
}
