import type { Page } from '../../../types'

/* Binary search trees — lessons 6 to 12: order statistics and ranges, building, AVL, red-black, ordered sets, cheatsheet, test. */

/* ═══════════════ 6. k-th smallest, ranges and LCA ═══════════════ */

export const kthRange: Page = {
  id: 'kth-range',
  title: 'k-th smallest, ranges and LCA',
  summary: 'Sorted order for free: count during inorder for the k-th key, prune subtrees outside a range, and find the lowest common ancestor where two keys split.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `A leaderboard sorted by score answers "who is 4th?" and "how many scored between 60 and 80?" without scanning everyone. A BST is a leaderboard you can also insert into.`,
    },
    {
      t: 'why',
      problem: 'A game keeps its scores in a search tree. Who is 4th from below? How many scored between 60 and 80?',
      first: 'Copy all keys into an array, sort it, and read off the answer.',
      hurts: 'For one question about 100,000 players you touch every one of them, and the tree was already in order.',
      idea: 'Inorder reads the keys from small to large. **Stop after k** of them. And for a range, skip each side that cannot contain an answer.',
    },
    {
      t: 'terms',
      items: [
        { term: 'k-th smallest', md: 'The key at position k when all are sorted, counted from 1.' },
        { term: 'Range query', md: 'A question about all keys from lo to hi.' },
        { term: 'Prune', md: 'Skip a whole subtree because it cannot matter.' },
        { term: 'Rank', md: 'How many keys are smaller, or at most as large.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bst-scene-rank',
      caption: 'The small numbers are sizes. Try the 5th place: a whole side is counted without a visit.',
    },
    {
      t: 'think',
      items: [
        { ask: 'Do I have to sort?', md: 'No. Inorder already gives the keys from small to large.' },
        { ask: 'When may I stop?', md: 'After k keys. The rest was never asked for.' },
        { ask: 'And for "from 60 to 80"?', md: 'If a node is below 60, its left side is too. Skip it. The same above 80 on the right.' },
        { ask: 'What if I ask for the k-th very often?', md: 'Then let each node know the size of its subtree. One look says on which side the k-th is.' },
        { ask: 'So what is the method?', md: 'Use the order to **skip what cannot matter**: stop early, cut sides, or count them by their size.' },
      ],
    },
    {
      t: 'steps',
      title: 'Tree 8; 3 and 10; 1 and 6 below the 3. The 3rd smallest, then all in [5, 9]',
      items: [
        { title: 'Walk left first', md: '8, 3, 1. Then 1 is the 1st key.' },
        { title: 'Come back', md: '3 is the 2nd.' },
        { title: 'Go right', md: '6 is the 3rd. Stop. 8 and 10 were never counted.' },
        { title: 'Now the range, at 8', md: '8 is inside: count it. Both sides may hold more.' },
        { title: 'At 3', md: 'Too small, so its left side is too small as well. Skip the 1. Look right: 6 is inside.' },
        { title: 'At 10', md: 'Too large, so skip its right side. The answer is 6 and 8.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bst-kth',
      caption: 'The stack holds the path still to come back to. The k-th pop is the k-th smallest key.',
      ask: [{ at: 'pop', nth: 1, q: 'bst-q-kth-answer' }],
    },
    {
      t: 'idea',
      md: '**Inorder is sorted, so order questions become counting.** Stop the walk early for the k-th key; skip whole subtrees that lie outside a range.',
      points: ['k-th smallest: O(h + k)', 'With subtree sizes stored: O(h) per query', 'Range sum: visits only the range plus two border paths'],
    },
    {
      t: 'code',
      title: 'k-th smallest with an explicit stack',
      code: {
        cpp: `int kthSmallest(Node* root, int k) {
    stack<Node*> st;
    Node* cur = root;
    while (true) {
        while (cur) { st.push(cur); cur = cur->left; }
        cur = st.top(); st.pop();
        if (--k == 0) return cur->key;
        cur = cur->right;
    }
}`,
        java: `int kthSmallest(TreeNode root, int k) {
    Deque<TreeNode> st = new ArrayDeque<>();
    TreeNode cur = root;
    while (true) {
        while (cur != null) { st.push(cur); cur = cur.left; }
        cur = st.pop();
        if (--k == 0) return cur.key;
        cur = cur.right;
    }
}`,
        python: `def kth_smallest(root, k):
    st, cur = [], root
    while True:
        while cur:
            st.append(cur)
            cur = cur.left
        cur = st.pop()
        k -= 1
        if k == 0:
            return cur.key
        cur = cur.right`,
        js: `function kthSmallest(root, k) {
    const st = [];
    let cur = root;
    while (true) {
        while (cur) { st.push(cur); cur = cur.left; }
        cur = st.pop();
        if (--k === 0) return cur.key;
        cur = cur.right;
    }
}`,
        c: `int kthSmallest(struct Node* root, int k) {
    struct Node* st[1000];             /* height ≤ 1000 */
    int top = 0;
    struct Node* cur = root;
    while (1) {
        while (cur) { st[top++] = cur; cur = cur->left; }
        cur = st[--top];
        if (--k == 0) return cur->key;
        cur = cur->right;
    }
}`,
      },
    },
    { t: 'check', ids: ['bst-q-kth-largest', 'bst-q-kth-size', 'bst-q-iterator'] },
    {
      t: 'viz',
      algo: 'bst-range',
      caption: 'Faded nodes were never visited: a node below lo rules out its whole left side.',
    },
    { t: 'check', ids: ['bst-q-range-sum'] },
    {
      t: 'md',
      md: `**Lowest common ancestor** in a BST needs no search for the two nodes: while both keys are on the same side, follow them. Where they split, you are at the LCA.`,
    },
    {
      t: 'viz',
      algo: 'bst-lca',
      caption: 'O(h) and iterative. The general binary-tree LCA had to look everywhere.',
    },
    {
      t: 'examples',
      items: [
        {
          title: 'The 2nd smallest',
          ask: '9; 4 and 12; 6 right of 4. Which is it?',
          work: ['Inorder: 4 is the 1st.', '6 is the 2nd. Stop.'],
          answer: '6',
        },
        {
          title: 'Sum from 5 to 10',
          ask: 'In the same tree, add the keys from 5 to 10.',
          work: ['9 counts. 4 is too small: only its right side, 6.', '12 is too large: only its left side, empty.'],
          answer: '15',
        },
        {
          title: 'Lowest shared boss',
          ask: 'In the same tree, the LCA of 6 and 12?',
          work: ['6 < 9 < 12: they part here.'],
          answer: '9, after one look',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Leaderboards', md: '"You are number 312" is a rank question.' },
        { place: 'Shops', md: '"Show products from 500 to 1,000 rupees" is a range query.' },
        { place: 'Databases', md: 'A condition such as BETWEEN walks only part of the index.' },
      ],
    },
    { t: 'check', ids: ['bst-q-lca-split'] },
    {
      t: 'deeper',
      title: 'Order-statistic trees: rank and select in O(log n)',
      blocks: [
        {
          t: 'md',
          md: `Store in every node the **size** of its subtree. Then \`select(k)\`: if $k \\le size(left)$ go left; if $k = size(left) + 1$ the node is the answer; else go right with $k - size(left) - 1$. And \`rank(x)\` adds $size(left) + 1$ every time the search goes right. Insert and delete add or subtract 1 along the path, and rotations recompute two sizes.

C++ has this built in through GNU’s policy-based \`tree<…, tree_order_statistics_node_update>\` (\`find_by_order\`, \`order_of_key\`); Java and Python do not, so a Fenwick tree over compressed values is the usual substitute (segment trees chapter).`,
        },
      ],
    },
  ],
}

/* ═══════════════ 7. Building BSTs ═══════════════ */

export const buildBst: Page = {
  id: 'build',
  title: 'Building a BST well',
  summary: 'From sorted keys, the middle becomes the root and you get the shortest possible tree. From a preorder, bounds place every key in one pass.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: `Insert 1, 2, 3, …, 10 one by one and you get a chain: search is back to a slow linear scan. If you already have all the keys, you can do far better by choosing the roots yourself.`,
    },
    {
      t: 'why',
      problem: 'You load 1,000,000 sorted keys from a file and want to search them quickly in a tree.',
      first: 'Insert them one after another, in the order of the file.',
      hurts: 'Each key is larger than all before, so it goes to the far right. You get a chain of a million, and one search costs up to a million steps.',
      idea: 'You see all keys at once, so **choose the root**. Take the middle one: half goes left, half goes right. Height 20 instead of 1,000,000.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Chain', md: 'A tree in which every node has one child. It is a list in disguise.' },
        { term: 'Minimum height', md: 'The lowest possible: about log₂ n levels for n keys.' },
        { term: 'Divide and conquer', md: 'Solve both halves the same way, then join them.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bst-scene-chain',
      caption: 'The same keys in another order. Count the looks for the 7.',
    },
    {
      t: 'think',
      items: [
        { ask: 'What decides the shape?', md: 'The order of the inserts. The first key is the root, for ever.' },
        { ask: 'What makes the chain so bad?', md: 'Each root has all other keys on one side. Nothing is ever cut in half.' },
        { ask: 'Which root would be best?', md: 'One with as many keys on the left as on the right: the middle of the sorted keys.' },
        { ask: 'And below it?', md: 'Each half is a smaller sorted array. The same question, the same answer.' },
        { ask: 'So what is the method?', md: 'Middle first, then **both halves by the same rule**. The height is about log₂ n, and each key is used once: O(n).' },
      ],
    },
    {
      t: 'steps',
      title: 'Build from 1 3 6 8 10 14 20',
      items: [
        { title: 'The middle is 8', md: 'It is the root. Left: 1 3 6. Right: 10 14 20.' },
        { title: 'Left half, middle 3', md: '3 goes left of 8, with 1 and 6 below it.' },
        { title: 'Right half, middle 14', md: '14 goes right of 8, with 10 and 20 below it.' },
        { title: 'Result', md: '7 keys in 3 levels. Every search needs at most 3 looks; the chain would need 7.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bst-from-sorted',
      caption: 'The middle of each range becomes the root; its two halves become its subtrees.',
      ask: [{ at: 'left', nth: 1, q: 'bst-q-sorted-left' }],
    },
    {
      t: 'idea',
      md: '**Middle as root, recursively.** The two halves differ in size by at most one, so the height is ⌈log₂(n + 1)⌉, the minimum for n keys.',
      points: ['O(n) time: each key placed once', 'Rebalance any BST: inorder to an array, then build from it'],
    },
    {
      t: 'code',
      title: 'Balanced BST from a sorted array',
      code: {
        cpp: `Node* build(const vector<int>& a, int lo, int hi) {
    if (lo > hi) return nullptr;
    int mid = lo + (hi - lo) / 2;
    Node* node = new Node(a[mid]);
    node->left = build(a, lo, mid - 1);
    node->right = build(a, mid + 1, hi);
    return node;
}`,
        java: `TreeNode build(int[] a, int lo, int hi) {
    if (lo > hi) return null;
    int mid = lo + (hi - lo) / 2;
    TreeNode node = new TreeNode(a[mid]);
    node.left = build(a, lo, mid - 1);
    node.right = build(a, mid + 1, hi);
    return node;
}`,
        python: `def build(a, lo, hi):
    if lo > hi:
        return None
    mid = (lo + hi) // 2
    node = Node(a[mid])
    node.left = build(a, lo, mid - 1)
    node.right = build(a, mid + 1, hi)
    return node`,
        js: `function build(a, lo, hi) {
    if (lo > hi) return null;
    const mid = (lo + hi) >> 1;
    const node = new Node(a[mid]);
    node.left = build(a, lo, mid - 1);
    node.right = build(a, mid + 1, hi);
    return node;
}`,
        c: `struct Node* build(int* a, int lo, int hi) {
    if (lo > hi) return NULL;
    int mid = lo + (hi - lo) / 2;
    struct Node* node = newNode(a[mid]);
    node->left = build(a, lo, mid - 1);
    node->right = build(a, mid + 1, hi);
    return node;
}`,
      },
    },
    { t: 'check', ids: ['bst-q-sorted-height', 'bst-q-sorted-mid', 'bst-q-rebalance-cost'] },
    {
      t: 'md',
      md: `**From a preorder.** The first key is the root; later keys belong to its left while they are smaller. Pass a (low, high) window down, as in validation, and each key is read exactly once.`,
    },
    {
      t: 'viz',
      algo: 'bst-from-preorder',
      caption: 'A key that does not fit the current window waits: it belongs to a spot higher up.',
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Five keys',
          ask: 'Build from 2 4 6 8 10, always taking the middle (the left one if there are two).',
          work: ['Root 6.', 'Left 2 4: root 2, with 4 on its right.', 'Right 8 10: root 8, with 10 on its right.'],
          answer: '3 levels',
        },
        {
          title: 'From a preorder',
          ask: 'Preorder 8 5 1 7 10. Where does 7 go?',
          work: ['8, then 5 and 1 on the left way.', '7 is larger than 1 and 5, smaller than 8.'],
          answer: 'right of 5',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Loading an index', md: 'Databases sort the data first and build the index in one go. That is much quicker than single inserts.' },
        { place: 'Repairing a tree', md: 'Read it in inorder into an array, then build it again from the middle.' },
      ],
    },
    { t: 'check', ids: ['bst-q-preorder-root'] },
    {
      t: 'deeper',
      title: 'Why a preorder alone is enough here',
      blocks: [
        {
          t: 'md',
          md: `For a general binary tree you need two traversals. A BST’s inorder is just its keys sorted, so preorder + "sort it" gives both, and the tree is unique. The bounds method avoids the $O(n \\log n)$ sort. A stack version is also $O(n)$: push keys while they decrease; a larger key pops until it finds its parent (the last popped node) and becomes that node’s right child.

**Counting.** How many BSTs hold the keys 1…n? Choose root $r$: then any BST on $1…r-1$ and any on $r+1…n$, so $C_n = \\sum_r C_{r-1} C_{n-r}$, the Catalan numbers. A DP over $n$ computes them in $O(n^2)$.`,
        },
      ],
    },
  ],
}

/* ═══════════════ 8. AVL trees ═══════════════ */

export const avl: Page = {
  id: 'avl',
  title: 'Balancing: AVL rotations',
  summary: 'A rotation changes the shape without changing the order. AVL trees use one or two rotations after an insert so that every node’s two sides differ in height by at most 1.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `A mobile hanging from the ceiling tilts when one side gets heavy. Slide the hook along the bar and it balances again, and nothing falls off. A **rotation** is that slide.`,
    },
    {
      t: 'why',
      problem: 'Orders arrive with growing numbers: 1001, 1002, 1003 … Each is inserted into a search tree.',
      first: 'Rebuild the tree from the middle, as in the last lesson, whenever it gets tall.',
      hurts: 'A rebuild touches every node. Doing that for each new order costs O(n) each time.',
      idea: 'Repair it **at once and only where it leans**. A small turn of two nodes lowers the heavy side by one level. That turn is a rotation.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Balance factor', md: 'Height of the left side minus height of the right side.' },
        { term: 'Rotation', md: 'Two nodes change places as parent and child. The sorted order stays.' },
        { term: 'AVL tree', md: 'A search tree where every balance factor is −1, 0 or 1. Named after Adelson-Velsky and Landis, 1962.' },
        { term: 'Zigzag', md: 'The heavy path goes left, then right, or the other way round.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bst-scene-orders',
      caption: 'Order numbers arrive in the worst order. Watch the number of levels.',
    },
    {
      t: 'think',
      items: [
        { ask: 'When does the tree get bad?', md: 'Not suddenly. One insert makes one place lean a little more than before.' },
        { ask: 'When should I act?', md: 'At once, while the repair is small: as soon as the two sides of a node differ by 2.' },
        { ask: 'What may I change without breaking the order?', md: 'For 10 with 20 on its right: 20 can be on top with 10 on its left. Both say 10 < 20.' },
        { ask: 'And what hung between them?', md: 'Keys between 10 and 20 were on the left of 20. They move to the right of 10. Still between.' },
        { ask: 'So what is the method?', md: 'Keep heights, and at the lowest node that leans too far do one or two **rotations**. That is an **AVL tree**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Insert 10, 20, 30',
      items: [
        { title: '10, then 20', md: '20 hangs to the right of 10. The right side is 1 taller, which is allowed.' },
        { title: '30', md: 'It hangs to the right of 20. At 10 the right side has height 2, the left 0. Too much.' },
        { title: 'Rotate left at 10', md: '20 comes up, 10 goes down to its left, 30 stays on its right.' },
        { title: 'Check the order', md: 'Before: 10, 20, 30. After: 10, 20, 30. Only the shape changed.' },
        { title: 'And 10, 30, 20?', md: 'That is a zigzag. Turn 30 and 20 first, which makes a straight line. Then rotate as before.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bst-rotate',
      caption: 'Three links change. The middle subtree switches parent, and inorder stays exactly the same.',
    },
    {
      t: 'idea',
      md: '**AVL rule: at every node, |height(left) − height(right)| ≤ 1.** After an insert, the lowest node that breaks it is fixed by one rotation (straight line) or two (zigzag), and then the whole tree is balanced again.',
      points: ['Left-left: rotate right', 'Right-right: rotate left', 'Left-right / right-left: rotate the child first, then the node'],
    },
    {
      t: 'viz',
      algo: 'bst-avl',
      caption: 'Inserting 10, 20, 30, … would make a chain. The rotations keep it bushy.',
      ask: [{ at: 'insert', nth: 3, q: 'bst-q-avl-root' }],
    },
    {
      t: 'code',
      title: 'AVL insert',
      code: {
        cpp: `struct Node { int key, h = 1; Node *left = nullptr, *right = nullptr; Node(int k) : key(k) {} };
int h(Node* n) { return n ? n->h : 0; }
void update(Node* n) { n->h = 1 + max(h(n->left), h(n->right)); }
Node* rotateRight(Node* y) { Node* x = y->left; y->left = x->right; x->right = y; update(y); update(x); return x; }
Node* rotateLeft(Node* x) { Node* y = x->right; x->right = y->left; y->left = x; update(x); update(y); return y; }

Node* insert(Node* node, int key) {
    if (!node) return new Node(key);
    if (key < node->key) node->left = insert(node->left, key);
    else node->right = insert(node->right, key);
    update(node);
    int b = h(node->left) - h(node->right);
    if (b > 1 && key < node->left->key) return rotateRight(node);
    if (b < -1 && key > node->right->key) return rotateLeft(node);
    if (b > 1) { node->left = rotateLeft(node->left); return rotateRight(node); }
    if (b < -1) { node->right = rotateRight(node->right); return rotateLeft(node); }
    return node;
}`,
        java: `class Node { int key, h = 1; Node left, right; Node(int k) { key = k; } }
int h(Node n) { return n == null ? 0 : n.h; }
void update(Node n) { n.h = 1 + Math.max(h(n.left), h(n.right)); }
Node rotateRight(Node y) { Node x = y.left; y.left = x.right; x.right = y; update(y); update(x); return x; }
Node rotateLeft(Node x) { Node y = x.right; x.right = y.left; y.left = x; update(x); update(y); return y; }

Node insert(Node node, int key) {
    if (node == null) return new Node(key);
    if (key < node.key) node.left = insert(node.left, key);
    else node.right = insert(node.right, key);
    update(node);
    int b = h(node.left) - h(node.right);
    if (b > 1 && key < node.left.key) return rotateRight(node);
    if (b < -1 && key > node.right.key) return rotateLeft(node);
    if (b > 1) { node.left = rotateLeft(node.left); return rotateRight(node); }
    if (b < -1) { node.right = rotateRight(node.right); return rotateLeft(node); }
    return node;
}`,
        python: `class Node:
    def __init__(self, key):
        self.key, self.h, self.left, self.right = key, 1, None, None

def h(n): return n.h if n else 0
def update(n): n.h = 1 + max(h(n.left), h(n.right))

def rotate_right(y):
    x = y.left; y.left = x.right; x.right = y
    update(y); update(x); return x

def rotate_left(x):
    y = x.right; x.right = y.left; y.left = x
    update(x); update(y); return y

def insert(node, key):
    if node is None:
        return Node(key)
    if key < node.key: node.left = insert(node.left, key)
    else: node.right = insert(node.right, key)
    update(node)
    b = h(node.left) - h(node.right)
    if b > 1 and key < node.left.key: return rotate_right(node)
    if b < -1 and key > node.right.key: return rotate_left(node)
    if b > 1:
        node.left = rotate_left(node.left); return rotate_right(node)
    if b < -1:
        node.right = rotate_right(node.right); return rotate_left(node)
    return node`,
        js: `class Node { constructor(k) { this.key = k; this.h = 1; this.left = this.right = null; } }
const h = (n) => (n ? n.h : 0);
const update = (n) => { n.h = 1 + Math.max(h(n.left), h(n.right)); };
function rotateRight(y) { const x = y.left; y.left = x.right; x.right = y; update(y); update(x); return x; }
function rotateLeft(x) { const y = x.right; x.right = y.left; y.left = x; update(x); update(y); return y; }

function insert(node, key) {
    if (!node) return new Node(key);
    if (key < node.key) node.left = insert(node.left, key);
    else node.right = insert(node.right, key);
    update(node);
    const b = h(node.left) - h(node.right);
    if (b > 1 && key < node.left.key) return rotateRight(node);
    if (b < -1 && key > node.right.key) return rotateLeft(node);
    if (b > 1) { node.left = rotateLeft(node.left); return rotateRight(node); }
    if (b < -1) { node.right = rotateRight(node.right); return rotateLeft(node); }
    return node;
}`,
        c: `struct Node { int key, h; struct Node *left, *right; };
int h(struct Node* n) { return n ? n->h : 0; }
void update(struct Node* n) { int a = h(n->left), b = h(n->right); n->h = 1 + (a > b ? a : b); }
struct Node* rotateRight(struct Node* y) { struct Node* x = y->left; y->left = x->right; x->right = y; update(y); update(x); return x; }
struct Node* rotateLeft(struct Node* x) { struct Node* y = x->right; x->right = y->left; y->left = x; update(x); update(y); return y; }

struct Node* insert(struct Node* node, int key) {
    if (!node) return newNode(key);            /* h = 1 */
    if (key < node->key) node->left = insert(node->left, key);
    else node->right = insert(node->right, key);
    update(node);
    int b = h(node->left) - h(node->right);
    if (b > 1 && key < node->left->key) return rotateRight(node);
    if (b < -1 && key > node->right->key) return rotateLeft(node);
    if (b > 1) { node->left = rotateLeft(node->left); return rotateRight(node); }
    if (b < -1) { node->right = rotateRight(node->right); return rotateLeft(node); }
    return node;
}`,
      },
    },
    {
      t: 'examples',
      items: [
        {
          title: 'The other side',
          ask: 'Insert 30, 20, 10. Which rotation?',
          work: ['At 30 the left side has height 2, the right 0.', 'Turn right: 20 comes up.'],
          answer: '20 with 10 and 30',
        },
        {
          title: 'A bend',
          ask: 'Insert 10, 30, 20. Why is one turn not enough?',
          work: ['20 is on the left of 30, a bend.', 'First turn right at 30: 10, 20, 30 in a line.', 'Then turn left at 10.'],
          answer: 'two turns, then 20 with 10 and 30',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Lookups that never slow down', md: 'AVL trees are a good choice when data is searched much more often than it is changed.' },
        { place: 'Exams and interviews', md: 'Rotations are a standard topic in GATE.' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Why it stays quick',
      md: 'Only nodes on the path of the insert can change their height. So you check one path, O(log n) nodes, and repair at the lowest one that broke the rule.',
    },
    { t: 'check', ids: ['bst-q-avl-case', 'bst-q-rotate-inorder', 'bst-q-avl-height', 'bst-q-avl-rotations'] },
    {
      t: 'deeper',
      title: 'Why an AVL tree has height at most 1.44 log₂ n',
      blocks: [
        {
          t: 'md',
          md: `Let $N(h)$ be the fewest nodes an AVL tree of height $h$ can have. Its root has one subtree of height $h-1$ and, at worst, one of height $h-2$: $N(h) = 1 + N(h-1) + N(h-2)$, with $N(1) = 1$, $N(2) = 2$. So $N(h) + 1$ is a Fibonacci number, and $N(h) \\ge \\varphi^{h} / \\sqrt5 - 1$ roughly, where $\\varphi \\approx 1.618$. Solving for $h$: $h \\le \\log_\\varphi n + O(1) \\approx 1.44 \\log_2 n$.

**Delete** works the same way, but a rotation can shorten the subtree, so imbalance can move up: deletion may rotate at every level on the way back, still $O(\\log n)$.`,
        },
      ],
    },
  ],
}

/* ═══════════════ 9. Red-black trees ═══════════════ */

export const redBlack: Page = {
  id: 'red-black',
  title: 'Red-black trees in pictures',
  summary: 'The balanced tree inside std::map and Java’s TreeMap. Colour every node red or black, keep two rules, and the height stays under 2·log₂(n + 1).',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `AVL trees balance tightly and rotate often. Libraries prefer a looser promise that needs fewer rotations: no path may be more than twice as long as another. Two colours are enough to keep it.`,
    },
    {
      t: 'why',
      problem: 'A library’s ordered map is used for everything: many searches, but also many inserts and deletes.',
      first: 'Use an AVL tree. It keeps the tree as low as it can.',
      hurts: 'Its rule is strict. A single delete can cause a rotation on every level up to the root, O(log n) of them.',
      idea: 'Allow a little more leaning in return for less repair. Colour the nodes, and use the colours to **promise** that no path is more than twice as long as another.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Red and black', md: 'One extra bit per node. The colours have no meaning for the keys.' },
        { term: 'Black height', md: 'The number of black nodes on the way down. It is the same on every path.' },
        { term: 'Recolour', md: 'Change colours without moving any node.' },
        { term: 'Uncle', md: 'The brother or sister of a node’s parent.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bst-scene-colours',
      caption: 'Every way down has two black nodes. Red ones make some ways longer, but at most twice.',
    },
    {
      t: 'think',
      items: [
        { ask: 'Must the tree be as low as possible?', md: 'No. For a search, twice the smallest height is still fine: 40 steps instead of 20 for a million keys.' },
        { ask: 'What do I gain by asking for less?', md: 'Small leans are allowed, so most inserts need no repair of the shape.' },
        { ask: 'How do I check "at most twice" cheaply?', md: 'Measuring ways is slow. Mark some nodes red as "extra" and count only the black ones.' },
        { ask: 'Which rules make that work?', md: 'The same number of black nodes on each way, and never two red ones in a row. So the extras can at most double a way.' },
        { ask: 'So what is the structure?', md: 'One bit per node instead of heights, repaired by recolouring and at most a few turns: a **red-black tree**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Why two colours keep the tree low',
      items: [
        { title: 'Every path has the same number of black nodes', md: 'Say 3.' },
        { title: 'The shortest possible path', md: 'Only black nodes: 3.' },
        { title: 'The longest possible path', md: 'A red one may follow each black one, but never two reds in a row: black, red, black, red, black, red. That is 6.' },
        { title: 'So', md: 'No path is more than twice as long as another. The height stays O(log n).' },
      ],
    },
    {
      t: 'steps',
      title: 'What an insert does',
      items: [
        { title: 'Colour the new key red', md: 'A black one would change the black count of its path at once.' },
        { title: 'Parent black?', md: 'Nothing is broken. Finished.' },
        { title: 'Parent red, uncle red', md: 'Turn both black and the grandparent red. The problem, if any, moves two levels up.' },
        { title: 'Parent red, uncle black', md: 'One or two rotations and a recolour. Finished for good.' },
      ],
    },
    {
      t: 'idea',
      md: '**Two rules.** A red node never has a red child. Every path from a node down to an empty spot passes the same number of black nodes. The root is black.',
      points: ['Shortest path: all black; longest: alternating red and black', 'So longest ≤ 2 × shortest', 'Insert fixes: recolour (moves up), or at most two rotations'],
    },
    {
      t: 'viz',
      algo: 'bst-rb',
      caption: 'R and B under each key show its colour. New keys arrive red; watch which case each one triggers.',
      ask: [{ at: 'insert', nth: 4, q: 'bst-q-rb-case' }],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Allowed?',
          ask: '10 is black, its child 20 is red, and 20 has a red child 30. What is wrong?',
          work: ['20 and 30 are red, one after the other.'],
          answer: 'two reds in a row: a repair is needed',
        },
        {
          title: 'How high at most?',
          ask: 'Every way has 3 black nodes, and the root is black. How many nodes can the longest way have?',
          work: ['After each black one at most one red: 3 + 3.'],
          answer: '6',
        },
        {
          title: 'Insert 1, 2, 3',
          ask: 'What happens at the 3?',
          work: ['1 is black, 2 is red, 3 is red: two reds.', 'The uncle is missing, which counts as black: turn left and recolour.'],
          answer: '2 black, with red 1 and 3',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Standard libraries', md: 'Java’s `TreeMap` is a red-black tree, and so are the usual versions of C++’s `map` and `set`.' },
        { place: 'Linux', md: 'The kernel has its own red-black tree and uses it in several places.' },
      ],
    },
    { t: 'check', ids: ['bst-q-rb-why-red', 'bst-q-rb-height', 'bst-q-rb-rotations', 'bst-q-rb-valid'] },
    {
      t: 'md',
      md: `You will rarely write one in an interview. You will use one every day: \`std::map\`, \`std::set\`, Java’s \`TreeMap\` and \`TreeSet\` are red-black trees. Knowing the guarantee (O(log n) insert, delete, search, floor and ceiling) is what matters.`,
    },
    {
      t: 'code',
      title: 'The library red-black trees',
      code: {
        cpp: `std::set<int> s = {50, 30, 70};
s.insert(40);
auto it = s.lower_bound(45);           // ceiling: first key >= 45 (50)
if (it != s.begin()) --it;             // floor of 45 (40)
s.erase(30);`,
        java: `TreeSet<Integer> s = new TreeSet<>(List.of(50, 30, 70));
s.add(40);
Integer c = s.ceiling(45);             // 50 (null if none)
Integer f = s.floor(45);               // 40
s.remove(30);`,
        python: `# Python has no built-in balanced BST. Options:
# a sorted list with bisect (O(n) insert, fine up to ~10^5)
from bisect import bisect_left, insort
s = [30, 50, 70]
insort(s, 40)
c = s[bisect_left(s, 45)]              # ceiling 50
# or the third-party sortedcontainers.SortedList (not in judges)`,
        js: `// JavaScript has no built-in ordered set.
// For interviews: a sorted array with binary search,
// or write a treap / AVL when n is large.
const s = [30, 50, 70];
const lb = (x) => { let lo = 0, hi = s.length;
    while (lo < hi) { const m = (lo + hi) >> 1; s[m] < x ? lo = m + 1 : hi = m; } return lo; };
s.splice(lb(40), 0, 40);               // insert 40
const ceil45 = s[lb(45)];              // 50`,
        c: `/* C has no ordered set in its standard library.
   Use a sorted array with binary search for small inputs,
   or write the AVL tree from the previous lesson. */
int lb(int* s, int m, int x) {
    int lo = 0, hi = m;
    while (lo < hi) { int mid = (lo + hi) / 2; if (s[mid] < x) lo = mid + 1; else hi = mid; }
    return lo;
}`,
      },
    },
    {
      t: 'deeper',
      title: 'Red-black trees are 2-3-4 trees in disguise',
      blocks: [
        {
          t: 'md',
          md: `Merge every red node into its black parent and you get a B-tree where each node holds 1 to 3 keys and all leaves are at the same depth: a **2-3-4 tree**. The equal-black-count rule is "all leaves equally deep"; recolouring is a node splitting; a rotation just redraws a 3-key node differently.

**Height proof.** A subtree with black height $b$ has at least $2^b - 1$ nodes (induction). Reds never touch, so $b \\ge h/2$, hence $n \\ge 2^{h/2} - 1$ and $h \\le 2\\log_2(n + 1)$. Insertion does at most 2 rotations, deletion at most 3, which is why libraries pick red-black over AVL for write-heavy use.`,
        },
      ],
    },
  ],
}

/* ═══════════════ 10. Ordered sets in five languages ═══════════════ */

export const orderedSets: Page = {
  id: 'ordered-sets',
  title: 'Ordered sets and maps in five languages',
  summary: 'When a hash set is not enough: floor, ceiling, "next bigger", sorted iteration and sliding-window order queries. What each language offers and what to do when it offers nothing.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `A hash set answers "is 42 here?" in O(1). It cannot answer "what is the closest value to 42?" An ordered set answers both in O(log n), and that question appears in calendars, stock tickers and sliding windows.`,
    },
    {
      t: 'why',
      problem: 'A clinic takes bookings. Before it accepts 10:00 to 10:30, it must know the appointment just before and the one just after.',
      first: 'Use a hash set of start times. Asking "is there one at 10:00?" takes O(1).',
      hurts: 'The set cannot say what lies **near** 10:00. It would have to go through all bookings. A sorted array can, but each new booking shifts the others.',
      idea: 'Use a balanced search tree from the library. It keeps the order **and** takes new keys, both in O(log n).',
    },
    {
      t: 'terms',
      items: [
        { term: 'Ordered set', md: 'A set that also knows the order of its keys.' },
        { term: 'Ordered map', md: 'The same, with a value stored for each key.' },
        { term: 'lower_bound(x)', md: 'The first key that is at least x.' },
        { term: 'Multiset', md: 'A set that may hold equal keys.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bst-scene-clinic',
      caption: 'Try other hours. Only the two neighbours are ever asked.',
    },
    {
      t: 'think',
      items: [
        { ask: 'Which bookings can clash with mine?', md: 'At first sight all. But they do not overlap each other, so they stand in a clear order.' },
        { ask: 'Then who is dangerous?', md: 'Only the one just before me and the one just after. Everyone else is hidden behind these two.' },
        { ask: 'Which questions must the structure answer?', md: '"The last start before x" and "the first start from x on". A hash set has no idea of "before".' },
        { ask: 'And new bookings?', md: 'They must come in quickly, so a sorted array is out. A balanced search tree does both.' },
        { ask: 'So what is the tool?', md: 'An **ordered set or map** from the library: insert, delete, floor and ceiling, each in O(log n).' },
      ],
    },
    {
      t: 'steps',
      title: 'Bookings 9:00–9:30 and 11:00–12:00. May 10:00–11:15 come in?',
      items: [
        { title: 'Ask for the one before', md: 'The latest start before 10:00 is 9:00. It ends at 9:30, so there is no clash.' },
        { title: 'Ask for the one after', md: 'The first start from 10:00 on is 11:00.' },
        { title: 'Compare', md: '11:15 is later than 11:00. They overlap. Refuse.' },
        { title: 'Work done', md: 'Two O(log n) questions, however many bookings there are. The others cannot clash, because they lie farther away.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bst-near-dup',
      caption: 'The set holds only the last k values. One ceiling query per new value finds any close neighbour.',
      ask: [{ at: 'ceil', nth: 6, q: 'bst-q-neardup-9' }],
    },
    {
      t: 'idea',
      md: '**Reach for an ordered set when the question has "closest", "next", "floor", "ceiling" or "how many smaller" in it.** Hash sets lose order; sorted arrays lose fast inserts.',
      points: ['C++: set, map, multiset, lower_bound', 'Java: TreeSet, TreeMap, floor, ceiling', 'Python, JS, C: sorted array + binary search, or your own tree'],
    },
    {
      t: 'code',
      title: 'Book a calendar: no overlapping events',
      code: {
        cpp: `map<int, int> booked;                       // start -> end, half-open [s, e)
bool book(int s, int e) {
    auto next = booked.lower_bound(s);       // first event starting at or after s
    if (next != booked.end() && next->first < e) return false;
    if (next != booked.begin() && prev(next)->second > s) return false;
    booked[s] = e;
    return true;
}`,
        java: `TreeMap<Integer, Integer> booked = new TreeMap<>();
boolean book(int s, int e) {
    Map.Entry<Integer, Integer> next = booked.ceilingEntry(s);
    if (next != null && next.getKey() < e) return false;
    Map.Entry<Integer, Integer> prev = booked.lowerEntry(s);
    if (prev != null && prev.getValue() > s) return false;
    booked.put(s, e);
    return true;
}`,
        python: `from bisect import bisect_left
starts, ends = [], []                        # kept sorted by start
def book(s, e):
    i = bisect_left(starts, s)
    if i < len(starts) and starts[i] < e: return False
    if i > 0 and ends[i - 1] > s: return False
    starts.insert(i, s); ends.insert(i, e)
    return True`,
        js: `const starts = [], ends = [];                // kept sorted by start
function book(s, e) {
    let lo = 0, hi = starts.length;
    while (lo < hi) { const m = (lo + hi) >> 1; starts[m] < s ? lo = m + 1 : hi = m; }
    if (lo < starts.length && starts[lo] < e) return false;
    if (lo > 0 && ends[lo - 1] > s) return false;
    starts.splice(lo, 0, s); ends.splice(lo, 0, e);
    return true;
}`,
        c: `int starts[100000], ends_[100000], m = 0;  /* sorted by start */
int book(int s, int e) {
    int lo = 0, hi = m;
    while (lo < hi) { int mid = (lo + hi) / 2; if (starts[mid] < s) lo = mid + 1; else hi = mid; }
    if (lo < m && starts[lo] < e) return 0;
    if (lo > 0 && ends_[lo - 1] > s) return 0;
    memmove(starts + lo + 1, starts + lo, (m - lo) * sizeof(int));
    memmove(ends_ + lo + 1, ends_ + lo, (m - lo) * sizeof(int));
    starts[lo] = s; ends_[lo] = e; m++;
    return 1;
}`,
      },
    },
    {
      t: 'examples',
      items: [
        {
          title: 'The nearest price',
          ask: 'Prices 100 250 400. A customer has 300. What is the best price they can pay?',
          work: ['The largest one that is at most 300: the floor.'],
          answer: '250',
        },
        {
          title: 'A seat far from others',
          ask: 'Seats 0 to 9, taken: 0, 3, 9. Which free seat is farthest from the others?',
          work: ['Neighbours 0 and 3: gap 3. Neighbours 3 and 9: gap 6.', 'The middle of 3 and 9 is 6.'],
          answer: 'seat 6',
        },
        {
          title: 'Close in value',
          ask: 'Is there a value within 2 of 15 in the set 3 9 13 20?',
          work: ['The first from 13 on (15 − 2) is 13.', '13 is at most 17.'],
          answer: 'yes, 13',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Calendars', md: 'Find the neighbour before and after, and compare only with those two.' },
        { place: 'Stock exchanges', md: 'Open orders are kept sorted by price, so the best one is always at the end.' },
        { place: 'Nearest place', md: '"The closest petrol pump along this road" is one floor and one ceiling.' },
      ],
    },
    { t: 'check', ids: ['bst-q-os-which', 'bst-q-os-hash', 'bst-q-calendar', 'bst-q-os-multiset'] },
    {
      t: 'deeper',
      title: 'When the sorted array is fine, and the treap',
      blocks: [
        {
          t: 'md',
          md: `Inserting into a sorted array shifts up to $n$ elements, but \`memmove\` moves them at memory speed: $10^5$ inserts cost about $2.5 \\cdot 10^9$ element moves in the worst case, around a second in C and slower in Python. Fine up to a few times $10^4$; beyond that, write a tree.

The shortest balanced tree to write from memory is a **treap**: give each node a random priority and keep the priorities a heap (parent bigger) with rotations. The expected height is $O(\\log n)$ for any insertion order, and the code is about 30 lines.`,
        },
      ],
    },
  ],
}

/* ═══════════════ 11. Cheatsheet ═══════════════ */

export const cheatsheet: Page = {
  id: 'cheatsheet',
  title: 'Binary search trees cheatsheet',
  summary: 'Every BST operation and its cost, the traps, and the signals that say "use an ordered set".',
  minutes: 6,
  blocks: [
    {
      t: 'md',
      md: `**Operations** (h = height: log n balanced, n worst)

| Operation | How | Cost |
|---|---|---|
| search, insert | one comparison per level | O(h) |
| delete | leaf: cut · one child: lift · two: successor | O(h) |
| min, max | leftmost, rightmost | O(h) |
| successor, floor, ceiling | last left (or right) turn | O(h) |`,
    },
    {
      t: 'md',
      md: `| Task | How | Cost |
|---|---|---|
| sorted output | inorder | O(n) |
| k-th smallest | inorder with a counter | O(h + k) |
| range sum / count | prune outside [lo, hi] | O(h + answer) |
| LCA | walk until the keys split | O(h) |
| validate | (low, high) window or increasing inorder | O(n) |`,
    },
    {
      t: 'md',
      md: `| Build / balance | How | Cost |
|---|---|---|
| from sorted keys | middle as root | O(n) |
| from preorder | bounds window | O(n) |
| AVL | rotate when a side is 2 taller | O(log n) |
| red-black | recolour or ≤ 2 rotations | O(log n) |`,
    },
    {
      t: 'idea',
      md: '**Traps:** checking only the parent when validating; int overflow in bounds; inserting sorted data into a plain BST; using a hash set when the question needs order.',
      points: ['"closest", "next", "floor", "ceiling" → ordered set', '"k-th", "rank" → sizes or a Fenwick tree', '"sorted stream with deletes" → balanced BST'],
    },
    { t: 'check', ids: ['bst-q-cheat-pick', 'bst-q-cheat-cost', 'bst-q-cheat-trap'] },
  ],
}

/* ═══════════════ 12. Chapter test ═══════════════ */

export const chapterTest: Page = {
  id: 'chapter-test',
  title: 'Chapter test: binary search trees',
  summary: 'Twenty mixed questions from the whole chapter. Aim for 16 or more before moving on to heaps.',
  minutes: 20,
  blocks: [
    {
      t: 'md',
      md: 'Twenty questions from every lesson, mixed. Work them on paper first; each explanation says which lesson to revisit.',
    },
    {
      t: 'check',
      title: 'Chapter test',
      ids: [
        'bst-t-insert-shape', 'bst-t-inorder', 'bst-t-search-cost', 'bst-t-delete-two', 'bst-t-delete-result',
        'bst-t-succ', 'bst-t-floor', 'bst-t-valid', 'bst-t-recover', 'bst-t-kth',
        'bst-t-range', 'bst-t-lca', 'bst-t-sorted-root', 'bst-t-preorder', 'bst-t-rotate',
        'bst-t-avl-case', 'bst-t-avl-min', 'bst-t-rb-rule', 'bst-t-os', 'bst-t-catalan',
      ],
    },
  ],
}
