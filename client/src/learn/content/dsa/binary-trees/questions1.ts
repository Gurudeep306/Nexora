import type { Question } from '../../../questions/types'

const T = 'binary-trees'

export const questions1: Question[] = [
  /* ── 1. Nodes and shapes ── */
  {
    id: 'bt-q-leaf-count', topic: T, page: 'nodes-and-shapes', kind: 'numeric', difficulty: 'easy',
    title: 'Count the leaves',
    prompt: 'Look at the whole tree on the stage. How many leaves (nodes with no children) does it have in total?',
    answer: 4,
    hint: 'A leaf has no line going down from it.',
    explain: 'The leaves are 1, 4, 7 and 13. Node 14 is not a leaf: it has a left child, 13. Node 10 has only a right child, so it is not a leaf either. A node is a leaf only when BOTH children are missing.',
  },
  {
    id: 'bt-q-build-next', topic: T, page: 'nodes-and-shapes', kind: 'array', difficulty: 'easy',
    title: 'Who are 3’s children?',
    prompt: 'The queue now hands out 3. Using the level-order array, which values become its left and right child? Write them left first.',
    answer: [5, 6],
    placeholder: 'e.g. 5, 6',
    hint: 'Positions 0 to 4 are already used (the root, then 1’s two children, then 2’s two children).',
    explain: 'Each parent takes the next two entries. 1 took positions 1 and 2 (values 2 and 3); 2 took positions 3 and 4 (4 and null); so 3 takes positions 5 and 6: values 5 and 6. A null still uses up a position, which is the most common mistake when reading level order by hand.',
  },
  {
    id: 'bt-q-edges', topic: T, page: 'nodes-and-shapes', kind: 'numeric', difficulty: 'easy',
    title: 'Edges in a tree',
    prompt: 'A binary tree has 50 nodes. How many edges (parent–child links) does it have?',
    answer: 49,
    explain: 'Every node except the root has exactly one parent, so exactly one edge goes up from it: 50 − 1 = 49. The shape does not matter, only the number of nodes. 50 would count an edge above the root, which does not exist.',
  },
  {
    id: 'bt-q-shape-names', topic: T, page: 'nodes-and-shapes', kind: 'match', difficulty: 'medium',
    title: 'Name the shape',
    prompt: 'Match each shape with its rule.',
    left: ['Full', 'Complete', 'Perfect', 'Degenerate'],
    right: [
      'Every node has 0 or 2 children',
      'Every level is full except maybe the last, which fills from the left',
      'Every level is completely full',
      'Every node has at most one child',
    ],
    explain: 'Full is about each node (0 or 2 children); complete is about the levels (filled left to right, as in a heap); perfect is both full and complete with the last level full too; degenerate is a chain, really a linked list. A perfect tree is always full and complete, but a full tree need not be complete.',
  },
  {
    id: 'bt-q-depth-height', topic: T, page: 'nodes-and-shapes', kind: 'mcq', difficulty: 'easy',
    title: 'Depth or height?',
    prompt: 'In a tree, node X sits 3 edges below the root. Which statement is right?',
    options: ['X has depth 3', 'X has height 3', 'The tree has height 3', 'X has 3 children'],
    answer: 0,
    explain: 'Depth is measured from the top: edges from the root down to the node, so X has depth 3. Height is measured from the bottom (the longest path down from a node), so it says nothing about X’s place. The tree is at least 4 nodes tall (3 edges plus X), but it may be taller below X.',
  },
  {
    id: 'bt-q-perfect-count', topic: T, page: 'nodes-and-shapes', kind: 'numeric', difficulty: 'medium',
    title: 'A perfect tree',
    prompt: 'A perfect binary tree has 5 levels. How many nodes does it have?',
    answer: 31,
    hint: 'Level k holds 2^k nodes, counting from level 0.',
    explain: '1 + 2 + 4 + 8 + 16 = 31 = 2⁵ − 1. The last level alone (16) holds more than half the nodes, which is why a full level-order queue can hold about n/2 nodes. 32 forgets the −1.',
  },

  /* ── 2. DFS ── */
  {
    id: 'bt-q-inorder-next', topic: T, page: 'dfs-traversals', kind: 'numeric', difficulty: 'easy',
    title: 'What prints next?',
    prompt: 'Inorder has printed 4 2 5 so far. Which value will it print next?',
    answer: 1,
    explain: 'After 5 the call dfs(5) returns, then dfs(2) returns too (its right side, 5, is done), and we are back in dfs(1) right after its left subtree finished: inorder prints 1 now. 3 comes only after the root, because 3 is in the right subtree.',
  },
  {
    id: 'bt-q-pre-order', topic: T, page: 'dfs-traversals', kind: 'array', difficulty: 'easy',
    title: 'Preorder by hand',
    prompt: 'The tree in level order is `1 2 3 4 5 null 6`. Write its preorder.',
    answer: [1, 2, 4, 5, 3, 6],
    placeholder: 'values separated by spaces',
    explain: 'Preorder visits a node before its children: 1, then the whole left subtree (2, 4, 5), then the right subtree (3, 6). Level order would give 1 2 3 4 5 6, which is a different walk.',
  },
  {
    id: 'bt-q-post-order', topic: T, page: 'dfs-traversals', kind: 'array', difficulty: 'easy',
    title: 'Postorder by hand',
    prompt: 'Same tree, `1 2 3 4 5 null 6`. Write its postorder.',
    answer: [4, 5, 2, 6, 3, 1],
    placeholder: 'values separated by spaces',
    explain: 'Postorder prints a node after both its subtrees: 4 and 5 before 2, 6 before 3, and the root 1 last. The root is always last in postorder and first in preorder.',
  },
  {
    id: 'bt-q-which-order', topic: T, page: 'dfs-traversals', kind: 'mcq', difficulty: 'medium',
    title: 'Freeing a tree',
    prompt: 'In C you must free every node of a tree. Which order is safe?',
    options: ['Preorder', 'Inorder', 'Postorder', 'Any order works'],
    answer: 2,
    explain: 'Postorder frees both children before their parent, so you never read a freed node’s left or right pointer. In preorder you would free a node and then read node->left from freed memory, which is undefined behaviour.',
  },
  {
    id: 'bt-q-dfs-space', topic: T, page: 'dfs-traversals', kind: 'mcq', difficulty: 'medium',
    title: 'Recursion depth',
    prompt: 'Recursive inorder runs on a tree whose n nodes form one long left chain. How much stack does it use?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
    answer: 2,
    explain: 'The call stack holds the path from the root to the current node. In a chain that path has n nodes, so the depth is n. O(log n) is only true for balanced trees. This is why judges with deep trees overflow Python’s default recursion limit.',
  },
  {
    id: 'bt-q-iter-stack', topic: T, page: 'dfs-traversals', kind: 'numeric', difficulty: 'medium',
    title: 'The next pop',
    prompt: '2 has just been popped and printed. Which value will the NEXT pop print?',
    answer: 3,
    explain: 'After printing 2, cur steps to 2’s right child, 3. The inner loop pushes 3 and goes left (null), so the next pop is 3. The 4 at the bottom of the stack waits until its whole left subtree (1, 2, 3) is printed.',
  },
  {
    id: 'bt-q-iter-fill', topic: T, page: 'dfs-traversals', kind: 'fill', difficulty: 'medium',
    title: 'Complete the stack version',
    prompt: 'Fill the blanks of iterative inorder.',
    lang: 'python',
    code: `def inorder(root):
    out, st, cur = [], [], root
    while cur or st:
        while cur:
            st.append(cur)
            cur = [[0]]
        cur = st.pop()
        out.append(cur.val)
        cur = [[1]]
    return out`,
    blanks: [['cur.left'], ['cur.right']],
    explain: 'Go left as far as possible, pushing every node; after printing a node, move to its right child. Swapping the two (right first) would give a mirrored inorder (right, root, left), which is sorted descending in a search tree.',
  },

  /* ── 3. Thinking recursively ── */
  {
    id: 'bt-q-invert-after', topic: T, page: 'tree-recursion', kind: 'array', difficulty: 'medium',
    title: 'The finished mirror',
    prompt: 'When invert finishes on `4 2 7 1 3 6 9`, what is the level order of the result?',
    answer: [4, 7, 2, 9, 6, 3, 1],
    explain: 'Mirroring reverses every row: row 1 becomes 7 2 and row 2 becomes 9 6 3 1. A common slip is to swap only the root’s children, which gives 4 7 2 6 9 1 3: the subtrees moved but were not mirrored inside.',
  },
  {
    id: 'bt-q-sym-pair', topic: T, page: 'tree-recursion', kind: 'mcq', difficulty: 'medium',
    title: 'Opposite directions',
    prompt: 'a is on the left 3 and b on the right 3. To test the inner pair, a moves to its RIGHT child. Where must b move?',
    options: ['To its left child', 'To its right child', 'Up to its parent', 'It stays'],
    answer: 0,
    explain: 'A mirror swaps left and right, so a.right must match b.left (inner with inner), and a.left must match b.right (outer with outer). Moving both pointers the same way would test "are these two subtrees equal", not "are they mirrors".',
  },
  {
    id: 'bt-q-count-fill', topic: T, page: 'tree-recursion', kind: 'fill', difficulty: 'easy',
    title: 'Count the nodes',
    prompt: 'Complete the function that counts the nodes of a tree.',
    lang: 'cpp',
    code: `int count(Node* node) {
    if (!node) return [[0]];
    return [[1]];
}`,
    blanks: [['0'], ['1 + count(node->left) + count(node->right)', 'count(node->left) + count(node->right) + 1', '1+count(node->left)+count(node->right)', 'count(node->left)+count(node->right)+1']],
    explain: 'An empty tree has 0 nodes. Otherwise trust the children: count the left subtree, count the right subtree, add 1 for this node. Returning 1 for null would count every missing child as a node.',
  },
  {
    id: 'bt-q-same-null', topic: T, page: 'tree-recursion', kind: 'mcq', difficulty: 'medium',
    title: 'One line, two cases',
    prompt: 'In `same(a, b)`, what does the first line `if (!a || !b) return a == b;` handle?',
    options: [
      'Both null → true; exactly one null → false',
      'Both null → false',
      'It compares the two values',
      'It handles only the case where a is null',
    ],
    answer: 0,
    explain: 'If at least one pointer is null, the trees are equal only if both are null, and a == b is true exactly then. It saves two separate if statements. Values are compared only on the next line, once both nodes exist.',
  },
  {
    id: 'bt-q-recipe-match', topic: T, page: 'tree-recursion', kind: 'match', difficulty: 'medium',
    title: 'Combine the children',
    prompt: 'Match each function with how it combines the answers L and R of the two children.',
    left: ['Number of nodes', 'Sum of values', 'Height (in nodes)', 'Number of leaves'],
    right: ['1 + L + R', 'node.val + L + R', '1 + max(L, R)', 'L + R (but 1 at a leaf)'],
    explain: 'Every one is the same recipe with a different combine step. Leaves are the odd one: a leaf returns 1 directly, every other node just adds its children’s counts, and null returns 0.',
  },
  {
    id: 'bt-q-subtree-cost', topic: T, page: 'tree-recursion', kind: 'mcq', difficulty: 'hard',
    title: 'Is t inside s?',
    prompt: 'To check whether tree t appears as a subtree of s, you call same(node, t) at every node of s. What is the worst-case time?',
    options: ['O(|s| + |t|)', 'O(|s| · |t|)', 'O(|s| log |t|)', 'O(|t|²)'],
    answer: 1,
    explain: 'Each of the |s| calls can walk up to |t| nodes before finding a difference, for example when all values are equal. The linear O(|s| + |t|) bound needs a smarter method: serialise both trees with null markers and search with KMP, or hash every subtree.',
  },

  /* ── 4. Level order ── */
  {
    id: 'bt-q-bfs-queue', topic: T, page: 'level-order', kind: 'numeric', difficulty: 'easy',
    title: 'Which level?',
    prompt: 'Level 2 is about to be processed. On which level (counting the root as level 0) will the value 8 be printed?',
    answer: 3,
    explain: '8 is the right child of 15, and 15 is on level 2, so 8 is on level 3. It will join the back of the queue when 15 is popped, after everything already waiting in the queue.',
  },
  {
    id: 'bt-q-bfs-output', topic: T, page: 'level-order', kind: 'array', difficulty: 'easy',
    title: 'Level order by hand',
    prompt: 'Preorder of a tree is 1 2 4 3 5 6, where 2 is the left child of 1 with one left child 4, and 3 is the right child of 1 with children 5 and 6. Write its level order.',
    answer: [1, 2, 3, 4, 5, 6],
    explain: 'Row by row: 1; then 2 and 3; then 4 (child of 2), 5 and 6 (children of 3). BFS finishes a whole row before going down, unlike preorder, which went into 2’s subtree first.',
  },
  {
    id: 'bt-q-queue-not-stack', topic: T, page: 'level-order', kind: 'mcq', difficulty: 'medium',
    title: 'A stack instead of a queue',
    prompt: 'You replace the queue in BFS with a stack (push children left then right, pop from the top). What order do you get?',
    options: ['Level order', 'Preorder, but visiting the right subtree first', 'Inorder', 'Postorder'],
    answer: 1,
    explain: 'With a stack the most recently pushed child (the right one) is popped first and its children are explored before anything older: that is depth-first, root first, right before left. Push the right child first to get ordinary preorder. Level order needs first-in, first-out.',
  },
  {
    id: 'bt-q-min-depth', topic: T, page: 'level-order', kind: 'mcq', difficulty: 'medium',
    title: 'The nearest leaf',
    prompt: 'You need the minimum depth: the number of nodes on the shortest path from the root to a leaf. Why is BFS a good fit?',
    options: [
      'BFS reaches nodes in order of depth, so the first leaf it pops is the answer and it can stop there',
      'BFS uses less memory than DFS on every tree',
      'DFS cannot find leaves',
      'BFS visits each node twice',
    ],
    answer: 0,
    explain: 'Because BFS meets the levels in order, the first leaf popped is the shallowest one, so it may stop without seeing the deep parts of the tree. DFS finds it too but must explore everything. BFS does not always use less memory: on a wide tree it holds a whole level.',
  },
  {
    id: 'bt-q-width-level', topic: T, page: 'level-order', kind: 'numeric', difficulty: 'hard',
    title: 'Width of the next level',
    prompt: 'Level 3 will hold 6 (the left child of 5) and 7 (the right child of 9). Using the numbering on the stage, what is the width of level 3?',
    answer: 8,
    hint: 'On level 2, 5 has position 0 and 9 has position 3.',
    explain: '6 gets position 2·0 = 0 and 7 gets 2·3 + 1 = 7, so the width is 7 − 0 + 1 = 8: the six empty slots between them count. Counting only the nodes present gives 2, which is not what "width" means here.',
  },
  {
    id: 'bt-q-zigzag-row', topic: T, page: 'level-order', kind: 'array', difficulty: 'easy',
    title: 'One zigzag row',
    prompt: 'The tree `1 2 3 4 5 6 7` is printed in zigzag order (level 0 left to right, level 1 right to left, …). What is printed for level 2?',
    answer: [4, 5, 6, 7],
    explain: 'Level 0 is left to right, level 1 right to left (3 2), so level 2 is left to right again: 4 5 6 7. Reversing level 2 too would make every odd AND even level backwards past the first.',
  },
  {
    id: 'bt-q-width-overflow', topic: T, page: 'level-order', kind: 'mcq', difficulty: 'hard',
    title: 'Why re-base each level?',
    prompt: 'In the width algorithm, why subtract the level’s first position from every index before computing children?',
    options: [
      'On a deep thin tree the raw position doubles every level and overflows even 64-bit integers',
      'It makes the queue smaller',
      'It turns BFS into DFS',
      'It is needed to find the last node',
    ],
    answer: 0,
    explain: 'Raw heap positions reach 2^depth; a chain of 3,000 right children would need 3,000-bit numbers. Widths only depend on differences inside one level, so shifting the level to start at 0 changes no answer and keeps every index below twice the level’s width.',
  },
]
