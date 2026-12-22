import type { TTree } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { bstOf, insertQuiet, KEYS, keysOf, keysText, randomKeys, traced } from './shared'

/* Binary search trees — animations, part 2: k-th smallest, ranges, LCA, building, rotations, AVL, red-black, ordered sets. */

const NUM = (name: string, label: string, def: number) => ({ name, label, type: 'number' as const, default: String(def) })

function pathEdges(T: TTree, path: string[]) {
  for (let k = 1; k < path.length; k++) T.edgeRole(path[k - 1], path[k], 'active')
}

/* ───────────── 1. k-th smallest ───────────── */

export const bstKth: Algorithm = {
  id: 'bst-kth',
  title: 'k-th smallest: count during an inorder walk',
  blurb: 'Inorder visits keys in increasing order, so the k-th node it visits is the k-th smallest. An explicit stack lets the walk stop the moment the count reaches k.',
  legend: { active: 'popped now', found: 'counted' },
  inputs: [KEYS('50 30 70 20 40 60 80 35 45'), NUM('k', 'k', 4)],
  random: () => {
    const ks = randomKeys(9)
    return { keys: keysText(ks), k: String(rint(1, ks.length)) }
  },
  code: {
    pseudo: `
function kthSmallest(root, k)
  stack ← empty; cur ← root
  loop
    while cur ≠ null: push cur; cur ← cur.left     // @push
    cur ← pop()                                   // @pop
    k ← k − 1
    if k = 0: return cur.key                      // @found
    cur ← cur.right                               // @right`,
    cpp: `
int kthSmallest(Node* root, int k) {
    stack<Node*> st;
    Node* cur = root;
    while (true) {
        while (cur) { st.push(cur); cur = cur->left; }   // @push
        cur = st.top(); st.pop();                        // @pop
        if (--k == 0) return cur->key;                   // @found
        cur = cur->right;                                // @right
    }
}`,
    java: `
int kthSmallest(TreeNode root, int k) {
    Deque<TreeNode> st = new ArrayDeque<>();
    TreeNode cur = root;
    while (true) {
        while (cur != null) { st.push(cur); cur = cur.left; }   // @push
        cur = st.pop();                                         // @pop
        if (--k == 0) return cur.key;                           // @found
        cur = cur.right;                                        // @right
    }
}`,
    python: `
def kth_smallest(root, k):
    st, cur = [], root
    while True:
        while cur:
            st.append(cur); cur = cur.left   # @push
        cur = st.pop()                       # @pop
        k -= 1
        if k == 0: return cur.key            # @found
        cur = cur.right                      # @right`,
    js: `
function kthSmallest(root, k) {
    const st = [];
    let cur = root;
    while (true) {
        while (cur) { st.push(cur); cur = cur.left; }   // @push
        cur = st.pop();                                 // @pop
        if (--k === 0) return cur.key;                  // @found
        cur = cur.right;                                // @right
    }
}`,
    c: `
int kthSmallest(struct Node* root, int k) {
    struct Node* st[1000]; int top = 0;      /* height ≤ 1000 */
    struct Node* cur = root;
    while (1) {
        while (cur) { st[top++] = cur; cur = cur->left; }   // @push
        cur = st[--top];                                    // @pop
        if (--k == 0) return cur->key;                      // @found
        cur = cur->right;                                   // @right
    }
}`,
  },
  run: ({ keys, k }) =>
    traced((t) => {
      const ks = keysOf(keys)
      const K = Number(k)
      if (!Number.isInteger(K) || K < 1 || K > ks.length) throw new Error(`k must be between 1 and ${ks.length}.`)
      const T = bstOf(t, ks)
      const S = t.stack('st', 'stack')
      const st: string[] = []
      const counted: string[] = []
      let cur: string | null = T.root
      let left = K
      const paint = (x?: string | null) => {
        T.clear()
        for (const c of counted) T.role(c, 'found')
        if (x) T.role(x, 'active')
        T.ptr('cur', x ?? null)
      }
      for (;;) {
        const pushed: number[] = []
        while (cur) {
          st.push(cur)
          S.push(T.v(cur) as number)
          pushed.push(T.v(cur) as number)
          cur = T.left(cur)
        }
        if (pushed.length) {
          paint(null)
          t.step('push', `Go left as far as possible, pushing ${pushed.join(', ')}. The smallest key not yet counted is now on top.`, { k: left })
        }
        cur = st.pop()!
        S.pop()
        left--
        counted.push(cur)
        paint(cur)
        if (left === 0) {
          t.step('found', `Pop ${T.v(cur)}: that is number ${K}. The ${K}${K === 1 ? 'st' : K === 2 ? 'nd' : K === 3 ? 'rd' : 'th'} smallest key is ${T.v(cur)}; the walk stops without touching the rest. O(h + k).`, { k: left, answer: T.v(cur) as number })
          return
        }
        t.step('pop', `Pop ${T.v(cur)}: number ${K - left} in sorted order. ${left} to go.`, { k: left })
        cur = T.right(cur)
        if (cur) {
          paint(cur)
          t.step('right', `Next come the keys right of ${T.v(T.parent(cur))}: start at ${T.v(cur)}.`, { k: left })
        }
      }
    }),
}

/* ───────────── 2. Range sum with pruning ───────────── */

export const bstRange: Algorithm = {
  id: 'bst-range',
  title: 'Range sum: skip whole subtrees that cannot help',
  blurb: 'Add every key in [lo, hi]. A node below lo means its left subtree is too small as well, so only go right. Above hi: only go left. Inside: count it and go both ways.',
  legend: { active: 'visited', found: 'in range, added', dim: 'never visited' },
  inputs: [KEYS('50 30 70 20 40 60 80 10 25 35 45 55 65 75 85'), NUM('lo', 'lo', 33), NUM('hi', 'hi', 58)],
  random: () => {
    const a = rint(10, 50)
    return { keys: keysText(randomKeys(12)), lo: String(a), hi: String(a + rint(10, 35)) }
  },
  code: {
    pseudo: `
function rangeSum(node, lo, hi)
  if node = null: return 0
  if node.key < lo: return rangeSum(node.right, lo, hi)   // @skipl
  if node.key > hi: return rangeSum(node.left, lo, hi)    // @skipr
  return node.key + rangeSum(node.left, lo, hi)           // @add
                  + rangeSum(node.right, lo, hi)`,
    cpp: `
long long rangeSum(Node* node, int lo, int hi) {
    if (!node) return 0;
    if (node->key < lo) return rangeSum(node->right, lo, hi);   // @skipl
    if (node->key > hi) return rangeSum(node->left, lo, hi);    // @skipr
    return node->key + rangeSum(node->left, lo, hi)             // @add
                     + rangeSum(node->right, lo, hi);
}`,
    java: `
long rangeSum(TreeNode node, int lo, int hi) {
    if (node == null) return 0;
    if (node.key < lo) return rangeSum(node.right, lo, hi);     // @skipl
    if (node.key > hi) return rangeSum(node.left, lo, hi);      // @skipr
    return node.key + rangeSum(node.left, lo, hi)               // @add
                    + rangeSum(node.right, lo, hi);
}`,
    python: `
def range_sum(node, lo, hi):
    if node is None: return 0
    if node.key < lo: return range_sum(node.right, lo, hi)  # @skipl
    if node.key > hi: return range_sum(node.left, lo, hi)   # @skipr
    return (node.key + range_sum(node.left, lo, hi)         # @add
            + range_sum(node.right, lo, hi))`,
    js: `
function rangeSum(node, lo, hi) {
    if (!node) return 0;
    if (node.key < lo) return rangeSum(node.right, lo, hi);     // @skipl
    if (node.key > hi) return rangeSum(node.left, lo, hi);      // @skipr
    return node.key + rangeSum(node.left, lo, hi)               // @add
                    + rangeSum(node.right, lo, hi);
}`,
    c: `
long long rangeSum(struct Node* node, int lo, int hi) {
    if (!node) return 0;
    if (node->key < lo) return rangeSum(node->right, lo, hi);   // @skipl
    if (node->key > hi) return rangeSum(node->left, lo, hi);    // @skipr
    return node->key + rangeSum(node->left, lo, hi)             // @add
                     + rangeSum(node->right, lo, hi);
}`,
  },
  run: ({ keys, lo, hi }) =>
    traced((t) => {
      const ks = keysOf(keys)
      const L = Number(lo)
      const H = Number(hi)
      if (L > H) throw new Error('lo must not be larger than hi.')
      const T = bstOf(t, ks)
      const added: string[] = []
      const seen = new Set<string>()
      let sum = 0
      let visits = 0
      const paint = (cur?: string) => {
        T.clear()
        for (const a of added) T.role(a, 'found')
        if (cur) T.role(cur, 'active')
      }
      const go = (id: string | null) => {
        if (!id) return
        seen.add(id)
        visits++
        const v = T.v(id) as number
        if (v < L) {
          paint(id)
          t.step('skipl', `${v} < ${L}: ${v} and its whole left side are too small. Go right only.`, { sum })
          go(T.right(id))
          return
        }
        if (v > H) {
          paint(id)
          t.step('skipr', `${v} > ${H}: ${v} and its whole right side are too big. Go left only.`, { sum })
          go(T.left(id))
          return
        }
        sum += v
        added.push(id)
        paint(id)
        t.step('add', `${L} ≤ ${v} ≤ ${H}: add it (sum ${sum}), then look on both sides.`, { sum })
        go(T.left(id))
        go(T.right(id))
      }
      go(T.root)
      paint()
      for (const id of T.nodes.keys()) if (!seen.has(id)) T.role(id, 'dim')
      t.step('add', `Sum = ${sum}. Visited ${visits} of ${ks.length} nodes: the faded ones were skipped without a look.`, { sum })
    }),
}

/* ───────────── 3. LCA in a BST ───────────── */

export const bstLca: Algorithm = {
  id: 'bst-lca',
  title: 'LCA in a BST: walk down until p and q split',
  blurb: 'If both keys are smaller than the node, their common ancestor is on the left; both larger, on the right. The first node where they fall on different sides (or that equals one of them) is the LCA.',
  legend: { active: 'current', compare: 'p and q', found: 'LCA' },
  inputs: [KEYS('50 30 70 20 40 60 80 35 45 65 42 48'), NUM('p', 'p', 42), NUM('q', 'q', 48)],
  random: () => {
    const ks = randomKeys(10)
    const a = ks[rint(0, ks.length - 1)]
    let b = ks[rint(0, ks.length - 1)]
    if (a === b) b = ks[(ks.indexOf(a) + 1) % ks.length]
    return { keys: keysText(ks), p: String(a), q: String(b) }
  },
  code: {
    pseudo: `
function lca(node, p, q)
  while node ≠ null
    if p < node.key and q < node.key: node ← node.left    // @left
    else if p > node.key and q > node.key: node ← node.right // @right
    else return node                                      // @split`,
    cpp: `
Node* lca(Node* node, int p, int q) {
    while (node) {
        if (p < node->key && q < node->key) node = node->left;        // @left
        else if (p > node->key && q > node->key) node = node->right;  // @right
        else return node;                                             // @split
    }
    return nullptr;
}`,
    java: `
TreeNode lca(TreeNode node, int p, int q) {
    while (node != null) {
        if (p < node.key && q < node.key) node = node.left;           // @left
        else if (p > node.key && q > node.key) node = node.right;     // @right
        else return node;                                             // @split
    }
    return null;
}`,
    python: `
def lca(node, p, q):
    while node:
        if p < node.key and q < node.key: node = node.left     # @left
        elif p > node.key and q > node.key: node = node.right  # @right
        else: return node                                      # @split`,
    js: `
function lca(node, p, q) {
    while (node) {
        if (p < node.key && q < node.key) node = node.left;           // @left
        else if (p > node.key && q > node.key) node = node.right;     // @right
        else return node;                                             // @split
    }
    return null;
}`,
    c: `
struct Node* lca(struct Node* node, int p, int q) {
    while (node) {
        if (p < node->key && q < node->key) node = node->left;        // @left
        else if (p > node->key && q > node->key) node = node->right;  // @right
        else return node;                                             // @split
    }
    return NULL;
}`,
  },
  run: ({ keys, p, q }) =>
    traced((t) => {
      const ks = keysOf(keys)
      const P = Number(p)
      const Q = Number(q)
      if (!ks.includes(P) || !ks.includes(Q)) throw new Error('p and q must both be keys in the tree.')
      const T = bstOf(t, ks)
      const ids = [...T.nodes.keys()]
      const pid = ids.find((x) => T.v(x) === P)!
      const qid = ids.find((x) => T.v(x) === Q)!
      let cur: string | null = T.root
      const path: string[] = []
      while (cur) {
        path.push(cur)
        const v = T.v(cur) as number
        T.clear().role(pid, 'compare').role(qid, 'compare')
        pathEdges(T, path)
        if (P < v && Q < v) {
          T.role(cur, 'active')
          t.step('left', `${P} and ${Q} are both < ${v}: both live in the left subtree, so their meeting point does too.`, { node: v })
          cur = T.left(cur)
        } else if (P > v && Q > v) {
          T.role(cur, 'active')
          t.step('right', `${P} and ${Q} are both > ${v}: both are on the right. Go right.`, { node: v })
          cur = T.right(cur)
        } else {
          T.role(cur, 'found')
          t.step('split', v === P || v === Q ? `${v} is one of the two keys, and the other is below it: ${v} is the LCA.` : `${Math.min(P, Q)} < ${v} < ${Math.max(P, Q)}: they split here, one left and one right. ${v} is the LCA. O(h), no recursion needed.`, { node: v })
          return
        }
      }
    }),
}

/* ───────────── 4. Balanced BST from a sorted array ───────────── */

export const bstFromSorted: Algorithm = {
  id: 'bst-from-sorted',
  title: 'Sorted array → balanced BST: the middle is the root',
  blurb: 'Pick the middle element as the root, so half the keys go left and half go right. Build each half the same way. The result has height ⌈log₂(n + 1)⌉.',
  legend: { active: 'chosen as root', new: 'just built' },
  inputs: [{ name: 'arr', label: 'Sorted keys', type: 'array' as const, default: '1 2 3 4 5 6 7 8 9 10', maxLen: 15 }],
  random: () => {
    const n = rint(6, 13)
    const s = new Set<number>()
    while (s.size < n) s.add(rint(1, 99))
    return { arr: [...s].sort((a, b) => a - b).join(' ') }
  },
  code: {
    pseudo: `
function build(a, lo, hi)
  if lo > hi: return null
  mid ← (lo + hi) / 2 (rounded down)       // @mid
  node ← new Node(a[mid])
  node.left ← build(a, lo, mid − 1)        // @left
  node.right ← build(a, mid + 1, hi)       // @right
  return node`,
    cpp: `
Node* build(const vector<int>& a, int lo, int hi) {
    if (lo > hi) return nullptr;
    int mid = lo + (hi - lo) / 2;                 // @mid
    Node* node = new Node(a[mid]);
    node->left = build(a, lo, mid - 1);           // @left
    node->right = build(a, mid + 1, hi);          // @right
    return node;
}`,
    java: `
TreeNode build(int[] a, int lo, int hi) {
    if (lo > hi) return null;
    int mid = lo + (hi - lo) / 2;                 // @mid
    TreeNode node = new TreeNode(a[mid]);
    node.left = build(a, lo, mid - 1);            // @left
    node.right = build(a, mid + 1, hi);           // @right
    return node;
}`,
    python: `
def build(a, lo, hi):
    if lo > hi: return None
    mid = (lo + hi) // 2                 # @mid
    node = Node(a[mid])
    node.left = build(a, lo, mid - 1)    # @left
    node.right = build(a, mid + 1, hi)   # @right
    return node`,
    js: `
function build(a, lo, hi) {
    if (lo > hi) return null;
    const mid = (lo + hi) >> 1;                   // @mid
    const node = new Node(a[mid]);
    node.left = build(a, lo, mid - 1);            // @left
    node.right = build(a, mid + 1, hi);           // @right
    return node;
}`,
    c: `
struct Node* build(int* a, int lo, int hi) {
    if (lo > hi) return NULL;
    int mid = lo + (hi - lo) / 2;                 // @mid
    struct Node* node = newNode(a[mid]);
    node->left = build(a, lo, mid - 1);           // @left
    node->right = build(a, mid + 1, hi);          // @right
    return node;
}`,
  },
  run: ({ arr }) =>
    traced((t) => {
      const a = keysOf(arr, 15)
      for (let i = 1; i < a.length; i++) if (a[i] <= a[i - 1]) throw new Error('The keys must be sorted and distinct.')
      const A = t.array('a', a, { label: 'sorted keys' })
      const T = t.tree('T', { binary: true, label: 'balanced BST' })
      const build = (lo: number, hi: number, attach: (id: string) => void, side: string): void => {
        if (lo > hi) return
        const mid = (lo + hi) >> 1
        const id = T.node(a[mid])
        attach(id)
        A.clear().range([{ from: lo, to: hi, role: 'window', label: `${lo}..${hi}` }])
        A.role(mid, 'active').ptr('mid', mid)
        T.clear().role(id, 'new')
        t.step('mid', `Range ${lo}..${hi}${side}: the middle is position ${mid}, key ${a[mid]}. It becomes the root here, with ${mid - lo} key${mid - lo === 1 ? '' : 's'} for its left and ${hi - mid} for its right.`, { lo, hi, mid })
        if (lo <= mid - 1) {
          T.clear().role(id, 'active')
          A.clear().range([{ from: lo, to: mid - 1, role: 'window' }])
          t.step('left', `Build ${a[mid]}'s left subtree from ${lo}..${mid - 1}.`, { lo, hi: mid - 1 })
        }
        build(lo, mid - 1, (c) => T.setChild(id, 0, c), ` (left of ${a[mid]})`)
        if (mid + 1 <= hi) {
          T.clear().role(id, 'active')
          A.clear().range([{ from: mid + 1, to: hi, role: 'window' }])
          t.step('right', `Build ${a[mid]}'s right subtree from ${mid + 1}..${hi}.`, { lo: mid + 1, hi })
        }
        build(mid + 1, hi, (c) => T.setChild(id, 1, c), ` (right of ${a[mid]})`)
      }
      build(0, a.length - 1, (id) => T.setRoot(id), '')
      T.clear()
      A.clear()
      t.step('mid', `Done: ${a.length} keys, height ${Math.ceil(Math.log2(a.length + 1))}. Each key was placed once: O(n).`)
    }),
}

/* ───────────── 5. BST from its preorder ───────────── */

export const bstFromPreorder: Algorithm = {
  id: 'bst-from-preorder',
  title: 'Rebuild a BST from its preorder with bounds',
  blurb: 'Preorder lists a root before its subtrees. Read the keys in order; each call takes the next key only if it fits the (low, high) window its position allows. One pass, O(n).',
  legend: { active: 'next key', new: 'just placed', dim: 'does not fit here' },
  inputs: [{ name: 'pre', label: 'Preorder of a BST', type: 'array' as const, default: '8 5 1 7 10 12', maxLen: 15 }],
  random: () => {
    const ks = randomKeys(8)
    const T: { v: number; l: number; r: number }[] = []
    // preorder of the BST of ks
    const ins = (k: number) => {
      T.push({ v: k, l: -1, r: -1 })
      if (T.length === 1) return
      let c = 0
      for (;;) {
        const side = k < T[c].v ? 'l' : 'r'
        if (T[c][side] < 0) {
          T[c][side] = T.length - 1
          return
        }
        c = T[c][side]
      }
    }
    ks.forEach(ins)
    const out: number[] = []
    const pre = (i: number) => {
      if (i < 0) return
      out.push(T[i].v)
      pre(T[i].l)
      pre(T[i].r)
    }
    pre(0)
    return { pre: out.join(' ') }
  },
  code: {
    pseudo: `
i ← 0
function build(low, high)
  if i = n or not (low < pre[i] < high): return null    // @nil
  node ← new Node(pre[i]); i ← i + 1                     // @take
  node.left ← build(low, node.key)
  node.right ← build(node.key, high)
  return node
// build(−∞, +∞)`,
    cpp: `
int i = 0;
Node* build(const vector<int>& pre, long long low, long long high) {
    if (i == (int)pre.size() || pre[i] <= low || pre[i] >= high) return nullptr;  // @nil
    Node* node = new Node(pre[i++]);                                             // @take
    node->left = build(pre, low, node->key);
    node->right = build(pre, node->key, high);
    return node;
}`,
    java: `
int i = 0;
TreeNode build(int[] pre, long low, long high) {
    if (i == pre.length || pre[i] <= low || pre[i] >= high) return null;   // @nil
    TreeNode node = new TreeNode(pre[i++]);                               // @take
    node.left = build(pre, low, node.key);
    node.right = build(pre, node.key, high);
    return node;
}`,
    python: `
def bst_from_preorder(pre):
    i = 0
    def build(low, high):
        nonlocal i
        if i == len(pre) or not (low < pre[i] < high): return None   # @nil
        node = Node(pre[i]); i += 1                                  # @take
        node.left = build(low, node.key)
        node.right = build(node.key, high)
        return node
    return build(float('-inf'), float('inf'))`,
    js: `
function bstFromPreorder(pre) {
    let i = 0;
    const build = (low, high) => {
        if (i === pre.length || pre[i] <= low || pre[i] >= high) return null;  // @nil
        const node = new Node(pre[i++]);                                      // @take
        node.left = build(low, node.key);
        node.right = build(node.key, high);
        return node;
    };
    return build(-Infinity, Infinity);
}`,
    c: `
int i = 0;
struct Node* build(int* pre, int n, long long low, long long high) {
    if (i == n || pre[i] <= low || pre[i] >= high) return NULL;   // @nil
    struct Node* node = newNode(pre[i++]);                        // @take
    node->left = build(pre, n, low, node->key);
    node->right = build(pre, n, node->key, high);
    return node;
}`,
  },
  run: ({ pre }) =>
    traced((t) => {
      const a = keysOf(pre, 15)
      const A = t.array('pre', a, { label: 'preorder' })
      const T = t.tree('T', { binary: true, label: 'BST' })
      const fmt = (b: number) => (b === -Infinity ? '−∞' : b === Infinity ? '+∞' : String(b))
      let i = 0
      const build = (low: number, high: number, attach: (id: string) => void, where: string): void => {
        if (i === a.length) return
        A.clear()
        for (let k = 0; k < i; k++) A.role(k, 'done')
        A.role(i, 'active').ptr('i', i)
        if (!(low < a[i] && a[i] < high)) {
          T.clear()
          t.step('nil', `${where}: needs a key in (${fmt(low)}, ${fmt(high)}). The next key ${a[i]} does not fit, so this spot stays empty and ${a[i]} waits for a later spot.`, { low: fmt(low), high: fmt(high) })
          return
        }
        const id = T.node(a[i])
        attach(id)
        i++
        T.clear().role(id, 'new')
        t.step('take', `${where}: ${a[i - 1]} fits (${fmt(low)}, ${fmt(high)}). Place it, then fill its left with keys in (${fmt(low)}, ${a[i - 1]}) and its right with keys in (${a[i - 1]}, ${fmt(high)}).`, { low: fmt(low), high: fmt(high) })
        const v = a[i - 1]
        build(low, v, (c) => T.setChild(id, 0, c), `Left of ${v}`)
        build(v, high, (c) => T.setChild(id, 1, c), `Right of ${v}`)
      }
      build(-Infinity, Infinity, (id) => T.setRoot(id), 'The root')
      T.clear()
      A.clear()
      if (i < a.length) throw new Error('That is not the preorder of a BST: some key never found a place.')
      t.step('take', 'Every key was read once: O(n). Sorting the keys would give the inorder, and preorder + inorder rebuilds any tree, but the bounds trick skips the sort.')
    }),
}

/* ───────────── 6. A rotation ───────────── */

/** Rotate at y; returns the node that takes y's place. */
export function rotate(T: TTree, y: string, dir: 'left' | 'right'): string {
  const par = T.parent(y)
  const side = par ? (T.left(par) === y ? 0 : 1) : -1
  let x: string
  if (dir === 'right') {
    x = T.left(y)!
    const mid = T.right(x)
    T.setChild(y, 0, mid)
    T.setChild(x, 1, y)
  } else {
    x = T.right(y)!
    const mid = T.left(x)
    T.setChild(y, 1, mid)
    T.setChild(x, 0, y)
  }
  if (par) T.setChild(par, side, x)
  else T.setRoot(x)
  return x
}

export const bstRotate: Algorithm = {
  id: 'bst-rotate',
  title: 'A rotation: change the shape, keep the order',
  blurb: 'A right rotation at y lifts its left child x into y’s place; y becomes x’s right child, and x’s old right subtree (keys between x and y) moves across to become y’s left. Inorder does not change.',
  legend: { active: 'y (rotated at)', compare: 'x (moves up)', found: 'the subtree that changes parent' },
  inputs: [KEYS('50 30 70 20 40 10 25'), NUM('at', 'Rotate at', 50)],
  random: () => {
    const ks = randomKeys(8)
    return { keys: keysText(ks), at: String(ks[0]) }
  },
  code: {
    pseudo: `
function rotateRight(y)
  x ← y.left                       // @before
  y.left ← x.right                 // @turn
  x.right ← y                      // @turn
  return x      // x takes y's place under y's old parent   // @after`,
    cpp: `
Node* rotateRight(Node* y) {
    Node* x = y->left;                    // @before
    y->left = x->right;                   // @turn
    x->right = y;                         // @turn
    return x;                             // @after
}`,
    java: `
TreeNode rotateRight(TreeNode y) {
    TreeNode x = y.left;                  // @before
    y.left = x.right;                     // @turn
    x.right = y;                          // @turn
    return x;                             // @after
}`,
    python: `
def rotate_right(y):
    x = y.left           # @before
    y.left = x.right     # @turn
    x.right = y          # @turn
    return x             # @after`,
    js: `
function rotateRight(y) {
    const x = y.left;                     // @before
    y.left = x.right;                     // @turn
    x.right = y;                          // @turn
    return x;                             // @after
}`,
    c: `
struct Node* rotateRight(struct Node* y) {
    struct Node* x = y->left;             // @before
    y->left = x->right;                   // @turn
    x->right = y;                         // @turn
    return x;                             // @after
}`,
  },
  run: ({ keys, at }) =>
    traced((t) => {
      const ks = keysOf(keys)
      const T = bstOf(t, ks)
      const y = [...T.nodes.keys()].find((id) => T.v(id) === Number(at))
      if (!y) throw new Error('Rotate at a key that is in the tree.')
      const dir: 'left' | 'right' = T.left(y) ? 'right' : 'left'
      const x = dir === 'right' ? T.left(y) : T.right(y)
      if (!x) throw new Error('That node has no child to rotate with.')
      const mid = dir === 'right' ? T.right(x) : T.left(x)
      const order = () => {
        const out: number[] = []
        const go = (id: string | null) => {
          if (!id) return
          go(T.left(id))
          out.push(T.v(id) as number)
          go(T.right(id))
        }
        go(T.root)
        return out.join(' ')
      }
      const before = order()
      T.clear().role(y, 'active')
      T.ptr('y', y)
      t.step('before', `Rotate ${dir} at y = ${T.v(y)}. Note the inorder now: ${before}. A rotation must keep it.`, { inorder: before })
      T.role(x, 'compare')
      if (mid) T.role(mid, 'found')
      T.ptr('x', x)
      t.step('before', `Its ${dir === 'right' ? 'left' : 'right'} child x = ${T.v(x)} will move up.${mid ? ` ${T.v(mid)}'s subtree lies between x and y in sorted order.` : ''}`, { inorder: before })
      rotate(T, y, dir)
      T.clear().role(y, 'active').role(x, 'compare')
      if (mid) T.role(mid, 'found')
      t.step('turn', `x = ${T.v(x)} takes y's place; y = ${T.v(y)} becomes its ${dir} child.${mid ? ` The middle subtree (${T.v(mid)}) moves across to y: still between x and y.` : ''}`, { inorder: order() })
      T.clear()
      t.step('after', `Inorder before: ${before}. After: ${order()}. Same order, different shape, and only three links changed: O(1). Balanced trees use exactly this move.`, { inorder: order() })
    }),
}

/* ───────────── 7. AVL insert ───────────── */

export const bstAvl: Algorithm = {
  id: 'bst-avl',
  title: 'AVL insert: rotate when a node leans by 2',
  blurb: 'Insert as in a plain BST, then walk back up updating heights. If a node’s two sides differ by 2, one rotation (straight line) or two (zigzag) bring it back. Every node then has balance −1, 0 or +1.',
  legend: { active: 'unbalanced node', new: 'just inserted', compare: 'rotated with' },
  inputs: [KEYS('10 20 30 40 50 25', 12)],
  random: () => {
    const n = rint(6, 10)
    const s = new Set<number>()
    while (s.size < n) s.add(rint(1, 99))
    return { keys: [...s].join(' ') }
  },
  code: {
    pseudo: `
function insert(node, key)
  if node = null: return new Node(key)                    // @insert
  if key < node.key: node.left ← insert(node.left, key)
  else node.right ← insert(node.right, key)
  update node.height; b ← height(left) − height(right)    // @height
  if b > 1 and key < node.left.key: return rotateRight(node)       // @ll
  if b < −1 and key > node.right.key: return rotateLeft(node)      // @rr
  if b > 1: node.left ← rotateLeft(node.left); return rotateRight(node)    // @lr
  if b < −1: node.right ← rotateRight(node.right); return rotateLeft(node) // @rl
  return node                                             // @ok`,
    cpp: `
Node* insert(Node* node, int key) {
    if (!node) return new Node(key);                                   // @insert
    if (key < node->key) node->left = insert(node->left, key);
    else node->right = insert(node->right, key);
    update(node); int b = h(node->left) - h(node->right);              // @height
    if (b > 1 && key < node->left->key) return rotateRight(node);      // @ll
    if (b < -1 && key > node->right->key) return rotateLeft(node);     // @rr
    if (b > 1) { node->left = rotateLeft(node->left); return rotateRight(node); }    // @lr
    if (b < -1) { node->right = rotateRight(node->right); return rotateLeft(node); } // @rl
    return node;                                                       // @ok
}`,
    java: `
TreeNode insert(TreeNode node, int key) {
    if (node == null) return new TreeNode(key);                        // @insert
    if (key < node.key) node.left = insert(node.left, key);
    else node.right = insert(node.right, key);
    update(node); int b = h(node.left) - h(node.right);                // @height
    if (b > 1 && key < node.left.key) return rotateRight(node);        // @ll
    if (b < -1 && key > node.right.key) return rotateLeft(node);       // @rr
    if (b > 1) { node.left = rotateLeft(node.left); return rotateRight(node); }      // @lr
    if (b < -1) { node.right = rotateRight(node.right); return rotateLeft(node); }   // @rl
    return node;                                                       // @ok
}`,
    python: `
def insert(node, key):
    if node is None: return Node(key)                       # @insert
    if key < node.key: node.left = insert(node.left, key)
    else: node.right = insert(node.right, key)
    update(node); b = h(node.left) - h(node.right)          # @height
    if b > 1 and key < node.left.key: return rotate_right(node)     # @ll
    if b < -1 and key > node.right.key: return rotate_left(node)    # @rr
    if b > 1:
        node.left = rotate_left(node.left); return rotate_right(node)    # @lr
    if b < -1:
        node.right = rotate_right(node.right); return rotate_left(node)  # @rl
    return node                                             # @ok`,
    js: `
function insert(node, key) {
    if (!node) return new Node(key);                                   // @insert
    if (key < node.key) node.left = insert(node.left, key);
    else node.right = insert(node.right, key);
    update(node); const b = h(node.left) - h(node.right);              // @height
    if (b > 1 && key < node.left.key) return rotateRight(node);        // @ll
    if (b < -1 && key > node.right.key) return rotateLeft(node);       // @rr
    if (b > 1) { node.left = rotateLeft(node.left); return rotateRight(node); }      // @lr
    if (b < -1) { node.right = rotateRight(node.right); return rotateLeft(node); }   // @rl
    return node;                                                       // @ok
}`,
    c: `
struct Node* insert(struct Node* node, int key) {
    if (!node) return newNode(key);                                    // @insert
    if (key < node->key) node->left = insert(node->left, key);
    else node->right = insert(node->right, key);
    update(node); int b = h(node->left) - h(node->right);              // @height
    if (b > 1 && key < node->left->key) return rotateRight(node);      // @ll
    if (b < -1 && key > node->right->key) return rotateLeft(node);     // @rr
    if (b > 1) { node->left = rotateLeft(node->left); return rotateRight(node); }    // @lr
    if (b < -1) { node->right = rotateRight(node->right); return rotateLeft(node); } // @rl
    return node;                                                       // @ok
}`,
  },
  run: ({ keys }) =>
    traced((t) => {
      const ks = keysOf(keys, 12)
      const T = t.tree('T', { binary: true, label: 'AVL tree' })
      const H = new Map<string, number>()
      const h = (id: string | null) => (id ? (H.get(id) ?? 0) : 0)
      const upd = (id: string) => {
        H.set(id, 1 + Math.max(h(T.left(id)), h(T.right(id))))
        T.note(id, `h${H.get(id)}`)
      }
      for (const key of ks) {
        // insert, remembering the path
        const id = T.node(key)
        H.set(id, 1)
        T.note(id, 'h1')
        const path: string[] = []
        if (!T.root) T.setRoot(id)
        else {
          let cur: string = T.root
          for (;;) {
            path.push(cur)
            const side = key < (T.v(cur) as number) ? 0 : 1
            const nx = side ? T.right(cur) : T.left(cur)
            if (!nx) {
              T.setChild(cur, side, id)
              break
            }
            cur = nx
          }
        }
        T.clear().role(id, 'new')
        t.step('insert', `Insert ${key} as in a plain BST${path.length ? `, under ${T.v(path[path.length - 1])}` : ' (the root)'}. Now walk back up and fix heights.`, { key })
        // walk back up
        for (let k = path.length - 1; k >= 0; k--) {
          const node = path[k]
          upd(node)
          const b = h(T.left(node)) - h(T.right(node))
          if (Math.abs(b) <= 1) continue
          T.clear().role(node, 'active')
          t.step('height', `${T.v(node)} leans ${b > 0 ? 'left' : 'right'}: heights ${h(T.left(node))} and ${h(T.right(node))} differ by 2. Rebalance here.`, { key, balance: b })
          if (b > 1) {
            const c = T.left(node)!
            if (key < (T.v(c) as number)) {
              T.clear().role(node, 'active').role(c, 'compare')
              const top = rotate(T, node, 'right')
              upd(node)
              upd(top)
              t.step('ll', `${key} went left, then left (a straight line). One right rotation at ${T.v(node)} lifts ${T.v(top)}.`, { key })
            } else {
              const g = T.right(c)!
              T.clear().role(node, 'active').role(g, 'compare')
              rotate(T, c, 'left')
              upd(c)
              upd(g)
              const top = rotate(T, node, 'right')
              upd(node)
              upd(top)
              t.step('lr', `${key} went left, then right (a zigzag). Rotate left at ${T.v(c)}, then right at ${T.v(node)}: ${T.v(top)} ends on top.`, { key })
            }
          } else {
            const c = T.right(node)!
            if (key > (T.v(c) as number)) {
              T.clear().role(node, 'active').role(c, 'compare')
              const top = rotate(T, node, 'left')
              upd(node)
              upd(top)
              t.step('rr', `${key} went right, then right (a straight line). One left rotation at ${T.v(node)} lifts ${T.v(top)}.`, { key })
            } else {
              const g = T.left(c)!
              T.clear().role(node, 'active').role(g, 'compare')
              rotate(T, c, 'right')
              upd(c)
              upd(g)
              const top = rotate(T, node, 'left')
              upd(node)
              upd(top)
              t.step('rl', `${key} went right, then left (a zigzag). Rotate right at ${T.v(c)}, then left at ${T.v(node)}: ${T.v(top)} ends on top.`, { key })
            }
          }
          // heights above are fixed by the remaining loop
          for (let j = k - 1; j >= 0; j--) upd(path[j])
          break
        }
        T.clear()
        t.step('ok', `After ${key}: every node's two sides differ by at most 1. Height ${h(T.root)} for ${[...T.nodes.keys()].length} keys.`, { key })
      }
    }),
}

/* ───────────── 8. Red-black insert ───────────── */

export const bstRedBlack: Algorithm = {
  id: 'bst-rb',
  title: 'Red-black insert: recolour, or rotate',
  blurb: 'A new key comes in red. If its parent is also red, look at the uncle. A red uncle: recolour and move the problem up. A black uncle: one or two rotations finish it. The root is always black.',
  legend: { active: 'new or problem node', compare: 'uncle', found: 'fixed' },
  inputs: [KEYS('10 20 30 15 25 5 1', 12)],
  random: () => {
    const n = rint(6, 10)
    const s = new Set<number>()
    while (s.size < n) s.add(rint(1, 99))
    return { keys: [...s].join(' ') }
  },
  code: {
    pseudo: `
insert z as in a BST, colour it red                       // @insert
while z.parent is red
  u ← z's uncle
  if u is red: recolour parent, uncle black, grandparent red; z ← grandparent   // @recolour
  else
    if z is an inner grandchild: rotate at parent; z ← old parent              // @zigzag
    recolour parent black, grandparent red; rotate at grandparent              // @line
colour root black                                          // @root`,
    cpp: `
void fixInsert(Node* z) {                               // z is new and red  // @insert
    while (z->parent && z->parent->red) {
        Node *p = z->parent, *g = p->parent;
        Node* u = (p == g->left) ? g->right : g->left;
        if (u && u->red) {                              // @recolour
            p->red = u->red = false; g->red = true; z = g;
        } else {
            if (p == g->left && z == p->right) { rotateLeft(p); z = p; p = z->parent; }   // @zigzag
            if (p == g->right && z == p->left) { rotateRight(p); z = p; p = z->parent; }
            p->red = false; g->red = true;              // @line
            if (z == p->left) rotateRight(g); else rotateLeft(g);
        }
    }
    root->red = false;                                  // @root
}`,
    java: `
void fixInsert(Node z) {                                // z is new and red  // @insert
    while (z.parent != null && z.parent.red) {
        Node p = z.parent, g = p.parent;
        Node u = (p == g.left) ? g.right : g.left;
        if (u != null && u.red) {                       // @recolour
            p.red = u.red = false; g.red = true; z = g;
        } else {
            if (p == g.left && z == p.right) { rotateLeft(p); z = p; p = z.parent; }   // @zigzag
            if (p == g.right && z == p.left) { rotateRight(p); z = p; p = z.parent; }
            p.red = false; g.red = true;                // @line
            if (z == p.left) rotateRight(g); else rotateLeft(g);
        }
    }
    root.red = false;                                   // @root
}`,
    python: `
def fix_insert(z):                                # z is new and red   # @insert
    while z.parent and z.parent.red:
        p, g = z.parent, z.parent.parent
        u = g.right if p is g.left else g.left
        if u and u.red:                           # @recolour
            p.red = u.red = False; g.red = True; z = g
        else:
            if p is g.left and z is p.right:      # @zigzag
                rotate_left(p); z, p = p, z
            elif p is g.right and z is p.left:
                rotate_right(p); z, p = p, z
            p.red, g.red = False, True            # @line
            if z is p.left: rotate_right(g)
            else: rotate_left(g)
    root.red = False                              # @root`,
    js: `
function fixInsert(z) {                                 // z is new and red  // @insert
    while (z.parent && z.parent.red) {
        let p = z.parent; const g = p.parent;
        const u = p === g.left ? g.right : g.left;
        if (u && u.red) {                               // @recolour
            p.red = u.red = false; g.red = true; z = g;
        } else {
            if (p === g.left && z === p.right) { rotateLeft(p); z = p; p = z.parent; }   // @zigzag
            if (p === g.right && z === p.left) { rotateRight(p); z = p; p = z.parent; }
            p.red = false; g.red = true;                // @line
            if (z === p.left) rotateRight(g); else rotateLeft(g);
        }
    }
    root.red = false;                                   // @root
}`,
    c: `
void fixInsert(struct Node* z) {                        /* z is new and red */  // @insert
    while (z->parent && z->parent->red) {
        struct Node *p = z->parent, *g = p->parent;
        struct Node* u = (p == g->left) ? g->right : g->left;
        if (u && u->red) {                              // @recolour
            p->red = u->red = 0; g->red = 1; z = g;
        } else {
            if (p == g->left && z == p->right) { rotateLeft(p); z = p; p = z->parent; }   // @zigzag
            if (p == g->right && z == p->left) { rotateRight(p); z = p; p = z->parent; }
            p->red = 0; g->red = 1;                     // @line
            if (z == p->left) rotateRight(g); else rotateLeft(g);
        }
    }
    root->red = 0;                                      // @root
}`,
  },
  run: ({ keys }) =>
    traced((t) => {
      const ks = keysOf(keys, 12)
      const T = t.tree('T', { binary: true, label: 'red-black tree (R = red, B = black)' })
      const red = new Map<string, boolean>()
      const paintColour = (id: string) => T.note(id, red.get(id) ? 'R' : 'B')
      const setRed = (id: string, r: boolean) => {
        red.set(id, r)
        paintColour(id)
      }
      const isRed = (id: string | null) => !!id && !!red.get(id)
      for (const key of ks) {
        const z0 = insertQuiet(T, key)
        setRed(z0, true)
        let z = z0
        T.clear().role(z, 'active')
        const par0 = T.parent(z)
        t.step('insert', `Insert ${key} as in a plain BST and colour it red: a red node never changes any path's black count.${par0 && !isRed(par0) ? ` Its parent ${T.v(par0)} is black, so nothing is broken.` : par0 ? ` But its parent ${T.v(par0)} is red too: two reds in a row.` : ''}`, { key })
        while (T.parent(z) && isRed(T.parent(z))) {
          let p = T.parent(z)!
          const g = T.parent(p)!
          const pLeft = T.left(g) === p
          const u = pLeft ? T.right(g) : T.left(g)
          T.clear().role(z, 'active')
          if (u) T.role(u, 'compare')
          if (isRed(u)) {
            setRed(p, false)
            setRed(u!, false)
            setRed(g, true)
            t.step('recolour', `${T.v(z)} and its parent ${T.v(p)} are both red. The uncle ${T.v(u!)} is red too: make the parent and uncle black and the grandparent ${T.v(g)} red. Black counts stay equal; the check moves up to ${T.v(g)}.`, { key })
            z = g
            continue
          }
          if (pLeft && T.right(p) === z) {
            rotate(T, p, 'left')
            T.clear().role(p, 'active')
            t.step('zigzag', `Black uncle, and ${T.v(z)} is an inner grandchild (a zigzag). Rotate left at ${T.v(p)} to make it a straight line.`, { key })
            z = p
            p = T.parent(z)!
          } else if (!pLeft && T.left(p) === z) {
            rotate(T, p, 'right')
            T.clear().role(p, 'active')
            t.step('zigzag', `Black uncle, and ${T.v(z)} is an inner grandchild (a zigzag). Rotate right at ${T.v(p)} to make it a straight line.`, { key })
            z = p
            p = T.parent(z)!
          }
          setRed(p, false)
          setRed(g, true)
          rotate(T, g, pLeft ? 'right' : 'left')
          T.clear().role(p, 'found')
          t.step('line', `Straight line with a black uncle: colour ${T.v(p)} black and ${T.v(g)} red, then rotate ${pLeft ? 'right' : 'left'} at ${T.v(g)}. No two reds touch now: done for this key.`, { key })
          break
        }
        if (isRed(T.root)) {
          setRed(T.root!, false)
          T.clear().role(T.root, 'found')
          t.step('root', `The root must be black: recolour ${T.v(T.root)}. That adds one black to every path, so they stay equal.`, { key })
        }
      }
      // black height
      let bh = 0
      for (let c: string | null = T.root; c; c = T.left(c)) if (!red.get(c)) bh++
      T.clear()
      t.step('root', `Every root-to-empty path has ${bh} black node${bh === 1 ? '' : 's'}, and no red node has a red child. So the longest path is at most twice the shortest: height ≤ 2·log₂(n + 1).`)
    }),
}

/* ───────────── 9. Ordered set: nearby almost-duplicate ───────────── */

export const bstNearDup: Algorithm = {
  id: 'bst-near-dup',
  title: 'An ordered set at work: a close pair in a sliding window',
  blurb: 'Is there i ≠ j with |i − j| ≤ k and |a[i] − a[j]| ≤ t? Keep the last k values in an ordered set. For each new value x, ask the set for its ceiling of x − t: if that is ≤ x + t, a close pair exists.',
  legend: { active: 'new value x', compare: 'ceiling(x − t)', found: 'close pair' },
  inputs: [
    { name: 'a', label: 'Values', type: 'array' as const, default: '8 1 15 4 22 9 30', maxLen: 12 },
    NUM('k', 'k (index distance)', 3),
    NUM('t', 't (value distance)', 2),
  ],
  random: () => ({ a: Array.from({ length: rint(7, 10) }, () => rint(1, 40)).join(' '), k: String(rint(2, 4)), t: String(rint(1, 3)) }),
  code: {
    pseudo: `
set ← empty ordered set
for i ← 0 … n − 1
  c ← set.ceiling(a[i] − t)                     // @ceil
  if c exists and c ≤ a[i] + t: return true     // @hit
  set.add(a[i])                                 // @add
  if i ≥ k: set.remove(a[i − k])                // @drop
return false`,
    cpp: `
bool nearby(const vector<long long>& a, int k, long long t) {
    set<long long> s;
    for (int i = 0; i < (int)a.size(); i++) {
        auto c = s.lower_bound(a[i] - t);                  // @ceil
        if (c != s.end() && *c <= a[i] + t) return true;   // @hit
        s.insert(a[i]);                                    // @add
        if (i >= k) s.erase(a[i - k]);                     // @drop
    }
    return false;
}`,
    java: `
boolean nearby(long[] a, int k, long t) {
    TreeSet<Long> s = new TreeSet<>();
    for (int i = 0; i < a.length; i++) {
        Long c = s.ceiling(a[i] - t);                      // @ceil
        if (c != null && c <= a[i] + t) return true;       // @hit
        s.add(a[i]);                                       // @add
        if (i >= k) s.remove(a[i - k]);                    // @drop
    }
    return false;
}`,
    python: `
from bisect import bisect_left, insort
def nearby(a, k, t):
    s = []                       # a sorted list as the ordered set
    for i, x in enumerate(a):
        j = bisect_left(s, x - t)                    # @ceil
        if j < len(s) and s[j] <= x + t: return True # @hit
        insort(s, x)                                 # @add
        if i >= k: s.pop(bisect_left(s, a[i - k]))   # @drop
    return False`,
    js: `
function nearby(a, k, t) {
    const s = [];                                      // sorted array as the set
    const lb = (x) => { let lo = 0, hi = s.length;
        while (lo < hi) { const m = (lo + hi) >> 1; if (s[m] < x) lo = m + 1; else hi = m; } return lo; };
    for (let i = 0; i < a.length; i++) {
        const j = lb(a[i] - t);                        // @ceil
        if (j < s.length && s[j] <= a[i] + t) return true;   // @hit
        s.splice(lb(a[i]), 0, a[i]);                   // @add
        if (i >= k) s.splice(lb(a[i - k]), 1);         // @drop
    }
    return false;
}`,
    c: `
/* s: a sorted array used as the set; lb = first index with s[i] >= x */
int nearby(long long* a, int n, int k, long long t, long long* s) {
    int m = 0;
    for (int i = 0; i < n; i++) {
        int j = lb(s, m, a[i] - t);                    // @ceil
        if (j < m && s[j] <= a[i] + t) return 1;       // @hit
        int p = lb(s, m, a[i]);                        // @add
        memmove(s + p + 1, s + p, (m - p) * sizeof *s); s[p] = a[i]; m++;
        if (i >= k) { p = lb(s, m, a[i - k]);          // @drop
            memmove(s + p, s + p + 1, (m - p - 1) * sizeof *s); m--; }
    }
    return 0;
}`,
  },
  run: ({ a, k, t: tt }) =>
    traced((t) => {
      const arr = (Array.isArray(a) ? a : []) as number[]
      if (!arr.length) throw new Error('Type some values.')
      if (arr.length > 12) throw new Error('At most 12 values.')
      const K = Number(k)
      const D = Number(tt)
      if (!(K >= 1) || !(D >= 0)) throw new Error('k must be at least 1 and t at least 0.')
      const A = t.array('a', arr, { label: 'values' })
      const S = t.array('set', [], { label: `ordered set (the last ${K})` })
      const set: number[] = []
      const lb = (x: number) => {
        let lo = 0
        let hi = set.length
        while (lo < hi) {
          const m = (lo + hi) >> 1
          if (set[m] < x) lo = m + 1
          else hi = m
        }
        return lo
      }
      const showSet = () => {
        while (S.length) S.remove(S.length - 1)
        for (const v of set) S.push(v)
        S.clear()
      }
      for (let i = 0; i < arr.length; i++) {
        const x = arr[i]
        A.clear().range([{ from: Math.max(0, i - K), to: Math.max(0, i - 1), role: 'window', label: 'window' }])
        A.role(i, 'active').ptr('i', i)
        showSet()
        const j = lb(x - D)
        if (j < set.length) S.role(j, 'compare')
        const hit = j < set.length && set[j] <= x + D
        t.step('ceil', j < set.length ? `x = ${x}. The smallest value in the window that is ≥ ${x} − ${D} = ${x - D} is ${set[j]}.` : `x = ${x}. Nothing in the window is ≥ ${x - D}.`, { x, ceiling: j < set.length ? set[j] : 'none' })
        if (hit) {
          S.clear().role(j, 'found')
          const at = arr.slice(Math.max(0, i - K), i).lastIndexOf(set[j]) + Math.max(0, i - K)
          A.role(at, 'found')
          t.step('hit', `${set[j]} ≤ ${x} + ${D} = ${x + D}: |${x} − ${set[j]}| ≤ ${D}, and they are at most ${K} apart. Found a close pair.`, { x, ceiling: set[j] })
          return
        }
        set.splice(lb(x), 0, x)
        showSet()
        S.role(lb(x), 'new')
        t.step('add', `No close value. Add ${x} to the set (O(log k) in a real tree set).`, { x })
        if (i >= K) {
          const old = arr[i - K]
          set.splice(lb(old), 1)
          showSet()
          t.step('drop', `${old} is now more than ${K} positions back: remove it, so the set holds only the last ${K} values.`, { x })
        }
      }
      A.clear()
      S.clear()
      t.step('ceil', `No close pair anywhere. Each value was added and removed once, with one ceiling query: O(n log k).`)
    }),
}

export const algorithms2: Algorithm[] = [bstKth, bstRange, bstLca, bstFromSorted, bstFromPreorder, bstRotate, bstAvl, bstRedBlack, bstNearDup]
