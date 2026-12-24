import type { Page } from '../../../types'

/* Binary search trees — lessons 1 to 5: the rule, search and insert, delete, successor, validate. */

/* ═══════════════ 1. The BST rule ═══════════════ */

export const bstRule: Page = {
  id: 'bst-rule',
  title: 'The BST rule',
  summary: 'Everything left of a node is smaller, everything right is larger. That one rule makes inorder sorted and lets every search skip half the tree.',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: `A dictionary is sorted, so you open it in the middle and skip half the pages. A **binary search tree** stores keys so that every node is such a "middle": smaller keys hang to its left, larger keys to its right.`,
    },
    {
      t: 'viz',
      algo: 'bst-build',
      caption: 'Each key walks down from the root: left when smaller, right when larger, until it finds an empty spot.',
      ask: [{ at: 'place', nth: 6, q: 'bst-q-build-next' }],
    },
    {
      t: 'idea',
      md: '**The BST rule:** for every node, all keys in its left subtree are smaller and all keys in its right subtree are larger. Not just the children: the whole subtrees.',
      points: ['Inorder of a BST is sorted', 'The shape depends on the insertion order', 'Keys are distinct here; duplicates need a rule (count them, or always go right)'],
    },
    { t: 'check', ids: ['bst-q-rule-which', 'bst-q-rule-min', 'bst-q-shape-order'] },
    {
      t: 'md',
      md: `Read a BST left to right, that is in **inorder**, and the keys come out sorted. This is the quickest test of whether a tree is a BST, and the reason a BST can answer "what comes next?" questions that a hash table cannot.`,
    },
    {
      t: 'viz',
      algo: 'bst-inorder',
      caption: 'Left subtree first (all smaller), then the node, then the right subtree (all larger).',
      ask: [{ at: 'visit', nth: 3, q: 'bst-q-inorder-next' }],
    },
    {
      t: 'code',
      title: 'A BST node, and the sorted walk',
      code: {
        cpp: `struct Node {
    int key;
    Node *left = nullptr, *right = nullptr;
    Node(int k) : key(k) {}
};

void inorder(Node* node, vector<int>& out) {
    if (!node) return;
    inorder(node->left, out);
    out.push_back(node->key);       // sorted order
    inorder(node->right, out);
}`,
        java: `class TreeNode {
    int key;
    TreeNode left, right;
    TreeNode(int k) { key = k; }
}

void inorder(TreeNode node, List<Integer> out) {
    if (node == null) return;
    inorder(node.left, out);
    out.add(node.key);              // sorted order
    inorder(node.right, out);
}`,
        python: `class Node:
    def __init__(self, key):
        self.key, self.left, self.right = key, None, None

def inorder(node, out):
    if node is None:
        return
    inorder(node.left, out)
    out.append(node.key)            # sorted order
    inorder(node.right, out)`,
        js: `class Node {
    constructor(key) { this.key = key; this.left = this.right = null; }
}

function inorder(node, out) {
    if (!node) return;
    inorder(node.left, out);
    out.push(node.key);             // sorted order
    inorder(node.right, out);
}`,
        c: `struct Node { int key; struct Node *left, *right; };

void inorder(struct Node* node, int* out, int* n) {
    if (!node) return;
    inorder(node->left, out, n);
    out[(*n)++] = node->key;        /* sorted order */
    inorder(node->right, out, n);
}`,
      },
    },
    { t: 'check', ids: ['bst-q-inorder-sorted', 'bst-q-height-range'] },
    {
      t: 'deeper',
      title: 'Why inorder is sorted, and how tall a BST gets',
      blocks: [
        {
          t: 'md',
          md: `**Proof by induction.** An empty tree prints nothing. For a node $x$, inorder prints the left subtree (sorted, by induction, and every key $< x$), then $x$, then the right subtree (sorted, every key $> x$). The concatenation is sorted. ∎

**Height.** Inserting $n$ keys in sorted order makes a chain of height $n$, so every operation becomes $O(n)$. Inserting them in a random order gives expected height about $4.311\\ln n$ (Reed, 2003), so roughly $3\\log_2 n$. The balanced trees later in this chapter guarantee $O(\\log n)$ for every order.

**Counting shapes.** $n$ distinct keys can form $C_n = \\frac{1}{n+1}\\binom{2n}{n}$ different BSTs (the Catalan numbers: 1, 1, 2, 5, 14, 42, …): pick the root, then any BST of the smaller keys on the left and of the larger keys on the right.`,
        },
      ],
    },
  ],
}

/* ═══════════════ 2. Search and insert ═══════════════ */

export const searchInsert: Page = {
  id: 'search-insert',
  title: 'Search and insert',
  summary: 'One comparison per level: equal means found, smaller means left, larger means right. Insert is a search that ends at an empty spot.',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: `Guess-the-number: "Is it 50?" "Lower." You never look above 50 again. Searching a BST is exactly that game, played one level at a time.`,
    },
    {
      t: 'viz',
      algo: 'bst-search',
      caption: 'Each comparison discards a whole subtree. The walk touches one node per level.',
      ask: [{ at: 'right', nth: 1, q: 'bst-q-search-count' }],
    },
    {
      t: 'idea',
      md: '**Search costs O(h)**, the height of the tree: O(log n) when it is bushy, O(n) when it is a chain. Insert is a search that stops at the empty spot where the key would be.',
      points: ['Iterative: no stack, O(1) extra memory', 'A failed search ends exactly where insert would put the key'],
    },
    {
      t: 'code',
      title: 'Search and insert (iterative)',
      code: {
        cpp: `Node* search(Node* node, int key) {
    while (node && node->key != key)
        node = key < node->key ? node->left : node->right;
    return node;                       // nullptr if absent
}

Node* insert(Node* root, int key) {
    if (!root) return new Node(key);
    Node* cur = root;
    while (true) {
        Node*& next = key < cur->key ? cur->left : cur->right;
        if (!next) { next = new Node(key); return root; }
        cur = next;
    }
}`,
        java: `TreeNode search(TreeNode node, int key) {
    while (node != null && node.key != key)
        node = key < node.key ? node.left : node.right;
    return node;                       // null if absent
}

TreeNode insert(TreeNode root, int key) {
    if (root == null) return new TreeNode(key);
    TreeNode cur = root;
    while (true) {
        if (key < cur.key) {
            if (cur.left == null) { cur.left = new TreeNode(key); return root; }
            cur = cur.left;
        } else {
            if (cur.right == null) { cur.right = new TreeNode(key); return root; }
            cur = cur.right;
        }
    }
}`,
        python: `def search(node, key):
    while node and node.key != key:
        node = node.left if key < node.key else node.right
    return node                        # None if absent

def insert(root, key):
    if root is None:
        return Node(key)
    cur = root
    while True:
        side = 'left' if key < cur.key else 'right'
        nxt = getattr(cur, side)
        if nxt is None:
            setattr(cur, side, Node(key))
            return root
        cur = nxt`,
        js: `function search(node, key) {
    while (node && node.key !== key)
        node = key < node.key ? node.left : node.right;
    return node;                       // null if absent
}

function insert(root, key) {
    if (!root) return new Node(key);
    let cur = root;
    while (true) {
        const side = key < cur.key ? 'left' : 'right';
        if (!cur[side]) { cur[side] = new Node(key); return root; }
        cur = cur[side];
    }
}`,
        c: `struct Node* search(struct Node* node, int key) {
    while (node && node->key != key)
        node = key < node->key ? node->left : node->right;
    return node;                       /* NULL if absent */
}

struct Node* insert(struct Node* root, int key) {
    struct Node** link = &root;        /* the link to fill */
    while (*link) link = key < (*link)->key ? &(*link)->left : &(*link)->right;
    *link = newNode(key);
    return root;
}`,
      },
    },
    { t: 'check', ids: ['bst-q-search-worst', 'bst-q-insert-where', 'bst-q-insert-sorted'] },
    {
      t: 'deeper',
      title: 'The pointer-to-pointer trick, and recursion versus loops',
      blocks: [
        {
          t: 'md',
          md: `The C version keeps a pointer to the **link** that will receive the new node (\`&root\`, then \`&cur->left\` or \`&cur->right\`). When the walk reaches an empty link, one assignment fills it, with no special case for an empty tree and no "which side was it?" check. C++ can do the same with a reference to a pointer.

The recursive form, \`node.left = insert(node.left, key); return node\`, is shorter and is how balanced trees are usually written, because the way back up is where they rebalance. On a chain of height $10^5$ it overflows the stack; the loop never does.`,
        },
      ],
    },
  ],
}

/* ═══════════════ 3. Delete ═══════════════ */

export const deletePage: Page = {
  id: 'delete',
  title: 'Delete',
  summary: 'A leaf goes, a one-child node is replaced by its child, and a two-child node borrows its inorder successor’s key. Plus trimming a whole range away.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `Removing a manager with no team is easy. With one team, that team reports one level up. With two teams, you promote the person who fits best between them: the most junior member of the senior team.`,
    },
    {
      t: 'viz',
      algo: 'bst-delete',
      caption: 'Try deleting a leaf, a node with one child and a node with two children. Only the third needs the successor.',
      ask: [{ at: 'succ', nth: 1, q: 'bst-q-delete-who' }],
    },
    {
      t: 'idea',
      md: '**Two children? Copy the successor, then delete the successor.** The successor is the leftmost node of the right subtree, so it has no left child: deleting it is always an easy case.',
      points: ['Leaf: cut it', 'One child: lift the child', 'Two children: successor (or predecessor) key moves in'],
    },
    {
      t: 'code',
      title: 'Delete a key',
      code: {
        cpp: `Node* del(Node* node, int key) {
    if (!node) return nullptr;
    if (key < node->key) node->left = del(node->left, key);
    else if (key > node->key) node->right = del(node->right, key);
    else {
        if (!node->left) { Node* r = node->right; delete node; return r; }
        if (!node->right) { Node* l = node->left; delete node; return l; }
        Node* s = node->right;
        while (s->left) s = s->left;           // successor
        node->key = s->key;
        node->right = del(node->right, s->key);
    }
    return node;
}`,
        java: `TreeNode del(TreeNode node, int key) {
    if (node == null) return null;
    if (key < node.key) node.left = del(node.left, key);
    else if (key > node.key) node.right = del(node.right, key);
    else {
        if (node.left == null) return node.right;
        if (node.right == null) return node.left;
        TreeNode s = node.right;
        while (s.left != null) s = s.left;     // successor
        node.key = s.key;
        node.right = del(node.right, s.key);
    }
    return node;
}`,
        python: `def delete(node, key):
    if node is None:
        return None
    if key < node.key:
        node.left = delete(node.left, key)
    elif key > node.key:
        node.right = delete(node.right, key)
    else:
        if node.left is None:
            return node.right
        if node.right is None:
            return node.left
        s = node.right
        while s.left:                          # successor
            s = s.left
        node.key = s.key
        node.right = delete(node.right, s.key)
    return node`,
        js: `function del(node, key) {
    if (!node) return null;
    if (key < node.key) node.left = del(node.left, key);
    else if (key > node.key) node.right = del(node.right, key);
    else {
        if (!node.left) return node.right;
        if (!node.right) return node.left;
        let s = node.right;
        while (s.left) s = s.left;             // successor
        node.key = s.key;
        node.right = del(node.right, s.key);
    }
    return node;
}`,
        c: `struct Node* del(struct Node* node, int key) {
    if (!node) return NULL;
    if (key < node->key) node->left = del(node->left, key);
    else if (key > node->key) node->right = del(node->right, key);
    else {
        if (!node->left) { struct Node* r = node->right; free(node); return r; }
        if (!node->right) { struct Node* l = node->left; free(node); return l; }
        struct Node* s = node->right;
        while (s->left) s = s->left;           /* successor */
        node->key = s->key;
        node->right = del(node->right, s->key);
    }
    return node;
}`,
      },
    },
    { t: 'check', ids: ['bst-q-delete-case', 'bst-q-delete-succ-left', 'bst-q-delete-pred'] },
    {
      t: 'md',
      md: `**Trimming** removes every key outside $[lo, hi]$. A node below $lo$ takes its whole left subtree down with it, so the answer there is simply the trimmed right subtree.`,
    },
    {
      t: 'viz',
      algo: 'bst-trim',
      caption: 'Whole subtrees disappear in one decision; kept nodes just trim their two sides.',
    },
    { t: 'check', ids: ['bst-q-trim-root'] },
    {
      t: 'deeper',
      title: 'Why the successor keeps the rule, and lazy deletion',
      blocks: [
        {
          t: 'md',
          md: `Let $s$ be the successor of $x$. Every key in $x$’s left subtree is $< x < s$, and every other key in the right subtree is $> s$ (since $s$ is the smallest there). So $s$ fits in $x$’s place. Using the **predecessor** (rightmost on the left) works the same way; alternating between the two keeps random trees a little more balanced.

**Lazy deletion** marks a node "deleted" instead of unlinking it. Searches skip it; rebuild the tree when too many are marked. Databases and some balanced trees do this because unlinking under concurrency is hard.`,
        },
      ],
    },
  ],
}

/* ═══════════════ 4. Successor and predecessor ═══════════════ */

export const successor: Page = {
  id: 'successor',
  title: 'Successor, predecessor, floor and ceiling',
  summary: 'The next key in sorted order, found in O(h) with no parent pointers: remember the last node where you turned left. Floor and ceiling come from the same walk.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: `A library shelf is sorted. "What book comes right after this one?" If there are books to its right on the same shelf section, the first of those. Otherwise, walk back to the last section you passed on the way in.`,
    },
    {
      t: 'viz',
      algo: 'bst-successor',
      caption: 'Every left turn passes a node bigger than the key: a candidate. The last left turn wins.',
      ask: [{ at: 'right', nth: 1, q: 'bst-q-succ-answer' }],
    },
    {
      t: 'idea',
      md: '**Successor = the last node where the search turned left.** If the key has a right subtree, that is the leftmost node there (which the same walk finds).',
      points: ['Predecessor: mirror it (last right turn)', 'Works even when the key is not in the tree'],
    },
    {
      t: 'code',
      title: 'Successor without parent pointers',
      code: {
        cpp: `Node* successor(Node* root, int key) {
    Node* succ = nullptr;
    for (Node* cur = root; cur; )
        if (key < cur->key) { succ = cur; cur = cur->left; }
        else cur = cur->right;
    return succ;                   // nullptr: key is the largest
}`,
        java: `TreeNode successor(TreeNode root, int key) {
    TreeNode succ = null;
    for (TreeNode cur = root; cur != null; )
        if (key < cur.key) { succ = cur; cur = cur.left; }
        else cur = cur.right;
    return succ;                   // null: key is the largest
}`,
        python: `def successor(root, key):
    succ, cur = None, root
    while cur:
        if key < cur.key:
            succ, cur = cur, cur.left
        else:
            cur = cur.right
    return succ                    # None: key is the largest`,
        js: `function successor(root, key) {
    let succ = null;
    for (let cur = root; cur; )
        if (key < cur.key) { succ = cur; cur = cur.left; }
        else cur = cur.right;
    return succ;                   // null: key is the largest
}`,
        c: `struct Node* successor(struct Node* root, int key) {
    struct Node* succ = NULL;
    for (struct Node* cur = root; cur; )
        if (key < cur->key) { succ = cur; cur = cur->left; }
        else cur = cur->right;
    return succ;                   /* NULL: key is the largest */
}`,
      },
    },
    { t: 'check', ids: ['bst-q-succ-max', 'bst-q-pred-rule', 'bst-q-succ-right'] },
    {
      t: 'md',
      md: `**Floor** is the largest key ≤ x; **ceiling** is the smallest key ≥ x. Search for x: going right passes a floor candidate, going left passes a ceiling candidate.`,
    },
    {
      t: 'viz',
      algo: 'bst-floor-ceil',
      caption: 'One walk, two answers. If x itself is in the tree, both are x.',
    },
    { t: 'check', ids: ['bst-q-floor-value'] },
    {
      t: 'deeper',
      title: 'With parent pointers, and the amortised walk',
      blocks: [
        {
          t: 'md',
          md: `With parent pointers, the successor of node $x$ is: the leftmost node of $x.right$ if it exists, otherwise climb while you are a right child; the parent you reach is the answer. This needs no root, which is how \`std::map\` iterators do \`++it\`.

One \`++\` can climb the whole height, but walking an **entire** tree with repeated successor calls costs $O(n)$ total: every edge is walked down once and up once, so the average step is $O(1)$ (amortised).`,
        },
      ],
    },
  ],
}

/* ═══════════════ 5. Validate ═══════════════ */

export const validate: Page = {
  id: 'validate',
  title: 'Validate a BST',
  summary: 'Each node must fit a window set by all its ancestors, not just beat its parent. Pass (low, high) down; or check that inorder is strictly increasing. Recover a tree where two keys were swapped.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `A family tree rule: "everyone on Grandma’s left side was born before her". Checking each child against their own parent is not enough: a grandchild can beat their parent and still break Grandma’s rule.`,
    },
    {
      t: 'viz',
      algo: 'bst-validate-wrong',
      caption: 'Every node passes the parent check, yet 55 sits on the left of 50.',
    },
    {
      t: 'viz',
      algo: 'bst-validate',
      caption: 'Going left caps the window at the node; going right raises its floor. The window only ever narrows.',
      ask: [{ at: 'check', nth: 4, q: 'bst-q-validate-window' }],
    },
    {
      t: 'idea',
      md: '**Pass bounds down.** A node is valid when low < key < high; its left child gets (low, key), its right child gets (key, high). Or: inorder must be strictly increasing.',
      points: ['Use 64-bit or ±∞ bounds: keys can equal INT_MIN or INT_MAX', 'Strict < when keys are distinct'],
    },
    {
      t: 'code',
      title: 'Validate with bounds',
      code: {
        cpp: `bool valid(Node* node, long long low = LLONG_MIN, long long high = LLONG_MAX) {
    if (!node) return true;
    if (node->key <= low || node->key >= high) return false;
    return valid(node->left, low, node->key) && valid(node->right, node->key, high);
}`,
        java: `boolean valid(TreeNode node, long low, long high) {   // call with Long.MIN_VALUE, Long.MAX_VALUE
    if (node == null) return true;
    if (node.key <= low || node.key >= high) return false;
    return valid(node.left, low, node.key) && valid(node.right, node.key, high);
}`,
        python: `def valid(node, low=float('-inf'), high=float('inf')):
    if node is None:
        return True
    if not (low < node.key < high):
        return False
    return valid(node.left, low, node.key) and valid(node.right, node.key, high)`,
        js: `function valid(node, low = -Infinity, high = Infinity) {
    if (!node) return true;
    if (node.key <= low || node.key >= high) return false;
    return valid(node.left, low, node.key) && valid(node.right, node.key, high);
}`,
        c: `int valid(struct Node* node, long long low, long long high) {  /* LLONG_MIN, LLONG_MAX */
    if (!node) return 1;
    if (node->key <= low || node->key >= high) return 0;
    return valid(node->left, low, node->key) && valid(node->right, node->key, high);
}`,
      },
    },
    { t: 'check', ids: ['bst-q-validate-local', 'bst-q-validate-intmin', 'bst-q-validate-inorder'] },
    {
      t: 'md',
      md: `**Two keys swapped by mistake?** Inorder would rise all the way, but now it drops: once if the two were neighbours in sorted order, twice otherwise.`,
    },
    {
      t: 'viz',
      algo: 'bst-recover',
      caption: 'First wrong key: the bigger one at the first drop. Second: the smaller one at the last drop.',
    },
    { t: 'check', ids: ['bst-q-recover-drops'] },
    {
      t: 'deeper',
      title: 'Recover in O(1) memory, and the largest BST inside a tree',
      blocks: [
        {
          t: 'md',
          md: `The recovery walk only needs the previous inorder node, so it runs with **Morris traversal** (binary trees chapter) in $O(1)$ extra memory: the classic follow-up question.

**Largest BST subtree.** For each node return four things from its children: is it a BST, its size, its min and its max. A node is the root of a BST when both children are BSTs and $\\max(L) < key < \\min(R)$. One postorder pass, $O(n)$; the naive "validate at every node" is $O(n^2)$.`,
        },
      ],
    },
  ],
}
