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
      t: 'why',
      problem: 'Your laptop holds 50,000 files. You want `Photos / Goa / beach.jpg`.',
      first: 'Keep all files in one long list, and read it from the top until the name turns up.',
      hurts: 'Up to 50,000 names for one file. A sorted list is quick to search, but it shows nothing about what belongs **inside** what.',
      idea: 'Group things inside things. Open Photos, then Goa, then the file: three choices, and everything else was never looked at. That shape is a **tree**.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Node', md: 'One item of the tree, with links to the items below it.' },
        { term: 'Root', md: 'The top node, where every walk starts.' },
        { term: 'Child and parent', md: 'The node just below, and the node just above.' },
        { term: 'Leaf', md: 'A node with nothing below it.' },
        { term: 'Subtree', md: 'A node together with everything below it. It is a tree itself.' },
        { term: 'Binary', md: 'Every node has at most two children, called left and right.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bt-story-folders',
      caption: 'A list and a tree looking for the same file. The list reads name after name; the tree throws away a whole branch at each folder.',
    },
    {
      t: 'think',
      items: [
        { ask: 'What did the list make me do?', md: 'Look at names that have nothing to do with my file. It gave no hint where to go.' },
        { ask: 'What hint would help?', md: 'One that rules out many at once. "It is in Photos" removes everything that is not in Photos.' },
        { ask: 'What if every group is divided again?', md: 'Then each choice rules out most of what is left. A few choices are enough for many files.' },
        { ask: 'What do I have to store for that?', md: 'For each place, only what lies directly below it. The rest follows by itself.' },
        { ask: 'So what is the structure?', md: 'One item on top, each pointing to those below, never back up: a **tree**. With at most two below, a **binary tree**.' },
      ],
    },
    {
      t: 'md',
      md: `## Why only two children?

A folder may hold any number of things. Here we allow **at most two**, because most useful trees ask a yes-or-no question at each node: smaller or larger, won or lost, left half or right half. And two links per node are easy to store.`,
    },
    {
      t: 'steps',
      title: 'Read this tree: 8 on top, 3 and 10 below it, 1 and 6 below the 3',
      items: [
        { title: 'Find the root', md: 'The root is 8. Nothing is above it.' },
        { title: 'Find the children', md: '8 has 3 on the left and 10 on the right. 3 has 1 and 6.' },
        { title: 'Find the leaves', md: '1, 6 and 10 have nothing below them.' },
        { title: 'Count depth', md: '8 is at depth 0, 3 and 10 at depth 1, 1 and 6 at depth 2.' },
        { title: 'Count height', md: 'The longest way down is 8, 3, 1. That is 3 nodes, so the height is 3.' },
      ],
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
    {
      t: 'examples',
      items: [
        {
          title: 'A cup with 8 teams',
          ask: 'Each match has one winner. How many rounds, and how many matches?',
          work: ['8 → 4 → 2 → 1: three rounds.', '4 + 2 + 1 matches.'],
          answer: '3 rounds, 7 matches',
        },
        {
          title: 'How low can it be?',
          ask: 'You have 7 nodes. What are the smallest and the largest possible height, counted in nodes?',
          work: ['Full rows: 1 + 2 + 4 = 7, three rows.', 'One below the other: seven rows.'],
          answer: '3 and 7',
        },
        {
          title: 'Read the line',
          ask: 'Level order: 5 2 9 null 4. Where is the 4?',
          work: ['5 is the root, 2 left, 9 right.', 'Next are the children of 2: left null, right 4.'],
          answer: 'on the right of 2',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Web pages', md: 'A page is a tree of parts: a section holds a list, the list holds items. The browser draws it from that tree.' },
        { place: 'Knockout cups', md: '8 teams, 4 winners, 2 finalists, 1 champion. Each match has two teams below it: a binary tree.' },
        { place: 'Decisions', md: '"Is it raining? If yes, …, if no, …" is a tree of questions.' },
      ],
    },
    {
      t: 'md',
      md: `**The road through this chapter.** First two ways to visit every node: deep first, and row by row. Then one habit that solves most tree questions: ask both children, and combine their answers. Heights, longest paths, views, path sums and shared ancestors all come from it.`,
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
      t: 'why',
      problem: 'You must print every file on the disk, folder by folder. An array would be simple: go from index 0 to n − 1.',
      first: 'Start at the root and follow a link down until you reach a leaf.',
      hurts: 'Now you are stuck at the bottom. The links lead only **downwards**, and all the other branches are still waiting above you.',
      idea: 'Finish one branch completely, then come back to the last place where a branch was left over. Recursion **remembers the way back** for you.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Traversal', md: 'A walk that visits every node exactly once.' },
        { term: 'DFS', md: 'Depth-first search: go down as far as possible, then come back.' },
        { term: 'Visit', md: 'Do your work at a node, for example print it.' },
        { term: 'Preorder', md: 'Visit the node before its children.' },
        { term: 'Inorder', md: 'Visit it between left and right.' },
        { term: 'Postorder', md: 'Visit it after both children.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bt-scene-park',
      caption: 'Follow the notes: each open turning is written down, and the newest is used first.',
    },
    {
      t: 'think',
      items: [
        { ask: 'What is hard, compared with an array?', md: 'There is no "next". At a node there are two ways on, and I can only take one.' },
        { ask: 'What happens to the other way?', md: 'I must come back for it. So I have to remember that place.' },
        { ask: 'When I am stuck, which place do I go back to?', md: 'The nearest open turning, which is the newest one I wrote down. That is a stack.' },
        { ask: 'Must I manage the stack myself?', md: 'No. A function that calls itself does it: each unfinished call waits for its inner call.' },
        { ask: 'So what is the method?', md: 'Visit me, my left side, my right side, each by the same rule: **depth-first search**. Where "me" stands gives pre-, in- or postorder.' },
      ],
    },
    {
      t: 'steps',
      title: 'Walk the tree: 2 on top, 1 on its left, 3 on its right',
      items: [
        { title: 'Arrive at 2', md: 'This is moment one. **Preorder** prints 2 now.' },
        { title: 'Go left to 1', md: 'It has no children, so all three moments of 1 pass at once. Every order prints 1 here.' },
        { title: 'Come back to 2', md: 'Moment two: the left side is done. **Inorder** prints 2 now.' },
        { title: 'Go right to 3', md: 'Every order prints 3.' },
        { title: 'Come back to 2 again', md: 'Moment three: both sides are done. **Postorder** prints 2 now.' },
        { title: 'The results', md: 'Preorder 2 1 3. Inorder 1 2 3. Postorder 1 3 2. The walk was the same each time.' },
      ],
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
    {
      t: 'examples',
      items: [
        {
          title: 'Three orders',
          ask: 'A on top, B left, C right, and D left of C. Give all three.',
          work: ['Preorder, me first: A B C D.', 'Inorder, me in the middle: B A D C.', 'Postorder, me last: B D C A.'],
          answer: 'A B C D; B A D C; B D C A',
        },
        {
          title: 'Which order deletes safely?',
          ask: 'To delete a folder, everything inside must go first. Which order?',
          work: ['A folder comes after its contents.'],
          answer: 'postorder',
        },
        {
          title: 'Print a table of contents',
          ask: 'Chapter, then its sections, then the next chapter. Which order?',
          work: ['The parent comes before its children.'],
          answer: 'preorder',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Deleting a folder', md: 'What is inside must go first, then the folder itself: postorder.' },
        { place: 'A table of contents', md: 'Chapter title first, then its sections: preorder.' },
        { place: 'Sorted output', md: 'A search tree read in inorder gives its keys in order. That is the next chapter.' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Which order do I need?',
      md: 'Ask when the node can do its work. Before its children know anything: preorder. Only after they have answered: postorder. In sorted order, in a search tree: inorder.',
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
      t: 'why',
      problem: 'How much space does the folder "Photos" use? It holds folders, which hold folders, and nobody knows how deep it goes.',
      first: 'Write one loop for the folders, a loop inside it for their folders, and so on.',
      hurts: 'How many loops? Three levels need three, ten levels need ten. The code would have to know the depth beforehand.',
      idea: 'Every folder asks the **same question** of the folders inside it, and adds up the answers. One small rule works at any depth.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Recursion', md: 'A function that calls itself on a smaller part.' },
        { term: 'Base case', md: 'The smallest input, answered at once. For trees: no node at all.' },
        { term: 'Combine', md: 'Make this node’s answer from the answers of its children.' },
        { term: 'Trust', md: 'Assume the call on a child is right, and do not follow it in your head.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bt-story-size',
      caption: 'Each folder waits until the folders inside it have answered, then adds them up and answers its own parent.',
    },
    {
      t: 'think',
      items: [
        { ask: 'Can I answer for the whole tree at once?', md: 'No, it may be any size. But I see one node and its two sides.' },
        { ask: 'What would I like to know from each side?', md: 'The same answer, for that smaller tree. Say: "how many nodes are in you?"' },
        { ask: 'If both sides had told me, could I finish?', md: 'Yes: left + right + 1. That is the only real thinking in the whole program.' },
        { ask: 'Who gives the first answer?', md: 'The empty tree, without asking anybody: 0. Every chain of questions ends there.' },
        { ask: 'So what is the method?', md: 'Base case, trust both calls, combine. Do **not** follow the calls in your head: **structural recursion**.' },
      ],
    },
    {
      t: 'steps',
      title: 'The recipe, on "how many nodes are there?"',
      items: [
        { title: 'The empty tree', md: 'No node: the answer is 0.' },
        { title: 'Trust the children', md: 'Suppose the left call says 3 and the right call says 2.' },
        { title: 'Combine', md: '3 + 2 + 1 for myself = 6. Return 6 to my parent.' },
        { title: 'Check a leaf', md: 'Both sides are empty: 0 + 0 + 1 = 1. Correct, so the rule holds from the bottom up.' },
      ],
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
    {
      t: 'examples',
      items: [
        {
          title: 'Sum of all values',
          ask: 'Write the rule, and use it on 4 with children 1 and 6.',
          work: ['Empty: 0. Otherwise: left + right + my value.', '1 gives 1, 6 gives 6.', '1 + 6 + 4.'],
          answer: '11',
        },
        {
          title: 'Count the leaves',
          ask: 'What are the base cases and the rule?',
          work: ['Empty: 0.', 'No children: 1.', 'Otherwise: left + right, and I do not count myself.'],
          answer: 'for 4 with children 1 and 6: 2',
        },
        {
          title: 'Is x in the tree?',
          ask: 'What do you combine, and how?',
          work: ['Empty: no.', 'I am x: yes.', 'Otherwise: left says yes OR right says yes.'],
          answer: 'with "or"',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Disk usage', md: 'Tools that show the size of every folder work just like this.' },
        { place: 'Company structure', md: '"How many people work under you?" Each manager asks their own team leads.' },
        { place: 'Web layout', md: 'The height of a box on a page often depends on the boxes inside it.' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Do not follow every call',
      md: 'It is tempting to trace the whole recursion in your head. Do not. Check the empty tree, check the combine step, and trust the rest.',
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
      t: 'why',
      problem: 'A fire alarm must be passed on in a company: first the head, then everyone directly below, then everyone below them.',
      first: 'Use the depth-first walk you know.',
      hurts: 'It runs to the bottom of the first branch before it meets the second person on level 1. The rows come out mixed up.',
      idea: 'Whoever is seen first gets **their children** called first. "First come, first served" is a queue.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Level', md: 'All nodes at the same depth: a row of the tree.' },
        { term: 'BFS', md: 'Breadth-first search: finish one level before the next.' },
        { term: 'Queue', md: 'A line: join at the back, leave at the front.' },
        { term: 'Width', md: 'The number of nodes on a level.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bt-scene-alarm',
      caption: 'People who are told join the line at the back. So the rows never mix.',
    },
    {
      t: 'think',
      items: [
        { ask: 'In which order do I want the nodes?', md: 'All in row 1 before anyone in row 2. So nearer ones first.' },
        { ask: 'When do I learn about row 2?', md: 'While I visit row 1: each one shows me its children. They must wait until row 1 is finished.' },
        { ask: 'Which of the waiting ones is next?', md: 'The one that was found first. First come, first served: a queue.' },
        { ask: 'How do I see where a row ends?', md: 'At the start of a row, the queue holds exactly that row. So note its size and take that many.' },
        { ask: 'So what is the method?', md: 'Take from the front, add the children at the back, row by row: **breadth-first search**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Row by row through 8, then 3 and 10, then 1, 6 and 14',
      items: [
        { title: 'Start', md: 'The queue holds 8. Its size is 1, so row 0 has one node.' },
        { title: 'Take 8', md: 'Its children 3 and 10 join at the back. Row 0 is finished: [8].' },
        { title: 'Look at the size: 2', md: 'Exactly row 1 is waiting. Take 3, and 1 and 6 join. Take 10, and 14 joins. Row 1: [3, 10].' },
        { title: 'Look at the size: 3', md: 'Take 1, 6 and 14. No children join. Row 2: [1, 6, 14].' },
        { title: 'The queue is empty', md: 'Done. Reading the size **before** each row told us where the row ends.' },
      ],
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
    {
      t: 'examples',
      items: [
        {
          title: 'Follow the queue',
          ask: '1 on top, 2 and 3 below, 4 left of 3. Show the queue after each step.',
          work: ['[1]; take 1: [2 3].', 'Take 2: [3]. Take 3: [4].', 'Take 4: empty.'],
          answer: 'order 1 2 3 4',
        },
        {
          title: 'The nearest leaf',
          ask: '1 with children 2 and 3, and only 2 has a child 4. Which leaf is nearest to the top?',
          work: ['Row 0: 1 is no leaf.', 'Row 1: 2 has a child, 3 has none. Stop.'],
          answer: '3, and row 2 was never visited',
        },
        {
          title: 'Largest of each row',
          ask: 'Rows: 5; 3 8; 1 9 2. What does the row loop give?',
          work: ['One maximum per row.'],
          answer: '5, 8, 9',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Nearest first', md: 'The first leaf that BFS meets is one of the closest to the root, so shortest-distance questions like BFS.' },
        { place: 'Family charts', md: 'Drawing one generation per row is a level-order walk.' },
        { place: 'Networks', md: 'The Graphs chapter uses the same walk to find the fewest steps between two places.' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'DFS or BFS?',
      md: 'A question about paths, heights or whole subtrees: DFS. A question about rows, or "the nearest": BFS.',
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
