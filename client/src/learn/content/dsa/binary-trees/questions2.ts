import type { Question } from '../../../questions/types'

const T = 'binary-trees'

export const questions2: Question[] = [
  /* ── 5. Height ── */
  {
    id: 'bt-q-height-next', topic: T, page: 'height-depth', kind: 'numeric', difficulty: 'easy',
    title: 'What will 3 answer?',
    prompt: '2 has just returned height 3. The walk now goes to 3, whose only child is the leaf 6. What height will 3 return?',
    answer: 2,
    explain: '6 is a leaf, so it returns 1 + max(0, 0) = 1. Then 3 returns 1 + max(0, 1) = 2. The missing left child counts as 0, not as "undefined".',
  },
  {
    id: 'bt-q-height-value', topic: T, page: 'height-depth', kind: 'numeric', difficulty: 'easy',
    title: 'Height of a chain',
    prompt: 'A tree is `1 2 null 3 null 4` in level order (each node has only a left child). What does height(root) return, counting nodes?',
    answer: 4,
    explain: 'The tree is the chain 1 → 2 → 3 → 4, so the longest root-to-leaf path has 4 nodes. Counting edges would give 3; this course counts nodes, like LeetCode’s maximum depth.',
  },
  {
    id: 'bt-q-depth-direction', topic: T, page: 'height-depth', kind: 'match', difficulty: 'medium',
    title: 'Which way does it flow?',
    prompt: 'Match each quantity with how you compute it.',
    left: ['Depth of a node', 'Height of a node', 'Number of nodes in a subtree', 'Sum of values on the path from the root'],
    right: ['Passed down: parent’s + 1', 'Returned up: 1 + max of the children', 'Returned up: 1 + left + right', 'Passed down: parent’s + own value'],
    explain: 'Anything about the path above a node (depth, running sum) is known first by the parent and passed down, preorder style. Anything about the subtree below (height, size) needs the children first and is returned up, postorder style.',
  },
  {
    id: 'bt-q-height-null', topic: T, page: 'height-depth', kind: 'mcq', difficulty: 'medium',
    title: 'The base case',
    prompt: 'You want height in EDGES (a single node has height 0). What should height(null) return?',
    options: ['0', '−1', '1', 'It never gets called'],
    answer: 1,
    explain: 'With height = 1 + max(L, R), a leaf must get 1 + max(−1, −1) = 0, so null must return −1. Returning 0 gives the node-counting version. The only difference between the two conventions is the base case.',
  },
  {
    id: 'bt-q-balanced-verdict', topic: T, page: 'height-depth', kind: 'mcq', difficulty: 'medium',
    title: 'Predict the verdict',
    prompt: 'Look at the whole tree. Will the check report it as balanced?',
    options: [
      'Yes, every node is fine',
      'No: at the root the left side has height 3 and the right side height 1',
      'No: node 4 is unbalanced',
      'No: node 5 is unbalanced',
    ],
    answer: 1,
    explain: 'Nodes 4 and 5 each have one child of height 1 and one of 0: a difference of 1 is allowed. Node 2 has heights 2 and 2. But at the root, 2’s side is 3 tall and 3’s side is 1 tall, a difference of 2. Balance must hold at EVERY node, the root included.',
  },
  {
    id: 'bt-q-balanced-naive', topic: T, page: 'height-depth', kind: 'mcq', difficulty: 'medium',
    title: 'The slow version',
    prompt: 'isBalanced(node) calls height() on both children, then recurses into both children. What is its worst-case time?',
    options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(2ⁿ)'],
    answer: 2,
    explain: 'On a chain the heights computed cost n − 1, n − 2, …, 1: about n²/2 in total. On a balanced tree it would be O(n log n), but the worst case decides. The one-pass "height or −1" version is O(n) on every tree.',
  },
  {
    id: 'bt-q-balanced-shape', topic: T, page: 'height-depth', kind: 'multi', difficulty: 'hard',
    title: 'Which trees are balanced?',
    prompt: 'Select every tree (in level order) that is height-balanced.',
    options: ['1 2 3 4', '1 2 null 3', '1 2 3 4 null null null 5', '1 2 3 null 4 5 null'],
    answers: [0, 3],
    explain: '`1 2 3 4`: root sides 2 and 1, fine. `1 2 null 3`: root sides 2 and 0, not balanced. `1 2 3 4 null null null 5`: 2’s left side (4 → 5) has height 2 and its right side 0, not balanced. `1 2 3 null 4 5 null`: every node differs by at most 1. A tree can look lopsided and still be balanced.',
  },

  /* ── 6. Diameter ── */
  {
    id: 'bt-q-diam-bend', topic: T, page: 'diameter', kind: 'numeric', difficulty: 'medium',
    title: 'Predict the diameter',
    prompt: 'Look at the whole tree. What will the diameter be, in edges?',
    answer: 6,
    hint: 'Try 2 as the bend point.',
    explain: 'The longest path is 8 – 6 – 4 – 2 – 5 – 7 – 9: 6 edges, bending at 2 (left height 3, right height 3). Through the root the best is only 4 + 1 = 5. This is why the answer is recorded at every node, not just returned from the root.',
  },
  {
    id: 'bt-q-diam-root', topic: T, page: 'diameter', kind: 'mcq', difficulty: 'easy',
    title: 'Through the root?',
    prompt: 'Must the longest path in a binary tree pass through the root?',
    options: ['Yes, always', 'No: it can bend at any node', 'Only in balanced trees', 'Only if the tree has an even number of nodes'],
    answer: 1,
    explain: 'If one subtree is deep and bushy and the other tiny, the longest path lies entirely inside the big subtree. That is exactly why the code updates a "best" at every node instead of returning height(L) + height(R) of the root.',
  },
  {
    id: 'bt-q-diam-value', topic: T, page: 'diameter', kind: 'numeric', difficulty: 'easy',
    title: 'Diameter by hand',
    prompt: 'Tree: `1 2 3 4 5` in level order. What is its diameter in edges?',
    answer: 3,
    explain: 'The longest path is 4 – 2 – 1 – 3 (or 5 – 2 – 1 – 3): 3 edges, bending at the root with left height 2 and right height 1. Counting nodes would give 4; this problem counts edges.',
  },
  {
    id: 'bt-q-diam-global', topic: T, page: 'diameter', kind: 'mcq', difficulty: 'medium',
    title: 'Return or record?',
    prompt: 'Why does h(node) return 1 + max(l, r) instead of l + r?',
    options: [
      'The parent can extend only one arm: a path cannot fork at node and also continue up',
      'Because l + r can overflow',
      'To save time',
      'It is a bug; it should return l + r',
    ],
    answer: 0,
    explain: 'A path that goes up through the parent enters node from above and can continue down only one side. l + r is a complete path that bends here: it is recorded in best but cannot be extended, so it must not be returned.',
  },
  {
    id: 'bt-q-maxpath-return', topic: T, page: 'diameter', kind: 'numeric', difficulty: 'medium',
    title: 'What does 20 give the root?',
    prompt: '7 has just returned 7 (its child −3 was cut to 0). What will 20 return to the root?',
    answer: 35,
    explain: '20’s arms are 15 and 7. It returns one arm: 20 + max(15, 7) = 35. It also records the bent path 15 + 20 + 7 = 42, which is the final answer, since the root −10 only makes things worse.',
  },
  {
    id: 'bt-q-maxpath-allneg', topic: T, page: 'diameter', kind: 'numeric', difficulty: 'medium',
    title: 'All negative',
    prompt: 'Tree: `-3 -1 -2`. What is the maximum path sum? (A path has at least one node.)',
    answer: -1,
    explain: 'Every arm is negative, so every arm is cut to 0, and the best path is the single node −1. If best started at 0 instead of −∞, the code would wrongly answer 0, the empty path.',
  },
  {
    id: 'bt-q-maxpath-fill', topic: T, page: 'diameter', kind: 'fill', difficulty: 'medium',
    title: 'Complete gain()',
    prompt: 'Fill in the two blanks of the maximum path sum helper.',
    lang: 'python',
    code: `def gain(node):
    nonlocal best
    if node is None:
        return 0
    l = max(0, gain(node.left))
    r = max(0, gain(node.right))
    best = max(best, [[0]])
    return [[1]]`,
    blanks: [['node.val + l + r', 'l + r + node.val', 'l + node.val + r'], ['node.val + max(l, r)', 'max(l, r) + node.val']],
    explain: 'Record the path that bends here, using both arms; return the best single arm, because the parent can extend only one. Returning node.val + l + r lets the parent build a forked "path", which overcounts.',
  },

  /* ── 7. Views ── */
  {
    id: 'bt-q-right-view-next', topic: T, page: 'views', kind: 'numeric', difficulty: 'medium',
    title: 'The next visible node',
    prompt: 'The right view so far is 1 3 4. Which value is seen from the right on the next level?',
    answer: 6,
    explain: 'The last level holds only 6, the left child of 5, so it is visible from the right even though it sits on the left side. "Rightmost child of the rightmost node" would wrongly stop at 4.',
  },
  {
    id: 'bt-q-left-view', topic: T, page: 'views', kind: 'array', difficulty: 'easy',
    title: 'Left view',
    prompt: 'Tree: `1 2 3 null 5 null 4`. Write its left view (top to bottom).',
    answer: [1, 2, 5],
    explain: 'The levels are [1], [2, 3], [5, 4]; the left view takes the first of each: 1, 2, 5. 5 is a right child but is still the first on its level.',
  },
  {
    id: 'bt-q-view-dfs', topic: T, page: 'views', kind: 'mcq', difficulty: 'hard',
    title: 'Right view by DFS',
    prompt: 'You compute the right view with DFS instead of BFS, passing the depth down. Which rule gives the right answer?',
    options: [
      'Visit right before left, and record a node when its depth equals the number of values recorded so far',
      'Visit left before right, and record every node',
      'Visit right before left, and record every leaf',
      'Record the deepest node only',
    ],
    answer: 0,
    explain: 'Going right first, the first node reached at each depth is the rightmost one; "depth == view.size()" is true exactly for the first visit to a new depth. Recording every leaf would include leaves hidden behind others.',
  },
  {
    id: 'bt-q-top-view-col', topic: T, page: 'views', kind: 'numeric', difficulty: 'medium',
    title: 'Bottom of column 0',
    prompt: 'Look at column 0 (the root, 5 and 6 all sit there). Which value ends up as the BOTTOM view of column 0?',
    answer: 6,
    explain: 'BFS meets column 0 in the order 1, 5, 6, and the bottom row is overwritten each time, so 6 wins. 5 and 6 are on the same level and the same column; BFS order (5 is popped first) breaks the tie, so the later one, 6, is the bottom.',
  },
  {
    id: 'bt-q-bottom-view', topic: T, page: 'views', kind: 'array', difficulty: 'medium',
    title: 'Bottom view by hand',
    prompt: 'Tree: `20 8 22 5 3 null 25 null null 10 14`. Write its bottom view, columns left to right.',
    answer: [5, 10, 3, 14, 25],
    hint: 'Columns: 20 is 0, 8 is −1, 22 is +1, 5 is −2, 3 is 0, 25 is +2, 10 is −1, 14 is +1.',
    explain: 'The lowest node of each column: −2 → 5, −1 → 10 (below 8), 0 → 3 (below 20), +1 → 14 (below 22), +2 → 25. The top view of the same tree would be 5 8 20 22 25.',
  },
  {
    id: 'bt-q-top-bfs-why', topic: T, page: 'views', kind: 'mcq', difficulty: 'hard',
    title: 'Why BFS for the top view?',
    prompt: 'Plain preorder DFS (left before right) that keeps "the first node seen in each column" can give a wrong top view. Why?',
    options: [
      'DFS can reach a deep node in a column before a shallower node of the same column that lies in another subtree',
      'DFS does not visit every node',
      'DFS cannot compute column numbers',
      'It always gives the right answer',
    ],
    answer: 0,
    explain: 'Example: the left subtree can curve right deep down into column +1 before DFS ever visits the root’s right child, which is higher in column +1. BFS meets nodes in order of depth, so the first node per column is the highest. DFS works only if it also stores the depth and keeps the shallowest.',
  },
  {
    id: 'bt-q-columns-count', topic: T, page: 'views', kind: 'numeric', difficulty: 'medium',
    title: 'How many columns?',
    prompt: 'A perfect binary tree has 3 levels (7 nodes). How many different column numbers do its nodes use?',
    answer: 5,
    explain: 'Columns: root 0; level 1 at −1 and +1; level 2 at −2, 0, 0, +2 (the two inner grandchildren both land in column 0). That is −2, −1, 0, +1, +2: five columns for seven nodes.',
  },

  /* ── 8. Path sums ── */
  {
    id: 'bt-q-path-leaf', topic: T, page: 'path-sums', kind: 'numeric', difficulty: 'medium',
    title: 'How many in total?',
    prompt: 'One path (5 → 4 → 11 → 2) has been found. How many root-to-leaf paths in the whole tree add up to 22?',
    answer: 2,
    explain: 'The leaves give 5+4+11+7 = 27, 5+4+11+2 = 22, 5+8+13 = 26, 5+8+4+5 = 22 and 5+8+4+1 = 18. Two paths reach 22. The path 5 → 8 → 4 (= 17) does not count because 4 is not a leaf.',
  },
  {
    id: 'bt-q-path-leaf-only', topic: T, page: 'path-sums', kind: 'mcq', difficulty: 'medium',
    title: 'Check where?',
    prompt: 'A student checks `rest == 0` at every node instead of only at leaves. On the tree `1 2` with target 1, what goes wrong?',
    options: [
      'It reports the path [1], but 1 is not a leaf (it has the child 2), so that is not a root-to-leaf path',
      'Nothing',
      'It crashes on null',
      'It misses the path [1, 2]',
    ],
    answer: 0,
    explain: 'After visiting 1 the rest is 0, so the student reports [1], but a root-to-leaf path must end at a leaf. The only root-to-leaf path is 1 → 2 with sum 3, so the right answer is "no path".',
  },
  {
    id: 'bt-q-path-copy', topic: T, page: 'path-sums', kind: 'mcq', difficulty: 'medium',
    title: 'Why copy when reporting?',
    prompt: 'In Python, why does the code append path[:] instead of path?',
    options: [
      'path keeps changing as the walk backtracks; storing the same list object would leave every report empty at the end',
      'path[:] is faster',
      'It sorts the path',
      'There is no difference',
    ],
    answer: 0,
    explain: 'There is only one path list, pushed and popped throughout the walk. Appending it stores a reference; by the end it has been popped back to empty, so every stored "path" would be []. Copying freezes the path as it was at the leaf.',
  },
  {
    id: 'bt-q-prefix-need', topic: T, page: 'path-sums', kind: 'numeric', difficulty: 'hard',
    title: 'Count them all',
    prompt: 'How many downward paths (starting at any node, ending at any node below it or at itself) sum to 8 in this tree?',
    answer: 3,
    explain: 'They are 5 → 3, 5 → 2 → 1 and −3 → 11. The prefix trick finds each one at its lower end: for example at 3 (running sum 18) the sum 10 is above, and 18 − 10 = 8. Only checking paths from the root would find none.',
  },
  {
    id: 'bt-q-prefix-undo', topic: T, page: 'path-sums', kind: 'mcq', difficulty: 'hard',
    title: 'Why remove on the way back?',
    prompt: 'What breaks if the running sum is never removed from the map when the walk leaves a node?',
    options: [
      'A node in one branch would count "paths" that start in a different branch, which are not downward paths',
      'The map would get too big, but answers stay right',
      'Nothing',
      'The root would be counted twice',
    ],
    answer: 0,
    explain: 'The map must hold only the running sums of the current node’s ancestors. A sum left behind from a finished sibling branch would pair with nodes in another branch, counting paths that would have to go up and back down.',
  },
  {
    id: 'bt-q-prefix-seed', topic: T, page: 'path-sums', kind: 'mcq', difficulty: 'medium',
    title: 'The {0: 1} seed',
    prompt: 'Why does the map start with the entry 0 → 1?',
    options: [
      'It stands for "above the root", so paths that start at the root are counted',
      'To avoid dividing by zero',
      'Maps cannot start empty',
      'It counts the empty path',
    ],
    answer: 0,
    explain: 'A path from the root to v has sum run(v) − 0. Without the 0 entry nothing would match it, and every path starting at the root would be missed. It is the same seed as in "subarray sum equals k".',
  },

  /* ── 9. LCA ── */
  {
    id: 'bt-q-lca-report', topic: T, page: 'lca', kind: 'numeric', difficulty: 'medium',
    title: 'What does 5 report?',
    prompt: '2 has reported 7 upwards. What will 5 report to its parent?',
    answer: 7,
    explain: '5’s left child 6 reported null and its right child 2 reported 7. Only one side found something, so 5 passes 7 up unchanged. 0 (= q) is in the root’s other subtree, so the two reports meet at the root, 3.',
  },
  {
    id: 'bt-q-lca-ancestor', topic: T, page: 'lca', kind: 'numeric', difficulty: 'easy',
    title: 'One above the other',
    prompt: 'Tree: `3 5 1 6 2 0 8 null null 7 4`. What is LCA(5, 4)?',
    answer: 5,
    explain: '4 is inside 5’s subtree, so 5 is a common ancestor of both (a node counts as its own ancestor) and nothing lower is. The code returns 5 as soon as it reaches it, without even looking for 4.',
  },
  {
    id: 'bt-q-lca-value', topic: T, page: 'lca', kind: 'numeric', difficulty: 'easy',
    title: 'Split point',
    prompt: 'Same tree, `3 5 1 6 2 0 8 null null 7 4`. What is LCA(6, 4)?',
    answer: 5,
    explain: '6 is in 5’s left subtree and 4 in its right subtree (under 2), so their paths from the root split at 5. 3 is a common ancestor too, but not the lowest.',
  },
  {
    id: 'bt-q-lca-dist', topic: T, page: 'lca', kind: 'numeric', difficulty: 'medium',
    title: 'Distance through the LCA',
    prompt: 'Same tree. How many edges lie on the path between 7 and 0?',
    answer: 5,
    explain: 'depth(7) = 3, depth(0) = 2, LCA = 3 with depth 0. Distance = 3 + 2 − 2·0 = 5: 7 – 2 – 5 – 3 – 1 – 0.',
  },
  {
    id: 'bt-q-lca-missing', topic: T, page: 'lca', kind: 'mcq', difficulty: 'hard',
    title: 'When q is not in the tree',
    prompt: 'The basic LCA code is called with p in the tree and q NOT in the tree. What does it return?',
    options: ['null', 'p', 'The root', 'It crashes'],
    answer: 1,
    explain: 'Only p is ever found, so p is passed up all the way and returned, as if q were below p. If q may be missing, count the matches during the walk and return null unless both were seen.',
  },
]
