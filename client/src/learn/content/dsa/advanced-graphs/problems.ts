import { codeQ } from '../../assemble'

const T = 'advanced-graphs'

/** Judged coding problems, one per problem in scripts/learn/problems/advanced_graphs_parts/ (lesson order). */
export const codeQuestions = [
  codeQ(T, 'ag-c-scc-count', 'scc', 'How many one-way neighbourhoods?', 'medium', 'Run Tarjan (or Kosaraju) once and count the groups it closes.'),
  codeQ(T, 'ag-c-same-group', 'scc', 'There and back again', 'medium', 'Label every junction with its strongly connected group; two junctions can reach each other both ways exactly when the labels match.'),
  codeQ(T, 'ag-c-kingdoms', 'scc', 'Name the kingdoms', 'medium', 'Find the groups, then name each one by its smallest planet and print that name for every planet.'),
  codeQ(T, 'ag-c-on-cycle', 'scc', 'Who is on a loop?', 'medium', 'A node is on a loop when its group has two or more nodes, or it has an arrow to itself.'),
  codeQ(T, 'ag-c-add-arrows', 'scc-uses', 'Make every town reachable', 'hard', 'Shrink each group to one node; the answer is max(sources, sinks) of that DAG, or 0 if there is only one group.'),
  codeQ(T, 'ag-c-coins', 'scc-uses', 'Collect the coins', 'hard', 'A group\'s coins are all collected once you enter it: sum coins per group, then take the best path in the DAG of groups.'),
  codeQ(T, 'ag-c-two-sat', 'scc-uses', 'Toppings everyone can live with', 'hard', 'Each wish "a or b" gives the arrows ¬a → b and ¬b → a; it fails exactly when x and ¬x share a group.'),
  codeQ(T, 'ag-c-min-sources', 'scc-uses', 'Fewest rumour starters', 'hard', 'Count the groups that no arrow from another group enters.'),
  codeQ(T, 'ag-c-bridges', 'bridges', 'Roads with no detour', 'medium', 'Low-link DFS: the tree road u–v is a bridge when low[v] > tin[u].'),
  codeQ(T, 'ag-c-cut-points', 'bridges', 'Towns that hold the map together', 'hard', 'A non-root town u is critical when some child has low[v] ≥ tin[u]; a root needs two DFS children.'),
  codeQ(T, 'ag-c-road-closures', 'bridges', 'How bad is this closure?', 'hard', 'Only a bridge cuts pairs: sub · (n − sub), with sub the size of the child\'s subtree. Use 64 bits.'),
  codeQ(T, 'ag-c-two-edge-groups', 'bridges', 'Storm-proof districts', 'hard', 'Removing each bridge adds one piece: districts = pieces of the map + bridges.'),
  codeQ(T, 'ag-c-euler-kind', 'euler', 'One stroke or not?', 'medium', 'All lines in one piece, then count odd dots: 0 means circuit, 2 means path, more means none.'),
  codeQ(T, 'ag-c-strokes', 'euler', 'Fewest pen strokes', 'hard', 'Each piece with lines needs max(1, odd dots / 2) strokes.'),
  codeQ(T, 'ag-c-itinerary', 'euler', 'Use every ticket once', 'hard', 'Hierholzer with each stop\'s tickets sorted: take the smallest unused ticket, write a stop when it has none left, then reverse.'),
  codeQ(T, 'ag-c-dominoes', 'euler', 'One line of dominoes', 'medium', 'Numbers are dots and dominoes are lines (a double is a loop): check one piece and 0 or 2 odd counts.'),
  codeQ(T, 'ag-c-matching', 'matching', 'Mentors for everyone', 'medium', 'Kuhn: for each student, look for a free mentor or move a taken mentor\'s student along an augmenting path.'),
  codeQ(T, 'ag-c-perfect', 'matching', 'A job for every worker', 'medium', 'Find the maximum matching; YES exactly when it has size n.'),
  codeQ(T, 'ag-c-quiet-team', 'matching', 'A team of strangers', 'hard', 'Largest independent set = L + R − maximum matching (König).'),
  codeQ(T, 'ag-c-min-lines', 'matching', 'Sweep the weeds', 'hard', 'Rows on one side, columns on the other, a weed joins them: fewest passes = maximum matching (König).'),
  codeQ(T, 'ag-c-domino-board', 'matching', 'Dominoes on a broken board', 'hard', 'Colour like a chessboard: a domino pairs a black square with a white neighbour, so count a maximum matching.'),
  codeQ(T, 'ag-c-max-flow', 'max-flow', 'Water to the city', 'hard', 'Dinic: BFS levels, then push along level-increasing arcs with room; reverse arcs undo bad choices. Use 64 bits.'),
  codeQ(T, 'ag-c-disjoint-roads', 'max-flow', 'Trips that share no road', 'hard', 'Give every road capacity 1 both ways; the max flow from 1 to n is the number of trips.'),
  codeQ(T, 'ag-c-disjoint-towns', 'max-flow', 'Escorts that never meet', 'hard', 'Split each middle town into in → out with capacity 1, then run max flow.'),
  codeQ(T, 'ag-c-worker-limits', 'max-flow', 'Workers with limits', 'hard', 'Source → worker (capacity c_i), worker → job (1), job → sink (1); the max flow is the answer.'),
  codeQ(T, 'ag-c-cut-roads', 'min-cut', 'Stop the convoy', 'hard', 'The cheapest set of roads that separates 1 from n costs exactly the max flow.'),
  codeQ(T, 'ag-c-cut-towns', 'min-cut', 'Guard the towns', 'hard', 'Split each town with its guard cost as capacity, roads infinite; −1 if 1 and n share a road.'),
  codeQ(T, 'ag-c-projects', 'min-cut', 'Pick the profitable projects', 'hard', 'Source → profit, cost → sink, "needs" arcs infinite; answer = all positive profit − max flow.'),
  codeQ(T, 'ag-c-two-labels', 'min-cut', 'Sky or ground?', 'hard', 'Source → patch with the ground cost, patch → sink with the sky cost, touching patches c both ways: the min cut is the cheapest labelling.'),
  codeQ(T, 'ag-c-blocking-grid', 'cheatsheet', 'Trap the thief', 'hard', 'Split every open square into in → out with capacity 1; the max flow from S to E is the fewest guards.'),
]
