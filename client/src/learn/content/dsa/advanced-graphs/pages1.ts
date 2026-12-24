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
    {
      t: 'why',
      problem: 'A town makes many of its streets one-way. In which areas can you drive from any corner to any other **and back**?',
      first: 'From each corner, run a search and note whom it reaches. Two corners belong together when each reaches the other.',
      hurts: 'That is one search per corner: about 10¹⁰ steps for 10⁵ corners. And every search leaks out of its own area along the arrows into others.',
      idea: 'Some area has no arrow coming in from another. **Walk the arrows backwards from inside it, and you cannot get out.** That one search finds exactly this area. Then do the same for the rest.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Strongly connected', md: 'Each can reach the other, following the arrows.' },
        { term: 'SCC', md: 'Strongly connected component: a largest possible group of such nodes.' },
        { term: 'Finish order', md: 'The order in which DFS leaves the nodes.' },
        { term: 'Reversed graph', md: 'The same nodes, with every arrow turned round.' },
      ],
    },
    { t: 'viz', algo: 'ag-one-way-town', caption: 'Try corner A as well. Which corners change from one list to the other?' },
    {
      t: 'think',
      items: [
        { ask: 'When do two corners belong together?', md: 'When I can drive there **and** back. One search finds the "there". The "back" is a search along the arrows turned round.' },
        { ask: 'Then two searches do for one corner. What is wasted?', md: 'The next corner starts from nothing, although the first search has seen most of the town.' },
        { ask: 'Is there a place where one search is enough?', md: 'Yes: an area that no arrow enters. If I walk backwards from inside it, I cannot get out. Whatever I meet is the area, no more and no less.' },
        { ask: 'And then?', md: 'Take that area away. Now some other area has no arrow coming in. The same trick again.' },
        { ask: 'Who tells me where to start?', md: 'DFS. The corner that **finishes last** lies in such an area. Two passes over the town, and all areas are found.' },
      ],
    },
    {
      t: 'md',
      md: `## Where to start

We need a node in an area that nothing enters. DFS finds one for free: **the node that finishes last always lies in such an area**.

The reason is simple. If another area had an arrow into it, then DFS, starting over there, would finish that other area even later. So pass 1 records the finish order, and pass 2 walks backwards from the last finisher.`,
    },
    { t: 'viz', algo: 'ag-kosaraju', caption: 'Pass 1 writes the finish order. Pass 2 walks arrows backwards, starting from the last to finish. Each backward walk is exactly one group.', ask: [{ at: 'flip', nth: 1, q: 'ag-q-kos-ask' }] },
    {
      t: 'md',
      md: `## Tarjan: one pass

Give every node an entry time, disc. Its **low** is the smallest disc it can climb back to through nodes still on a stack. When low[u] = disc[u], nothing below u escapes upward: pop the stack down to u, and that is one group.`,
    },
    { t: 'viz', algo: 'ag-tarjan', caption: 'Each node shows disc/low. A node whose low equals its own disc closes a group, and the group leaves the stack.', ask: [{ at: 'tree', nth: 3, q: 'ag-q-tar-ask' }] },
    {
      t: 'idea',
      md: 'The node that finishes last sits in a group nothing else points into. **Walking arrows backwards from it can never leave its group.**',
      points: ['Pass 1: DFS, record finish order', 'Pass 2: reversed arrows, latest finisher first', 'Each pass-2 tree is one SCC; O(n + m)'],
    },
    {
      t: 'steps',
      title: 'By hand, on the graph above',
      items: [
        { title: 'Go in from A', md: 'A 0, B 1, C 2. C points back to A, so low[C] = 0, and then low[B] = 0.' },
        { title: 'On from B into D', md: 'D 3, E 4, F 5. F points back to D, so low[F] = 3, and E gets 3 too.' },
        { title: 'Back at D', md: 'low[D] = 3 is its own number. Nothing below D climbs higher, so close {D, E, F}.' },
        { title: 'Back at A', md: 'low[A] = 0 is its own number, so close {A, B, C}.' },
        { title: 'G and H', md: 'G points to F, but that group is closed: ignore it. H points back to G, so {G, H} closes as the third.' },
      ],
    },
    { t: 'code', title: 'Tarjan\'s algorithm', code: codeOf(agTarjan) },
    {
      t: 'world',
      items: [
        { place: 'The web', md: 'Pages that can all reach each other by clicks form SCCs. Studies of the web found one giant one at its centre.' },
        { place: 'Program modules', md: 'Files that import each other in a loop form an SCC, and have to be built or refactored together.' },
        { place: 'One-way plans', md: 'A street plan works for everybody only if the whole town is a single SCC.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Who depends on whom?',
          ask: 'Four parts of a program: Login uses Mail, Mail uses User, User uses Login, and Report uses User. Which parts can only be shipped together?',
          work: [
            'Arrows: L → M, M → U, U → L, R → U.',
            'L, M and U reach each other in a circle.',
            'R reaches them, but none of them reaches R.',
          ],
          answer: 'Login, Mail and User are one block; Report stands alone',
        },
        {
          title: 'One street more',
          ask: 'Areas {A, B, C} and {D, E, F} are joined by C → D only. One more street is allowed. How do you get a single area?',
          work: [
            'From the first area one can get to the second, but not back.',
            'So the new street has to lead from the second to the first.',
            'Any corner will do, since inside an area everything is reachable.',
          ],
          answer: 'any street from D, E or F to A, B or C',
        },
      ],
    },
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
    {
      t: 'why',
      problem: 'An airline has one-way flights between 200 cities. How many **new** flights make every city reachable from every other?',
      first: 'Try adding one flight, then two, and test every choice.',
      hurts: 'There are about 40,000 possible flights, so 800 million pairs of them. Each needs a full test.',
      idea: 'Inside a strongly connected group you can go anywhere already, so squeeze it into **one dot**. The big messy map becomes a small one without loops, and there the answer is a simple count.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Condensation', md: 'The graph in which every SCC is one node.' },
        { term: 'Source group', md: 'A dot with no arrow coming in. Nobody can get there from outside.' },
        { term: 'Sink group', md: 'A dot with no arrow going out. Nobody can leave.' },
        { term: 'Clause', md: 'A rule about two yes-or-no choices, such as "A or B".' },
      ],
    },
    { t: 'viz', algo: 'ag-gossip-min', caption: 'Seven people, three groups. Two of the groups will hear nothing unless you call them.' },
    {
      t: 'think',
      items: [
        { ask: 'Why does the big map confuse me?', md: 'Because of its loops. Inside a loop, "before" and "after" mean nothing.' },
        { ask: 'Does it matter where I am inside such a group?', md: 'No. From each member I can reach every other. So the whole group behaves like **one** place.' },
        { ask: 'What is left when each group is one dot?', md: 'A map without loops. If there were a loop between groups, they would have been one group.' },
        { ask: 'What is easy on a map without loops?', md: 'Everything from topological sort: who has no arrow in, who has no arrow out, the best path in one pass.' },
        { ask: 'So what is the method?', md: 'Find the components, squeeze each one into a dot, and solve the question on the small map. That map is the **condensation**.' },
      ],
    },
    {
      t: 'md',
      md: `## By hand, on the map above

- The groups are {A, B, C}, {D, E, F} and {G, H}.
- Nothing enters the first or the last, so there are 2 sources. Nothing leaves {D, E, F}, so there is 1 sink.
- Each source needs an arrow in, and each sink an arrow out. One new flight can serve one of each.
- So 2 flights are needed: from D's group to A, and from D's group to G.`,
    },
    { t: 'viz', algo: 'ag-condense', caption: 'Arrows inside a group fade away. Only arrows between groups are counted, in and out, for each group.', ask: [{ at: 'count', nth: 3, q: 'ag-q-cond-ask' }] },
    {
      t: 'md',
      md: `## 2-SAT

Each clause "a or b" becomes two arrows: not a → b, and not b → a. If x and not x land in the same group, each forces the other and no answer exists. Otherwise one always does: set x true when x's group comes later in arrow order.`,
    },
    {
      t: 'md',
      md: `**In everyday words.** "Asha or Ravi must come" says two things. If Asha stays home, Ravi must come. If Ravi stays home, Asha must come. So every rule about two choices is a pair of "if this, then that" arrows.`,
    },
    { t: 'viz', algo: 'ag-two-sat', caption: 'Every clause adds two arrows. After the groups are found, each letter is checked once.', ask: [{ at: 'scc', nth: 1, q: 'ag-q-sat-ask' }] },
    {
      t: 'idea',
      md: 'Shrinking every SCC to a dot leaves a **DAG, the condensation**. Questions about reachability, sources and sinks, or best paths through cycles become DAG questions.',
      points: ['Arrows to add: max(sources, sinks), or 0 if one group', 'Best path with cycles: sum each group, then DP on the DAG', 'Tarjan already numbers groups in reverse topological order'],
    },
    {
      t: 'steps',
      title: 'By hand: (A or B), (not A or C), (not B or not C), (B or C)',
      items: [
        { title: 'Draw arrows', md: 'The four rules give eight arrows. For example, "not A or C" gives A → C and not C → not A.' },
        { title: 'Try A = true', md: 'Rule 2 forces C to be true. Then rule 3 forces B to be false.' },
        { title: 'Go on from "not B"', md: 'Rule 1 needs A, which is true already. We are back where we began, with no conflict.' },
        { title: 'Check all the rules', md: 'A true, B false, C true satisfies all four.' },
        { title: 'When it is impossible', md: 'Only if following the arrows from A leads to "not A", and from "not A" back to A.' },
      ],
    },
    { t: 'code', title: '2-SAT on top of SCCs', code: codeOf(agTwoSat) },
    { t: 'code', title: 'Arrows needed to make everything reachable', code: codeOf(agCondense) },
    {
      t: 'world',
      items: [
        { place: 'Timetables', md: 'Each class takes slot 1 or slot 2, and some pairs may not share a slot. Those are 2-SAT rules.' },
        { place: 'Map labels', md: 'Each town\'s name goes to the left or right of its dot, and names must not overlap.' },
        { place: 'Package managers', md: 'Dependency loops are squeezed into one unit, and the units are then handled in order.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Coins in a one-way maze',
          ask: 'Rooms A and B are joined both ways and hold 3 and 4 coins. B → C (2 coins), A → D (6 coins). Each room is emptied once. What is the most you can collect, starting in A?',
          work: [
            'A and B are one group: 3 + 4 = 7 coins.',
            'From the group you can go to C (2) or to D (6), and there is no way back.',
            '7 + 6 = 13.',
          ],
          answer: '13 coins: A, B, back to A, then D',
        },
        {
          title: 'How many new flights?',
          ask: 'After squeezing, the map has 5 dots: 3 have no arrow in, and 2 have no arrow out. Everything should be reachable from everywhere.',
          work: [
            'Each of the 3 needs an arrow in, and each of the 2 needs an arrow out.',
            'One new flight, from a dot without a way out to a dot without a way in, helps both.',
            'So the larger number decides.',
          ],
          answer: '3 flights',
        },
      ],
    },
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
    {
      t: 'why',
      problem: 'Before the monsoon, the road department asks: which single road, if it is washed away, cuts some town off?',
      first: 'Close one road, search from any town to see if everyone is reached, open it again, and try the next.',
      hurts: 'Correct, but it takes one full search per road. With 10⁵ roads that is about 10¹⁰ steps.',
      idea: 'A road is safe exactly when there is **another way round**, which means it lies on a loop. One DFS can notice, for every road, whether a loop goes round it.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Bridge', md: 'An edge whose removal splits the graph. It lies on no cycle.' },
        { term: 'Articulation point', md: 'A node whose removal splits the graph. Also called a cut point.' },
        { term: 'tin', md: 'The time at which DFS enters a node: 0, 1, 2 and so on.' },
        { term: 'low', md: 'The earliest entry time that a node\'s part of the walk can reach by one back edge.' },
      ],
    },
    { t: 'viz', algo: 'ag-close-each', caption: 'The obvious way: each road is closed in turn. The roads that sit on a loop always leave a way round.' },
    {
      t: 'think',
      items: [
        { ask: 'When is a road not important?', md: 'When there is another way between its two ends. Then the road lies on a **loop**.' },
        { ask: 'How do I notice loops cheaply?', md: 'DFS notices them. When it meets a place it has already visited, a loop has just closed.' },
        { ask: 'Which roads are on that loop?', md: 'All the roads I walked since I was at that place. So the news must travel back up with me.' },
        { ask: 'What is the shortest message that says enough?', md: 'One number for each place: *the earliest place that this part can still reach, without the road I came by*.' },
        { ask: 'So what is the method?', md: 'Number the places as you arrive. On the way back, compare: if the part below reaches nothing as early as the upper end of the road, the road is a **bridge**.' },
      ],
    },
    { t: 'viz', algo: 'ag-bridges', caption: 'Each town shows tin/low. Dashed roads are not walked yet; a back edge is a detour. A tree road u–v with low[v] > tin[u] is a bridge.', ask: [{ at: 'child', nth: 1, q: 'ag-q-br-ask' }] },
    {
      t: 'idea',
      md: 'low[v] is the earliest entry time reachable from v\'s subtree using one back edge. **u–v is a bridge exactly when low[v] > tin[u]**: nothing below v gets around it.',
      points: ['Skip the edge to the parent, not every edge to it', 'Bridges: low[v] > tin[u]', 'Cut points: low[v] ≥ tin[u], plus a root rule'],
    },
    {
      t: 'steps',
      title: 'By hand, on the map above',
      items: [
        { title: 'Stamp the towns', md: 'A 0, B 1, C 2, D 3, E 4, F 5, G 6.' },
        { title: 'C sees A', md: 'So low[C] = 0. The loop A, B, C is safe.' },
        { title: 'F sees D', md: 'So low[F] = 3, and E and D get 3 as well.' },
        { title: 'G sees nobody else', md: 'low[G] = 6, which is later than F\'s 5. So F–G is a bridge.' },
        { title: 'The road C–D', md: 'low[D] = 3 is later than C\'s 2, so nothing below D gets round it. C–D is a bridge too.' },
      ],
    },
    { t: 'code', title: 'Find every bridge', code: codeOf(agBridges) },
    {
      t: 'md',
      md: `## Cut points

The test becomes low[v] ≥ tin[u]: v's subtree can climb back at best to u itself, so removing u strands it. The root has no "above", so it needs its own rule: it is a cut point when it has two or more DFS children.`,
    },
    { t: 'viz', algo: 'ag-articulation', caption: 'The same DFS. A marked town is one whose removal strands a part of the map.', ask: [{ at: 'child', nth: 6, q: 'ag-q-ap-ask' }] },
    { t: 'code', title: 'Find every cut point', code: codeOf(agArticulation) },
    {
      t: 'world',
      items: [
        { place: 'Telecom networks', md: 'Engineers look for the cable whose cut splits the network, and lay a second one beside it.' },
        { place: 'Water and power lines', md: 'A bridge is a pipe or line whose failure leaves some area without supply.' },
        { place: 'Social circles', md: 'A cut point is the one person through whom two groups know each other.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'The cable at the edge',
          ask: 'Computers 1–2–3–1 form a ring, 3–4 is one more cable, and 4–5–6–4 is a second ring. Which cable must not fail? And which computers?',
          work: [
            'Each cable in a ring has another way round.',
            '3–4 is on no ring, so it is a bridge.',
            'If computer 3 fails, 1 and 2 are cut off from 4. The same is true for 4 on the other side.',
          ],
          answer: 'cable 3–4; computers 3 and 4',
        },
        {
          title: 'Bridges in a tree',
          ask: 'A road map with 50 towns has no loop at all, and everything is joined. How many bridges are there?',
          work: [
            'Without loops, no road has another way round.',
            'So every road is a bridge.',
            'Joining 50 towns without a loop takes 49 roads.',
          ],
          answer: '49',
        },
      ],
    },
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
    {
      t: 'why',
      problem: 'A garbage truck must drive **every** street of an area once, and nobody wants to pay for driving a street twice.',
      first: 'Try routes on the map until one works.',
      hurts: 'Every junction offers a choice, so the number of routes explodes. And if you never find one, you still cannot say that none exists.',
      idea: 'Look at the corners, not the routes. Each pass through a corner uses **two** streets, one in and one out. So a corner with an odd number can only be the start or the end.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Degree', md: 'How many streets meet at a corner.' },
        { term: 'Euler path', md: 'A walk that uses every edge exactly once.' },
        { term: 'Euler circuit', md: 'An Euler path that ends where it began.' },
      ],
    },
    { t: 'viz', algo: 'ag-postman', caption: 'Start at L, and then at A. The number of lines at the start decides everything.' },
    {
      t: 'think',
      items: [
        { ask: 'What happens at a corner when I pass through?', md: 'I come in by one line and leave by another. That uses two.' },
        { ask: 'What if a corner has 3 lines?', md: 'One pass uses two of them, and one line is left over. It can only be the first line or the last line of my walk.' },
        { ask: 'How many such corners can there be?', md: 'A walk has one start and one end. So two at most. With none, I end where I began.' },
        { ask: 'I know now when it works. How do I find the walk?', md: 'Just walk. If you get stuck early, there are corners on your way with unused lines. A round trip from there fits exactly into the walk.' },
        { ask: 'So what is the method?', md: 'Count the lines, start at an odd corner, walk until you are stuck, and insert the round trips. That is **Hierholzer\'s algorithm**.' },
      ],
    },
    { t: 'viz', algo: 'ag-euler-degrees', caption: 'Each town shows its degree. Even towns are quiet; odd towns are marked, because the walk must start or end there.', ask: [{ at: 'degree', nth: 5, q: 'ag-q-deg-ask' }] },
    {
      t: 'md',
      md: `## Building the walk

Walk along unused roads until you are stuck. The town where you are stuck is the end of the remaining walk, so write it down and step back. Back at a town with unused roads, walk again: that detour slots in right there.`,
    },
    { t: 'viz', algo: 'ag-hierholzer', caption: 'The stack is the walk so far. A town with no unused arrow is popped onto the path. The path is written backwards.', ask: [{ at: 'stuck', nth: 1, q: 'ag-q-hier-ask' }] },
    {
      t: 'idea',
      md: 'Every pass through a town uses two roads. **So all degrees must be even (a circuit), or exactly two odd (a path between them)**, and the roads must be joined.',
      points: ['Arrows: in = out everywhere, or one start (+1) and one end (−1)', 'Isolated towns do not matter', 'Check that every road is reachable'],
    },
    {
      t: 'steps',
      title: 'By hand: arrows S→A, A→B, A→C, C→D, D→A',
      items: [
        { title: 'Walk without thinking', md: 'S, A, B. At B there is no arrow left. We are stuck, though three arrows are unused.' },
        { title: 'Write down the end', md: 'Nothing can come after B, so B is the last stop. Step back to A.' },
        { title: 'A still has an arrow', md: 'Walk A, C, D, A. Now everything is used up.' },
        { title: 'Step all the way back', md: 'Write A, D, C, A, S.' },
        { title: 'Read backwards', md: 'S, A, C, D, A, B. The detour slipped in exactly where it belonged.' },
      ],
    },
    { t: 'code', title: 'Hierholzer\'s algorithm', code: codeOf(agHierholzer) },
    {
      t: 'world',
      items: [
        { place: 'Street services', md: 'Garbage trucks, snow ploughs and letter carriers must cover streets, not corners.' },
        { place: 'Reading DNA', md: 'Short pieces are joined into a long sequence by an Euler path in a graph of overlaps.' },
        { place: 'Drawing machines', md: 'A pen plotter saves time when it draws long strokes without lifting the pen.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'The seven bridges',
          ask: 'Königsberg had four pieces of land with 5, 3, 3 and 3 bridges. Can you cross each bridge exactly once?',
          work: [
            'A walk allows at most two pieces with an odd number.',
            'Here all four are odd.',
          ],
          answer: 'no, not even if you may start and end anywhere',
        },
        {
          title: 'Dominoes',
          ask: 'Put the dominoes 1–2, 2–3, 3–1, 1–4 in one row, with equal numbers touching. Is that possible?',
          work: [
            'Numbers are dots, dominoes are lines.',
            'Number of lines: 1 has three, 2 has two, 3 has two, 4 has one.',
            'Two odd ones, 1 and 4: start and end.',
          ],
          answer: 'yes: 1–2, 2–3, 3–1, 1–4',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'warn',
      title: 'Not the travelling salesman',
      md: `Using every **road** once is easy to decide. Visiting every **town** once sounds similar, but no fast method is known for it. Read carefully which of the two is being asked.`,
    },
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
