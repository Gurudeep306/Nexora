import type { Question } from '../../../questions/types'

const T = 'advanced-ds'

/** Quiz questions for binary lifting, square-root decomposition and Mo’s algorithm. */
export const questions1: Question[] = [
  // ── Binary lifting
  {
    id: 'ads-q-lift-fill', topic: T, page: 'binary-lifting', kind: 'numeric', difficulty: 'easy',
    title: 'The next table entry',
    prompt: 'Next comes up[1][8], the node 2 steps above 8. In this tree, 8’s parent is 6 and 6’s parent is 3. What is up[1][8]?',
    answer: 3,
    hint: 'up[1][v] = up[0][ up[0][v] ]: one step, then one more.',
    explain: 'One step up from 8 is 6, and one step up from 6 is 3, so up[1][8] = up[0][6] = 3. Answering 6 takes only one step; the row b holds jumps of 2ᵇ, and row 1 means 2 steps.',
  },
  {
    id: 'ads-q-kth-next', topic: T, page: 'binary-lifting', kind: 'numeric', difficulty: 'easy',
    title: 'Which row next?',
    prompt: 'We are at node 11 with 8 steps still to go. Which row b of the table (the row of jumps of 2ᵇ) is used next?',
    answer: 3,
    explain: '8 = 2³, so one jump with row 3 finishes it. Rows 0 and 1 were already used for the bits 1 and 2 of 11 = 1011₂; bit 2 is 0, so row 2 is skipped.',
  },
  {
    id: 'ads-q-lca-skip', topic: T, page: 'binary-lifting', kind: 'mcq', difficulty: 'medium',
    title: 'Take the big jump?',
    prompt: 'u = 11 and v = 9 are at the same depth. A jump of 4 would take both of them to node 0. What does the algorithm do?',
    options: [
      'Refuses it: landing on one node might be above the LCA',
      'Takes it: node 0 is a common ancestor, so it is the answer',
      'Takes it and then walks down again',
      'Stops: the LCA must be node 0',
    ],
    answer: 0,
    explain: 'Both landing on 0 only proves 0 is some common ancestor, maybe far above the lowest one. The loop takes a jump only when u and v land on different nodes, so they stay below the LCA; here the LCA is 1, not 0.',
  },
  {
    id: 'ads-q-lift-memory', topic: T, page: 'binary-lifting', kind: 'numeric', difficulty: 'easy',
    title: 'How big is the table?',
    prompt: 'A tree has 100,000 nodes and the table has LOG = 17 rows. How many entries does up hold?',
    answer: 1700000,
    explain: 'One entry per row per node: 17 × 100,000 = 1,700,000 integers, about 6.8 MB. That is the O(n log n) memory of binary lifting.',
  },
  {
    id: 'ads-q-kth-count', topic: T, page: 'binary-lifting', kind: 'numeric', difficulty: 'easy',
    title: 'Counting jumps',
    prompt: 'How many table jumps does kth(v, 13) make?',
    answer: 3,
    explain: '13 = 1101₂ = 8 + 4 + 1 has three 1-bits, so three jumps. The number of jumps is the number of 1-bits of k, never more than LOG.',
  },
  {
    id: 'ads-q-lca-why', topic: T, page: 'binary-lifting', kind: 'mcq', difficulty: 'medium',
    title: 'The last line',
    prompt: 'After the loop, why does lca return up[0][u] and not u?',
    options: [
      'The loop leaves u and v just below the LCA, so the LCA is their parent',
      'u is always the root after the loop',
      'It returns the parent to skip the case u = v',
      'up[0][u] is the deepest node of the tree',
    ],
    answer: 0,
    explain: 'The loop only jumps while u and v stay apart, so it stops with them on different nodes whose parent is shared: the LCA. Returning u would give a child of the answer. The case u = v is handled before the loop.',
  },
  {
    id: 'ads-q-lca-dist', topic: T, page: 'binary-lifting', kind: 'numeric', difficulty: 'medium',
    title: 'Distance through the LCA',
    prompt: 'depth[12] = 5, depth[9] = 4 and their LCA is node 1 at depth 1. How many edges are on the path 12–9?',
    answer: 7,
    hint: 'Up from each node to the LCA.',
    explain: 'dist = depth[u] + depth[v] − 2·depth[lca] = 5 + 4 − 2 = 7: four edges up from 12 to 1, three from 9 to 1. Forgetting the factor 2 gives 8.',
  },

  // ── Square-root decomposition
  {
    id: 'ads-q-sqrt-block', topic: T, page: 'sqrt-decomposition', kind: 'mcq', difficulty: 'easy',
    title: 'The last block',
    prompt: 'Blocks hold 4 cells. The query sum(1, 10) has added block 1 (cells 4..7). What happens with block 2 (cells 8..11)?',
    options: [
      'Its cells 8, 9 and 10 are added one by one',
      'Its stored sum is added',
      'Its stored sum is added and a[11] is subtracted',
      'It is skipped',
    ],
    answer: 0,
    explain: 'Block 2 is only partly inside the range (cell 11 is not), so its stored sum would be wrong. The loose cells 8, 9, 10 are added alone. Adding the sum and subtracting a[11] also works but needs a second rule; the standard loop just walks the loose cells.',
  },
  {
    id: 'ads-q-sqrt-b', topic: T, page: 'sqrt-decomposition', kind: 'numeric', difficulty: 'easy',
    title: 'Pick the block size',
    prompt: 'An array has 10,000 cells. A query costs about B loose cells plus n / B block sums. Which B balances the two?',
    answer: 100,
    explain: 'B + n / B is smallest when B = n / B, that is B = √n = 100: about 100 + 100 steps. B = 10 leaves 1,000 blocks; B = 1,000 leaves up to a thousand loose cells at each end.',
  },
  {
    id: 'ads-q-sqrt-cost', topic: T, page: 'sqrt-decomposition', kind: 'mcq', difficulty: 'medium',
    title: 'Worst query',
    prompt: 'n = 10,000 and B = 100. Roughly how many cells and block sums can one query read in the worst case?',
    options: ['About 300', 'About 100', 'About 10,000', 'About 14'],
    answer: 0,
    explain: 'Up to 99 loose cells at the left, up to 99 at the right, and up to 100 block sums between: about 300, which is O(√n). 14 is log₂ n, the cost of a segment tree.',
  },
  {
    id: 'ads-q-sqrt-update', topic: T, page: 'sqrt-decomposition', kind: 'mcq', difficulty: 'easy',
    title: 'What an update touches',
    prompt: 'With B = 4, you set a[5] = 2 where it used to be 9. What else must change?',
    options: [
      'Only block 1’s sum, which drops by 7',
      'Every block sum from block 1 onwards',
      'Nothing: block sums are recomputed by each query',
      'All block sums, since B depends on the values',
    ],
    answer: 0,
    explain: 'a[5] lives in block ⌊5 / 4⌋ = 1, and only that block’s sum includes it: add 2 − 9 = −7. Updating later blocks would be the prefix-sum mistake, which makes updates O(n).',
  },
  {
    id: 'ads-q-sqrt-countx', topic: T, page: 'sqrt-decomposition', kind: 'mcq', difficulty: 'hard',
    title: 'Count the big ones',
    prompt: 'Queries ask "how many values in a[l..r] are at least x?" with point updates. What should each block store?',
    options: [
      'A sorted copy of its values, searched with binary search',
      'Its maximum',
      'Its sum',
      'The number of values at least x',
    ],
    answer: 0,
    explain: 'A sorted copy answers "how many ≥ x" in O(log B) for a whole block, for any x. The maximum only tells whether the count is zero; a stored count works for one fixed x only. An update re-sorts one block in O(B).',
  },
  {
    id: 'ads-q-sqrt-fill', topic: T, page: 'sqrt-decomposition', kind: 'fill', difficulty: 'medium',
    title: 'The whole-block loop',
    prompt: 'Fill in the middle loop that adds whole blocks.',
    lang: 'python',
    code: `while l <= r and l % B:
    s += a[l]; l += 1
while l + B - 1 <= r:
    s += block[[[0]]]
    l += [[1]]
while l <= r:
    s += a[l]; l += 1`,
    blanks: [['l // B', 'l//B'], ['B']],
    explain: 'Here l is at the start of a block, so its block is l // B, and the next block starts B cells later. Writing block[l] would read the wrong summary; l += 1 would add the same block B times.',
  },

  // ── Mo’s algorithm
  {
    id: 'ads-q-mo-window', topic: T, page: 'mo', kind: 'numeric', difficulty: 'medium',
    title: 'The next answer',
    prompt: 'The array is 1, 2, 1, 3, 2, 2, 4, 1. The window moves from [1, 5] to the next query [2, 7]. How many different values will it report?',
    answer: 4,
    explain: 'a[2..7] = 1, 3, 2, 2, 4, 1 holds 1, 2, 3 and 4. When a[1] = 2 leaves, count[2] stays above 0 (two more 2s remain), so 2 still counts.',
  },
  {
    id: 'ads-q-mo-next', topic: T, page: 'mo', kind: 'numeric', difficulty: 'easy',
    title: 'Moves to the next query',
    prompt: 'The window is [0, 15]. The next query in Mo’s order is [4, 10]. How many cells do L and R move in total?',
    answer: 9,
    explain: 'L moves from 0 to 4 (4 cells) and R from 15 to 10 (5 cells): 9 moves, each one add or remove.',
  },
  {
    id: 'ads-q-mo-when', topic: T, page: 'mo', kind: 'multi', difficulty: 'medium',
    title: 'When Mo fits',
    prompt: 'Select every condition Mo’s algorithm (the basic version) needs.',
    options: [
      'All queries are known before answering any',
      'Adding or removing one cell updates the answer quickly',
      'The array does not change between queries',
      'The answer can be merged from two halves',
    ],
    answers: [0, 1, 2],
    explain: 'Mo reorders the queries, so it must see them all first, and it slides a window cell by cell, so add and remove must be cheap; updates need the extended version with time. Merging halves is what a segment tree needs, and Mo does not.',
  },
  {
    id: 'ads-q-mo-cost', topic: T, page: 'mo', kind: 'mcq', difficulty: 'medium',
    title: 'How many moves?',
    prompt: 'n = q = 100,000. About how many single-cell moves does Mo’s algorithm make in the worst case?',
    options: ['About 6·10⁷', 'About 2·10⁵', 'About 10¹⁰', 'About 1.7·10⁶'],
    answer: 0,
    explain: '(n + q)·√n ≈ 2·10⁵ × 316 ≈ 6·10⁷, a second or less of work. Answering each query from scratch is n·q = 10¹⁰.',
  },
  {
    id: 'ads-q-mo-pairs', topic: T, page: 'mo', kind: 'numeric', difficulty: 'medium',
    title: 'Equal pairs',
    prompt: 'The window answers "how many pairs i < j have a[i] = a[j]?". It holds three 7s. One more 7 enters. By how much does the answer grow?',
    answer: 3,
    explain: 'The new 7 pairs with each of the 3 already inside, so add count[7] before raising it. Removing a 7 does the opposite: lower the count, then subtract it.',
  },
  {
    id: 'ads-q-mo-online', topic: T, page: 'mo', kind: 'mcq', difficulty: 'hard',
    title: 'Answers needed at once',
    prompt: 'Each query’s l and r are given XOR the previous answer, so you only learn a query after answering the one before. What happens to Mo’s algorithm?',
    options: [
      'It cannot be used: it needs all queries in advance to sort them',
      'It still works, just slower',
      'It works if B is chosen as n instead of √n',
      'It works after sorting the array',
    ],
    answer: 0,
    explain: 'This trick forces "online" answers, so the queries cannot be reordered, and reordering is all of Mo’s speed. Use a structure that answers each query alone: a persistent segment tree, for example, counts distinct values online.',
  },
]
