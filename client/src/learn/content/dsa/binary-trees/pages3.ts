import type { Page } from '../../../types'

/* Binary trees — lessons 10 to 12, the cheatsheet and the chapter test. */

/* ═══════════════ 10. Build a tree from traversals ═══════════════ */

export const buildFromTraversals: Page = {
  id: 'build-from-traversals',
  title: 'Build a tree from its traversals',
  summary: 'Preorder tells you the root; inorder tells you what is left and right of it. Rebuild in O(n) with a hash map, and learn which pairs of traversals are enough.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `A friend reads a tree to you over the phone twice: once in preorder, once in inorder. Can you draw it? Yes, if the values are distinct. Preorder's **first** value is the root. Find it in the inorder list: everything to its left is the left subtree.`,
    },
    {
      t: 'why',
      problem: 'You have a tree on paper and want to send it as a plain list of numbers. A friend must rebuild exactly the same tree.',
      first: 'Send its preorder: 1 2.',
      hurts: 'Is the 2 on the left or on the right of the 1? Both trees have the preorder 1 2. One list is **not enough**.',
      idea: 'Send inorder as well. Preorder tells you **who the root is**. Inorder tells you **who stands left and right** of it.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Preorder', md: 'Root, then left part, then right part. So the root comes first.' },
        { term: 'Inorder', md: 'Left part, then root, then right part. So the root separates the two.' },
        { term: 'Distinct', md: 'No value appears twice. Otherwise the root’s place in inorder is unclear.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bt-scene-phone',
      caption: 'The first list is the same for both trees. The second one tells them apart.',
    },
    {
      t: 'think',
      items: [
        { ask: 'What does preorder tell me for sure?', md: 'The first value is the root. After that comes the left side, then the right side, but not where one ends.' },
        { ask: 'What is missing?', md: 'Who belongs to the left side. Inorder says it: everybody before the root.' },
        { ask: 'Now I know both groups. What next?', md: 'Each group is again a preorder and an inorder of a smaller tree. The same question.' },
        { ask: 'What was slow?', md: 'Searching the root in the inorder list each time. A hash map value → position answers at once.' },
        { ask: 'So what is the method?', md: 'Take the next root from preorder, split at its place in inorder, **recurse on both parts**. O(n).' },
      ],
    },
    {
      t: 'steps',
      title: 'Preorder 3 9 20 15 7, inorder 9 3 15 20 7',
      items: [
        { title: 'The root', md: 'The first in preorder: 3.' },
        { title: 'Split', md: 'In inorder, 9 is left of 3, and 15 20 7 are right of it.' },
        { title: 'The left side', md: 'Only 9. Done.' },
        { title: 'The right side', md: 'The next in preorder is 20, so it is the root there. In inorder, 15 is left of it and 7 is right.' },
        { title: 'The finished tree', md: '3 has children 9 and 20. 20 has children 15 and 7.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bt-build-pre-in',
      caption: 'The orange box is the inorder range of the current call. Preorder is read left to right, one value per node, and never goes back.',
      ask: [{ at: 'split', nth: 3, q: 'bt-q-build-right-size' }],
    },
    {
      t: 'idea',
      md: '**Preorder picks the root; its position in inorder splits the rest into left and right.**',
      points: ['Build the left subtree before the right, matching preorder', 'A hash map from value to inorder index makes each split O(1)'],
    },
    {
      t: 'code',
      title: 'Preorder + inorder → tree, in O(n)',
      code: {
        cpp: `unordered_map<int, int> pos;   // value -> index in inorder
int nxt = 0;
Node* build(const vector<int>& pre, int lo, int hi) {
    if (lo > hi) return nullptr;
    Node* root = new Node(pre[nxt++]);
    int m = pos[root->val];
    root->left = build(pre, lo, m - 1);
    root->right = build(pre, m + 1, hi);
    return root;
}
Node* buildTree(vector<int>& pre, vector<int>& in) {
    for (int i = 0; i < (int)in.size(); i++) pos[in[i]] = i;
    nxt = 0;
    return build(pre, 0, (int)in.size() - 1);
}`,
        java: `Map<Integer, Integer> pos = new HashMap<>();
int nxt = 0;
TreeNode build(int[] pre, int lo, int hi) {
    if (lo > hi) return null;
    TreeNode root = new TreeNode(pre[nxt++]);
    int m = pos.get(root.val);
    root.left = build(pre, lo, m - 1);
    root.right = build(pre, m + 1, hi);
    return root;
}
TreeNode buildTree(int[] pre, int[] in) {
    for (int i = 0; i < in.length; i++) pos.put(in[i], i);
    nxt = 0;
    return build(pre, 0, in.length - 1);
}`,
        python: `def build_tree(pre, ino):
    pos = {v: i for i, v in enumerate(ino)}
    nxt = 0
    def build(lo, hi):
        nonlocal nxt
        if lo > hi:
            return None
        root = Node(pre[nxt]); nxt += 1
        m = pos[root.val]
        root.left = build(lo, m - 1)
        root.right = build(m + 1, hi)
        return root
    return build(0, len(ino) - 1)`,
        js: `function buildTree(pre, ino) {
    const pos = new Map(ino.map((v, i) => [v, i]));
    let nxt = 0;
    const build = (lo, hi) => {
        if (lo > hi) return null;
        const root = new Node(pre[nxt++]);
        const m = pos.get(root.val);
        root.left = build(lo, m - 1);
        root.right = build(m + 1, hi);
        return root;
    };
    return build(0, ino.length - 1);
}`,
        c: `int pos[200001];   /* pos[v] = index of v in inorder (values 1..200000) */
int nxt = 0;
struct Node* build(int* pre, int lo, int hi) {
    if (lo > hi) return NULL;
    struct Node* root = newNode(pre[nxt++]);
    int m = pos[root->val];
    root->left = build(pre, lo, m - 1);
    root->right = build(pre, m + 1, hi);
    return root;
}`,
      },
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Three values',
          ask: 'Preorder 2 1 3, inorder 1 2 3. What is the tree?',
          work: ['The root is 2.', 'Before 2: 1. After 2: 3.'],
          answer: '2 with children 1 and 3',
        },
        {
          title: 'A chain',
          ask: 'Preorder 1 2 3, inorder 3 2 1. What is the tree?',
          work: ['Root 1, everything before it: all on the left.', 'Root 2, again 3 on its left.'],
          answer: '1, left 2, left 3',
        },
        {
          title: 'From the back',
          ask: 'Postorder 9 15 7 20 3. Which value is the root, and why?',
          work: ['Postorder writes the node after both sides.'],
          answer: '3, the last one',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Reading code', md: 'A parser gets one flat line of text and rebuilds the tree of its meaning.' },
        { place: 'Puzzles and exams', md: 'A frequent question in interviews and in GATE.' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'The slow and the fast way',
      md: 'Searching the root in inorder every time costs O(n) per node. Note all positions in a hash map once, and each split is O(1).',
    },
    { t: 'check', ids: ['bt-q-build-post', 'bt-q-build-which-pairs', 'bt-q-build-dup', 'bt-q-build-cost'] },
    {
      t: 'deeper',
      title: 'Postorder + inorder, and why pre + post is not enough',
      blocks: [
        {
          t: 'md',
          md: `**Postorder + inorder.** Postorder's **last** value is the root. Read postorder from the back, and build the **right** subtree before the left (that is the order you meet them going backwards).

**Preorder + postorder** does not fix the tree: the trees \`1 2\` (2 on the left) and \`1 null 2\` (2 on the right) both have preorder 1 2 and postorder 2 1. It works only for *full* trees (every node has 0 or 2 children): then the value after the root in preorder is the left child, and its position in postorder gives the left subtree's size.

**Why distinct values.** With duplicates, the root's value may appear twice in inorder and the split is ambiguous: \`1 1\` with 1 on the left and \`1 null 1\` both give pre = 1 1 and in = 1 1.

**Cost.** Each node does O(1) work with the map: $O(n)$. A linear search for the split instead costs $O(n^2)$ on a chain.`,
        },
      ],
    },
  ],
}

/* ═══════════════ 11. Serialise and deserialise ═══════════════ */

export const serialise: Page = {
  id: 'serialise',
  title: 'Serialise and deserialise',
  summary: 'Write a tree to a string and read it back exactly, with preorder and null markers or with level order. Then use serialisation to find duplicate subtrees.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: `You need to save a tree to a file and load it tomorrow, or send it to another computer. A preorder list alone is not enough: \`1 2\` could be 2 on the left or on the right. Write a **#** for every missing child and the string describes exactly one tree.`,
    },
    {
      t: 'why',
      problem: 'A quiz app keeps a tree in memory. When it closes, memory is lost. The tree must go into a file and come back tomorrow.',
      first: 'Write the values in preorder. That is a list, and files like lists.',
      hurts: 'The shape is gone: `1 2` fits two different trees. And the addresses in the links mean nothing after a restart.',
      idea: 'Write down **the empty places too**. With a mark for every missing child, the text fits exactly one tree.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Serialise', md: 'Turn a structure in memory into text or bytes.' },
        { term: 'Deserialise', md: 'Build the structure again from that text.' },
        { term: 'Marker', md: 'A sign such as # that says "no child here".' },
        { term: 'Token', md: 'One piece of the text: a value or a marker.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bt-scene-flat',
      caption: 'Look at the # signs: each one closes a side, so reading back leaves no choice.',
    },
    {
      t: 'think',
      items: [
        { ask: 'What can a file hold?', md: 'A line of text. A tree has a shape, and links are only addresses in memory.' },
        { ask: 'Which order is easy to read back?', md: 'Preorder: the first item is the root, so the reader can begin at once.' },
        { ask: 'Where does the reader get stuck?', md: 'After a value: does its left side begin, or is there none? The text does not say.' },
        { ask: 'What must I add?', md: 'A sign for "nothing here". Then each value is followed by exactly two sides.' },
        { ask: 'So what is the method?', md: 'Write preorder **with marks for empty places**, and read it with the same recursion: **serialise and deserialise**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Save the tree: 1 on top, 2 on its right, nothing on its left',
      items: [
        { title: 'Write the root', md: '1' },
        { title: 'Its left side is empty', md: '1 #' },
        { title: 'Its right child', md: '1 # 2' },
        { title: 'The 2 has no children', md: '1 # 2 # #' },
        { title: 'Read it back', md: 'Take 1. Next is #, so the left is empty. Next is 2, on the right. Its two # close it. The same tree, with no doubt.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bt-serialize',
      caption: 'First the tree is written out; then a second tree is built by reading the tokens back in the same preorder.',
      ask: [{ at: 'rnode', nth: 3, q: 'bt-q-ser-next-token' }],
    },
    {
      t: 'idea',
      md: '**Preorder plus a marker for every null is a complete description of a tree.** Read it back in the same order.',
      points: ['n values always come with n + 1 markers', 'Level order with nulls works too; it is what LeetCode prints'],
    },
    {
      t: 'code',
      title: 'Serialise and deserialise (preorder with #)',
      code: {
        cpp: `void ser(Node* node, string& out) {
    if (!node) { out += "# "; return; }
    out += to_string(node->val) + " ";
    ser(node->left, out);
    ser(node->right, out);
}
Node* des(istringstream& in) {
    string tok;
    in >> tok;
    if (tok == "#") return nullptr;
    Node* node = new Node(stoi(tok));
    node->left = des(in);
    node->right = des(in);
    return node;
}`,
        java: `void ser(TreeNode node, StringBuilder out) {
    if (node == null) { out.append("# "); return; }
    out.append(node.val).append(' ');
    ser(node.left, out);
    ser(node.right, out);
}
TreeNode des(Iterator<String> it) {
    String tok = it.next();
    if (tok.equals("#")) return null;
    TreeNode node = new TreeNode(Integer.parseInt(tok));
    node.left = des(it);
    node.right = des(it);
    return node;
}`,
        python: `def ser(node, out):
    if node is None:
        out.append('#')
        return
    out.append(str(node.val))
    ser(node.left, out)
    ser(node.right, out)

def des(tokens):            # tokens = iter(s.split())
    tok = next(tokens)
    if tok == '#':
        return None
    node = Node(int(tok))
    node.left = des(tokens)
    node.right = des(tokens)
    return node`,
        js: `function ser(node, out) {
    if (!node) { out.push('#'); return; }
    out.push(String(node.val));
    ser(node.left, out);
    ser(node.right, out);
}
function des(toks, st = { i: 0 }) {
    const tok = toks[st.i++];
    if (tok === '#') return null;
    const node = new Node(Number(tok));
    node.left = des(toks, st);
    node.right = des(toks, st);
    return node;
}`,
        c: `void ser(struct Node* node) {
    if (!node) { printf("# "); return; }
    printf("%d ", node->val);
    ser(node->left);
    ser(node->right);
}
struct Node* des(void) {          /* reads tokens from stdin */
    char tok[16];
    if (scanf("%15s", tok) != 1 || tok[0] == '#') return NULL;
    struct Node* node = newNode(atoi(tok));
    node->left = des();
    node->right = des();
    return node;
}`,
      },
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Write it',
          ask: '4 with a left child 2, nothing else. What is the text?',
          work: ['4, then its left side: 2 # #.', 'Then its right side: #.'],
          answer: '4 2 # # #',
        },
        {
          title: 'Read it',
          ask: '7 # 9 # #. What is the tree?',
          work: ['7 is the root. Its left is empty.', 'Its right is 9, with two empty sides.'],
          answer: '7 with a right child 9',
        },
        {
          title: 'How long is it?',
          ask: 'A tree has 5 nodes. How many # signs?',
          work: ['5 nodes have 10 sides.', '4 of them hold a child.'],
          answer: '6, always one more than nodes',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Sending data', md: 'JSON is a tree written as text, so that another computer can rebuild it.' },
        { place: 'Saved games', md: 'The state in memory is serialised to a file.' },
        { place: 'Comparing', md: 'Two trees are equal exactly when their texts are equal.' },
      ],
    },
    { t: 'check', ids: ['bt-q-ser-write', 'bt-q-ser-markers', 'bt-q-ser-ambiguous', 'bt-q-ser-dup'] },
    {
      t: 'deeper',
      title: 'Duplicate subtrees and the cost of strings',
      blocks: [
        {
          t: 'md',
          md: `**Find duplicate subtrees.** Serialise every subtree in postorder (\`left,right,val\`) and count the strings in a hash map; a string seen twice is a repeated shape with the same values. Building full strings costs $O(n^2)$ in the worst case (a chain has strings of length 1, 2, …, n). The fix is to give each distinct triple \`(id(left), val, id(right))\` a small integer id from a map: then each subtree costs O(1) and the whole job is $O(n)$.

**Why reading back works.** \`des\` consumes exactly the tokens that \`ser\` wrote for one subtree, by induction: a # is a whole (empty) subtree; a value is followed by the left subtree's tokens, then the right's. So the reader always knows where each subtree ends, with no lengths or brackets.

**Deep trees.** Both functions recurse to the tree's height; for a 10⁵-node chain use an explicit stack, or BFS with level order.`,
        },
      ],
    },
  ],
}

/* ═══════════════ 12. Morris traversal ═══════════════ */

export const morris: Page = {
  id: 'morris',
  title: 'Morris traversal: no stack at all',
  summary: 'Inorder in O(n) time and O(1) extra memory by threading each node’s predecessor back to it, then removing the thread on the way through.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `Inorder needs to come back to a node after finishing its left subtree. Recursion remembers the way back on a stack. Morris leaves a **trail**: before going left, it ties a temporary string from the last node of the left subtree back to the current node.`,
    },
    {
      t: 'why',
      problem: 'A tiny device must print a tree in sorted order, but it has almost no free memory.',
      first: 'Use recursion or your own stack to remember the way back.',
      hurts: 'In a tree that is one long chain, the stack holds all n nodes: as much memory as the tree’s own links.',
      idea: 'More than half of the links in a tree are **empty**. Borrow an empty one, tie a thread to the place you must return to, and untie it afterwards.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Inorder predecessor', md: 'The node printed just before this one: from the left child, go right as far as you can.' },
        { term: 'Thread', md: 'A borrowed link that leads back up.' },
        { term: 'O(1) memory', md: 'Only a few variables, however big the tree is.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bt-scene-thread',
      caption: 'The thread leads back up. It is untied as soon as it was used.',
    },
    {
      t: 'think',
      items: [
        { ask: 'What is the stack for?', md: 'Only for one question: "where do I go back to when the left side is finished?"' },
        { ask: 'Which node am I on at that moment?', md: 'On the last node of the left side: the one farthest right there.' },
        { ask: 'What does that node have to spare?', md: 'Its right link is empty. It could hold the way back.' },
        { ask: 'How do I notice that I am coming back?', md: 'I look for the last node of the left side again, and find a thread that points to me. Then the left side is done.' },
        { ask: 'So what is the method?', md: 'Tie the thread, go left; when you find it again, untie it, print, go right: **Morris traversal**, with O(1) extra memory.' },
      ],
    },
    {
      t: 'steps',
      title: 'The tree 2, with children 1 and 3',
      items: [
        { title: 'Stand on 2', md: 'It has a left side. The last node printed there is 1, whose right link is empty.' },
        { title: 'Tie', md: 'Let 1.right point to 2. Go left to 1.' },
        { title: 'Stand on 1', md: 'No left side. Print 1. Go right: the thread takes us back to 2.' },
        { title: 'Stand on 2 again', md: 'The thread is there, so the left side is done. Untie it, print 2, go right.' },
        { title: 'Stand on 3', md: 'Print 3. Output: 1 2 3, and the tree is as it was.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bt-morris',
      caption: 'Edges drawn in the new-item colour are threads. Each is tied once (going down) and cut once (coming back), so the tree ends unchanged.',
      ask: [{ at: 'thread', nth: 2, q: 'bt-q-morris-threads' }],
    },
    {
      t: 'idea',
      md: '**The inorder predecessor’s empty right pointer is the way back.** Finding a thread already there means "left side done".',
      points: ['No left child: print, go right', 'Thread missing: tie it, go left', 'Thread present: cut it, print, go right'],
    },
    {
      t: 'code',
      title: 'Morris inorder',
      code: {
        cpp: `vector<int> morris(Node* root) {
    vector<int> out; Node* cur = root;
    while (cur) {
        if (!cur->left) { out.push_back(cur->val); cur = cur->right; continue; }
        Node* pre = cur->left;
        while (pre->right && pre->right != cur) pre = pre->right;
        if (!pre->right) { pre->right = cur; cur = cur->left; }          // tie
        else { pre->right = nullptr; out.push_back(cur->val); cur = cur->right; }   // cut
    }
    return out;
}`,
        java: `List<Integer> morris(TreeNode root) {
    List<Integer> out = new ArrayList<>(); TreeNode cur = root;
    while (cur != null) {
        if (cur.left == null) { out.add(cur.val); cur = cur.right; continue; }
        TreeNode pre = cur.left;
        while (pre.right != null && pre.right != cur) pre = pre.right;
        if (pre.right == null) { pre.right = cur; cur = cur.left; }
        else { pre.right = null; out.add(cur.val); cur = cur.right; }
    }
    return out;
}`,
        python: `def morris(root):
    out, cur = [], root
    while cur:
        if cur.left is None:
            out.append(cur.val); cur = cur.right
            continue
        pre = cur.left
        while pre.right and pre.right is not cur:
            pre = pre.right
        if pre.right is None:
            pre.right = cur; cur = cur.left            # tie
        else:
            pre.right = None; out.append(cur.val); cur = cur.right   # cut
    return out`,
        js: `function morris(root) {
    const out = []; let cur = root;
    while (cur) {
        if (!cur.left) { out.push(cur.val); cur = cur.right; continue; }
        let pre = cur.left;
        while (pre.right && pre.right !== cur) pre = pre.right;
        if (!pre.right) { pre.right = cur; cur = cur.left; }
        else { pre.right = null; out.push(cur.val); cur = cur.right; }
    }
    return out;
}`,
        c: `int morris(struct Node* root, int* out) {
    int k = 0; struct Node* cur = root;
    while (cur) {
        if (!cur->left) { out[k++] = cur->val; cur = cur->right; continue; }
        struct Node* pre = cur->left;
        while (pre->right && pre->right != cur) pre = pre->right;
        if (!pre->right) { pre->right = cur; cur = cur->left; }
        else { pre->right = NULL; out[k++] = cur->val; cur = cur->right; }
    }
    return k;
}`,
      },
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Who gets the thread?',
          ask: '5 has a left child 2, and 2 has a right child 4. Which node gets the thread to 5?',
          work: ['Go left to 2, then right as far as possible: 4.'],
          answer: '4',
        },
        {
          title: 'How often is a link walked?',
          ask: 'Looking for the last node twice per node sounds slow. Why is it still O(n)?',
          work: ['Each search walks along right links of one left side.', 'A link belongs to only one such search, walked twice.'],
          answer: 'at most about 2 extra walks per link',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Threaded trees', md: 'The idea of using empty links for the way back is as old as 1960.' },
        { place: 'Interviews', md: 'It is the usual follow-up: "Now do it without a stack."' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'When not to use it',
      md: 'It changes the tree while it walks. If another part of the program reads the tree at the same time, use a stack.',
    },
    { t: 'check', ids: ['bt-q-morris-first', 'bt-q-morris-preorder', 'bt-q-morris-when'] },
    {
      t: 'deeper',
      title: 'Why it is O(n), and the preorder version',
      blocks: [
        {
          t: 'md',
          md: `**Time.** The only non-obvious cost is the predecessor search. For a node $v$ with a left child, the search walks the right spine of $v$'s left subtree, and it does so exactly twice: once to tie the thread, once to cut it. Every edge belongs to at most one such spine, so all searches together walk each edge at most twice: $O(n)$ in total.

**Preorder** needs one change: print the node when you **tie** the thread (the first time you reach it), instead of when you cut it. Nodes with no left child are printed as before.

**When to use it.** When memory is the constraint (the interviewer asks for $O(1)$ extra space), or to find the k-th smallest of a search tree without a stack. Never stop the loop in the middle (for example on finding the k-th value) without cutting the threads that are still tied: the tree would be left changed, with cycles.`,
        },
      ],
    },
  ],
}

/* ═══════════════ Cheatsheet ═══════════════ */

export const cheatsheet: Page = {
  id: 'cheatsheet',
  title: 'Binary trees cheatsheet',
  summary: 'Every pattern of the chapter on one page: which walk, what to return, what to pass down, and the signals in a problem statement.',
  minutes: 6,
  blocks: [
    {
      t: 'md',
      md: `**If the problem says…, think…**

| Signal | Pattern | Cost |
|---|---|---|
| "for every node", sizes, heights, sums of subtrees | postorder: combine L and R | O(n) |
| depth, path from root, "pass down" | preorder with a parameter | O(n) |
| "level", "row", nearest, minimum depth | BFS with a frozen queue size | O(n) |`,
    },
    {
      t: 'md',
      md: `| Signal | Pattern | Cost |
|---|---|---|
| longest path, max path sum | return one arm, record both | O(n) |
| left/right view | first/last per level | O(n) |
| top/bottom/vertical | column number + BFS | O(n log n) or O(n) |
| root-to-leaf paths | DFS with backtracking | O(n·h) to print |`,
    },
    {
      t: 'md',
      md: `| Signal | Pattern | Cost |
|---|---|---|
| any downward path sums to k | prefix sums + map | O(n) |
| two nodes, "common" | LCA | O(n) per query |
| two traversals given | split on preorder's root | O(n) with a map |
| save / load / compare shapes | preorder with # | O(n) |
| O(1) extra memory | Morris | O(n) |`,
    },
    {
      t: 'code',
      title: 'The universal template',
      code: {
        cpp: `// what does an empty tree answer? how do L and R make my answer?
T solve(Node* node /*, what the parent passes down */) {
    if (!node) return BASE;
    T L = solve(node->left);
    T R = solve(node->right);
    // record a global answer here if a path may bend at node
    return combine(node->val, L, R);
}`,
        java: `T solve(TreeNode node) {
    if (node == null) return BASE;
    T L = solve(node.left);
    T R = solve(node.right);
    // record a global answer here if a path may bend at node
    return combine(node.val, L, R);
}`,
        python: `def solve(node):
    if node is None:
        return BASE
    L = solve(node.left)
    R = solve(node.right)
    # record a global answer here if a path may bend at node
    return combine(node.val, L, R)`,
        js: `function solve(node) {
    if (!node) return BASE;
    const L = solve(node.left);
    const R = solve(node.right);
    // record a global answer here if a path may bend at node
    return combine(node.val, L, R);
}`,
        c: `T solve(struct Node* node) {
    if (!node) return BASE;
    T L = solve(node->left);
    T R = solve(node->right);
    /* record a global answer here if a path may bend at node */
    return combine(node->val, L, R);
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'The bugs that fail hidden tests',
      md: '- Forgetting the null base case, or returning the wrong value for it (0 vs −1).\n- Checking a leaf condition at every node.\n- Python’s recursion limit on deep trees: raise it, or go iterative.\n- 32-bit overflow in path sums.\n- Reading level order by hand and skipping the nulls.',
    },
    {
      t: 'callout',
      kind: 'interview',
      title: 'In the interview',
      md: 'Say the base case and the combine step out loud before coding. Then state the cost as O(n) time and O(h) space, and say what h is for a balanced tree and for a chain.',
    },
  ],
}

/* ═══════════════ Chapter test ═══════════════ */

export const chapterTest: Page = {
  id: 'chapter-test',
  title: 'Chapter test: binary trees',
  summary: 'Twenty mixed questions from the whole chapter. Aim for 16 or more before moving on to search trees.',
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
        'bt-t-orders', 'bt-t-rebuild', 'bt-t-leaves-full', 'bt-t-height-min', 'bt-t-bfs-mem',
        'bt-t-which-walk', 'bt-t-diam-chain', 'bt-t-maxpath', 'bt-t-rightview', 'bt-t-topview',
        'bt-t-pathcount', 'bt-t-lca', 'bt-t-lca-dist', 'bt-t-ser-count', 'bt-t-morris-space',
        'bt-t-sym', 'bt-t-balanced-cost', 'bt-t-width', 'bt-t-fill-height', 'bt-t-order-steps',
      ],
    },
  ],
}
