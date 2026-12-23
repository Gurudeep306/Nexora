import { codeQ } from '../../assemble'

const T = 'topo'

/** Judged coding problems, one per problem in scripts/learn/problems/topo_parts/ (lesson order). */
export const codeQuestions = [
  codeQ(T, 'topo-c-valid-order', 'dags', 'Is this order valid?', 'easy', 'Store each task\'s position, then check that every arrow points forward.'),
  codeQ(T, 'topo-c-first-tasks', 'dags', 'Where can you start?', 'easy', 'A task can go first exactly when no arrow points into it: in-degree 0.'),
  codeQ(T, 'topo-c-sink-walk', 'dags', 'Every walk ends', 'easy', 'Keep the smallest target per node and follow it; a DAG walk always stops.'),
  codeQ(T, 'topo-c-can-finish', 'kahn', 'Can every course be finished?', 'easy', 'Run Kahn\'s algorithm and check whether all n courses come out.'),
  codeQ(T, 'topo-c-count-done', 'kahn', 'How many can you pass?', 'medium', 'Kahn\'s algorithm passes exactly the courses not stuck on or behind a cycle.'),
  codeQ(T, 'topo-c-course-order', 'kahn', 'Smallest course order', 'medium', 'Kahn\'s algorithm with a min-heap instead of a queue.'),
  codeQ(T, 'topo-c-unique-order', 'kahn', 'Only one way?', 'medium', 'The order is unique exactly when the free set never holds two nodes.'),
  codeQ(T, 'topo-c-count-orders', 'kahn', 'How many orders?', 'hard', 'Bitmask DP over the set of tasks already placed.'),
  codeQ(T, 'topo-c-dfs-finish', 'dfs-order', 'Reverse finish order', 'medium', 'Iterative DFS with sorted neighbours; print the finish list reversed.'),
  codeQ(T, 'topo-c-back-edges', 'dfs-order', 'Count the back arrows', 'medium', 'Three colours: count arrows that reach a grey node.'),
  codeQ(T, 'topo-c-reach-count', 'dfs-order', 'How far does each task reach?', 'hard', 'Reverse topological order, OR the children\'s bitsets.'),
  codeQ(T, 'topo-c-semesters', 'schedule', 'Fewest semesters', 'medium', 'Kahn in rounds: each round is one semester.'),
  codeQ(T, 'topo-c-project-time', 'schedule', 'Finish the project', 'hard', 'In topological order, a task starts when its slowest requirement ends.'),
  codeQ(T, 'topo-c-first-stuck', 'schedule', 'The rule that breaks the plan', 'hard', 'Once the rules have a cycle they keep it: binary search the prefix.'),
  codeQ(T, 'topo-c-alien-order', 'schedule', 'The alien alphabet', 'hard', 'Neighbouring words give one rule each; then Kahn with a min-heap on letters.'),
  codeQ(T, 'topo-c-install', 'schedule', 'Install one package', 'hard', 'Walk arrows backwards from t to find what is needed, then a min-heap Kahn on that set.'),
  codeQ(T, 'topo-c-k-per-term', 'schedule', 'At most k per semester', 'hard', 'Bitmask DP over passed courses; try every way to pick k free ones.'),
  codeQ(T, 'topo-c-longest-path', 'longest-path', 'Longest chain of arrows', 'medium', 'DP in topological order: len[v] = max(len[u] + 1).'),
  codeQ(T, 'topo-c-count-paths', 'longest-path', 'Count the routes', 'medium', 'DP in topological order: ways[v] = sum of ways[u], mod 10^9+7.'),
  codeQ(T, 'topo-c-best-route', 'longest-path', 'Most valuable route', 'hard', 'Longest path from a with weights; keep "unreachable" apart from real values.'),
  codeQ(T, 'topo-c-dag-shortest', 'longest-path', 'Shortest paths with negative arrows', 'hard', 'Relax every arrow once in topological order; negative weights are fine.'),
  codeQ(T, 'topo-c-grid-climb', 'longest-path', 'Longest climb on a grid', 'hard', 'Arrows go uphill, so sorting cells by value is a topological order.'),
  codeQ(T, 'topo-c-route-print', 'longest-path', 'Longest flight route', 'hard', 'Longest distance to n in reverse order, then walk forward greedily.'),
  codeQ(T, 'topo-c-token-game', 'cheatsheet', 'Who wins the token game?', 'hard', 'Reverse topological order: W if some move reaches an L node.'),
  codeQ(T, 'topo-c-score-path', 'cheatsheet', 'Collect the most points', 'medium', 'best[v] = max(score[v], best[u] + score[v]) in topological order.'),
]
