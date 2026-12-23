import { codeQ } from '../../assemble'

const T = 'mst-dsu'

/** Judged coding problems, one per problem in scripts/learn/problems/mst_dsu_parts/ (lesson order). */
export const codeQuestions = [
  codeQ(T, 'mst-c-friends', 'disjoint-sets', 'Are they friends yet?', 'easy', 'Union-find: union on every friendship, compare roots for every question.'),
  codeQ(T, 'mst-c-count-groups', 'disjoint-sets', 'Groups after each road', 'medium', 'Start with n groups and subtract one on every union that joins two different roots.'),
  codeQ(T, 'mst-c-largest', 'disjoint-sets', 'The biggest group so far', 'medium', 'Keep size at each root; after each union the answer is the larger of the old best and the new size.'),
  codeQ(T, 'mst-c-redundant', 'disjoint-sets', 'The cable that closes a loop', 'medium', 'The first cable whose two ends already share a root closes a loop.'),
  codeQ(T, 'mst-c-group-size', 'fast-dsu', 'How big is my group?', 'medium', 'Union by size; answer a question with size[find(x)].'),
  codeQ(T, 'mst-c-group-money', 'fast-dsu', 'Shared wallets', 'medium', 'Keep the total money at each root and add the smaller root\'s total into the bigger one on a union.'),
  codeQ(T, 'mst-c-equations', 'fast-dsu', 'Equal or not equal?', 'medium', 'Union every "==" first, then check that no "!=" joins two names with the same root.'),
  codeQ(T, 'mst-c-shared-ids', 'fast-dsu', 'Same person, many accounts', 'medium', 'Union each account with the first account seen with each phone number; the roots and their sizes are the people.'),
  codeQ(T, 'mst-c-kruskal', 'kruskal', 'Cheapest road network', 'medium', 'Sort roads by cost and take each one whose ends have different roots; print -1 if fewer than n − 1 are taken.'),
  codeQ(T, 'mst-c-mst-edges', 'kruskal', 'Which roads to build', 'medium', 'Kruskal with ties broken by input order; remember the indices it takes, then sort them.'),
  codeQ(T, 'mst-c-max-spanning', 'kruskal', 'The most valuable network', 'medium', 'Kruskal with the roads sorted from most valuable down.'),
  codeQ(T, 'mst-c-clusters', 'kruskal', 'Split into k teams', 'hard', 'Kruskal until k groups remain; the next road between two groups is the spacing.'),
  codeQ(T, 'mst-c-some-built', 'kruskal', 'Some roads already exist', 'hard', 'Union every built road first at no cost, then Kruskal on the rest.'),
  codeQ(T, 'mst-c-prim-table', 'prim', 'Wiring every building', 'hard', 'Prim with a key array: n rounds, each picks the smallest key and lowers the others, O(n²).'),
  codeQ(T, 'mst-c-points', 'prim', 'Connect all the points', 'hard', 'All pairs are edges: Prim with a key array over the points, cost = Manhattan distance.'),
  codeQ(T, 'mst-c-wells', 'prim', 'Wells and pipes', 'hard', 'Add node 0 with a road of cost well[i] to each house, then find the MST.'),
  codeQ(T, 'mst-c-cable', 'mst-properties', 'The most expensive cable', 'medium', 'Kruskal; the answer is the cost of the last road it takes.'),
  codeQ(T, 'mst-c-bottleneck', 'mst-properties', 'The gentlest route', 'hard', 'Build the MST, then from every town walk the tree carrying the largest edge so far.'),
  codeQ(T, 'mst-c-unique', 'mst-properties', 'Only one best network?', 'hard', 'Process roads a whole cost group at a time: count candidates before any union; more candidates than unions means not unique.'),
  codeQ(T, 'mst-c-second', 'mst-properties', 'The second-best network', 'hard', 'For each road outside the tree, swap out the largest tree edge on its loop that is strictly cheaper; keep the best.'),
  codeQ(T, 'mst-c-edge-queries', 'mst-properties', 'What if we add this road?', 'hard', 'The new road replaces the largest edge on its tree path if it is cheaper than it.'),
  codeQ(T, 'mst-c-critical', 'mst-properties', 'Critical and optional edges', 'hard', 'Leave an edge out: cost rises → critical. Else force it in: same cost → possible. Else never.'),
  codeQ(T, 'mst-c-destroy', 'connectivity', 'Roads closing one by one', 'hard', 'Play the closures backwards: start with no roads and union them in reverse order.'),
  codeQ(T, 'mst-c-parity', 'connectivity', 'Odd or even?', 'hard', 'Prefix parities: "a b odd" says p(a−1) and p(b) differ. Union-find storing parity to the parent; stop at the first contradiction.'),
  codeQ(T, 'mst-c-still-bipartite', 'connectivity', 'Still two teams?', 'hard', 'Parity union-find where every rivalry says "different"; once two rivals have the same parity in one group, print 0 from then on.'),
  codeQ(T, 'mst-c-weights', 'connectivity', 'Heavier by how much?', 'hard', 'Union-find storing how much heavier each node is than its parent; add along the path.'),
  codeQ(T, 'mst-c-islands', 'connectivity', 'Islands rising from the sea', 'hard', 'Each new land cell is a new island; union it with land neighbours, subtracting one per successful union.'),
  codeQ(T, 'mst-c-limits', 'connectivity', 'Under the weight limit', 'hard', 'Sort questions by limit and roads by number; add roads below the limit before answering each question.'),
  codeQ(T, 'mst-c-swim', 'cheatsheet', 'Swim when the water rises', 'hard', 'Open cells from lowest to highest, union with open neighbours, stop when the corners share a root.'),
  codeQ(T, 'mst-c-all-friends', 'cheatsheet', 'When is everyone connected?', 'medium', 'Sort the log by time and union until one group is left.'),
]
