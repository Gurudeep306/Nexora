import { codeQ } from '../../assemble'

const T = 'bst'

/** Judged coding problems — one per problem in scripts/learn/problems/bst_parts/. */
export const codeQuestions = [
  codeQ(T, 'bst-c-min-max', 'bst-rule', 'Walk to the smallest and the largest key', 'easy', 'Print the paths from the root to the smallest and to the largest key.'),
  codeQ(T, 'bst-c-insert-build', 'bst-rule', 'Build a BST and print its preorder', 'easy', 'Insert the keys in order, then print the tree\'s preorder.'),
  codeQ(T, 'bst-c-height-order', 'bst-rule', 'The order decides the shape', 'easy', 'Report the height and the number of nodes on each level.'),
  codeQ(T, 'bst-c-search', 'search-insert', 'Search and count the comparisons', 'easy', 'Search each value and count the nodes compared.'),
  codeQ(T, 'bst-c-insert-one', 'search-insert', 'Where does each new key hang?', 'easy', 'Insert new keys one by one; name each one\'s parent and side.'),
  codeQ(T, 'bst-c-delete', 'delete', 'Delete a key', 'medium', 'Delete a key with the successor rule; print the preorder.'),
  codeQ(T, 'bst-c-trim', 'delete', 'Trim a BST to a range', 'medium', 'Remove every key outside [lo, hi], keeping the structure of the rest.'),
  codeQ(T, 'bst-c-delete-many', 'delete', 'Many deletions', 'medium', 'Delete many keys one after another; print the height and preorder.'),
  codeQ(T, 'bst-c-successor', 'successor', 'Inorder successor', 'medium', 'Find the next larger key of each query key.'),
  codeQ(T, 'bst-c-floor-ceil', 'successor', 'Floor and ceiling', 'medium', 'Find the largest key ≤ x and the smallest key ≥ x.'),
  codeQ(T, 'bst-c-closest', 'successor', 'Closest key', 'easy', 'Find the key closest to each value (ties: the smaller).'),
  codeQ(T, 'bst-c-validate', 'validate', 'Validate a binary search tree', 'easy', 'Is the binary tree a binary search tree?'),
  codeQ(T, 'bst-c-recover', 'validate', 'Two keys were swapped', 'hard', 'Two values of a BST were swapped. Find them.'),
  codeQ(T, 'bst-c-largest-bst', 'validate', 'Largest BST inside a binary tree', 'hard', 'Size of the largest subtree that is a BST.'),
  codeQ(T, 'bst-c-preorder-valid', 'validate', 'Could this be a preorder?', 'medium', 'Can this sequence be the preorder of a BST?'),
  codeQ(T, 'bst-c-kth', 'kth-range', 'k-th smallest key', 'easy', 'Answer k-th smallest key queries.'),
  codeQ(T, 'bst-c-range-sum', 'kth-range', 'Range sum', 'easy', 'Sum of the keys in [lo, hi], skipping whole subtrees.'),
  codeQ(T, 'bst-c-lca', 'kth-range', 'Lowest common ancestor in a BST', 'easy', 'Lowest common ancestor of two keys in a BST.'),
  codeQ(T, 'bst-c-two-sum', 'kth-range', 'Two keys with a given sum', 'medium', 'Do two different keys add up to the target?'),
  codeQ(T, 'bst-c-min-diff', 'kth-range', 'Smallest gap between two keys', 'easy', 'Smallest difference between any two keys.'),
  codeQ(T, 'bst-c-from-sorted', 'build', 'Balanced BST from a sorted array', 'easy', 'Build a minimum-height BST from a sorted array; print its preorder.'),
  codeQ(T, 'bst-c-from-preorder', 'build', 'Postorder from a preorder', 'medium', 'Rebuild a BST from its preorder; print its postorder.'),
  codeQ(T, 'bst-c-count-shapes', 'build', 'How many BSTs?', 'medium', 'Count the BSTs on keys 1..n (Catalan numbers).'),
  codeQ(T, 'bst-c-rebalance', 'build', 'Rebalance a BST', 'medium', 'Rebuild an unbalanced BST with minimum height.'),
  codeQ(T, 'bst-c-avl', 'avl', 'Build an AVL tree', 'hard', 'Insert keys into an AVL tree; print its height and preorder.'),
  codeQ(T, 'bst-c-avl-check', 'avl', 'Is it an AVL tree?', 'medium', 'Is the tree a BST whose every node is balanced?'),
  codeQ(T, 'bst-c-rb-insert', 'red-black', 'Build a red-black tree', 'hard', 'Insert keys into a red-black tree; print the coloured preorder.'),
  codeQ(T, 'bst-c-rb-valid', 'red-black', 'Is it a red-black tree?', 'hard', 'Does the coloured tree keep every red-black rule?'),
  codeQ(T, 'bst-c-near-dup', 'ordered-sets', 'Close values in a sliding window', 'hard', 'Two values within t, at most k positions apart?'),
  codeQ(T, 'bst-c-calendar', 'ordered-sets', 'Book a meeting room', 'medium', 'Accept each booking that overlaps none accepted so far.'),
  codeQ(T, 'bst-c-smaller-before', 'ordered-sets', 'How many smaller ones came before?', 'medium', 'For each position, count the earlier smaller values.'),
  codeQ(T, 'bst-c-merge', 'ordered-sets', 'Merge two BSTs into one sorted list', 'medium', 'All keys of two BSTs in sorted order.'),
]
