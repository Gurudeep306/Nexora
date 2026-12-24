import type { Page } from '../../../types'

/* Binary trees — lessons 5 to 9: height, diameter, views, path sums, LCA. */

/* ═══════════════ 5. Height, depth and balance ═══════════════ */

export const heightDepth: Page = {
  id: 'height-depth',
  title: 'Height, depth and balance',
  summary: 'Depth flows down from the root, height flows up from the leaves. Compute height bottom-up, and check balance in the same single pass.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: `How tall is a tree? The root cannot tell by looking at itself. It has to ask: "left child, how tall are you? right child?" and then add one. Answers flow **upwards**, from the leaves to the root.`,
    },
    {
      t: 'why',
      problem: 'In a knockout cup, how many matches does the champion play? That is the number of rounds: how tall the tree of matches is.',
      first: 'For every leaf, walk down from the root and count the steps. Keep the longest count.',
      hurts: 'The upper part of the tree is walked again for every leaf. In a big full tree that is n / 2 leaves times log n steps.',
      idea: 'A node is **one taller than its taller child**. Ask both children once, take the larger answer and add 1.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Depth', md: 'How far a node is below the root. The parent knows it first.' },
        { term: 'Height', md: 'How far down it goes below a node. The children know it first. We count nodes.' },
        { term: 'Balanced', md: 'At every node the two sides differ in height by at most 1.' },
        { term: 'Bottom-up', md: 'The children answer first, then the node.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bt-scene-cup',
      caption: 'Each match waits for the later of its two sides.',
    },
    {
      t: 'think',
      items: [
        { ask: 'What does the top node know about its height?', md: 'Nothing by itself. It depends only on what is below.' },
        { ask: 'Do I need both sides?', md: 'Yes, to know which one is taller. But then the shorter one does not matter.' },
        { ask: 'What do I add?', md: 'Myself: one more than the taller side.' },
        { ask: 'And for "is it balanced"?', md: 'The same walk already brings both heights to each node. Compare them right there, instead of measuring again.' },
        { ask: 'So what is the method?', md: '**height = 1 + max(left, right)**, worked out from the bottom up, each node once.' },
      ],
    },
    {
      t: 'steps',
      title: 'Height of 8, with 3 and 10 below, and 1 and 6 below the 3',
      items: [
        { title: 'Leaves', md: '1, 6 and 10 have two empty sides: 1 + max(0, 0) = 1.' },
        { title: 'Node 3', md: 'Its children say 1 and 1. So 1 + 1 = 2.' },
        { title: 'Node 8', md: 'Its children say 2 and 1. The taller is 2, so 2 + 1 = 3.' },
        { title: 'Is it balanced?', md: 'At 3 the sides are 1 and 1. At 8 they are 2 and 1, a difference of 1. Yes.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bt-height',
      caption: 'Each node writes its height h only after both children have answered. Leaves answer 1, empty spots answer 0.',
      ask: [{ at: 'ret', nth: 4, q: 'bt-q-height-next' }],
    },
    {
      t: 'idea',
      md: '**Depth is passed down** (parent’s depth + 1). **Height is returned up** (1 + the taller child).',
      points: ['Height needs postorder: children first', 'Depth needs preorder: the parent knows it first'],
    },
    {
      t: 'code',
      title: 'Height (counting nodes)',
      code: {
        cpp: `int height(Node* node) {
    if (!node) return 0;
    return 1 + max(height(node->left), height(node->right));
}`,
        java: `int height(TreeNode node) {
    if (node == null) return 0;
    return 1 + Math.max(height(node.left), height(node.right));
}`,
        python: `def height(node):
    if node is None:
        return 0
    return 1 + max(height(node.left), height(node.right))`,
        js: `function height(node) {
    if (!node) return 0;
    return 1 + Math.max(height(node.left), height(node.right));
}`,
        c: `int height(struct Node* node) {
    if (!node) return 0;
    int l = height(node->left), r = height(node->right);
    return 1 + (l > r ? l : r);
}`,
      },
    },
    { t: 'check', ids: ['bt-q-height-value', 'bt-q-depth-direction', 'bt-q-height-null'] },
    {
      t: 'md',
      md: `**Balanced** means: at every node, the left and right heights differ by at most 1. Calling \`height\` at every node repeats work, $O(n^2)$ on a chain. Instead let one bottom-up pass return the height, or **−1** the moment anything is unbalanced.`,
    },
    {
      t: 'viz',
      algo: 'bt-balanced',
      caption: 'Red means "unbalanced here": the −1 is passed straight up without more checks.',
      ask: [{ at: 'kids', nth: 3, q: 'bt-q-balanced-verdict' }],
    },
    {
      t: 'code',
      title: 'Balanced in one pass',
      code: {
        cpp: `int check(Node* node) {             // height, or -1 if unbalanced
    if (!node) return 0;
    int l = check(node->left);  if (l < 0) return -1;
    int r = check(node->right); if (r < 0) return -1;
    if (abs(l - r) > 1) return -1;
    return 1 + max(l, r);
}
bool isBalanced(Node* root) { return check(root) >= 0; }`,
        java: `int check(TreeNode node) {
    if (node == null) return 0;
    int l = check(node.left);  if (l < 0) return -1;
    int r = check(node.right); if (r < 0) return -1;
    if (Math.abs(l - r) > 1) return -1;
    return 1 + Math.max(l, r);
}
boolean isBalanced(TreeNode root) { return check(root) >= 0; }`,
        python: `def check(node):
    if node is None:
        return 0
    l = check(node.left)
    if l < 0: return -1
    r = check(node.right)
    if r < 0 or abs(l - r) > 1: return -1
    return 1 + max(l, r)

def is_balanced(root):
    return check(root) >= 0`,
        js: `function check(node) {
    if (!node) return 0;
    const l = check(node.left);  if (l < 0) return -1;
    const r = check(node.right); if (r < 0) return -1;
    if (Math.abs(l - r) > 1) return -1;
    return 1 + Math.max(l, r);
}
const isBalanced = (root) => check(root) >= 0;`,
        c: `int check(struct Node* node) {
    if (!node) return 0;
    int l = check(node->left);  if (l < 0) return -1;
    int r = check(node->right); if (r < 0) return -1;
    if (abs(l - r) > 1) return -1;
    return 1 + (l > r ? l : r);
}`,
      },
    },
    {
      t: 'examples',
      items: [
        {
          title: 'A lopsided tree',
          ask: '1 has only a right child 2, and 2 has children 3 and 4. What is the height in nodes?',
          work: ['3 and 4: 1 each.', '2: 1 + 1 = 2.', '1: 1 + max(0, 2) = 3.'],
          answer: '3',
        },
        {
          title: 'Balanced?',
          ask: 'In that tree, which node breaks the rule "differ by at most 1"?',
          work: ['At 2: 1 and 1, fine.', 'At 1: 0 and 2, a difference of 2.'],
          answer: 'node 1',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Search speed', md: 'Looking something up in a search tree costs one step per level, so its height is its speed.' },
        { place: 'Libraries', md: 'Ordered maps keep their trees low on purpose. The next chapter shows how.' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Down or up?',
      md: 'Information that comes from the root (depth, path so far) is a **parameter**. Information that comes from below (height, size, sum) is a **return value**.',
    },
    { t: 'check', ids: ['bt-q-balanced-naive', 'bt-q-balanced-shape'] },
    {
      t: 'deeper',
      title: 'Why the naive check is O(n²), and the edge-count convention',
      blocks: [
        {
          t: 'md',
          md: `The naive \`isBalanced(node) = |height(L) − height(R)| ≤ 1 and isBalanced(L) and isBalanced(R)\` calls \`height\` on every subtree. On a chain, the subtree sizes are n, n − 1, …, 1, so it costs $\\sum k = n(n+1)/2 = O(n^2)$. The one-pass version touches each node once: $O(n)$.

**Edges or nodes?** LeetCode’s "maximum depth" counts nodes (a single node has depth 1). CLRS counts edges (a single node has height 0, an empty tree −1). The code is the same except the base case returns 0 or −1. Say which you mean in an interview; it is a common off-by-one.

**Why balanced trees matter.** A balanced tree of $n$ nodes has height at most about $1.44\\log_2 n$ (the AVL bound, proved in the BST chapter), so every walk from root to leaf is short.`,
        },
      ],
    },
  ],
}

/* ═══════════════ 6. Diameter and maximum path sum ═══════════════ */

export const diameter: Page = {
  id: 'diameter',
  title: 'Diameter and maximum path sum',
  summary: 'The "bend point" pattern: return one thing to the parent (the best single arm) while recording another (the best path bending here). Diameter, max path sum and their cousins.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `Two friends live at two nodes of a tree of roads. What is the longest trip between any two nodes? Notice: every path climbs up to one **highest node** and comes back down. Try every node as that bend point.`,
    },
    {
      t: 'why',
      problem: 'Villages are joined by roads in the shape of a tree. Which two villages are farthest apart?',
      first: 'Measure the distance for every pair, and keep the largest.',
      hurts: 'With 10,000 villages there are about 50 million pairs, and each distance is a walk of its own.',
      idea: 'Every path has one **highest point**. At that point it uses the deepest way down on the left and the deepest on the right. So look at each node once.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Path', md: 'A way from one node to another that uses no edge twice.' },
        { term: 'Diameter', md: 'The longest path in the tree, here counted in edges.' },
        { term: 'Arm', md: 'The longest way down on one side of a node.' },
        { term: 'Bend point', md: 'The highest node of a path, where it turns from up to down.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bt-scene-villages',
      caption: 'Every village is tried as the highest point of a trip. The best one need not be the top.',
    },
    {
      t: 'think',
      items: [
        { ask: 'What does any trip in a tree look like?', md: 'It goes up for a while, turns once, and goes down. It never turns twice.' },
        { ask: 'Can I sort all trips by something?', md: 'By the village where they turn. Each trip has exactly one such highest point.' },
        { ask: 'What is the best trip that turns here?', md: 'The deepest way on the left plus the deepest way on the right.' },
        { ask: 'What does my parent need from me?', md: 'Not my trip: that one has already turned. Only my longer arm, which it can extend.' },
        { ask: 'So what is the method?', md: 'One walk from the bottom up. **Record left + right, return the longer arm.** The largest record is the diameter.' },
      ],
    },
    {
      t: 'steps',
      title: 'One node with a left arm of 3 and a right arm of 2',
      items: [
        { title: 'As a bend point', md: 'A path can come up 3 edges, pass me and go down 2. Length 5. Compare with the best so far.' },
        { title: 'As part of a longer path', md: 'My parent asks how far down it can go through me. A path cannot split, so I offer only the longer arm.' },
        { title: 'So two different numbers', md: '**Record** left + right. **Return** the longer arm plus the edge up to my parent.' },
        { title: 'The common mistake', md: 'Returning left + right. That would be a path with a fork in it.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bt-diameter',
      caption: 'At each node: left height + right height is the longest path bending there. The marked path is the best seen so far.',
      ask: [{ at: 'bend', nth: 5, q: 'bt-q-diam-bend' }],
    },
    {
      t: 'idea',
      md: '**Return one arm, record both arms.** The parent can only extend one side, but the best path may use both.',
      points: ['Return: 1 + max(L, R) (a height)', 'Record: L + R (a path bending here)', 'The answer need not pass through the root'],
    },
    {
      t: 'code',
      title: 'Diameter (in edges)',
      code: {
        cpp: `int best = 0;
int h(Node* node) {
    if (!node) return 0;
    int l = h(node->left), r = h(node->right);
    best = max(best, l + r);          // path bending at node
    return 1 + max(l, r);             // one arm for the parent
}
int diameter(Node* root) { best = 0; h(root); return best; }`,
        java: `int best = 0;
int h(TreeNode node) {
    if (node == null) return 0;
    int l = h(node.left), r = h(node.right);
    best = Math.max(best, l + r);
    return 1 + Math.max(l, r);
}`,
        python: `def diameter(root):
    best = 0
    def h(node):
        nonlocal best
        if node is None:
            return 0
        l, r = h(node.left), h(node.right)
        best = max(best, l + r)
        return 1 + max(l, r)
    h(root)
    return best`,
        js: `function diameter(root) {
    let best = 0;
    const h = (node) => {
        if (!node) return 0;
        const l = h(node.left), r = h(node.right);
        best = Math.max(best, l + r);
        return 1 + Math.max(l, r);
    };
    h(root);
    return best;
}`,
        c: `int best = 0;
int h(struct Node* node) {
    if (!node) return 0;
    int l = h(node->left), r = h(node->right);
    if (l + r > best) best = l + r;
    return 1 + (l > r ? l : r);
}`,
      },
    },
    { t: 'check', ids: ['bt-q-diam-root', 'bt-q-diam-value', 'bt-q-diam-global'] },
    {
      t: 'md',
      md: `**Same pattern, with sums.** For the maximum path sum the arms carry sums, and a negative arm is worse than no arm: take \`max(0, arm)\`. Record \`left + val + right\`; return \`val + max(left, right)\`.`,
    },
    {
      t: 'viz',
      algo: 'bt-max-path',
      caption: 'Negative branches are cut to 0. Watch −10 at the root: the best path avoids it entirely.',
      ask: [{ at: 'ret', nth: 4, q: 'bt-q-maxpath-return' }],
    },
    {
      t: 'code',
      title: 'Maximum path sum',
      code: {
        cpp: `long long best;
long long gain(Node* node) {
    if (!node) return 0;
    long long l = max(0LL, gain(node->left));
    long long r = max(0LL, gain(node->right));
    best = max(best, node->val + l + r);
    return node->val + max(l, r);
}
long long maxPath(Node* root) { best = LLONG_MIN; gain(root); return best; }`,
        java: `long best;
long gain(TreeNode node) {
    if (node == null) return 0;
    long l = Math.max(0, gain(node.left));
    long r = Math.max(0, gain(node.right));
    best = Math.max(best, node.val + l + r);
    return node.val + Math.max(l, r);
}
long maxPath(TreeNode root) { best = Long.MIN_VALUE; gain(root); return best; }`,
        python: `def max_path(root):
    best = float('-inf')
    def gain(node):
        nonlocal best
        if node is None:
            return 0
        l = max(0, gain(node.left))
        r = max(0, gain(node.right))
        best = max(best, node.val + l + r)
        return node.val + max(l, r)
    gain(root)
    return best`,
        js: `function maxPath(root) {
    let best = -Infinity;
    const gain = (node) => {
        if (!node) return 0;
        const l = Math.max(0, gain(node.left));
        const r = Math.max(0, gain(node.right));
        best = Math.max(best, node.val + l + r);
        return node.val + Math.max(l, r);
    };
    gain(root);
    return best;
}`,
        c: `long long best;   /* set to LLONG_MIN before calling gain(root) */
long long gain(struct Node* node) {
    if (!node) return 0;
    long long l = gain(node->left);  if (l < 0) l = 0;
    long long r = gain(node->right); if (r < 0) r = 0;
    if (node->val + l + r > best) best = node->val + l + r;
    return node->val + (l > r ? l : r);
}`,
      },
    },
    {
      t: 'examples',
      items: [
        {
          title: 'A small tree',
          ask: '1 has children 2 and 3; 2 has children 4 and 5. What is the longest path, in edges?',
          work: ['Turn at 2: 1 + 1 = 2.', 'Turn at 1: 2 on the left, 1 on the right.'],
          answer: '3 (4, 2, 1, 3)',
        },
        {
          title: 'With values',
          ask: '−10 on top, 9 left, 20 right with children 15 and 7. What is the best path sum?',
          work: ['Turn at 20: 15 + 20 + 7 = 42.', 'Turn at −10: 9 − 10 + 35 = 34.'],
          answer: '42',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Networks', md: 'The diameter says how many hops a message needs in the worst case.' },
        { place: 'Biology', md: 'In a tree of species, the longest path joins the two most distant relatives.' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'A pattern to keep',
      md: '"Best path anywhere" in a tree nearly always means: return one thing, record another. Say both in words before you code.',
    },
    { t: 'check', ids: ['bt-q-maxpath-allneg', 'bt-q-maxpath-fill'] },
    {
      t: 'deeper',
      title: 'Proof that every path is counted',
      blocks: [
        {
          t: 'md',
          md: `Take any path. Its nodes have one node of least depth, call it $v$ (two nodes of the same least depth would need a common parent on the path, which would be shallower). From $v$ the path goes down at most once into each subtree, so its length is at most $h(L) + h(R)$, the two heights computed at $v$. And $h(L) + h(R)$ is achieved by the two longest arms. So $\\max_v (h(L_v) + h(R_v))$ is exactly the diameter. The same argument with sums, plus "an arm may be empty", proves the max path sum.

**Why best starts at −∞ for sums.** If every value is negative, the answer is the largest single value (a path of one node). Starting best at 0 would wrongly answer 0, the empty path, which is not allowed.

**The family.** Longest path of equal values, longest zigzag path, binary tree cameras and house robber on a tree all use "return one thing, record another".`,
        },
      ],
    },
  ],
}

/* ═══════════════ 7. Views ═══════════════ */

export const views: Page = {
  id: 'views',
  title: 'Views: left, right, top, bottom',
  summary: 'What you see from each side of a tree: the first or last node of each level (left and right views), and the first or last node of each column (top and bottom views), plus vertical order and the boundary.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `Draw the tree on glass. Stand on its right: on each level you see only the rightmost node; the others hide behind it. Stand above it: in each column you see only the highest node. Each "view" is a question about which node is first in its row or column.`,
    },
    {
      t: 'why',
      problem: 'A family photo is taken from the right side. In each row, the person standing farthest right hides all the others.',
      first: 'Draw the whole tree on squared paper and look at it from that side.',
      hurts: 'A program has no paper. It knows left and right links, but not which **row** and **column** a node stands in.',
      idea: 'Work out the row and column while walking. Then each view is only the first or the last node of a row or a column.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Row', md: 'The depth of the node.' },
        { term: 'Column', md: 'How far left or right: the root is 0, a left step is −1, a right step is +1.' },
        { term: 'Left and right view', md: 'The first, and the last, node of each row.' },
        { term: 'Top and bottom view', md: 'The highest, and the lowest, node of each column.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bt-scene-photo',
      caption: 'One face per row. Look at the last row: the person stands on the left and is still seen.',
    },
    {
      t: 'think',
      items: [
        { ask: 'Who hides whom?', md: 'Only people in the same row. So the question splits into rows.' },
        { ask: 'Who is seen in one row?', md: 'The one farthest right. If I read the row from left to right, that is the last one.' },
        { ask: 'Do I have a walk that gives rows?', md: 'Yes, level order from two lessons ago.' },
        { ask: 'And seen from above?', md: 'Then people in the same **column** hide each other. So give everyone a column: left −1, right +1.' },
        { ask: 'So what is the method?', md: 'Give each node an address, group by row or column, and take the first or last of each group: the four **views**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Give addresses: 8 on top, 3 and 10 below, 1 and 6 below the 3',
      items: [
        { title: '8', md: 'Row 0, column 0.' },
        { title: '3 and 10', md: 'Row 1. Columns −1 and +1.' },
        { title: '1 and 6', md: 'Row 2. Columns −2 and 0.' },
        { title: 'Right view', md: 'The last of each row: 8, 10, 6. The 6 is on the left side, but nothing in its row is farther right.' },
        { title: 'Top view', md: 'The highest in each column from −2 to +1: 1, 3, 8, 10. The 6 is hidden under the 8.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bt-right-view',
      caption: 'The last node popped on each level is the one you see. A left-side node shows when nothing on its level is further right.',
      ask: [{ at: 'see', nth: 3, q: 'bt-q-right-view-next' }],
    },
    {
      t: 'idea',
      md: '**Rows** (left and right view) come from levels. **Columns** (top and bottom view) come from a column number: root 0, left child −1, right child +1.',
      points: ['Left view: first of each level. Right view: last of each level', 'Top view: first node BFS meets in each column. Bottom view: the last'],
    },
    {
      t: 'code',
      title: 'Right view (BFS)',
      code: {
        cpp: `vector<int> rightView(Node* root) {
    vector<int> view; if (!root) return view;
    queue<Node*> q; q.push(root);
    while (!q.empty()) {
        int size = q.size();
        for (int k = 1; k <= size; k++) {
            Node* x = q.front(); q.pop();
            if (k == size) view.push_back(x->val);
            if (x->left) q.push(x->left);
            if (x->right) q.push(x->right);
        }
    }
    return view;
}`,
        java: `List<Integer> rightView(TreeNode root) {
    List<Integer> view = new ArrayList<>(); if (root == null) return view;
    Deque<TreeNode> q = new ArrayDeque<>(); q.add(root);
    while (!q.isEmpty()) {
        int size = q.size();
        for (int k = 1; k <= size; k++) {
            TreeNode x = q.poll();
            if (k == size) view.add(x.val);
            if (x.left != null) q.add(x.left);
            if (x.right != null) q.add(x.right);
        }
    }
    return view;
}`,
        python: `def right_view(root):
    view, q = [], deque([root]) if root else deque()
    while q:
        size = len(q)
        for k in range(1, size + 1):
            x = q.popleft()
            if k == size:
                view.append(x.val)
            if x.left: q.append(x.left)
            if x.right: q.append(x.right)
    return view`,
        js: `function rightView(root) {
    const view = []; let q = root ? [root] : [];
    while (q.length) {
        view.push(q[q.length - 1].val);
        const next = [];
        for (const x of q) {
            if (x.left) next.push(x.left);
            if (x.right) next.push(x.right);
        }
        q = next;
    }
    return view;
}`,
        c: `int rightView(struct Node* root, struct Node** q, int* view) {
    int head = 0, tail = 0, m = 0;
    if (root) q[tail++] = root;
    while (head < tail) {
        int size = tail - head;
        for (int k = 1; k <= size; k++) {
            struct Node* x = q[head++];
            if (k == size) view[m++] = x->val;
            if (x->left) q[tail++] = x->left;
            if (x->right) q[tail++] = x->right;
        }
    }
    return m;
}`,
      },
    },
    { t: 'check', ids: ['bt-q-left-view', 'bt-q-view-dfs'] },
    {
      t: 'viz',
      algo: 'bt-vertical',
      caption: 'Each node carries its column c. The table fills the top row once per column and keeps overwriting the bottom row.',
      ask: [{ at: 'top', nth: 4, q: 'bt-q-top-view-col' }],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'From the left',
          ask: '1 with children 2 and 3; 3 has a left child 4. What do you see from the left?',
          work: ['Row 0: 1. Row 1: 2 is first.', 'Row 2: only 4.'],
          answer: '1, 2, 4',
        },
        {
          title: 'From above',
          ask: 'The same tree. Which columns do the nodes have, and who is seen?',
          work: ['1: 0, 2: −1, 3: +1, 4: 0.', 'Column 0 holds 1 and 4, and 1 is higher.'],
          answer: '2, 1, 3',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Drawing charts', md: 'A program that draws a family chart must give every person a row and a column first.' },
        { place: 'Interviews', md: 'The question tests whether you can turn "what do I see?" into "first or last of a group".' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Translate the picture',
      md: 'Do not try to see the tree. Ask which group a node belongs to (its row or its column) and which one of the group wins (first or last).',
    },
    { t: 'check', ids: ['bt-q-bottom-view', 'bt-q-top-bfs-why', 'bt-q-columns-count'] },
    {
      t: 'deeper',
      title: 'Vertical order ties and the boundary walk',
      blocks: [
        {
          t: 'md',
          md: `**Vertical order** lists every column from left to right, each column top to bottom. Two nodes can share a row *and* a column (for example 5 and 6 under 2 and 3). Problems must say how to break that tie: BFS order (left before right), or by value. Collect \`(column, row, value)\` triples and sort them, and every tie rule becomes one comparison.

**Boundary traversal** goes anticlockwise around the outside: the root, the left edge top to bottom (not leaves), all leaves left to right, then the right edge bottom to top (not leaves). Do it in three passes and be careful not to print a leaf twice.

**Cost.** Views by BFS are $O(n)$. Column views with an ordered map are $O(n \\log n)$; since columns are contiguous from −w to +w, an array shifted by n makes them $O(n)$.`,
        },
      ],
    },
  ],
}

/* ═══════════════ 8. Path sums ═══════════════ */

export const pathSums: Page = {
  id: 'path-sums',
  title: 'Path sums',
  summary: 'Carry the path down and backtrack on the way up for root-to-leaf paths; use prefix sums with a hash map for downward paths that start anywhere.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `A trekking map shows the height gained on each stretch of trail. Which routes from the base to a summit gain exactly 22 metres? Walk down from the root, subtracting as you go; at a leaf, check whether nothing is left.`,
    },
    {
      t: 'why',
      problem: 'A trekking map shows the climb of each stretch. You want every route to a summit with a total climb of exactly 22.',
      first: 'For each summit, start again at the bottom and add up its route.',
      hurts: 'Routes share their beginning. With 1,000 summits, the first stretches are added a thousand times.',
      idea: 'Walk down **once** and carry what is still needed. At a fork, both branches start from the same number.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Root-to-leaf path', md: 'From the top all the way to a node without children.' },
        { term: 'Remaining', md: 'What is still needed after the nodes walked so far.' },
        { term: 'Backtrack', md: 'On the way back up, undo what you added on the way down.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bt-scene-trek',
      caption: 'Under each point stands what is still needed. A trail fits when a summit shows 0.',
    },
    {
      t: 'think',
      items: [
        { ask: 'What is repeated in the slow way?', md: 'The common beginning of the trails. The first stretch is added once per summit.' },
        { ask: 'What do two trails share at a fork?', md: 'Everything up to there, so also the same remaining number.' },
        { ask: 'So what should I carry down?', md: 'What is still needed. At each point subtract its climb and hand the rest to both sides.' },
        { ask: 'How do I know a trail fits?', md: 'At a summit, exactly 0 is left. In the middle of a trail, 0 means nothing yet.' },
        { ask: 'And to show the trail itself?', md: 'Keep the points on a list, and take the last one off when stepping back. That is **DFS with a running path**, also called backtracking.' },
      ],
    },
    {
      t: 'steps',
      title: 'Target 12 in the tree 5, with children 4 and 7, and 3 below the 4',
      items: [
        { title: 'At 5', md: 'Remaining: 12 − 5 = 7. Path: 5.' },
        { title: 'Left to 4', md: 'Remaining: 3. Path: 5 4.' },
        { title: 'Down to 3', md: 'Remaining: 0, and 3 is a leaf. Report 5 4 3.' },
        { title: 'Back up', md: 'Take 3 off the path, then 4. The path is 5 again, as if we had never gone left.' },
        { title: 'Right to 7', md: 'Remaining: 7 − 7 = 0, and 7 is a leaf. Report 5 7.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bt-path-sum',
      caption: 'The lit edges are the current path. When the walk turns back, the node is popped: the same path array serves every branch.',
      ask: [{ at: 'leaf', nth: 2, q: 'bt-q-path-leaf' }],
    },
    {
      t: 'idea',
      md: '**Pass what is still needed down; undo what you added on the way back up.**',
      points: ['Check at leaves only, if the problem says root-to-leaf', 'Copy the path only when you report it'],
    },
    {
      t: 'code',
      title: 'All root-to-leaf paths with a given sum',
      code: {
        cpp: `void walk(Node* node, long long rest, vector<int>& path, vector<vector<int>>& out) {
    if (!node) return;
    path.push_back(node->val);
    rest -= node->val;
    if (!node->left && !node->right && rest == 0) out.push_back(path);
    walk(node->left, rest, path, out);
    walk(node->right, rest, path, out);
    path.pop_back();                       // backtrack
}`,
        java: `void walk(TreeNode node, long rest, List<Integer> path, List<List<Integer>> out) {
    if (node == null) return;
    path.add(node.val);
    rest -= node.val;
    if (node.left == null && node.right == null && rest == 0) out.add(new ArrayList<>(path));
    walk(node.left, rest, path, out);
    walk(node.right, rest, path, out);
    path.remove(path.size() - 1);          // backtrack
}`,
        python: `def walk(node, rest, path, out):
    if node is None:
        return
    path.append(node.val)
    rest -= node.val
    if node.left is None and node.right is None and rest == 0:
        out.append(path[:])
    walk(node.left, rest, path, out)
    walk(node.right, rest, path, out)
    path.pop()                             # backtrack`,
        js: `function walk(node, rest, path, out) {
    if (!node) return;
    path.push(node.val);
    rest -= node.val;
    if (!node.left && !node.right && rest === 0) out.push([...path]);
    walk(node.left, rest, path, out);
    walk(node.right, rest, path, out);
    path.pop();                            // backtrack
}`,
        c: `int path[100000], len = 0;
void walk(struct Node* node, long long rest) {
    if (!node) return;
    path[len++] = node->val;
    rest -= node->val;
    if (!node->left && !node->right && rest == 0) {
        for (int i = 0; i < len; i++) printf("%d ", path[i]);
        printf("\\n");
    }
    walk(node->left, rest);
    walk(node->right, rest);
    len--;                                 /* backtrack */
}`,
      },
    },
    { t: 'check', ids: ['bt-q-path-leaf-only', 'bt-q-path-copy'] },
    {
      t: 'md',
      md: `**Paths that may start and end anywhere going down.** This is "subarray sum equals k" from the prefix-sums chapter, run on the root path. Keep the running sum from the root and a map of the running sums above you.`,
    },
    {
      t: 'viz',
      algo: 'bt-path-prefix',
      caption: 'The map lists running sums on the current root path. Each sum leaves the map when the walk goes back up past its node.',
      ask: [{ at: 'look', nth: 4, q: 'bt-q-prefix-need' }],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Target 8',
          ask: '3 on top, left 5, right 4; 1 below the 4. Which trails fit?',
          work: ['Left: 3 + 5 = 8, and 5 is a leaf.', 'Right: 3 + 4 + 1 = 8, and 1 is a leaf.'],
          answer: 'both',
        },
        {
          title: 'Not a leaf',
          ask: '2 on top with one child 3. Is there a trail with sum 2?',
          work: ['At the 2 the rest is 0.', 'But 2 has a child, so it is no leaf.'],
          answer: 'no',
        },
        {
          title: 'Digits on the way',
          ask: '1 with children 2 and 3. Read each trail as a number and add them.',
          work: ['Going down: old number × 10 + digit.', '12 and 13.'],
          answer: '25',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Budgets', md: '"Which chains of choices cost exactly this much?" is a path sum in a tree of choices.' },
        { place: 'Games', md: 'A program that looks at moves goes down one line of play, takes the moves back, and tries the next.' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Read the wording',
      md: '"Root to leaf" means check only at leaves. "Any downward path" needs the running-sum trick further down.',
    },
    { t: 'check', ids: ['bt-q-prefix-undo', 'bt-q-prefix-seed'] },
    {
      t: 'deeper',
      title: 'Why the prefix trick counts every path once',
      blocks: [
        {
          t: 'md',
          md: `Let $run(v)$ be the sum of values from the root down to $v$. A downward path from $u$ to $v$ ($u$ an ancestor of $v$, or $v$ itself) has sum $run(v) - run(parent(u))$. So the paths ending at $v$ with sum $k$ correspond one to one with ancestors $w$ of $v$ (including a virtual "above the root" with $run = 0$) such that $run(w) = run(v) - k$. The map holds exactly the run values of those ancestors, with multiplicity, because we add a value on entering a node and remove it on leaving. Total $O(n)$ expected time.

**Pitfalls.** Seed the map with \`{0: 1}\`, or paths starting at the root are missed. Remove on the way back, or sums from a sibling branch leak in. Use 64-bit sums: values up to $10^9$ on a path of $10^5$ nodes overflow 32 bits.`,
        },
      ],
    },
  ],
}

/* ═══════════════ 9. Lowest common ancestor ═══════════════ */

export const lca: Page = {
  id: 'lca',
  title: 'Lowest common ancestor',
  summary: 'The deepest node that has both p and q below it. One postorder pass finds it; the same idea gives distances between nodes and many follow-ups.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `Two cousins want to find their closest shared grandparent. Each walks up their family line; the first person on both lines is the answer. In a tree with only child links we cannot walk up, so we let the answers come up instead.`,
    },
    {
      t: 'why',
      problem: 'Two employees have a disagreement. Who is the lowest manager responsible for **both** of them?',
      first: 'Write down the full chain of bosses for each, from the top. Compare the two chains and take the last name they share.',
      hurts: 'That works in O(n), but it takes two searches and two stored lists.',
      idea: 'Let the answers come **up**. Each manager asks both sides: "is one of them with you?" The first to hear yes from both sides is the answer.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Ancestor', md: 'A node on the way up to the root. Here a node also counts as its own ancestor.' },
        { term: 'Common ancestor', md: 'An ancestor of both nodes.' },
        { term: 'Lowest', md: 'The deepest one, closest to the two nodes.' },
        { term: 'LCA', md: 'Lowest common ancestor.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bt-scene-boss',
      caption: 'Two chains from the top. The last name they share is the answer.',
    },
    {
      t: 'think',
      items: [
        { ask: 'What is special about the answer?', md: 'Below it, the two people are on different sides. Above it, both are always on the same side.' },
        { ask: 'What could a manager ask to find that out?', md: 'Ask both sides: "is one of the two with you?"' },
        { ask: 'Both sides say yes. What then?', md: 'Then I am the lowest one who has both. That is the answer, and I report myself upwards.' },
        { ask: 'Only one side says yes?', md: 'Then I hand on what it told me. It is either one of the two, or the finished answer.' },
        { ask: 'So what is the method?', md: 'One walk from the bottom up: report what was found, and where two reports meet stands the **lowest common ancestor**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Tree 3; children 5 and 1; 6 and 2 below the 5. Find the LCA of 6 and 2',
      items: [
        { title: 'At 6', md: 'That is one of the two. Report "6" upwards.' },
        { title: 'At 2', md: 'That is the other. Report "2" upwards.' },
        { title: 'At 5', md: 'Left says 6, right says 2. Both sides answered, so 5 is the LCA.' },
        { title: 'At 1', md: 'Neither is here. Report nothing.' },
        { title: 'At 3', md: 'Left reports 5, right reports nothing. Just pass 5 up.' },
        { title: 'And for 5 and 2?', md: '5 reports itself at once. Nothing else is found elsewhere, so the answer is 5: it is above the 2.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bt-lca',
      caption: 'Each call returns p, q, the answer, or null. The LCA is the first node that hears "found" from both sides.',
      ask: [{ at: 'kids', nth: 3, q: 'bt-q-lca-report' }],
    },
    {
      t: 'idea',
      md: '**If p is found on one side and q on the other, you are the LCA.** If only one side found something, pass it up.',
      points: ['If the node itself is p or q, return it at once', 'One pass, O(n) time, O(h) stack'],
    },
    {
      t: 'code',
      title: 'LCA of two nodes that are in the tree',
      code: {
        cpp: `Node* lca(Node* node, Node* p, Node* q) {
    if (!node || node == p || node == q) return node;
    Node* L = lca(node->left, p, q);
    Node* R = lca(node->right, p, q);
    if (L && R) return node;          // p and q split here
    return L ? L : R;
}`,
        java: `TreeNode lca(TreeNode node, TreeNode p, TreeNode q) {
    if (node == null || node == p || node == q) return node;
    TreeNode L = lca(node.left, p, q), R = lca(node.right, p, q);
    if (L != null && R != null) return node;
    return L != null ? L : R;
}`,
        python: `def lca(node, p, q):
    if node is None or node is p or node is q:
        return node
    L, R = lca(node.left, p, q), lca(node.right, p, q)
    if L and R:
        return node
    return L or R`,
        js: `function lca(node, p, q) {
    if (!node || node === p || node === q) return node;
    const L = lca(node.left, p, q), R = lca(node.right, p, q);
    if (L && R) return node;
    return L || R;
}`,
        c: `struct Node* lca(struct Node* node, struct Node* p, struct Node* q) {
    if (!node || node == p || node == q) return node;
    struct Node* L = lca(node->left, p, q);
    struct Node* R = lca(node->right, p, q);
    if (L && R) return node;
    return L ? L : R;
}`,
      },
    },
    {
      t: 'examples',
      items: [
        {
          title: 'One above the other',
          ask: '5 has children 3 and 8; 3 has a child 1. The LCA of 3 and 1?',
          work: ['At 3: I am one of the two. Report 3.', 'At 5: only the left side reports.'],
          answer: '3',
        },
        {
          title: 'How far apart?',
          ask: 'In that tree, how many edges lie between 1 and 8?',
          work: ['The LCA is 5.', '1 is 2 below it, 8 is 1 below it.'],
          answer: '2 + 1 = 3',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Version control', md: 'To merge two branches, Git looks for their common starting point.' },
        { place: 'Web pages', md: 'For a selection from one word to another, the browser finds the smallest part of the page that contains both.' },
        { place: 'Distances', md: 'The way between two nodes always passes through their LCA.' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'One call, four possible answers',
      md: 'Nothing, p, q, or the finished LCA. The parent does not need to know which: two answers means "me", one answer means "pass it on".',
    },
    { t: 'check', ids: ['bt-q-lca-ancestor', 'bt-q-lca-value', 'bt-q-lca-dist', 'bt-q-lca-missing'] },
    {
      t: 'deeper',
      title: 'Correctness, distances and many queries',
      blocks: [
        {
          t: 'md',
          md: `**Claim:** if p and q are both in the tree, \`lca(root)\` returns their lowest common ancestor. A call on subtree $S$ returns: null if neither is in $S$; the LCA if both are; otherwise whichever one is in $S$. By induction on the subtree size: if they are in different children of $v$, both calls are non-null and $v$ is returned, and $v$ is the lowest node above both. If both are in one child, that child's call returns their LCA and the other returns null. If $v$ is p (or q), returning $v$ is right whether or not the other lies below.

**Distance** between p and q: $depth(p) + depth(q) - 2\\,depth(lca)$.

**Many queries.** One pass per query is $O(n)$ each. For $10^5$ queries, store parents and depths, then use binary lifting ($O(\\log n)$ per query) or an Euler tour with a sparse table ($O(1)$); both are in the Advanced data structures chapter. If the nodes might be missing from the tree, the base case lies; count how many of p, q were actually seen.`,
        },
      ],
    },
  ],
}
