import type { Question } from '../../../questions/types'

const T = 'advanced-ds'

/** Quiz questions for heavy-light and centroid decomposition. */
export const questions3: Question[] = [
  // ── Heavy-light decomposition
  {
    id: 'ads-q-hld-heavy', topic: T, page: 'heavy-light', kind: 'numeric', difficulty: 'easy',
    title: 'The next heavy child',
    prompt: 'Node 2 has two children: 5 (subtree size 1) and 11 (subtree size 2). Which one is its heavy child?',
    answer: 11,
    explain: 'The heavy child is the child with the biggest subtree: 11, with 2 nodes. The edge 2–11 becomes heavy and 5 starts its own chain. The child’s number or order does not matter, only its size.',
  },
  {
    id: 'ads-q-hld-total', topic: T, page: 'heavy-light', kind: 'numeric', difficulty: 'medium',
    title: 'Finish the path sum',
    prompt: 'The sum so far is 12. Now u = 0 and v = 9 share one chain, at positions 0 to 4, whose values are 4, 2, 1, 8, 1. What is the path sum?',
    answer: 28,
    explain: 'One last range query adds positions 0..4: 4 + 2 + 1 + 8 + 1 = 16, and 12 + 16 = 28. The whole path 9–12 took two range queries.',
  },
  {
    id: 'ads-q-hld-light', topic: T, page: 'heavy-light', kind: 'mcq', difficulty: 'medium',
    title: 'Why so few chains?',
    prompt: 'Why does a path from any node to the root cross at most about log₂ n chains?',
    options: [
      'Each light edge on the way up at least doubles the subtree size',
      'Chains are always about log₂ n nodes long',
      'The tree is balanced by the decomposition',
      'There are only log₂ n chains in the whole tree',
    ],
    answer: 0,
    explain: 'Going up a light edge, the parent’s subtree holds the child’s and a heavy sibling’s at least as big: more than double. Sizes stay ≤ n, so this happens at most log₂ n times. The tree itself is not rebalanced, chains can be long, and there can be many chains.',
  },
  {
    id: 'ads-q-hld-subtree', topic: T, page: 'heavy-light', kind: 'numeric', difficulty: 'medium',
    title: 'Where does the subtree end?',
    prompt: 'Node v has pos[v] = 7 and a subtree of 2 nodes. What is the last position of its subtree in the base array?',
    answer: 8,
    explain: 'The DFS numbers a whole subtree before leaving it, so the subtree fills pos[v] .. pos[v] + size[v] − 1 = 7 .. 8. One range query covers it.',
  },
  {
    id: 'ads-q-hld-cost', topic: T, page: 'heavy-light', kind: 'mcq', difficulty: 'easy',
    title: 'Cost of a path query',
    prompt: 'With a segment tree on the base array, what does one path query cost?',
    options: ['O(log² n)', 'O(log n)', 'O(√n)', 'O(n)'],
    answer: 0,
    explain: 'O(log n) chain pieces, each an O(log n) range query. (The chain count is small in practice, so it often runs closer to O(log n).)',
  },
  {
    id: 'ads-q-hld-edge', topic: T, page: 'heavy-light', kind: 'mcq', difficulty: 'hard',
    title: 'Tolls on roads',
    prompt: 'Each road’s toll is stored at its lower town. On the last shared chain, u is above v. Which range gives the right tolls?',
    options: ['pos[u] + 1 .. pos[v]', 'pos[u] .. pos[v]', 'pos[u] .. pos[v] − 1', 'pos[u] − 1 .. pos[v]'],
    answer: 0,
    explain: 'u is the LCA, and its stored toll belongs to the road above it, which is not on the path. So start one past it. pos[u] .. pos[v] adds that extra road; ending at pos[v] − 1 drops the road into v.',
  },

  // ── Centroid decomposition
  {
    id: 'ads-q-cen-piece', topic: T, page: 'centroid', kind: 'numeric', difficulty: 'medium',
    title: 'Is 3 a centroid?',
    prompt: 'The tree has 11 nodes. Removing node 3 leaves three pieces: {0, 1, 2, 9, 10}, {4, 5, 6} and {7, 8}. What is the size of the biggest piece?',
    answer: 5,
    explain: 'The biggest piece has 5 nodes, and 5 ≤ 11 / 2 = 5.5. Every piece is small enough, so 3 is a centroid and the walk stops here.',
  },
  {
    id: 'ads-q-cen-depth', topic: T, page: 'centroid', kind: 'numeric', difficulty: 'medium',
    title: 'Levels of the centroid tree',
    prompt: 'A tree has 1,000 nodes. Each level of the centroid tree at least halves the piece size. At most how many levels can it have?',
    answer: 10,
    explain: 'Piece sizes are at most 1000, 500, 250, 125, 62, 31, 15, 7, 3, 1: ten levels, ⌊log₂ 1000⌋ + 1. So each node has at most 10 centroid ancestors.',
  },
  {
    id: 'ads-q-cen-exists', topic: T, page: 'centroid', kind: 'mcq', difficulty: 'easy',
    title: 'Always a centroid?',
    prompt: 'Which trees have a centroid (every piece after removing it has at most n / 2 nodes)?',
    options: ['Every tree', 'Only binary trees', 'Only trees with an odd number of nodes', 'Only balanced trees'],
    answer: 0,
    explain: 'Walking towards the side with more than n / 2 nodes never turns back and must stop, so every tree has one (a path with an even number of nodes has two). This is why the decomposition always works.',
  },
  {
    id: 'ads-q-cen-path', topic: T, page: 'centroid', kind: 'mcq', difficulty: 'hard',
    title: 'The centroid on a path',
    prompt: 'For two nodes u and v, which centroid is certainly on the path u–v?',
    options: [
      'Their lowest common ancestor in the centroid tree',
      'The root of the centroid tree',
      'u’s parent in the centroid tree',
      'The centroid closest to u in the original tree',
    ],
    answer: 0,
    explain: 'u and v stay in one piece until a centroid c on their path is removed, which splits them. That c is the last centroid whose piece holds both: their LCA in the centroid tree. The root is on the path only if the path happens to cross it.',
  },
  {
    id: 'ads-q-cen-nearest', topic: T, page: 'centroid', kind: 'numeric', difficulty: 'medium',
    title: 'Nearest marked node',
    prompt: 'v’s centroid ancestors, with distances, are a (3), b (1) and v itself (0). Stored nearest marked distances: best[a] = 1, best[b] = 4, best[v] = ∞. What does nearest(v) return?',
    answer: 4,
    explain: 'Take the minimum of best[c] + dist(v, c): 1 + 3 = 4, 4 + 1 = 5, ∞ + 0 = ∞. So 4. The marked node behind best[a] is reached through a, the centroid on that path.',
  },
]
