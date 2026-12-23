import type { Page } from '../../../types'

/* Binary trees — lessons 1 to 4: shapes, DFS, recursion on trees, BFS. */

const NODE = {
  cpp: `struct Node {
    int val;
    Node* left = nullptr;
    Node* right = nullptr;
    Node(int v) : val(v) {}
};`,
  java: `class TreeNode {
    int val;
    TreeNode left, right;
    TreeNode(int v) { val = v; }
}`,
  python: `class Node:
    def __init__(self, val):
        self.val = val
        self.left = None
        self.right = None`,
  js: `class Node {
    constructor(val) {
        this.val = val;
        this.left = null;
        this.right = null;
    }
}`,
  c: `struct Node {
    int val;
    struct Node *left, *right;
};

struct Node* newNode(int v) {
    struct Node* n = malloc(sizeof *n);
    n->val = v; n->left = n->right = NULL;
    return n;
}`,
}

/* ═══════════════ 1. Nodes and shapes ═══════════════ */

export const nodesAndShapes: Page = {
  id: 'nodes-and-shapes',
  title: 'Nodes and shapes',
  summary: 'What a binary tree is, the words for its parts (root, leaf, depth, height), the five shapes interviewers name, and how a tree is typed as one line.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: `A family tree, the folders on your laptop, a knockout cricket tournament: each starts at **one** top item and **branches** downwards. A binary tree is the simplest kind: every item has at most two children, a left one and a right one.`,
    },
    {
      t: 'viz',
      algo: 'bt-anatomy',
      caption: 'Each node gets its depth: how many steps below the root it sits. Green nodes have no children: they are leaves.',
      ask: [{ at: 'leaf', nth: 2, q: 'bt-q-leaf-count' }],
    },
    {
      t: 'md',
      md: `**The words you will hear**

- **Root**: the top node. **Leaf**: a node with no children.
- **Parent, child, sibling**: as in a family.
- **Depth** of a node: edges from the root down to it. The root has depth 0.
- **Height** of the tree: nodes on its longest root-to-leaf path. This course counts **nodes**; some books count edges (one less). Always say which.`,
    },
    {
      t: 'idea',
      md: 'A binary tree is **a node with a value and two links, each to a smaller binary tree or to nothing**.',
      points: ['That self-similar definition is why almost every tree algorithm is short and recursive', 'n nodes always have exactly n − 1 edges'],
    },
    { t: 'code', title: 'The node, in five languages', code: NODE },
    {
      t: 'md',
      md: `**Typing a tree as one line.** Problems write a tree in *level order*: row by row, left to right, with \`null\` where a child is missing. Watch a queue turn that line back into a tree.`,
    },
    {
      t: 'viz',
      algo: 'bt-build',
      caption: 'The queue holds parents still waiting for children. Each parent takes the next two values.',
      ask: [{ at: 'take', nth: 3, q: 'bt-q-build-next' }],
    },
    {
      t: 'callout',
      kind: 'note',
      title: 'How our judge gives you a tree',
      md: 'The practice problems list the nodes as a table: line i holds `value left right`, where left and right are node numbers (0 means none) and node 1 is the root. It is easy to read in every language.',
    },
    { t: 'check', ids: ['bt-q-edges', 'bt-q-shape-names', 'bt-q-depth-height', 'bt-q-perfect-count'] },
    {
      t: 'deeper',
      title: 'The five shapes, and why n − 1 edges',
      blocks: [
        {
          t: 'md',
          md: `| Shape | Rule | Example use |
|---|---|---|
| **Full** | every node has 0 or 2 children | expression trees |
| **Complete** | every level full except maybe the last, which fills from the left | heaps (stored in an array) |
| **Perfect** | every level completely full | $2^h - 1$ nodes for height $h$ |
| **Balanced** | at every node, the two subtree heights differ by at most 1 | AVL trees; height stays $O(\\log n)$ |
| **Degenerate** | every node has one child | a linked list in disguise; height $n$ |`,
        },
        {
          t: 'derive',
          title: 'A perfect tree of height h has 2^h − 1 nodes',
          lines: [
            { tex: '1 + 2 + 4 + \\dots + 2^{h-1}', why: 'level k (counting from 0) holds 2^k nodes' },
            { tex: '= 2^h - 1', why: 'geometric series: doubling the sum adds one more term' },
            { tex: 'h = \\log_2(n+1)', why: 'solve for h: a balanced tree with n nodes is only about log n tall' },
          ],
        },
        {
          t: 'md',
          md: `**Why n − 1 edges.** Every node except the root has exactly one parent, so exactly one edge goes up from it. That is n − 1 edges, no more, no less. It also explains why the level-order string of a tree with n nodes has exactly n + 1 nulls when every missing child is written: 2n child slots, n − 1 used.`,
        },
      ],
    },
  ],
}

/* ═══════════════ 2. DFS: preorder, inorder, postorder ═══════════════ */

export const dfsTraversals: Page = {
  id: 'dfs-traversals',
  title: 'DFS: preorder, inorder, postorder',
  summary: 'One recursive walk with three moments to visit a node, what each order is good for, and the same walk with your own stack.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `Trace a tree's outline with a pencil, starting at the root. You pass every node **three times**: before its left child, between its children, and after its right child. Pick one of those moments to print, and you get one of the three orders.`,
    },
    {
      t: 'viz',
      algo: 'bt-dfs',
      caption: 'The call stack on the right is the path from the root to where the walk is now. Try order = pre and order = post on the same tree.',
      ask: [{ at: 'in', nth: 3, q: 'bt-q-inorder-next' }],
    },
    {
      t: 'idea',
      md: '**Pre** = visit, then children. **In** = left, visit, right. **Post** = children, then visit.',
      points: ['Preorder copies or prints a tree top-down', 'Inorder of a search tree comes out sorted', 'Postorder is for answers that need the children first (height, sizes, deleting)'],
    },
    {
      t: 'code',
      title: 'All three orders (keep one visit line)',
      code: {
        cpp: `void dfs(Node* node, vector<int>& out) {
    if (!node) return;
    out.push_back(node->val);      // preorder: here
    dfs(node->left, out);
    // inorder: move the push_back here
    dfs(node->right, out);
    // postorder: or here
}`,
        java: `void dfs(TreeNode node, List<Integer> out) {
    if (node == null) return;
    out.add(node.val);             // preorder: here
    dfs(node.left, out);
    // inorder: move the add here
    dfs(node.right, out);
    // postorder: or here
}`,
        python: `def dfs(node, out):
    if node is None:
        return
    out.append(node.val)   # preorder: here
    dfs(node.left, out)
    # inorder: move the append here
    dfs(node.right, out)
    # postorder: or here`,
        js: `function dfs(node, out) {
    if (!node) return;
    out.push(node.val);            // preorder: here
    dfs(node.left, out);
    // inorder: move the push here
    dfs(node.right, out);
    // postorder: or here
}`,
        c: `void dfs(struct Node* node, int* out, int* k) {
    if (!node) return;
    out[(*k)++] = node->val;       /* preorder: here */
    dfs(node->left, out, k);
    /* inorder: move the line here */
    dfs(node->right, out, k);
    /* postorder: or here */
}`,
      },
    },
    { t: 'check', ids: ['bt-q-pre-order', 'bt-q-post-order', 'bt-q-which-order', 'bt-q-dfs-space'] },
    {
      t: 'md',
      md: `**Without recursion.** A very deep tree (a long chain) can overflow the call stack. Then keep your own stack: go left as far as possible pushing nodes, pop one, print it, step right.`,
    },
    {
      t: 'viz',
      algo: 'bt-iter-inorder',
      caption: 'The stack holds the nodes whose left side is still being printed. Each node is pushed once and popped once.',
      ask: [{ at: 'pop', nth: 2, q: 'bt-q-iter-stack' }],
    },
    {
      t: 'code',
      title: 'Inorder with an explicit stack',
      code: {
        cpp: `vector<int> inorder(Node* root) {
    vector<int> out; stack<Node*> st; Node* cur = root;
    while (cur || !st.empty()) {
        while (cur) { st.push(cur); cur = cur->left; }
        cur = st.top(); st.pop();
        out.push_back(cur->val);
        cur = cur->right;
    }
    return out;
}`,
        java: `List<Integer> inorder(TreeNode root) {
    List<Integer> out = new ArrayList<>();
    Deque<TreeNode> st = new ArrayDeque<>();
    TreeNode cur = root;
    while (cur != null || !st.isEmpty()) {
        while (cur != null) { st.push(cur); cur = cur.left; }
        cur = st.pop();
        out.add(cur.val);
        cur = cur.right;
    }
    return out;
}`,
        python: `def inorder(root):
    out, st, cur = [], [], root
    while cur or st:
        while cur:
            st.append(cur)
            cur = cur.left
        cur = st.pop()
        out.append(cur.val)
        cur = cur.right
    return out`,
        js: `function inorder(root) {
    const out = [], st = [];
    let cur = root;
    while (cur || st.length) {
        while (cur) { st.push(cur); cur = cur.left; }
        cur = st.pop();
        out.push(cur.val);
        cur = cur.right;
    }
    return out;
}`,
        c: `int inorder(struct Node* root, struct Node** st, int* out) {
    int top = 0, k = 0;
    struct Node* cur = root;
    while (cur || top) {
        while (cur) { st[top++] = cur; cur = cur->left; }
        cur = st[--top];
        out[k++] = cur->val;
        cur = cur->right;
    }
    return k;
}`,
      },
    },
    { t: 'check', ids: ['bt-q-iter-fill'] },
    {
      t: 'deeper',
      title: 'Iterative preorder and postorder, and the cost',
      blocks: [
        {
          t: 'md',
          md: `**Preorder** with a stack is easier than inorder: pop a node, print it, push its **right** child first and then its left (so the left is popped first).

**Postorder** has a neat trick: do a "root, right, left" preorder (push left before right) and reverse the output. Root-right-left reversed is left-right-root, which is postorder.

**Cost.** Every node is entered once and every edge is walked down once and up once, so all three orders are $O(n)$ time. The stack (the call stack or yours) holds one root-to-node path, so extra space is $O(h)$: $O(\\log n)$ for a balanced tree, $O(n)$ for a chain. The Morris lesson later gets it down to $O(1)$.`,
        },
      ],
    },
  ],
}

/* ═══════════════ 3. Thinking recursively: same, mirror, symmetric ═══════════════ */

export const treeRecursion: Page = {
  id: 'tree-recursion',
  title: 'Thinking recursively on trees',
  summary: 'The recipe behind every tree problem: trust the call on each child, combine the two answers. Mirror a tree, compare two trees, test symmetry.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: `How many people are in your family tree below you? Ask each of your two children "how many below you?", add their answers, and add 1 for yourself. You never count anyone else directly. That is the whole trick of tree recursion.`,
    },
    {
      t: 'idea',
      md: '**Solve for a node by trusting the answers for its two children.** Then handle null.',
      points: ['Base case: what is the answer for an empty tree?', 'Combine: how do the left and right answers make this node’s answer?', 'Direction: does the node need its children first (postorder) or give them something (preorder)?'],
    },
    {
      t: 'viz',
      algo: 'bt-invert',
      caption: 'To mirror a tree, every node swaps its two children. The subtrees travel with them.',
      ask: [{ at: 'swap', nth: 2, q: 'bt-q-invert-after' }],
    },
    {
      t: 'code',
      title: 'Mirror (invert) a tree',
      code: {
        cpp: `Node* invert(Node* node) {
    if (!node) return nullptr;
    swap(node->left, node->right);
    invert(node->left);
    invert(node->right);
    return node;
}`,
        java: `TreeNode invert(TreeNode node) {
    if (node == null) return null;
    TreeNode t = node.left; node.left = node.right; node.right = t;
    invert(node.left);
    invert(node.right);
    return node;
}`,
        python: `def invert(node):
    if node is None:
        return None
    node.left, node.right = node.right, node.left
    invert(node.left)
    invert(node.right)
    return node`,
        js: `function invert(node) {
    if (!node) return null;
    [node.left, node.right] = [node.right, node.left];
    invert(node.left);
    invert(node.right);
    return node;
}`,
        c: `struct Node* invert(struct Node* node) {
    if (!node) return NULL;
    struct Node* t = node->left;
    node->left = node->right; node->right = t;
    invert(node->left);
    invert(node->right);
    return node;
}`,
      },
    },
    {
      t: 'md',
      md: `**Two trees at once.** Comparing two trees is the same recipe with two pointers. Both null: equal. One null, or different values: not equal. Otherwise compare left with left and right with right. **Symmetric** means the left subtree equals the *mirror* of the right: compare outer with outer, inner with inner.`,
    },
    {
      t: 'viz',
      algo: 'bt-symmetric',
      caption: 'Pointers a and b move in opposite directions: when a goes left, b goes right.',
      ask: [{ at: 'recurse', nth: 2, q: 'bt-q-sym-pair' }],
    },
    {
      t: 'code',
      title: 'Same tree, and symmetric',
      code: {
        cpp: `bool same(Node* a, Node* b) {
    if (!a || !b) return a == b;
    return a->val == b->val && same(a->left, b->left) && same(a->right, b->right);
}
bool mirror(Node* a, Node* b) {
    if (!a || !b) return a == b;
    return a->val == b->val && mirror(a->left, b->right) && mirror(a->right, b->left);
}`,
        java: `boolean same(TreeNode a, TreeNode b) {
    if (a == null || b == null) return a == b;
    return a.val == b.val && same(a.left, b.left) && same(a.right, b.right);
}
boolean mirror(TreeNode a, TreeNode b) {
    if (a == null || b == null) return a == b;
    return a.val == b.val && mirror(a.left, b.right) && mirror(a.right, b.left);
}`,
        python: `def same(a, b):
    if a is None or b is None:
        return a is b
    return a.val == b.val and same(a.left, b.left) and same(a.right, b.right)

def mirror(a, b):
    if a is None or b is None:
        return a is b
    return a.val == b.val and mirror(a.left, b.right) and mirror(a.right, b.left)`,
        js: `function same(a, b) {
    if (!a || !b) return a === b;
    return a.val === b.val && same(a.left, b.left) && same(a.right, b.right);
}
function mirror(a, b) {
    if (!a || !b) return a === b;
    return a.val === b.val && mirror(a.left, b.right) && mirror(a.right, b.left);
}`,
        c: `int same(struct Node* a, struct Node* b) {
    if (!a || !b) return a == b;
    return a->val == b->val && same(a->left, b->left) && same(a->right, b->right);
}
int mirror(struct Node* a, struct Node* b) {
    if (!a || !b) return a == b;
    return a->val == b->val && mirror(a->left, b->right) && mirror(a->right, b->left);
}`,
      },
    },
    { t: 'check', ids: ['bt-q-count-fill', 'bt-q-same-null', 'bt-q-recipe-match', 'bt-q-subtree-cost'] },
    {
      t: 'deeper',
      title: 'Why the recursion is correct (induction on height)',
      blocks: [
        {
          t: 'md',
          md: `Claim: \`invert(node)\` returns the mirror of the tree rooted at node.

- **Base:** an empty tree is its own mirror; the function returns null.
- **Step:** assume it works for every tree shorter than height $h$. A tree of height $h$ has subtrees shorter than $h$, so after the swap, each subtree is mirrored correctly by assumption. A swapped root whose two subtrees are mirrored is exactly the mirror image. ∎

This "assume it works on the children" step is not a leap of faith: it is induction, and every correct tree recursion has this proof. **Subtree of another tree:** checking \`same(s, t)\` at every node of s costs $O(|s| \\cdot |t|)$; serialising both trees with null markers and searching for t's string inside s's (KMP) brings it to linear time.`,
        },
      ],
    },
  ],
}

/* ═══════════════ 4. BFS: level order ═══════════════ */

export const levelOrder: Page = {
  id: 'level-order',
  title: 'BFS: level order',
  summary: 'A queue visits the tree row by row. Freezing the queue size splits it into levels, which gives level lists, zigzag order, level sums and widths.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `DFS dives deep before it looks sideways. Sometimes you want the opposite: everything at distance 1 from the root, then everything at distance 2, and so on, like ripples spreading from a stone dropped in water. That is **breadth-first search**, and it needs a queue.`,
    },
    {
      t: 'viz',
      algo: 'bt-bfs',
      caption: 'Watch the queue: at the start of each level it holds exactly that level. Children join at the back.',
      ask: [{ at: 'level', nth: 3, q: 'bt-q-bfs-queue' }],
    },
    {
      t: 'idea',
      md: '**Read the queue size before the inner loop**: exactly that many pops make up the current level.',
      points: ['A queue (first in, first out) keeps the rows in order', 'Time O(n); memory O(widest level), up to n/2 for a full tree'],
    },
    {
      t: 'code',
      title: 'Level order, one list per level',
      code: {
        cpp: `vector<vector<int>> levels(Node* root) {
    vector<vector<int>> res;
    if (!root) return res;
    queue<Node*> q; q.push(root);
    while (!q.empty()) {
        int size = q.size();
        res.push_back({});
        for (int k = 0; k < size; k++) {
            Node* x = q.front(); q.pop();
            res.back().push_back(x->val);
            if (x->left) q.push(x->left);
            if (x->right) q.push(x->right);
        }
    }
    return res;
}`,
        java: `List<List<Integer>> levels(TreeNode root) {
    List<List<Integer>> res = new ArrayList<>();
    if (root == null) return res;
    Deque<TreeNode> q = new ArrayDeque<>(); q.add(root);
    while (!q.isEmpty()) {
        int size = q.size();
        List<Integer> row = new ArrayList<>();
        for (int k = 0; k < size; k++) {
            TreeNode x = q.poll();
            row.add(x.val);
            if (x.left != null) q.add(x.left);
            if (x.right != null) q.add(x.right);
        }
        res.add(row);
    }
    return res;
}`,
        python: `from collections import deque

def levels(root):
    res = []
    q = deque([root]) if root else deque()
    while q:
        row = []
        for _ in range(len(q)):
            x = q.popleft()
            row.append(x.val)
            if x.left: q.append(x.left)
            if x.right: q.append(x.right)
        res.append(row)
    return res`,
        js: `function levels(root) {
    const res = [];
    let q = root ? [root] : [];
    while (q.length) {
        const row = [], next = [];
        for (const x of q) {
            row.push(x.val);
            if (x.left) next.push(x.left);
            if (x.right) next.push(x.right);
        }
        res.push(row);
        q = next;
    }
    return res;
}`,
        c: `/* q must hold n pointers; prints one level per line */
void levels(struct Node* root, struct Node** q) {
    int head = 0, tail = 0;
    if (root) q[tail++] = root;
    while (head < tail) {
        int size = tail - head;
        for (int k = 0; k < size; k++) {
            struct Node* x = q[head++];
            printf("%d ", x->val);
            if (x->left) q[tail++] = x->left;
            if (x->right) q[tail++] = x->right;
        }
        printf("\\n");
    }
}`,
      },
    },
    { t: 'check', ids: ['bt-q-bfs-output', 'bt-q-queue-not-stack', 'bt-q-min-depth'] },
    {
      t: 'md',
      md: `**Variations are one line each.** Zigzag: reverse every other row. Level sums or maximums: fold the row. Right view: keep the last of each row (a later lesson). Width: number the positions like a heap and take last − first + 1.`,
    },
    {
      t: 'viz',
      algo: 'bt-zigzag',
      caption: 'The queue still runs left to right. Only the saved row is reversed on odd levels.',
    },
    {
      t: 'viz',
      algo: 'bt-width',
      caption: 'Positions #i count the empty slots too. Each level is re-numbered from 0 so the numbers never overflow.',
      ask: [{ at: 'width', nth: 3, q: 'bt-q-width-level' }],
    },
    { t: 'check', ids: ['bt-q-zigzag-row', 'bt-q-width-overflow'] },
    {
      t: 'deeper',
      title: 'BFS versus DFS: which to reach for',
      blocks: [
        {
          t: 'md',
          md: `- **"Shallowest", "nearest", "first level where…"**: BFS. It stops at the first answer and never explores deeper; the minimum depth of a tree is found at the first leaf BFS pops.
- **Answers built from subtrees** (height, sums, balance): DFS, usually postorder.
- **Memory:** BFS holds a whole level, up to about $n/2$ nodes in a perfect tree; DFS holds one path, $O(h)$. For a bushy, shallow tree DFS is lighter; for a long chain BFS is lighter.
- Many level problems can also be done with DFS by passing the depth down and writing into \`res[depth]\`. The right view becomes "the first node seen at each depth when visiting right before left".`,
        },
      ],
    },
  ],
}
