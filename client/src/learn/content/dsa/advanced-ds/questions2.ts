import type { Question } from '../../../questions/types'

const T = 'advanced-ds'

/** Quiz questions for persistent segment trees and treaps. */
export const questions2: Question[] = [
  // ── Persistent segment trees
  {
    id: 'ads-q-persist-nodes', topic: T, page: 'persistent-segment-tree', kind: 'numeric', difficulty: 'easy',
    title: 'Nodes for the next version',
    prompt: 'Version 1 is ready. The next update sets a[0] = 6 in the same 4-cell array. How many new nodes will version 2 make?',
    answer: 3,
    explain: 'One new node per level on the path from the root to leaf 0: [0,3], [0,1] and [0,0]. The tree over 4 cells has 3 levels. Every other node is shared with version 1.',
  },
  {
    id: 'ads-q-pkth-dir', topic: T, page: 'persistent-segment-tree', kind: 'mcq', difficulty: 'medium',
    title: 'Left or right?',
    prompt: 'We want the 1st smallest among the values 5–8, and the left half (values 5–6) holds 1 of them. Where does the walk go?',
    options: ['Left, still looking for the 1st', 'Right, looking for the 1st', 'Right, looking for the 0th', 'It stops: the answer is 5'],
    answer: 0,
    explain: 'k = 1 ≤ 1 = left count, so the answer is among the values 5–6: go left in both trees with k unchanged. Going right is only for k greater than the left count, after subtracting it.',
  },
  {
    id: 'ads-q-persist-memory', topic: T, page: 'persistent-segment-tree', kind: 'numeric', difficulty: 'medium',
    title: 'Cost of one version',
    prompt: 'A segment tree covers 2¹⁷ = 131,072 cells. How many new nodes does one persistent point update create?',
    answer: 18,
    explain: 'The tree has 17 levels of splitting plus the leaf level: 18 nodes on a root-to-leaf path, and each gets a fresh copy. A full copy would be about 262,000 nodes.',
  },
  {
    id: 'ads-q-persist-why', topic: T, page: 'persistent-segment-tree', kind: 'mcq', difficulty: 'easy',
    title: 'Why old versions survive',
    prompt: 'Why can version 0 still be queried after a hundred later updates?',
    options: [
      'No node is ever changed after it is made; updates build new nodes',
      'Each update stores a full copy of the tree',
      'Each update records how to undo it',
      'Old versions are rebuilt when asked for',
    ],
    answer: 0,
    explain: 'Updates only create nodes, and new nodes point to old ones, never the other way. So everything reachable from the old root is exactly as it was. Full copies would also work but cost O(n) per update.',
  },
  {
    id: 'ads-q-pkth-diff', topic: T, page: 'persistent-segment-tree', kind: 'numeric', difficulty: 'medium',
    title: 'The new k',
    prompt: 'Looking for the 4th smallest in a[l..r]: the left child counts 5 in version r + 1 and 2 in version l. The walk goes right. What is k there?',
    answer: 1,
    explain: 'a[l..r] has 5 − 2 = 3 values in the left half. 4 > 3, so go right and look for the 4 − 3 = 1st value there. Subtracting 5 (the count of version r + 1 alone) would count values outside the range.',
  },
  {
    id: 'ads-q-persist-match', topic: T, page: 'persistent-segment-tree', kind: 'match', difficulty: 'easy',
    title: 'Which version?',
    prompt: 'Version i holds a[0..i−1]. Match each part of the array with the tree that counts it.',
    left: ['a[0..r]', 'a[0..l−1]', 'a[l..r]', 'nothing yet'],
    right: ['version r + 1', 'version l', 'version r + 1 minus version l', 'version 0'],
    explain: 'Version i has seen i values, so a[0..r] (r + 1 values) is version r + 1 and a[0..l−1] is version l. Their difference is a[l..r]. Version 0 is the empty tree.',
  },

  // ── Treaps
  {
    id: 'ads-q-treap-rot', topic: T, page: 'treap', kind: 'numeric', difficulty: 'medium',
    title: 'How many rotations?',
    prompt: 'Key 40 with priority 90 was just hung under 50 (priority 40), whose parent is the root 30 (priority 70). How many rotations follow?',
    answer: 2,
    explain: '90 > 40, so rotate 40 above 50; then 90 > 70, so rotate 40 above 30. Now 40 is the root and nothing is above it: 2 rotations.',
  },
  {
    id: 'ads-q-split-next', topic: T, page: 'treap', kind: 'mcq', difficulty: 'medium',
    title: 'Where does 30 go?',
    prompt: 'Splitting at k = 45, the walk reaches node 30. Where do 30 and its subtrees go?',
    options: [
      '30 and its left subtree go to the left part; its right subtree is split next',
      '30 and its right subtree go to the right part',
      '30 alone goes left; both subtrees are split',
      'The whole subtree of 30 goes left',
    ],
    answer: 0,
    explain: '30 < 45, so 30 and everything smaller (its left subtree) belong to the left part. Its right subtree can hold keys on both sides of 45, so the walk continues there.',
  },
  {
    id: 'ads-q-treap-unique', topic: T, page: 'treap', kind: 'mcq', difficulty: 'medium',
    title: 'How many treaps?',
    prompt: 'Five keys, each with a different priority. How many treaps hold exactly these pairs?',
    options: ['Exactly one', 'One per insertion order: 120', '42, the number of BST shapes', 'Two: rotating left or right'],
    answer: 0,
    explain: 'The highest priority must be the root; keys below it go left, above it go right; repeat in each side. Every choice is forced, so the tree is unique. That is why insertion order cannot hurt a treap.',
  },
  {
    id: 'ads-q-treap-merge', topic: T, page: 'treap', kind: 'mcq', difficulty: 'easy',
    title: 'Who stays on top?',
    prompt: 'merge(a, b) gets roots a (priority 30) and b (priority 80). Every key of a is smaller. What happens?',
    options: [
      'b stays the root; a is merged into b’s left subtree',
      'a stays the root; b is merged into a’s right subtree',
      'The smaller key becomes the root',
      'Both become children of a new root',
    ],
    answer: 0,
    explain: 'The heap rule puts the higher priority on top: b. Since a’s keys are all smaller, they belong to b’s left, so merge(a, b.left) becomes b’s new left subtree.',
  },
  {
    id: 'ads-q-treap-implicit', topic: T, page: 'treap', kind: 'mcq', difficulty: 'hard',
    title: 'A treap without keys',
    prompt: 'An implicit treap stores a sequence with no keys. What tells split(t, k) where to cut?',
    options: [
      'Subtree sizes: the left subtree’s size is the number of elements before a node',
      'The priorities',
      'The values stored in the nodes',
      'A separate array of positions',
    ],
    answer: 0,
    explain: 'A node’s position is the size of its left subtree plus everything already passed on the left. split goes left when k ≤ size(left), otherwise takes the node and its left subtree. Positions never need to be stored, so a cut or paste shifts them for free.',
  },
  {
    id: 'ads-q-treap-order', topic: T, page: 'treap', kind: 'order', difficulty: 'easy',
    title: 'Insert with split and merge',
    prompt: 'Put the steps of insert(key) in order.',
    items: [
      'split the treap at key into a (smaller) and b (the rest)',
      'make a new node with a random priority',
      'merge a with the new node',
      'merge that result with b',
    ],
    explain: 'Split makes room, the node is created, and the two merges glue the three pieces back in key order. Merging b first would break the rule that merge’s left part has the smaller keys.',
  },
]
