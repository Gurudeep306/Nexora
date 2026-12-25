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
      t: 'why',
      problem: 'A shop keeps its prices sorted. All day long customers ask for a price, and all day long new products arrive.',
      first: 'Keep a sorted array. Binary search finds one price among a million in about 20 looks.',
      hurts: 'A new product must go into its place, so on average 500,000 prices move. Finding is quick, but **adding is slow**.',
      idea: 'Keep the halving, drop the row. Let each key hold two links: one to the smaller keys, one to the larger. Adding then writes one link.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Key', md: 'The value the tree is ordered by.' },
        { term: 'Binary search tree', md: 'A binary tree with smaller keys to the left and larger keys to the right, at every node. Short: BST.' },
        { term: 'Inorder', md: 'Left side, node, right side.' },
        { term: 'Height', md: 'How many levels there are. It decides how fast everything is.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bst-story-shelf',
      caption: 'Binary search on a sorted array, with the middles drawn as a tree. Every middle becomes a node, so the tree is the search itself, made of links.',
    },
    {
      t: 'think',
      items: [
        { ask: 'Why is a sorted array quick to search?', md: 'I look in the middle, and half is ruled out. Then the middle of the rest, and so on.' },
        { ask: 'Which places can such a search visit?', md: 'First the middle, then one of two quarters, then one of four. Drawn on paper, these places form a tree.' },
        { ask: 'So what do I really use?', md: 'Only "smaller ones here, larger ones there" at each place. Not that the cells lie side by side.' },
        { ask: 'What if I keep the tree and drop the row?', md: 'Then a new key hangs at the end of its search, and nobody moves.' },
        { ask: 'So what is the structure?', md: 'Each node has everything smaller on its left and everything larger on its right: a **binary search tree**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Build one by hand: insert 8, 3, 10, 6',
      items: [
        { title: '8', md: 'The tree is empty, so 8 is the root.' },
        { title: '3', md: 'Smaller than 8: go left. That place is free.' },
        { title: '10', md: 'Larger than 8: go right. Free.' },
        { title: '6', md: 'Smaller than 8, go left to 3. Larger than 3, go right. Free.' },
        { title: 'Read it from left to right', md: '3, 6, 8, 10. Sorted, although nothing was ever moved.' },
      ],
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
    {
      t: 'examples',
      items: [
        {
          title: 'Is this one?',
          ask: '7 with children 3 and 9, and 8 on the right of 3. Is it a search tree?',
          work: ['8 is right of 3: fine.', 'But 8 stands on the left side of 7.'],
          answer: 'no',
        },
        {
          title: 'Another order',
          ask: 'Insert 3, 8, 10, 6 instead of 8, 3, 10, 6. Which key is on top?',
          work: ['The first one becomes the root.', '8 goes right, 10 right of 8, 6 left of 8.'],
          answer: '3; the same keys, another shape',
        },
        {
          title: 'Where is the smallest?',
          ask: 'How do you find the smallest key without comparing anything?',
          work: ['Smaller is always on the left.', 'Go left until there is no left child.'],
          answer: 'the end of the left way',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Ordered maps', md: 'C++’s `map` and Java’s `TreeMap` are search trees that keep themselves low.' },
        { place: 'Database indexes', md: 'They use a wider relative, the B-tree, with many keys in one node, because reading a disk is slow.' },
      ],
    },
    {
      t: 'md',
      md: `**The road through this chapter.** Search, insert and delete come first. Then questions a hash table cannot answer: next key, k-th key, everything in a range. Last comes the weak point, a tree that grows into a chain, and the two famous cures: AVL and red-black trees.`,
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
      t: 'why',
      problem: 'A phone keeps 1,000 contacts. You type a name, and it must say at once whether the name is there. If not, it is added.',
      first: 'Visit every node of the tree and compare, as in any binary tree.',
      hurts: 'That is 1,000 looks. The order in the tree was not used at all.',
      idea: 'At each node, one comparison tells you **which half cannot contain it**. Never look there. About 10 looks are enough when the tree is low.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Discard', md: 'Rule out a whole side without looking at it.' },
        { term: 'Failed search', md: 'The walk reaches an empty place. The key is not in the tree.' },
        { term: 'O(h)', md: 'Work that grows with the height h, not with the number of keys.' },
        { term: 'Skewed', md: 'Leaning so far to one side that it is nearly a chain.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bst-scene-guess',
      caption: 'Choose a secret number. The questions always walk down the same tree.',
    },
    {
      t: 'think',
      items: [
        { ask: 'What does one comparison tell me?', md: 'If the name is smaller than this one, it cannot be on the right side. That whole side is gone.' },
        { ask: 'So how many ways do I follow?', md: 'One. I never come back, so I do not need recursion or a stack: a loop is enough.' },
        { ask: 'What does an empty place mean?', md: 'If the key existed, it would be exactly here. So it does not exist.' },
        { ask: 'Where should a new key go?', md: 'To that same place. Then the next search for it takes the same turns and finds it.' },
        { ask: 'What does it cost?', md: 'One step per level. That is the height of the tree, and both **search and insert** depend on nothing else.' },
      ],
    },
    {
      t: 'steps',
      title: 'In the tree 8; 3 and 10; 1 and 6 below the 3: look for 6, then add 7',
      items: [
        { title: 'Look for 6', md: '6 < 8: left. 6 > 3: right. Found, after three looks.' },
        { title: 'Look for 7', md: 'Left at 8, right at 3, right at 6. That place is empty, so 7 is not here.' },
        { title: 'Add 7', md: 'The walk ended **exactly where 7 belongs**. Hang it there, to the right of 6.' },
        { title: 'Why is that place right?', md: 'Every later search for 7 will take the same turns and arrive there.' },
      ],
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
    {
      t: 'examples',
      items: [
        {
          title: 'Follow the turns',
          ask: '20; 10 and 30; 25 left of 30. Search for 27.',
          work: ['27 > 20: right. 27 < 30: left. 27 > 25: right.', 'That place is empty.'],
          answer: 'not here; it would hang right of 25',
        },
        {
          title: 'How many looks?',
          ask: 'A full tree has 1,023 keys. How many looks at most?',
          work: ['1 + 2 + 4 + … + 512 = 1,023.', 'That is 10 rows.'],
          answer: '10',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Guessing games', md: '"Higher or lower" finds a number from 1 to 1,000 in at most 10 guesses.' },
        { place: 'Symbol tables', md: 'Some compilers keep the names in a program in such a tree.' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'The price of bad luck',
      md: 'Insert keys that are already sorted, and each goes to the right of the last one. The tree is a chain and search is O(n) again. The lessons on balancing repair this.',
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
      t: 'why',
      problem: 'Products are taken out of the shop. The tree must lose a key, and still be in order.',
      first: 'Mark the node as "deleted" and leave it there.',
      hurts: 'After a year most of the tree is dead nodes, and each search still walks through them.',
      idea: 'Take the node out for real. The only hard question is **who takes its place**: it must be larger than everything on the left and smaller than everything on the right.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Successor', md: 'The next larger key. Here: the smallest key in the right subtree.' },
        { term: 'Predecessor', md: 'The next smaller key: the largest in the left subtree.' },
        { term: 'Lift', md: 'Connect a node’s only child directly to its parent.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bst-scene-promote',
      caption: 'First the wrong one moves up, then the right one. Look at 40 in the wrong case.',
    },
    {
      t: 'think',
      items: [
        { ask: 'When is a delete easy?', md: 'When at most one thing hangs below. Then the parent can take it over directly.' },
        { ask: 'Why is that allowed?', md: 'Everything below was already on the correct side of the parent. Moving it up changes no order.' },
        { ask: 'Two children: what must the new one satisfy?', md: 'Larger than everything on the left, smaller than everything on the right.' },
        { ask: 'Who does?', md: 'Only the neighbours in sorted order. The next larger one is the smallest on the right: one step right, then always left.' },
        { ask: 'Why is **that** one easy to remove?', md: 'It has no left child, or something smaller would exist. So the hard case becomes an easy one: replace by the **successor**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Three deletions in 8; 3 and 10; 1 and 6 below the 3; 14 below the 10',
      items: [
        { title: 'Delete 1, a leaf', md: 'Nothing hangs on it. Cut the link.' },
        { title: 'Delete 10, with one child', md: 'Let 8 point to 14 directly. Everything below 10 was larger than 8 anyway.' },
        { title: 'Delete 8, with two children', md: 'Its right side is now 14. The smallest key there is 14, so 14 moves to the top.' },
        { title: 'Check', md: '14 on top, 3 on the left with 6 below it. In order: 3, 6, 14.' },
        { title: 'Why the successor?', md: 'No key lies between 8 and its successor. So it fits exactly where 8 was.' },
      ],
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
    {
      t: 'examples',
      items: [
        {
          title: 'Which case?',
          ask: '40; 20 and 60; 50 left of 60. Delete 60.',
          work: ['60 has only one child, 50.', '40 takes over 50.'],
          answer: '40 with 20 and 50',
        },
        {
          title: 'The root goes',
          ask: 'In the first tree, delete 40.',
          work: ['Two children. Right to 60, left to 50.', '50 moves to the top, its old place is cut.'],
          answer: '50 with 20 and 60',
        },
        {
          title: 'Keep 3 to 8',
          ask: 'Trim 5; 2 and 9; 4 right of 2; 7 left of 9 to the keys from 3 to 8.',
          work: ['2 is too small: take its right side, 4.', '9 is too large: take its left side, 7.'],
          answer: '5 with 4 and 7',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Every ordered map', md: 'Removing a key from a `map` or `TreeMap` starts with these three cases, then repairs the balance.' },
        { place: 'Databases', md: 'Many really do only mark a row first, and clean up later, when it is cheap.' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Two children, one trick',
      md: 'Do not move the node. Copy the successor’s key into it, then delete the successor below. It has no left child, so that is always an easy case.',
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
      t: 'why',
      problem: 'It is 10:20. The bus times are kept in a search tree. When does the **next** bus leave?',
      first: 'Read all times in order, and stop at the first one after 10:20.',
      hurts: 'With 2,000 buses a day that may be 2,000 looks for one question.',
      idea: 'Search for 10:20 itself. Each time you turn left, you pass a later bus. **The last one you pass is the nearest.**',
    },
    {
      t: 'terms',
      items: [
        { term: 'Successor', md: 'The smallest key larger than x.' },
        { term: 'Predecessor', md: 'The largest key smaller than x.' },
        { term: 'Floor', md: 'The largest key that is at most x.' },
        { term: 'Ceiling', md: 'The smallest key that is at least x.' },
        { term: 'Candidate', md: 'The best answer seen so far.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bst-scene-bus',
      caption: 'Change the time, and watch which bus is remembered.',
    },
    {
      t: 'think',
      items: [
        { ask: 'Which nodes can be the answer?', md: 'Only keys larger than x. Among them, the smallest.' },
        { ask: 'I stand on a larger key. Is it the answer?', md: 'Perhaps. Something closer can only be on its left. So remember it and go left.' },
        { ask: 'I stand on a key that is not larger. What now?', md: 'It is no answer, and nothing on its left is. Go right.' },
        { ask: 'Which remembered one wins?', md: 'Each new one is closer than the one before, because I went to its left. So the last one.' },
        { ask: 'So what is the method?', md: 'Search for x and keep **the last place where you turned left**. That is the successor; the last right turn gives the predecessor.' },
      ],
    },
    {
      t: 'steps',
      title: 'Tree 20; 10 and 30; 5 and 15 below the 10. What comes after 12?',
      items: [
        { title: 'At 20', md: '20 is larger than 12, so it could be the answer. Remember 20. Is there a closer one? Go left.' },
        { title: 'At 10', md: '10 is too small. Everything on its left is smaller still. Go right.' },
        { title: 'At 15', md: '15 is larger than 12, and closer than 20. Remember 15. Go left.' },
        { title: 'Nothing there', md: 'The walk ends. The answer is 15.' },
        { title: 'Notice', md: '12 is not in the tree. The question still made sense.' },
      ],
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
    {
      t: 'examples',
      items: [
        {
          title: 'After the largest',
          ask: '20; 10 and 30. What comes after 30?',
          work: ['At 20: go right, nothing remembered.', 'At 30: not larger than 30, go right. Empty.'],
          answer: 'nothing: 30 is the largest',
        },
        {
          title: 'The floor',
          ask: 'Keys 5 10 15 20 30. What is the largest key that is at most 17?',
          work: ['At 20: too large, go left.', 'At 10: fits, remember, go right. At 15: fits, remember.'],
          answer: '15',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Timetables and calendars', md: '"The next event after now" is a successor search.' },
        { place: 'Prices', md: '"The cheapest item that costs at least 500" is a ceiling.' },
        { place: 'Library calls', md: 'C++ `upper_bound`, Java `higher`, `floor` and `ceiling`.' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Strict or not?',
      md: 'Successor means strictly larger. Ceiling allows equality. Decide which one the question wants before you write the comparison.',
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
      t: 'why',
      problem: 'A program with a bug wrote your tree. Before you trust its searches, you must check that it really is a search tree.',
      first: 'At every node, check that the left child is smaller and the right child is larger.',
      hurts: 'In 50; 30 and 70; 55 to the right of the 30, each child passes. Yet 55 is on the **left side of 50**. A search for 55 goes right and never finds it.',
      idea: 'A node must respect **every** ancestor, not only its parent. So hand down the allowed range, and let it shrink on the way.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Valid', md: 'Every key obeys the rule against all nodes above it.' },
        { term: 'Bounds', md: 'The smallest and largest value allowed at a place, written (low, high).' },
        { term: 'Strictly increasing', md: 'Each value is larger than the one before; equal is not allowed.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bst-scene-lost',
      caption: 'Every child agrees with its parent, and the search still fails.',
    },
    {
      t: 'think',
      items: [
        { ask: 'What does the simple check compare?', md: 'A child with its parent only. But the promise speaks about the **whole** left side.' },
        { ask: 'Who else has a say about a node?', md: 'Every node above it. Each turn on the way down added a condition.' },
        { ask: 'Must I remember all of them?', md: 'No. Of all "smaller than", only the smallest counts; of all "larger than", only the largest. Two numbers.' },
        { ask: 'How do they change on the way down?', md: 'Going left, the upper limit becomes the parent. Going right, the lower limit does.' },
        { ask: 'So what is the method?', md: 'Hand down a **range (low, high)** and check each key against it. Or read inorder and check that it always rises.' },
      ],
    },
    {
      t: 'steps',
      title: 'Check 50; 30 and 70; 55 to the right of the 30',
      items: [
        { title: 'At 50', md: 'Anything is allowed: (−∞, +∞). Fine.' },
        { title: 'Left to 30', md: 'It must be below 50: (−∞, 50). 30 is fine.' },
        { title: 'Right to 55', md: 'It must be above 30 and **still** below 50: (30, 50). 55 is outside. Not a search tree.' },
        { title: 'The other check', md: 'Inorder gives 30, 55, 50, 70. It falls from 55 to 50, which says the same.' },
      ],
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
    {
      t: 'examples',
      items: [
        {
          title: 'Find the mistake',
          ask: '10; 5 and 15; 6 and 20 below the 15. Which range does 6 get?',
          work: ['Right of 10: above 10.', 'Left of 15: between 10 and 15.'],
          answer: '(10, 15), and 6 is outside',
        },
        {
          title: 'Two swapped keys',
          ask: 'Inorder gives 1 7 3 4 5 2 8. Which two were swapped?',
          work: ['It falls at 7, 3: remember the 7.', 'It falls again at 5, 2: remember the 2.'],
          answer: '7 and 2',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Testing', md: 'Libraries run checks like this after every change while they are being tested.' },
        { place: 'Damaged data', md: 'Databases have commands that check whether their index trees are still in order.' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'A local check, a global rule',
      md: 'Many bugs come from checking only neighbours when the rule is about everything above. Ask: "Who else has a say about this node?"',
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
