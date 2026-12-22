import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { levelTree, parseLevel, randomLevel } from './shared'

/* Binary trees — animations, part 1: building a tree, DFS orders, the explicit stack, BFS. */

const TREE = (def: string, max = 15) => ({ name: 'tree', label: 'Tree (level order, null = no child)', type: 'string' as const, default: def, hint: `up to ${max} nodes` })

/* ───────────── 1. Build a tree from level order ───────────── */

export const btBuild: Algorithm = {
  id: 'bt-build',
  title: 'Build a tree from its level order',
  blurb: 'The values arrive row by row. A queue remembers which parent is waiting for children: each parent takes the next two values, left then right.',
  legend: { active: 'parent being filled', new: 'just attached', dim: 'missing child (null)' },
  inputs: [TREE('1 2 3 4 null 5 6 null 7')],
  random: () => ({ tree: randomLevel() }),
  code: {
    pseudo: `
function build(vals)
  root ← new Node(vals[0]); queue ← [root]; i ← 1   // @root
  while queue not empty and i < len(vals)
    p ← queue.pop_front()                            // @take
    if vals[i] ≠ null: p.left ← new Node(vals[i]); queue.push(p.left)    // @left
    i ← i + 1
    if vals[i] ≠ null: p.right ← new Node(vals[i]); queue.push(p.right)  // @right
    i ← i + 1
  return root                                        // @done`,
    cpp: `
Node* build(const vector<optional<int>>& v) {
    Node* root = new Node(*v[0]);                    // @root
    queue<Node*> q; q.push(root); size_t i = 1;
    while (!q.empty() && i < v.size()) {
        Node* p = q.front(); q.pop();                // @take
        if (v[i]) { p->left = new Node(*v[i]); q.push(p->left); }    // @left
        i++;
        if (i < v.size() && v[i]) { p->right = new Node(*v[i]); q.push(p->right); }  // @right
        i++;
    }
    return root;                                     // @done
}`,
    java: `
TreeNode build(Integer[] v) {
    TreeNode root = new TreeNode(v[0]);              // @root
    Deque<TreeNode> q = new ArrayDeque<>(); q.add(root); int i = 1;
    while (!q.isEmpty() && i < v.length) {
        TreeNode p = q.poll();                       // @take
        if (v[i] != null) { p.left = new TreeNode(v[i]); q.add(p.left); }     // @left
        i++;
        if (i < v.length && v[i] != null) { p.right = new TreeNode(v[i]); q.add(p.right); }  // @right
        i++;
    }
    return root;                                     // @done
}`,
    python: `
def build(v):
    root = Node(v[0])                       # @root
    q, i = deque([root]), 1
    while q and i < len(v):
        p = q.popleft()                     # @take
        if v[i] is not None:                # @left
            p.left = Node(v[i]); q.append(p.left)
        i += 1
        if i < len(v) and v[i] is not None: # @right
            p.right = Node(v[i]); q.append(p.right)
        i += 1
    return root                             # @done`,
    js: `
function build(v) {
    const root = new Node(v[0]);                     // @root
    const q = [root]; let head = 0, i = 1;
    while (head < q.length && i < v.length) {
        const p = q[head++];                         // @take
        if (v[i] !== null) { p.left = new Node(v[i]); q.push(p.left); }      // @left
        i++;
        if (i < v.length && v[i] !== null) { p.right = new Node(v[i]); q.push(p.right); }  // @right
        i++;
    }
    return root;                                     // @done
}`,
    c: `
/* has[i] = 0 marks a null; q is an array used as a queue */
struct Node* build(int* v, int* has, int n) {
    struct Node* root = newNode(v[0]);               // @root
    struct Node* q[1024]; int head = 0, tail = 0, i = 1;
    q[tail++] = root;
    while (head < tail && i < n) {
        struct Node* p = q[head++];                  // @take
        if (has[i]) { p->left = newNode(v[i]); q[tail++] = p->left; }      // @left
        i++;
        if (i < n && has[i]) { p->right = newNode(v[i]); q[tail++] = p->right; }  // @right
        i++;
    }
    return root;                                     // @done
}`,
  },
  run: ({ tree }) =>
    trace((t) => {
      const v = parseLevel(tree)
      const T = t.tree('T', { binary: true, label: 'tree' })
      const A = t.array('vals', v.map((x) => (x === null ? 'null' : x)), { label: 'level order' })
      const Q = t.queue('q', 'parents waiting')
      const root = T.node(v[0] as number)
      T.setRoot(root).role(root, 'new')
      A.role(0, 'done')
      const q: string[] = [root]
      Q.push(String(v[0]))
      t.step('root', `The first value, ${v[0]}, is the root. It joins the queue: it is the first parent waiting for children.`, { i: 1 })
      let i = 1
      while (q.length && i < v.length) {
        const p = q.shift()!
        Q.pop()
        T.clear().role(p, 'active')
        A.clear()
        for (let k = 0; k < i; k++) A.role(k, 'done')
        t.step('take', `Take ${T.v(p)} from the front of the queue. The next two values (positions ${i} and ${i + 1}) are its left and right child.`, { i })
        for (const side of [0, 1] as const) {
          if (i >= v.length) break
          A.clear()
          for (let k = 0; k < i; k++) A.role(k, 'done')
          A.role(i, 'active')
          const x = v[i]
          const step = side === 0 ? 'left' : 'right'
          if (x === null) {
            A.role(i, 'dim')
            t.step(step, `vals[${i}] is null, so ${T.v(p)} has no ${step} child.`, { i })
          } else {
            const c = T.node(x)
            T.setChild(p, side, c)
            T.clear().role(p, 'active').role(c, 'new')
            q.push(c)
            Q.push(String(x))
            t.step(step, `vals[${i}] = ${x} becomes the ${step} child of ${T.v(p)} and joins the back of the queue.`, { i })
          }
          i++
        }
      }
      T.clear()
      A.clear()
      for (let k = 0; k < v.length; k++) A.role(k, v[k] === null ? 'dim' : 'done')
      t.step('done', `All ${v.length} entries are used. Each row of the array became one level of the tree.`, { i })
    }),
}

/* ───────────── 2. DFS: preorder, inorder, postorder (with the call stack) ───────────── */

const ORDER_NAMES: Record<string, string> = { pre: 'preorder', in: 'inorder', post: 'postorder' }

export const btDfs: Algorithm = {
  id: 'bt-dfs',
  title: 'Depth-first traversal: preorder, inorder, postorder',
  blurb: 'One walk, three moments to print. The call stack shows where the walk is. Change "order" to pre, in or post and watch the same walk print a different list.',
  legend: { active: 'current call', compare: 'waiting on the stack', done: 'printed' },
  inputs: [TREE('1 2 3 4 5 null 6'), { name: 'order', label: 'Order (pre, in or post)', type: 'string', default: 'in' }],
  random: () => ({ tree: randomLevel(7), order: ['pre', 'in', 'post'][Math.floor(Math.random() * 3)] }),
  code: {
    pseudo: `
function dfs(node)
  if node = null: return               // @null
  (pre)  visit(node)                   // @pre
  dfs(node.left)                       // @goleft
  (in)   visit(node)                   // @in
  dfs(node.right)                      // @goright
  (post) visit(node)                   // @post`,
    cpp: `
void dfs(Node* node, vector<int>& out) {
    if (!node) return;                       // @null
    out.push_back(node->val);  // preorder   // @pre
    dfs(node->left, out);                    // @goleft
    out.push_back(node->val);  // inorder    // @in
    dfs(node->right, out);                   // @goright
    out.push_back(node->val);  // postorder  // @post
}   // keep exactly one of the three push_back lines`,
    java: `
void dfs(TreeNode node, List<Integer> out) {
    if (node == null) return;                // @null
    out.add(node.val);   // preorder         // @pre
    dfs(node.left, out);                     // @goleft
    out.add(node.val);   // inorder          // @in
    dfs(node.right, out);                    // @goright
    out.add(node.val);   // postorder        // @post
}   // keep exactly one of the three add lines`,
    python: `
def dfs(node, out):
    if node is None: return       # @null
    out.append(node.val)  # pre   # @pre
    dfs(node.left, out)           # @goleft
    out.append(node.val)  # in    # @in
    dfs(node.right, out)          # @goright
    out.append(node.val)  # post  # @post
# keep exactly one of the three append lines`,
    js: `
function dfs(node, out) {
    if (!node) return;                       // @null
    out.push(node.val);   // preorder        // @pre
    dfs(node.left, out);                     // @goleft
    out.push(node.val);   // inorder         // @in
    dfs(node.right, out);                    // @goright
    out.push(node.val);   // postorder       // @post
}   // keep exactly one of the three push lines`,
    c: `
void dfs(struct Node* node, int* out, int* k) {
    if (!node) return;                       // @null
    out[(*k)++] = node->val;  /* pre */      // @pre
    dfs(node->left, out, k);                 // @goleft
    out[(*k)++] = node->val;  /* in */       // @in
    dfs(node->right, out, k);                // @goright
    out[(*k)++] = node->val;  /* post */     // @post
}   /* keep exactly one of the three lines */`,
  },
  run: ({ tree, order }) =>
    trace((t) => {
      const ord = String(order ?? 'in').trim().toLowerCase().replace(/order$/, '')
      if (!(ord in ORDER_NAMES)) throw new Error('Order must be pre, in or post.')
      const T = levelTree(t, tree, { max: 10 })
      const S = t.stack('calls', 'call stack')
      const out = t.array('out', [], { label: `${ORDER_NAMES[ord]} so far` })
      const printed = new Set<string>()
      const paint = (cur: string) => {
        T.clear()
        for (const id of printed) T.role(id, 'done')
        T.role(cur, 'active')
      }
      const visit = (id: string, when: string) => {
        out.clear().push(T.v(id) as number)
        out.role(out.length - 1, 'new')
        printed.add(id)
        paint(id)
        T.role(id, 'done')
        t.step(when, `Visit ${T.v(id)}: ${when === 'pre' ? 'before both children (preorder)' : when === 'in' ? 'after its left subtree, before its right (inorder)' : 'after both subtrees (postorder)'}. Output: ${out.values().join(' ')}.`)
      }
      const go = (id: string | null, from: string | null, side: string) => {
        if (!id) {
          if (from) {
            paint(from)
            t.step('null', `${T.v(from)} has no ${side} child: the call dfs(null) returns at once.`)
          }
          return
        }
        S.push(`dfs(${T.v(id)})`)
        paint(id)
        if (ord === 'pre') visit(id, 'pre')
        paint(id)
        t.step('goleft', `dfs(${T.v(id)}) goes left first${T.left(id) ? ` to ${T.v(T.left(id))}` : ''}. Stack depth ${S.length}.`)
        go(T.left(id), id, 'left')
        if (ord === 'in') visit(id, 'in')
        paint(id)
        t.step('goright', `Back in dfs(${T.v(id)}): the left side is finished, now the right${T.right(id) ? ` (${T.v(T.right(id))})` : ''}.`)
        go(T.right(id), id, 'right')
        if (ord === 'post') visit(id, 'post')
        S.pop()
      }
      go(T.root, null, '')
      T.clear()
      for (const id of printed) T.role(id, 'done')
      out.clear()
      t.step('null', `The walk is over. ${ORDER_NAMES[ord][0].toUpperCase() + ORDER_NAMES[ord].slice(1)}: ${out.values().join(' ')}. Every node was entered once, so the cost is O(n).`)
    }),
}

/* ───────────── 3. Inorder with an explicit stack ───────────── */

export const btIterInorder: Algorithm = {
  id: 'bt-iter-inorder',
  title: 'Inorder without recursion: your own stack',
  blurb: 'Go left as far as you can, pushing every node. When you hit null, pop one, print it, and step right. The stack holds exactly the nodes whose left side is in progress.',
  legend: { active: 'cur', compare: 'on the stack', done: 'printed' },
  inputs: [TREE('4 2 6 1 3 5 7')],
  random: () => ({ tree: randomLevel(7) }),
  code: {
    pseudo: `
cur ← root; stack ← []
while cur ≠ null or stack not empty
  while cur ≠ null                    // @push
    stack.push(cur); cur ← cur.left
  cur ← stack.pop(); visit(cur)       // @pop
  cur ← cur.right                     // @right`,
    cpp: `
vector<int> inorder(Node* root) {
    vector<int> out; stack<Node*> st; Node* cur = root;
    while (cur || !st.empty()) {
        while (cur) { st.push(cur); cur = cur->left; }       // @push
        cur = st.top(); st.pop(); out.push_back(cur->val);   // @pop
        cur = cur->right;                                    // @right
    }
    return out;
}`,
    java: `
List<Integer> inorder(TreeNode root) {
    List<Integer> out = new ArrayList<>(); Deque<TreeNode> st = new ArrayDeque<>();
    TreeNode cur = root;
    while (cur != null || !st.isEmpty()) {
        while (cur != null) { st.push(cur); cur = cur.left; }  // @push
        cur = st.pop(); out.add(cur.val);                      // @pop
        cur = cur.right;                                       // @right
    }
    return out;
}`,
    python: `
def inorder(root):
    out, st, cur = [], [], root
    while cur or st:
        while cur:                          # @push
            st.append(cur); cur = cur.left
        cur = st.pop(); out.append(cur.val) # @pop
        cur = cur.right                     # @right
    return out`,
    js: `
function inorder(root) {
    const out = [], st = []; let cur = root;
    while (cur || st.length) {
        while (cur) { st.push(cur); cur = cur.left; }    // @push
        cur = st.pop(); out.push(cur.val);               // @pop
        cur = cur.right;                                 // @right
    }
    return out;
}`,
    c: `
int inorder(struct Node* root, int* out) {
    struct Node* st[1024]; int top = 0, k = 0; struct Node* cur = root;
    while (cur || top) {
        while (cur) { st[top++] = cur; cur = cur->left; }  // @push
        cur = st[--top]; out[k++] = cur->val;              // @pop
        cur = cur->right;                                  // @right
    }
    return k;
}`,
  },
  run: ({ tree }) =>
    trace((t) => {
      const T = levelTree(t, tree, { max: 12 })
      const S = t.stack('st', 'stack')
      const out = t.array('out', [], { label: 'inorder so far' })
      const onStack: string[] = []
      const printed: string[] = []
      const paint = (cur: string | null) => {
        T.clear()
        for (const id of printed) T.role(id, 'done')
        for (const id of onStack) T.role(id, 'compare')
        if (cur) T.role(cur, 'active')
        T.ptr('cur', cur)
      }
      let cur: string | null = T.root
      while (cur || onStack.length) {
        while (cur) {
          onStack.push(cur)
          S.push(T.v(cur) as number)
          paint(cur)
          t.step('push', `Push ${T.v(cur)} and step left${T.left(cur) ? ` to ${T.v(T.left(cur))}` : ' (to null)'}: we must print everything on its left first.`, { stack: onStack.length })
          cur = T.left(cur)
        }
        cur = onStack.pop()!
        S.pop()
        printed.push(cur)
        out.clear().push(T.v(cur) as number)
        out.role(out.length - 1, 'new')
        paint(cur)
        t.step('pop', `Nothing further left. Pop ${T.v(cur)} and print it: its whole left side is already printed.`, { stack: onStack.length })
        cur = T.right(cur)
        paint(cur)
        t.step('right', cur ? `Step into the right child, ${T.v(cur)}, and repeat.` : `No right child, so the next pop finishes a parent.`, { stack: onStack.length })
      }
      T.ptr('cur', null)
      out.clear()
      t.step('right', `Stack empty and cur is null: done. Inorder = ${out.values().join(' ')}. Each node is pushed once and popped once: O(n) time, O(h) stack.`, { stack: 0 })
    }),
}

/* ───────────── 4. Level order (BFS) ───────────── */

export const btBfs: Algorithm = {
  id: 'bt-bfs',
  title: 'Level order: a queue, one level at a time',
  blurb: 'Freeze the queue size at the start of each level: exactly that many pops belong to this level, and their children form the next one.',
  legend: { active: 'popped now', compare: 'in the queue', done: 'printed', new: 'just queued' },
  inputs: [TREE('3 9 20 null null 15 7 null 8')],
  random: () => ({ tree: randomLevel(8) }),
  code: {
    pseudo: `
queue ← [root]; level ← 0
while queue not empty
  size ← len(queue)                       // @level
  repeat size times
    node ← queue.pop_front(); print node  // @pop
    push node.left, node.right if present // @push
  level ← level + 1                       // @next`,
    cpp: `
vector<vector<int>> levels(Node* root) {
    vector<vector<int>> res; queue<Node*> q; q.push(root);
    while (!q.empty()) {
        int size = q.size(); res.push_back({});              // @level
        for (int k = 0; k < size; k++) {
            Node* x = q.front(); q.pop(); res.back().push_back(x->val);  // @pop
            if (x->left) q.push(x->left);                    // @push
            if (x->right) q.push(x->right);
        }
    }                                                        // @next
    return res;
}`,
    java: `
List<List<Integer>> levels(TreeNode root) {
    List<List<Integer>> res = new ArrayList<>(); Deque<TreeNode> q = new ArrayDeque<>(); q.add(root);
    while (!q.isEmpty()) {
        int size = q.size(); List<Integer> row = new ArrayList<>();   // @level
        for (int k = 0; k < size; k++) {
            TreeNode x = q.poll(); row.add(x.val);                    // @pop
            if (x.left != null) q.add(x.left);                        // @push
            if (x.right != null) q.add(x.right);
        }
        res.add(row);                                                 // @next
    }
    return res;
}`,
    python: `
def levels(root):
    res, q = [], deque([root])
    while q:
        size, row = len(q), []             # @level
        for _ in range(size):
            x = q.popleft(); row.append(x.val)   # @pop
            if x.left: q.append(x.left)    # @push
            if x.right: q.append(x.right)
        res.append(row)                    # @next
    return res`,
    js: `
function levels(root) {
    const res = []; let q = [root];
    while (q.length) {
        const size = q.length, row = [], next = [];   // @level
        for (let k = 0; k < size; k++) {
            const x = q[k]; row.push(x.val);           // @pop
            if (x.left) next.push(x.left);             // @push
            if (x.right) next.push(x.right);
        }
        res.push(row); q = next;                       // @next
    }
    return res;
}`,
    c: `
void levels(struct Node* root) {
    struct Node* q[1024]; int head = 0, tail = 0; q[tail++] = root;
    while (head < tail) {
        int size = tail - head;                          // @level
        for (int k = 0; k < size; k++) {
            struct Node* x = q[head++]; printf("%d ", x->val);   // @pop
            if (x->left) q[tail++] = x->left;            // @push
            if (x->right) q[tail++] = x->right;
        }
        printf("\\n");                                   // @next
    }
}`,
  },
  run: ({ tree }) =>
    trace((t) => {
      const T = levelTree(t, tree, { max: 14 })
      const Q = t.queue('q', 'queue')
      const out = t.array('row', [], { label: 'this level' })
      const qIds: string[] = [T.root!]
      Q.push(T.v(T.root) as number)
      const printed: string[] = []
      const paint = (cur?: string) => {
        T.clear()
        for (const id of printed) T.role(id, 'done')
        for (const id of qIds) T.role(id, 'compare')
        if (cur) T.role(cur, 'active')
      }
      let level = 0
      while (qIds.length) {
        const size = qIds.length
        t.drop(out)
        const row = t.array(`row${level}`, [], { label: `level ${level}` })
        paint()
        t.step('level', `Level ${level} starts. The queue holds ${size} node${size > 1 ? 's' : ''}: exactly this level. Freeze size = ${size}.`, { level, size })
        for (let k = 0; k < size; k++) {
          const x = qIds.shift()!
          Q.pop()
          printed.push(x)
          row.clear().push(T.v(x) as number)
          row.role(row.length - 1, 'new')
          paint(x)
          t.step('pop', `Pop ${T.v(x)} (pop ${k + 1} of ${size}) and add it to level ${level}.`, { level, size })
          const kids = [T.left(x), T.right(x)].filter((c): c is string => !!c)
          if (kids.length) {
            for (const c of kids) {
              qIds.push(c)
              Q.push(T.v(c) as number)
            }
            paint(x)
            for (const c of kids) T.role(c, 'new')
            t.step('push', `Queue its children ${kids.map((c) => T.v(c)).join(' and ')} at the back: they belong to level ${level + 1}.`, { level, size })
          }
        }
        row.clear()
        level++
        paint()
        t.step('next', qIds.length ? `Level ${level - 1} is complete. Everything left in the queue is level ${level}.` : `The queue is empty: ${level} levels, every node popped exactly once. O(n) time, O(width) memory.`, { level, size: qIds.length })
      }
    }),
}

/* ───────────── 5. Zigzag level order ───────────── */

export const btZigzag: Algorithm = {
  id: 'bt-zigzag',
  title: 'Zigzag level order',
  blurb: 'Plain BFS, but every odd level is written right to left. The queue never changes direction; only the row is reversed before it is saved.',
  legend: { active: 'popped now', compare: 'in the queue', done: 'written' },
  inputs: [TREE('1 2 3 4 5 6 7 null null 8 9')],
  random: () => ({ tree: randomLevel(9) }),
  code: {
    pseudo: `
queue ← [root]; leftToRight ← true
while queue not empty
  row ← pop the whole level (as in BFS)   // @collect
  if not leftToRight: reverse(row)        // @flip
  save row; leftToRight ← not leftToRight // @save`,
    cpp: `
vector<vector<int>> zigzag(Node* root) {
    vector<vector<int>> res; queue<Node*> q; q.push(root); bool ltr = true;
    while (!q.empty()) {
        int size = q.size(); vector<int> row;
        for (int k = 0; k < size; k++) {
            Node* x = q.front(); q.pop(); row.push_back(x->val);   // @collect
            if (x->left) q.push(x->left);
            if (x->right) q.push(x->right);
        }
        if (!ltr) reverse(row.begin(), row.end());                 // @flip
        res.push_back(row); ltr = !ltr;                            // @save
    }
    return res;
}`,
    java: `
List<List<Integer>> zigzag(TreeNode root) {
    List<List<Integer>> res = new ArrayList<>(); Deque<TreeNode> q = new ArrayDeque<>(); q.add(root);
    boolean ltr = true;
    while (!q.isEmpty()) {
        int size = q.size(); List<Integer> row = new ArrayList<>();
        for (int k = 0; k < size; k++) {
            TreeNode x = q.poll(); row.add(x.val);              // @collect
            if (x.left != null) q.add(x.left);
            if (x.right != null) q.add(x.right);
        }
        if (!ltr) Collections.reverse(row);                     // @flip
        res.add(row); ltr = !ltr;                               // @save
    }
    return res;
}`,
    python: `
def zigzag(root):
    res, q, ltr = [], deque([root]), True
    while q:
        row = []
        for _ in range(len(q)):
            x = q.popleft(); row.append(x.val)   # @collect
            if x.left: q.append(x.left)
            if x.right: q.append(x.right)
        if not ltr: row.reverse()                # @flip
        res.append(row); ltr = not ltr           # @save
    return res`,
    js: `
function zigzag(root) {
    const res = []; let q = [root], ltr = true;
    while (q.length) {
        const row = [], next = [];
        for (const x of q) {
            row.push(x.val);                         // @collect
            if (x.left) next.push(x.left);
            if (x.right) next.push(x.right);
        }
        if (!ltr) row.reverse();                     // @flip
        res.push(row); ltr = !ltr; q = next;         // @save
    }
    return res;
}`,
    c: `
void zigzag(struct Node* root) {
    struct Node* q[1024]; int head = 0, tail = 0, ltr = 1, row[1024];
    q[tail++] = root;
    while (head < tail) {
        int size = tail - head;
        for (int k = 0; k < size; k++) {
            struct Node* x = q[head++]; row[k] = x->val;     // @collect
            if (x->left) q[tail++] = x->left;
            if (x->right) q[tail++] = x->right;
        }
        for (int k = 0; k < size; k++)                       // @flip
            printf("%d ", ltr ? row[k] : row[size - 1 - k]);
        printf("\\n"); ltr = !ltr;                           // @save
    }
}`,
  },
  run: ({ tree }) =>
    trace((t) => {
      const T = levelTree(t, tree, { max: 14 })
      let q: string[] = [T.root!]
      const done: string[] = []
      let ltr = true
      let level = 0
      const R = t.array('row', [], { label: 'row' })
      while (q.length) {
        const next: string[] = []
        R.cells = []
        for (const x of q) {
          R.clear().push(T.v(x) as number)
          R.role(R.length - 1, 'new')
          T.clear()
          for (const d of done) T.role(d, 'done')
          for (const y of q) T.role(y, 'compare')
          T.role(x, 'active')
          done.push(x)
          t.step('collect', `Level ${level}: pop ${T.v(x)} in queue order (always left to right).`, { level, leftToRight: ltr })
          for (const c of [T.left(x), T.right(x)]) if (c) next.push(c)
        }
        const before = R.values().join(' ')
        if (!ltr) {
          const vals = R.values().reverse()
          R.clear()
          R.cells = []
          for (const v of vals) R.push(v)
          for (let k = 0; k < R.length; k++) R.role(k, 'swap')
          t.step('flip', `Odd level: reverse the row. ${before} becomes ${R.values().join(' ')}.`, { level, leftToRight: ltr })
        }
        R.clear()
        for (let k = 0; k < R.length; k++) R.role(k, 'done')
        T.clear()
        for (const d of done) T.role(d, 'done')
        t.step('save', `Save level ${level}: ${R.values().join(' ')}. Flip the direction for the next level.`, { level, leftToRight: !ltr })
        ltr = !ltr
        q = next
        level++
      }
    }),
}

export const algorithms1: Algorithm[] = [btBuild, btDfs, btIterInorder, btBfs, btZigzag]
