import { codeQ } from '../../assemble'

const T = 'advanced-ds'

/** Judged coding problems, one per problem in scripts/learn/problems/advanced-ds.py. */
export const codeQuestions = [
  codeQ(T, 'ads-c-kth-ancestor', 'binary-lifting', 'The k-th boss', 'easy', 'Answer “who is k levels above v?” in O(log n) with a jump table.'),
  codeQ(T, 'ads-c-lca', 'binary-lifting', 'Lowest common manager', 'easy', 'Level the depths, then jump both nodes while they stay apart.'),
  codeQ(T, 'ads-c-tree-distance', 'binary-lifting', 'Roads between towns', 'medium', 'Weighted distance = dist[u] + dist[v] − 2·dist[lca].'),
  codeQ(T, 'ads-c-path-min', 'binary-lifting', 'The weakest bridge', 'medium', 'Keep the smallest edge of every jump next to the jump table.'),
  codeQ(T, 'ads-c-sqrt-sum', 'sqrt-decomposition', 'Shop totals', 'easy', 'Point updates and range sums with blocks of √n.'),
  codeQ(T, 'ads-c-range-add', 'sqrt-decomposition', 'Raise a whole street', 'medium', 'Range add and range sum: whole blocks keep a pending add.'),
  codeQ(T, 'ads-c-count-ge', 'sqrt-decomposition', 'How many reach the bar?', 'hard', 'Count values ≥ x in a range with sorted blocks and point updates.'),
  codeQ(T, 'ads-c-distinct', 'mo', 'Different values in a range', 'medium', 'Offline distinct counts with Mo’s order and a count per value.'),
  codeQ(T, 'ads-c-equal-pairs', 'mo', 'Matching pairs', 'medium', 'Pairs i < j with a[i] = a[j] inside each range.'),
  codeQ(T, 'ads-c-power-sum', 'mo', 'Weighted repeats', 'hard', 'Sum of count² × value over a range, kept up to date as the window slides.'),
  codeQ(T, 'ads-c-top-count', 'mo', 'How common is the most common?', 'hard', 'The highest frequency in a range: keep a count of counts so removals stay O(1).'),
  codeQ(T, 'ads-c-kth-range', 'persistent-segment-tree', 'K-th smallest in a range', 'medium', 'Two versions of a counting tree, walked down together.'),
  codeQ(T, 'ads-c-count-less', 'persistent-segment-tree', 'Below the line, online', 'medium', 'Count values < x in a[l..r] when each query depends on the last answer.'),
  codeQ(T, 'ads-c-versions', 'persistent-segment-tree', 'Every version of an array', 'medium', 'Change a cell of any old version to make a new one, and sum ranges of any version.'),
  codeQ(T, 'ads-c-distinct-online', 'persistent-segment-tree', 'Different values, online', 'hard', 'Mark only the last copy of each value, version by version.'),
  codeQ(T, 'ads-c-order-set', 'treap', 'A ranked set', 'medium', 'Insert, delete, k-th smallest and rank with a treap of sizes.'),
  codeQ(T, 'ads-c-reverse', 'treap', 'Flip the pieces', 'medium', 'Many range reversals with an implicit treap and a lazy flag.'),
  codeQ(T, 'ads-c-cut-paste', 'treap', 'Cut and paste', 'medium', 'Move a block of the sequence to the front, many times.'),
  codeQ(T, 'ads-c-reverse-sum', 'treap', 'Flip and add up', 'hard', 'Range reversals mixed with range sums on an implicit treap.'),
  codeQ(T, 'ads-c-path-sum', 'heavy-light', 'Tolls on the way', 'medium', 'Path sums with point updates: O(log n) chains, one range each.'),
  codeQ(T, 'ads-c-path-max', 'heavy-light', 'The tallest tower on the way', 'hard', 'Path maximum with point updates, with a segment tree on the chains.'),
  codeQ(T, 'ads-c-subtree-path', 'heavy-light', 'Departments and chains', 'hard', 'Add to a whole subtree, sum along a path: one numbering for both.'),
  codeQ(T, 'ads-c-paths-k', 'centroid', 'Exactly k roads apart', 'hard', 'Count pairs at distance k by combining depths at each centroid.'),
  codeQ(T, 'ads-c-nearest-red', 'centroid', 'Nearest red town', 'hard', 'Paint nodes and ask for the closest painted one through centroid ancestors.'),
  codeQ(T, 'ads-c-paths-le', 'centroid', 'Close enough', 'hard', 'Count pairs at distance at most k: sorted depths and two pointers per centroid.'),
]
