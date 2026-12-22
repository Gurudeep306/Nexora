import { trace } from '../../../engine/tracer'
import type { TTree } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { list, rint } from '../../../algorithms/util'
import { inorderIds, levelTree, randomDistinctLevel, randomLevel, traced } from './shared'

/* Binary trees — animations, part 3: views, path sums, LCA, building, serialising, Morris. */

const TREE = (def: string) => ({ name: 'tree', label: 'Tree (level order, null = no child)', type: 'string' as const, default: def })
const nm = (T: TTree, id: string | null) => (id ? String(T.v(id)) : 'null')

/* ───────────── 13. Right side view ───────────── */

export const btRightView: Algorithm = {
  id: 'bt-right-view',
  title: 'Right side view: the last node of every level',
  blurb: 'Stand to the right of the tree: you see one node per level, the rightmost. BFS gives it for free: it is the last node popped on each level.',
  legend: { active: 'popped now', found: 'seen from the right', done: 'hidden behind' },
  inputs: [TREE('1 2 3 null 5 null 4 6')],
  random: () => ({ tree: randomLevel(9) }),
  code: {
    pseudo: `
queue ← [root]
while queue not empty
  size ← len(queue)
  for k ← 1 to size
    node ← queue.pop_front()                       // @pop
    if k = size: view.append(node.val)             // @see
    push node.left, node.right if present`,
    cpp: `
vector<int> rightView(Node* root) {
    vector<int> view; queue<Node*> q; q.push(root);
    while (!q.empty()) {
        int size = q.size();
        for (int k = 1; k <= size; k++) {
            Node* x = q.front(); q.pop();                 // @pop
            if (k == size) view.push_back(x->val);        // @see
            if (x->left) q.push(x->left);
            if (x->right) q.push(x->right);
        }
    }
    return view;
}`,
    java: `
List<Integer> rightView(TreeNode root) {
    List<Integer> view = new ArrayList<>(); Deque<TreeNode> q = new ArrayDeque<>(); q.add(root);
    while (!q.isEmpty()) {
        int size = q.size();
        for (int k = 1; k <= size; k++) {
            TreeNode x = q.poll();                        // @pop
            if (k == size) view.add(x.val);               // @see
            if (x.left != null) q.add(x.left);
            if (x.right != null) q.add(x.right);
        }
    }
    return view;
}`,
    python: `
def right_view(root):
    view, q = [], deque([root])
    while q:
        size = len(q)
        for k in range(1, size + 1):
            x = q.popleft()                 # @pop
            if k == size: view.append(x.val)    # @see
            if x.left: q.append(x.left)
            if x.right: q.append(x.right)
    return view`,
    js: `
function rightView(root) {
    const view = []; let q = [root];
    while (q.length) {
        const next = [];
        q.forEach((x, k) => {
            if (k === q.length - 1) view.push(x.val);     // @see
            if (x.left) next.push(x.left);                // @pop
            if (x.right) next.push(x.right);
        });
        q = next;
    }
    return view;
}`,
    c: `
int rightView(struct Node* root, int* view) {
    struct Node* q[1024]; int head = 0, tail = 0, m = 0; q[tail++] = root;
    while (head < tail) {
        int size = tail - head;
        for (int k = 1; k <= size; k++) {
            struct Node* x = q[head++];                   // @pop
            if (k == size) view[m++] = x->val;            // @see
            if (x->left) q[tail++] = x->left;
            if (x->right) q[tail++] = x->right;
        }
    }
    return m;
}`,
  },
  run: ({ tree }) =>
    traced((t) => {
      const T = levelTree(t, tree, { max: 14 })
      const V = t.array('view', [], { label: 'right view' })
      const seen: string[] = []
      const hidden: string[] = []
      let q = [T.root!]
      let level = 0
      while (q.length) {
        const next: string[] = []
        q.forEach((x, k) => {
          T.clear()
          for (const h of hidden) T.role(h, 'done')
          for (const s of seen) T.role(s, 'found')
          T.role(x, 'active')
          V.clear()
          const last = k === q.length - 1
          t.step('pop', `Level ${level}: pop ${T.v(x)} (${k + 1} of ${q.length}).${last ? '' : ' More nodes on this level stand to its right, so it is hidden.'}`, { level })
          if (last) {
            seen.push(x)
            V.push(T.v(x) as number)
            V.role(V.length - 1, 'new')
            T.role(x, 'found')
            t.step('see', `${T.v(x)} is the last node of level ${level}: it is what you see from the right.`, { level })
          } else hidden.push(x)
          for (const c of [T.left(x), T.right(x)]) if (c) next.push(c)
        })
        q = next
        level++
      }
      T.clear()
      for (const h of hidden) T.role(h, 'done')
      for (const s of seen) T.role(s, 'found')
      V.clear()
      t.step('see', `Right view: ${V.values().join(' ')}. Note how a node on the LEFT side can be visible when nothing on its level is further right.`, { level })
    }),
}

/* ───────────── 14. Vertical order, top and bottom view ───────────── */

export const btVertical: Algorithm = {
  id: 'bt-vertical',
  title: 'Columns: vertical order, top view and bottom view',
  blurb: 'Give the root column 0; a left child is one column left (−1), a right child one column right (+1). BFS visits columns top to bottom: the first node a column sees is its top view, the last its bottom view.',
  legend: { active: 'popped now', found: 'top of its column', best: 'bottom so far' },
  inputs: [TREE('1 2 3 4 5 6 7 null 8 null null 9')],
  random: () => ({ tree: randomLevel(9) }),
  code: {
    pseudo: `
queue ← [(root, 0)]
while queue not empty
  (node, c) ← queue.pop_front()                   // @pop
  if column c is new: top[c] ← node.val           // @top
  bottom[c] ← node.val; col[c].append(node.val)   // @bottom
  push (node.left, c − 1), (node.right, c + 1)    // @push`,
    cpp: `
void views(Node* root) {
    map<int, int> top, bottom; map<int, vector<int>> col;
    queue<pair<Node*, int>> q; q.push({root, 0});
    while (!q.empty()) {
        auto [x, c] = q.front(); q.pop();                          // @pop
        if (!top.count(c)) top[c] = x->val;                        // @top
        bottom[c] = x->val; col[c].push_back(x->val);              // @bottom
        if (x->left) q.push({x->left, c - 1});                     // @push
        if (x->right) q.push({x->right, c + 1});
    }
}`,
    java: `
void views(TreeNode root) {
    TreeMap<Integer, Integer> top = new TreeMap<>(), bottom = new TreeMap<>();
    Deque<Object[]> q = new ArrayDeque<>(); q.add(new Object[]{root, 0});
    while (!q.isEmpty()) {
        Object[] e = q.poll(); TreeNode x = (TreeNode) e[0]; int c = (int) e[1];   // @pop
        top.putIfAbsent(c, x.val);                                  // @top
        bottom.put(c, x.val);                                       // @bottom
        if (x.left != null) q.add(new Object[]{x.left, c - 1});     // @push
        if (x.right != null) q.add(new Object[]{x.right, c + 1});
    }
}`,
    python: `
def views(root):
    top, bottom, col = {}, {}, defaultdict(list)
    q = deque([(root, 0)])
    while q:
        x, c = q.popleft()                          # @pop
        top.setdefault(c, x.val)                    # @top
        bottom[c] = x.val; col[c].append(x.val)     # @bottom
        if x.left: q.append((x.left, c - 1))        # @push
        if x.right: q.append((x.right, c + 1))
    return [top[c] for c in sorted(top)], [bottom[c] for c in sorted(bottom)]`,
    js: `
function views(root) {
    const top = new Map(), bottom = new Map(); let q = [[root, 0]], h = 0;
    while (h < q.length) {
        const [x, c] = q[h++];                                   // @pop
        if (!top.has(c)) top.set(c, x.val);                      // @top
        bottom.set(c, x.val);                                    // @bottom
        if (x.left) q.push([x.left, c - 1]);                     // @push
        if (x.right) q.push([x.right, c + 1]);
    }
}`,
    c: `
/* columns run from -n to n, so shift by n to index arrays */
void views(struct Node* root, int n, int* top, int* bottom, int* has) {
    struct Node* q[1024]; int qc[1024], head = 0, tail = 0;
    q[tail] = root; qc[tail++] = 0;
    while (head < tail) {
        struct Node* x = q[head]; int c = qc[head++];             // @pop
        if (!has[c + n]) { has[c + n] = 1; top[c + n] = x->val; } // @top
        bottom[c + n] = x->val;                                   // @bottom
        if (x->left) { q[tail] = x->left; qc[tail++] = c - 1; }   // @push
        if (x->right) { q[tail] = x->right; qc[tail++] = c + 1; }
    }
}`,
  },
  run: ({ tree }) =>
    traced((t) => {
      const T = levelTree(t, tree, { max: 14 })
      const col = new Map<string, number>()
      const go = (id: string | null, c: number) => {
        if (!id) return
        col.set(id, c)
        go(T.left(id), c - 1)
        go(T.right(id), c + 1)
      }
      go(T.root, 0)
      const cols = [...new Set(col.values())].sort((a, b) => a - b)
      const lo = cols[0]
      const G = t.grid(
        'cols',
        [cols.map(() => '' as string | number), cols.map(() => '' as string | number)],
        { label: 'per column', rowLabels: ['top', 'bottom'], colLabels: cols.map(String) },
      )
      const topSet = new Set<string>()
      const bottomOf = new Map<number, string>()
      let q: string[] = [T.root!]
      let h = 0
      const paint = (cur: string) => {
        T.clear()
        for (const id of topSet) T.role(id, 'found')
        for (const id of bottomOf.values()) if (!topSet.has(id)) T.role(id, 'best')
        T.role(cur, 'active')
      }
      for (const id of col.keys()) T.note(id, `c=${col.get(id)}`)
      while (h < q.length) {
        const x = q[h++]
        const c = col.get(x)!
        G.clear()
        paint(x)
        t.step('pop', `Pop ${T.v(x)}, in column ${c}.`, { column: c })
        if (G.rows[0][c - lo] === '') {
          G.set(0, c - lo, T.v(x) as number)
          G.role(0, c - lo, 'new')
          topSet.add(x)
          paint(x)
          t.step('top', `Column ${c} has never been seen: ${T.v(x)} is the topmost node there (BFS reaches higher nodes first).`, { column: c })
        }
        G.set(1, c - lo, T.v(x) as number)
        G.role(1, c - lo, 'write')
        bottomOf.set(c, x)
        paint(x)
        t.step('bottom', `${T.v(x)} is the lowest node of column ${c} so far, so it becomes the bottom (a later, deeper node would replace it).`, { column: c })
        const kids = [T.left(x), T.right(x)].filter((k): k is string => !!k)
        q = [...q, ...kids]
        if (kids.length) {
          paint(x)
          t.step('push', `Queue ${kids.map((k) => `${T.v(k)} (column ${col.get(k)})`).join(' and ')}.`, { column: c })
        }
      }
      G.clear()
      T.clear()
      for (const id of topSet) T.role(id, 'found')
      t.step('push', `Top view: ${G.rows[0].join(' ')}. Bottom view: ${G.rows[1].join(' ')}. Columns run from ${lo} to ${cols[cols.length - 1]}.`)
    }),
}

/* ───────────── 15. Root-to-leaf paths with a target sum ───────────── */

export const btPathSum: Algorithm = {
  id: 'bt-path-sum',
  title: 'Root-to-leaf paths that add up to a target',
  blurb: 'Carry the path on the way down: push the node, subtract its value, and at a leaf check whether nothing is left. On the way back up, pop it (backtracking).',
  legend: { active: 'current node (lit edges: the current path)', found: 'path found' },
  inputs: [TREE('5 4 8 11 null 13 4 7 2 null null 5 1'), { name: 'target', label: 'Target sum', type: 'number', default: '22', min: -999, max: 9999 }],
  random: () => ({ tree: randomLevel(9, 1, 9), target: String(rint(8, 25)) }),
  code: {
    pseudo: `
function walk(node, rest)
  if node = null: return
  path.push(node.val); rest ← rest − node.val     // @push
  if node is a leaf and rest = 0: report(path)    // @leaf
  walk(node.left, rest); walk(node.right, rest)   // @down
  path.pop()                                      // @pop`,
    cpp: `
void walk(Node* node, long long rest, vector<int>& path, vector<vector<int>>& out) {
    if (!node) return;
    path.push_back(node->val); rest -= node->val;                 // @push
    if (!node->left && !node->right && rest == 0) out.push_back(path);   // @leaf
    walk(node->left, rest, path, out); walk(node->right, rest, path, out);  // @down
    path.pop_back();                                              // @pop
}`,
    java: `
void walk(TreeNode node, long rest, List<Integer> path, List<List<Integer>> out) {
    if (node == null) return;
    path.add(node.val); rest -= node.val;                                  // @push
    if (node.left == null && node.right == null && rest == 0) out.add(new ArrayList<>(path));  // @leaf
    walk(node.left, rest, path, out); walk(node.right, rest, path, out);   // @down
    path.remove(path.size() - 1);                                          // @pop
}`,
    python: `
def walk(node, rest, path, out):
    if node is None: return
    path.append(node.val); rest -= node.val              # @push
    if not node.left and not node.right and rest == 0:   # @leaf
        out.append(path[:])
    walk(node.left, rest, path, out); walk(node.right, rest, path, out)   # @down
    path.pop()                                           # @pop`,
    js: `
function walk(node, rest, path, out) {
    if (!node) return;
    path.push(node.val); rest -= node.val;                           // @push
    if (!node.left && !node.right && rest === 0) out.push([...path]);    // @leaf
    walk(node.left, rest, path, out); walk(node.right, rest, path, out);  // @down
    path.pop();                                                      // @pop
}`,
    c: `
int path[1024], len = 0;
void walk(struct Node* node, long long rest) {
    if (!node) return;
    path[len++] = node->val; rest -= node->val;                      // @push
    if (!node->left && !node->right && rest == 0) printPath(path, len);   // @leaf
    walk(node->left, rest); walk(node->right, rest);                 // @down
    len--;                                                           // @pop
}`,
  },
  run: ({ tree, target }) =>
    traced((t) => {
      const T = levelTree(t, tree, { max: 14 })
      const P = t.array('path', [], { label: 'path' })
      const path: string[] = []
      const found = new Set<string>()
      let hits = 0
      const paint = (cur?: string) => {
        T.clear()
        for (const id of found) T.role(id, 'found')
        // the root path is drawn as lit edges: lines, so it never crowds the one current node
        for (let k = 1; k < path.length; k++) T.edgeRole(path[k - 1], path[k], 'active')
        if (cur) T.role(cur, 'active')
      }
      const go = (id: string | null, rest: number) => {
        if (!id) return
        path.push(id)
        P.clear().push(T.v(id) as number)
        rest -= T.v(id) as number
        paint(id)
        t.step('push', `Step onto ${T.v(id)}. Path ${P.values().join(' → ')}; still needed: ${rest}.`, { rest, found: hits })
        if (!T.left(id) && !T.right(id)) {
          if (rest === 0) {
            hits++
            for (const p of path) found.add(p)
            paint(id)
            for (let k = 0; k < P.length; k++) P.role(k, 'found')
            t.step('leaf', `${T.v(id)} is a leaf and nothing is left: ${P.values().join(' + ')} = ${target}. Report this path.`, { rest, found: hits })
          } else {
            t.step('leaf', `${T.v(id)} is a leaf but ${rest} is still needed${rest < 0 ? ' (we overshot)' : ''}. Not a match.`, { rest, found: hits })
          }
        }
        go(T.left(id), rest)
        go(T.right(id), rest)
        path.pop()
        P.clear()
        P.cells.pop()
        paint(path[path.length - 1])
        t.step('pop', `Done with ${T.v(id)}: pop it off the path and go back up.`, { rest: rest + (T.v(id) as number), found: hits })
      }
      go(T.root, Number(target))
      paint()
      t.step('pop', `${hits} root-to-leaf path${hits === 1 ? '' : 's'} add${hits === 1 ? 's' : ''} up to ${target}. One shared path array, pushed and popped: no copying except when reporting.`, { found: hits })
    }),
}

/* ───────────── 16. Downward paths with sum k: prefix sums on a tree ───────────── */

export const btPathPrefix: Algorithm = {
  id: 'bt-path-prefix',
  title: 'Paths that start anywhere: prefix sums on the root path',
  blurb: 'Keep the running sum from the root and a count of the running sums above you. A downward path ending here sums to k exactly when some ancestor’s running sum was (current − k).',
  legend: { active: 'current node (lit edges: the root path)', found: 'a path ends here' },
  inputs: [TREE('10 5 -3 3 2 null 11 3 -2 null 1'), { name: 'k', label: 'k', type: 'number', default: '8', min: -999, max: 999 }],
  random: () => ({ tree: randomLevel(9, -3, 9), k: String(rint(3, 12)) }),
  code: {
    pseudo: `
seen ← {0: 1}; count ← 0
function walk(node, run)
  if node = null: return
  run ← run + node.val                            // @run
  count ← count + seen[run − k]                   // @look
  seen[run] ← seen[run] + 1                       // @add
  walk(node.left, run); walk(node.right, run)
  seen[run] ← seen[run] − 1                       // @undo`,
    cpp: `
unordered_map<long long, int> seen{{0, 1}}; long long cnt = 0;
void walk(Node* node, long long run, long long k) {
    if (!node) return;
    run += node->val;                                       // @run
    auto it = seen.find(run - k); if (it != seen.end()) cnt += it->second;   // @look
    seen[run]++;                                            // @add
    walk(node->left, run, k); walk(node->right, run, k);
    seen[run]--;                                            // @undo
}`,
    java: `
Map<Long, Integer> seen = new HashMap<>(Map.of(0L, 1)); long cnt = 0;
void walk(TreeNode node, long run, long k) {
    if (node == null) return;
    run += node.val;                                        // @run
    cnt += seen.getOrDefault(run - k, 0);                   // @look
    seen.merge(run, 1, Integer::sum);                       // @add
    walk(node.left, run, k); walk(node.right, run, k);
    seen.merge(run, -1, Integer::sum);                      // @undo
}`,
    python: `
def count_paths(root, k):
    seen, cnt = Counter({0: 1}), 0
    def walk(node, run):
        nonlocal cnt
        if node is None: return
        run += node.val                 # @run
        cnt += seen[run - k]            # @look
        seen[run] += 1                  # @add
        walk(node.left, run); walk(node.right, run)
        seen[run] -= 1                  # @undo
    walk(root, 0)
    return cnt`,
    js: `
function countPaths(root, k) {
    const seen = new Map([[0, 1]]); let cnt = 0;
    const walk = (node, run) => {
        if (!node) return;
        run += node.val;                                    // @run
        cnt += seen.get(run - k) ?? 0;                      // @look
        seen.set(run, (seen.get(run) ?? 0) + 1);            // @add
        walk(node.left, run); walk(node.right, run);
        seen.set(run, seen.get(run) - 1);                   // @undo
    };
    walk(root, 0);
    return cnt;
}`,
    c: `
/* the running sums on the current root path, kept in an array: a small
   tree needs no hash map (use one for big inputs) */
long long runs[1024]; int depth = 0; long long cnt = 0;
void walk(struct Node* node, long long run, long long k) {
    if (!node) return;
    run += node->val;                                       // @run
    for (int i = 0; i < depth; i++) if (runs[i] == run - k) cnt++;   // @look
    runs[depth++] = run;                                    // @add
    walk(node->left, run, k); walk(node->right, run, k);
    depth--;                                                // @undo
}   /* call with runs[0] = 0, depth = 1 */`,
  },
  run: ({ tree, k }) =>
    traced((t) => {
      const K = Number(k)
      const T = levelTree(t, tree, { max: 12 })
      const M = t.map('seen', { label: 'running sums above → count' })
      M.set(0, 1)
      const seen = new Map<number, number>([[0, 1]])
      const show = (hl?: number, role: 'found' | 'new' = 'new') => {
        M.clear()
        for (const [x, c] of seen) {
          if (c > 0) M.set(x, c)
          else M.delete(x)
        }
        if (hl !== undefined && M.has(hl)) M.mark(hl, role)
      }
      const path: string[] = []
      const ends = new Set<string>()
      let cnt = 0
      const paint = (cur: string) => {
        T.clear()
        for (const e of ends) T.role(e, 'found')
        for (let k = 1; k < path.length; k++) T.edgeRole(path[k - 1], path[k], 'active')
        T.role(cur, 'active')
      }
      const go = (id: string | null, run: number) => {
        if (!id) return
        path.push(id)
        run += T.v(id) as number
        T.note(id, `run=${run}`)
        show()
        paint(id)
        t.step('run', `At ${T.v(id)} the running sum from the root is ${run}.`, { run, need: run - K, count: cnt })
        const c = seen.get(run - K) ?? 0
        cnt += c
        if (c) ends.add(id)
        show(run - K, 'found')
        paint(id)
        t.step('look', c ? `${run} − ${K} = ${run - K} appeared ${c} time${c > 1 ? 's' : ''} above: ${c} downward path${c > 1 ? 's' : ''} ending at ${T.v(id)} sum${c > 1 ? '' : 's'} to ${K}.` : `Is ${run - K} (= ${run} − ${K}) among the sums above? No: no path ending at ${T.v(id)} sums to ${K}.`, { run, need: run - K, count: cnt })
        seen.set(run, (seen.get(run) ?? 0) + 1)
        show(run)
        paint(id)
        t.step('add', `Record ${run} so the nodes below can use it.`, { run, need: run - K, count: cnt })
        go(T.left(id), run)
        go(T.right(id), run)
        seen.set(run, seen.get(run)! - 1)
        path.pop()
        show()
        paint(id)
        t.step('undo', `Leaving ${T.v(id)}: remove ${run}. Sums from another branch must not count.`, { run, need: run - K, count: cnt })
      }
      go(T.root, 0)
      T.clear()
      for (const e of ends) T.role(e, 'found')
      t.step('undo', `${cnt} downward path${cnt === 1 ? '' : 's'} sum to ${K}. O(n) with a hash map, instead of O(n·h) by starting a walk at every node.`, { count: cnt })
    }),
}

/* ───────────── 17. Lowest common ancestor ───────────── */

export const btLca: Algorithm = {
  id: 'bt-lca',
  title: 'Lowest common ancestor: the first node that sees both',
  blurb: 'Each call reports "I found p or q (or both) below me". The lowest node where reports come from both sides, or that is p or q itself with the other below, is the LCA.',
  legend: { active: 'current call', compare: 'p and q', found: 'LCA', done: 'returned null' },
  inputs: [TREE('3 5 1 6 2 0 8 null null 7 4'), { name: 'p', label: 'p', type: 'number', default: '7' }, { name: 'q', label: 'q', type: 'number', default: '0' }],
  random: () => {
    const tr = randomDistinctLevel(9)
    const vals = tr.split(' ').filter((x) => x !== 'null')
    const a = vals[rint(0, vals.length - 1)]
    let b = vals[rint(0, vals.length - 1)]
    while (b === a) b = vals[rint(0, vals.length - 1)]
    return { tree: tr, p: a, q: b }
  },
  code: {
    pseudo: `
function lca(node, p, q)
  if node = null or node = p or node = q: return node    // @base
  L ← lca(node.left, p, q); R ← lca(node.right, p, q)    // @kids
  if L ≠ null and R ≠ null: return node                  // @split
  return L if L ≠ null else R                            // @up`,
    cpp: `
Node* lca(Node* node, Node* p, Node* q) {
    if (!node || node == p || node == q) return node;      // @base
    Node* L = lca(node->left, p, q); Node* R = lca(node->right, p, q);   // @kids
    if (L && R) return node;                               // @split
    return L ? L : R;                                      // @up
}`,
    java: `
TreeNode lca(TreeNode node, TreeNode p, TreeNode q) {
    if (node == null || node == p || node == q) return node;          // @base
    TreeNode L = lca(node.left, p, q), R = lca(node.right, p, q);     // @kids
    if (L != null && R != null) return node;                          // @split
    return L != null ? L : R;                                         // @up
}`,
    python: `
def lca(node, p, q):
    if node is None or node is p or node is q: return node     # @base
    L, R = lca(node.left, p, q), lca(node.right, p, q)         # @kids
    if L and R: return node                                    # @split
    return L or R                                              # @up`,
    js: `
function lca(node, p, q) {
    if (!node || node === p || node === q) return node;        // @base
    const L = lca(node.left, p, q), R = lca(node.right, p, q); // @kids
    if (L && R) return node;                                   // @split
    return L || R;                                             // @up
}`,
    c: `
struct Node* lca(struct Node* node, struct Node* p, struct Node* q) {
    if (!node || node == p || node == q) return node;          // @base
    struct Node* L = lca(node->left, p, q);                    // @kids
    struct Node* R = lca(node->right, p, q);
    if (L && R) return node;                                   // @split
    return L ? L : R;                                          // @up
}`,
  },
  run: ({ tree, p, q }) =>
    traced((t) => {
      const T = levelTree(t, tree, { max: 15 })
      const all = [...T.nodes.keys()]
      const P = all.find((id) => T.v(id) === Number(p))
      const Q = all.find((id) => T.v(id) === Number(q))
      if (!P || !Q) throw new Error('p and q must both be values in the tree.')
      if (all.filter((id) => T.v(id) === Number(p) || T.v(id) === Number(q)).length > 2 || P === Q) throw new Error('Use distinct values so p and q are clear.')
      const nulls: string[] = []
      let ans: string | null = null
      const paint = (cur?: string) => {
        T.clear()
        for (const n of nulls) T.role(n, 'done')
        T.role(P, 'compare').role(Q, 'compare')
        if (ans) T.role(ans, 'found')
        if (cur) T.role(cur, 'active')
      }
      const go = (id: string | null): string | null => {
        if (!id) return null
        if (id === P || id === Q) {
          paint(id)
          T.note(id, `→${T.v(id)}`)
          t.step('base', `${T.v(id)} is ${id === P ? 'p' : 'q'} itself: return it. Whatever is below cannot be a lower answer.`)
          return id
        }
        const L = go(T.left(id))
        const R = go(T.right(id))
        paint(id)
        t.step('kids', `At ${T.v(id)}: left reports ${nm(T, L)}, right reports ${nm(T, R)}.`)
        if (L && R) {
          ans = id
          T.note(id, 'LCA')
          paint(id)
          t.step('split', `Both sides found something: p is on one side and q on the other, so ${T.v(id)} is the lowest node above both. Return it.`)
          return id
        }
        const up = L ?? R
        if (!up) nulls.push(id)
        else T.note(id, `→${T.v(up)}`)
        paint(id)
        t.step('up', up ? `Only one side found something: pass ${T.v(up)} up unchanged.` : `Neither p nor q is below ${T.v(id)}: return null.`)
        return up
      }
      const res = go(T.root)
      ans = res
      paint()
      t.step('up', `LCA(${p}, ${q}) = ${nm(T, res)}. ${res === P || res === Q ? 'One of them is an ancestor of the other, and the base case caught it.' : 'It is where their paths from the root split.'} Each node is visited once: O(n).`)
    }),
}

/* ───────────── 18. Build from preorder + inorder ───────────── */

export const btBuildPreIn: Algorithm = {
  id: 'bt-build-pre-in',
  title: 'Rebuild a tree from preorder and inorder',
  blurb: 'Preorder names the root first. Find that root in inorder: everything to its left is the left subtree, everything to its right the right subtree. Repeat on each side.',
  legend: { active: 'the root of this call', window: 'this call’s inorder range', new: 'just built' },
  inputs: [
    { name: 'pre', label: 'Preorder (distinct values)', type: 'array', default: '3 9 20 15 7 1', maxLen: 12 },
    { name: 'ino', label: 'Inorder', type: 'array', default: '9 3 15 20 1 7', maxLen: 12 },
  ],
  random: () => {
    const n = rint(5, 8)
    const vals = Array.from({ length: 30 }, (_, i) => i + 1).sort(() => Math.random() - 0.5).slice(0, n)
    // random shape: insert into a BST over random keys, read pre/in on that shape
    const keys = Array.from({ length: n }, (_, i) => i).sort(() => Math.random() - 0.5)
    const L: number[] = Array(n).fill(-1)
    const R: number[] = Array(n).fill(-1)
    for (const k of keys.slice(1)) {
      let c = keys[0]
      for (;;) {
        if (k < c) {
          if (L[c] < 0) { L[c] = k; break }
          c = L[c]
        } else {
          if (R[c] < 0) { R[c] = k; break }
          c = R[c]
        }
      }
    }
    const pre: number[] = []
    const ino: number[] = []
    const walk = (c: number) => {
      if (c < 0) return
      pre.push(vals[c])
      walk(L[c])
      ino.push(vals[c])
      walk(R[c])
    }
    walk(keys[0])
    return { pre: list(pre), ino: list(ino) }
  },
  code: {
    pseudo: `
pos ← map value → index in inorder; next ← 0
function build(lo, hi)                       // inorder range [lo, hi]
  if lo > hi: return null                    // @empty
  root ← new Node(pre[next]); next ← next + 1    // @root
  m ← pos[root.val]                          // @split
  root.left ← build(lo, m − 1)               // @left
  root.right ← build(m + 1, hi)              // @right
  return root`,
    cpp: `
unordered_map<int, int> pos; int nxt = 0;
Node* build(vector<int>& pre, int lo, int hi) {
    if (lo > hi) return nullptr;                        // @empty
    Node* root = new Node(pre[nxt++]);                  // @root
    int m = pos[root->val];                             // @split
    root->left = build(pre, lo, m - 1);                 // @left
    root->right = build(pre, m + 1, hi);                // @right
    return root;
}`,
    java: `
Map<Integer, Integer> pos = new HashMap<>(); int nxt = 0;
TreeNode build(int[] pre, int lo, int hi) {
    if (lo > hi) return null;                           // @empty
    TreeNode root = new TreeNode(pre[nxt++]);           // @root
    int m = pos.get(root.val);                          // @split
    root.left = build(pre, lo, m - 1);                  // @left
    root.right = build(pre, m + 1, hi);                 // @right
    return root;
}`,
    python: `
def build_tree(pre, ino):
    pos = {v: i for i, v in enumerate(ino)}
    it = iter(pre)
    def build(lo, hi):
        if lo > hi: return None              # @empty
        root = Node(next(it))                # @root
        m = pos[root.val]                    # @split
        root.left = build(lo, m - 1)         # @left
        root.right = build(m + 1, hi)        # @right
        return root
    return build(0, len(ino) - 1)`,
    js: `
function buildTree(pre, ino) {
    const pos = new Map(ino.map((v, i) => [v, i])); let nxt = 0;
    const build = (lo, hi) => {
        if (lo > hi) return null;                       // @empty
        const root = new Node(pre[nxt++]);              // @root
        const m = pos.get(root.val);                    // @split
        root.left = build(lo, m - 1);                   // @left
        root.right = build(m + 1, hi);                  // @right
        return root;
    };
    return build(0, ino.length - 1);
}`,
    c: `
int pos[100001], nxt = 0;   /* pos[value] = index in inorder */
struct Node* build(int* pre, int lo, int hi) {
    if (lo > hi) return NULL;                           // @empty
    struct Node* root = newNode(pre[nxt++]);            // @root
    int m = pos[root->val];                             // @split
    root->left = build(pre, lo, m - 1);                 // @left
    root->right = build(pre, m + 1, hi);                // @right
    return root;
}`,
  },
  run: ({ pre, ino }) =>
    traced((t) => {
      const P = (pre as number[]).map(Number)
      const I = (ino as number[]).map(Number)
      if (P.length !== I.length || !P.length) throw new Error('Both orders must list the same number of values.')
      if (new Set(P).size !== P.length) throw new Error('Values must be distinct, or the split point is ambiguous.')
      if ([...P].sort((a, b) => a - b).join() !== [...I].sort((a, b) => a - b).join()) throw new Error('Both orders must contain the same values.')
      const T = t.tree('T', { binary: true, label: 'tree being built' })
      const A = t.array('pre', P, { label: 'preorder' })
      const B = t.array('ino', I, { label: 'inorder' })
      const pos = new Map(I.map((v, i) => [v, i]))
      let nxt = 0
      const built: string[] = []
      const build = (lo: number, hi: number, parent: string | null, side: number): void => {
        if (lo > hi) return
        const v = P[nxt]
        const id = T.node(v)
        if (parent) T.setChild(parent, side, id)
        else T.setRoot(id)
        T.clear()
        for (const b of built) T.role(b, 'done')
        T.role(id, 'new')
        built.push(id)
        A.clear()
        for (let k = 0; k < nxt; k++) A.role(k, 'done')
        A.role(nxt, 'active').ptr('next', nxt)
        B.clear().range([{ from: lo, to: hi, role: 'window', label: 'range' }])
        nxt++
        t.step('root', `Preorder's next value is ${v}: it is the root of the inorder range [${lo}, ${hi}].`, { lo, hi })
        const m = pos.get(v)!
        B.role(m, 'active')
        t.step('split', `${v} sits at inorder index ${m}. Left of it (${m - lo} value${m - lo === 1 ? '' : 's'}) is the left subtree; right of it (${hi - m}) is the right subtree.`, { lo, hi, m })
        if (m - 1 >= lo) {
          B.clear().range([{ from: lo, to: m - 1, role: 'window', label: 'left' }])
          t.step('left', `Build ${v}'s left subtree from inorder [${lo}, ${m - 1}].`, { lo, hi: m - 1 })
          build(lo, m - 1, id, 0)
        }
        if (hi >= m + 1) {
          B.clear().range([{ from: m + 1, to: hi, role: 'window', label: 'right' }])
          t.step('right', `Build ${v}'s right subtree from inorder [${m + 1}, ${hi}].`, { lo: m + 1, hi })
          build(m + 1, hi, id, 1)
        }
      }
      build(0, I.length - 1, null, 0)
      // check the result really has these traversals
      const inChk = inorderIds(T).map((id) => T.v(id)).join(' ')
      T.clear()
      A.clear().ptr('next', null)
      B.clear().range([])
      if (inChk !== I.join(' ')) {
        t.step('empty', 'These two lists do not describe the same tree: the rebuilt tree’s inorder differs from the one given.')
        return
      }
      t.step('empty', `Built all ${P.length} nodes. Each value was found in inorder in O(1) with a hash map, so the whole rebuild is O(n).`)
    }),
}

/* ───────────── 19. Serialise and deserialise (preorder with markers) ───────────── */

export const btSerialize: Algorithm = {
  id: 'bt-serialize',
  title: 'Serialise to a string and read it back',
  blurb: 'Write the tree in preorder and write # for every null. The markers make the string unambiguous, so reading it back in the same preorder rebuilds exactly the same tree.',
  legend: { active: 'current node', new: 'just written / read', dim: 'a # marker' },
  inputs: [TREE('1 2 3 null null 4 5')],
  random: () => ({ tree: randomLevel(6) }),
  code: {
    pseudo: `
function ser(node)
  if node = null: out.append("#"); return       // @hash
  out.append(node.val)                          // @val
  ser(node.left); ser(node.right)
function des()                                  // reads tokens in order
  tok ← next token
  if tok = "#": return null                     // @rnull
  node ← new Node(tok); node.left ← des(); node.right ← des()   // @rnode
  return node`,
    cpp: `
void ser(Node* node, string& out) {
    if (!node) { out += "# "; return; }                      // @hash
    out += to_string(node->val) + " ";                       // @val
    ser(node->left, out); ser(node->right, out);
}
Node* des(istringstream& in) {
    string tok; in >> tok;
    if (tok == "#") return nullptr;                          // @rnull
    Node* node = new Node(stoi(tok)); node->left = des(in); node->right = des(in);   // @rnode
    return node;
}`,
    java: `
void ser(TreeNode node, StringBuilder out) {
    if (node == null) { out.append("# "); return; }          // @hash
    out.append(node.val).append(' ');                        // @val
    ser(node.left, out); ser(node.right, out);
}
TreeNode des(Iterator<String> it) {
    String tok = it.next();
    if (tok.equals("#")) return null;                        // @rnull
    TreeNode node = new TreeNode(Integer.parseInt(tok));     // @rnode
    node.left = des(it); node.right = des(it);
    return node;
}`,
    python: `
def ser(node, out):
    if node is None: out.append('#'); return     # @hash
    out.append(str(node.val))                    # @val
    ser(node.left, out); ser(node.right, out)
def des(it):
    tok = next(it)
    if tok == '#': return None                   # @rnull
    node = Node(int(tok))                        # @rnode
    node.left, node.right = des(it), des(it)
    return node`,
    js: `
function ser(node, out) {
    if (!node) { out.push('#'); return; }                    // @hash
    out.push(String(node.val));                              // @val
    ser(node.left, out); ser(node.right, out);
}
function des(toks, st = { i: 0 }) {
    const tok = toks[st.i++];
    if (tok === '#') return null;                            // @rnull
    const node = new Node(Number(tok));                      // @rnode
    node.left = des(toks, st); node.right = des(toks, st);
    return node;
}`,
    c: `
void ser(struct Node* node) {
    if (!node) { printf("# "); return; }                     // @hash
    printf("%d ", node->val);                                // @val
    ser(node->left); ser(node->right);
}
struct Node* des(void) {
    char tok[16]; scanf("%15s", tok);
    if (tok[0] == '#') return NULL;                          // @rnull
    struct Node* node = newNode(atoi(tok));                  // @rnode
    node->left = des(); node->right = des();
    return node;
}`,
  },
  run: ({ tree }) =>
    traced((t) => {
      const T = levelTree(t, tree, { max: 9, label: 'original' })
      const S = t.array('s', [], { label: 'serialised' })
      const done: string[] = []
      const ser = (id: string | null) => {
        T.clear()
        for (const d of done) T.role(d, 'done')
        S.clear()
        if (!id) {
          S.push('#')
          S.role(S.length - 1, 'dim')
          t.step('hash', `A missing child: write #. Without it, a reader could not tell where a subtree ends.`)
          return
        }
        done.push(id)
        T.role(id, 'active')
        S.push(T.v(id) as number)
        S.role(S.length - 1, 'new')
        t.step('val', `Preorder: write ${T.v(id)} before its children.`)
        ser(T.left(id))
        ser(T.right(id))
      }
      ser(T.root)
      const toks = S.values()
      const B = t.tree('B', { binary: true, label: 'read back' })
      let i = 0
      const des = (parent: string | null, side: number): void => {
        const tok = toks[i]
        S.clear().ptr('read', i)
        for (let k = 0; k < i; k++) S.role(k, 'done')
        S.role(i, tok === '#' ? 'dim' : 'active')
        i++
        if (tok === '#') {
          B.clear()
          t.step('rnull', parent ? `Read #: ${B.v(parent)} has no ${side === 0 ? 'left' : 'right'} child.` : 'Read #: the tree is empty.')
          return
        }
        const id = B.node(tok)
        if (parent) B.setChild(parent, side, id)
        else B.setRoot(id)
        B.clear().role(id, 'new')
        t.step('rnode', parent ? `Read ${tok}: it becomes the ${side === 0 ? 'left' : 'right'} child of ${B.v(parent)}. Its own subtrees come next in the string.` : `Read ${tok}: the root.`)
        des(id, 0)
        des(id, 1)
      }
      des(null, 0)
      S.clear().ptr('read', null)
      B.clear()
      T.clear()
      t.step('rnull', `Read all ${toks.length} tokens: ${toks.filter((x) => x !== '#').length} values and ${toks.filter((x) => x === '#').length} markers (always one more # than values). The copy matches the original.`)
    }),
}

/* ───────────── 20. Morris inorder traversal ───────────── */

export const btMorris: Algorithm = {
  id: 'bt-morris',
  title: 'Morris traversal: inorder with O(1) memory',
  blurb: 'No stack. Before going left, make a temporary thread from the rightmost node of the left subtree back to the current node. Coming back along the thread means "the left side is done": remove it and print.',
  legend: { active: 'cur', compare: 'predecessor search', new: 'temporary thread', done: 'printed' },
  inputs: [TREE('6 2 7 1 4 null 9 null null 3 5 8')],
  random: () => ({ tree: randomLevel(8) }),
  code: {
    pseudo: `
cur ← root
while cur ≠ null
  if cur.left = null: visit(cur); cur ← cur.right             // @noleft
  else
    pre ← cur.left; while pre.right ∉ {null, cur}: pre ← pre.right   // @find
    if pre.right = null: pre.right ← cur; cur ← cur.left      // @thread
    else: pre.right ← null; visit(cur); cur ← cur.right       // @unthread`,
    cpp: `
void morris(Node* root, vector<int>& out) {
    Node* cur = root;
    while (cur) {
        if (!cur->left) { out.push_back(cur->val); cur = cur->right; }   // @noleft
        else {
            Node* pre = cur->left;
            while (pre->right && pre->right != cur) pre = pre->right;    // @find
            if (!pre->right) { pre->right = cur; cur = cur->left; }      // @thread
            else { pre->right = nullptr; out.push_back(cur->val); cur = cur->right; }   // @unthread
        }
    }
}`,
    java: `
void morris(TreeNode root, List<Integer> out) {
    TreeNode cur = root;
    while (cur != null) {
        if (cur.left == null) { out.add(cur.val); cur = cur.right; }       // @noleft
        else {
            TreeNode pre = cur.left;
            while (pre.right != null && pre.right != cur) pre = pre.right; // @find
            if (pre.right == null) { pre.right = cur; cur = cur.left; }    // @thread
            else { pre.right = null; out.add(cur.val); cur = cur.right; }  // @unthread
        }
    }
}`,
    python: `
def morris(root):
    out, cur = [], root
    while cur:
        if cur.left is None:                         # @noleft
            out.append(cur.val); cur = cur.right
        else:
            pre = cur.left
            while pre.right and pre.right is not cur:    # @find
                pre = pre.right
            if pre.right is None:                    # @thread
                pre.right = cur; cur = cur.left
            else:                                    # @unthread
                pre.right = None; out.append(cur.val); cur = cur.right
    return out`,
    js: `
function morris(root) {
    const out = []; let cur = root;
    while (cur) {
        if (!cur.left) { out.push(cur.val); cur = cur.right; }           // @noleft
        else {
            let pre = cur.left;
            while (pre.right && pre.right !== cur) pre = pre.right;      // @find
            if (!pre.right) { pre.right = cur; cur = cur.left; }         // @thread
            else { pre.right = null; out.push(cur.val); cur = cur.right; }   // @unthread
        }
    }
    return out;
}`,
    c: `
int morris(struct Node* root, int* out) {
    int k = 0; struct Node* cur = root;
    while (cur) {
        if (!cur->left) { out[k++] = cur->val; cur = cur->right; }       // @noleft
        else {
            struct Node* pre = cur->left;
            while (pre->right && pre->right != cur) pre = pre->right;    // @find
            if (!pre->right) { pre->right = cur; cur = cur->left; }      // @thread
            else { pre->right = NULL; out[k++] = cur->val; cur = cur->right; }   // @unthread
        }
    }
    return k;
}`,
  },
  run: ({ tree }) =>
    traced((t) => {
      // a tidy position for every node: x by inorder rank, y by depth
      const T0 = levelTreeLocal(tree)
      const ino = T0.ino
      const D = T0.depth
      const n = ino.length
      const maxD = Math.max(...D.values())
      const nodes = ino.map((id, r) => ({ id, label: String(T0.v.get(id)), x: n === 1 ? 50 : 6 + (88 * r) / (n - 1), y: maxD === 0 ? 50 : 10 + (80 * D.get(id)!) / maxD }))
      const edges: { from: string; to: string }[] = []
      for (const id of ino) {
        const [l, r] = T0.kids.get(id)!
        if (l) edges.push({ from: id, to: l })
        if (r) edges.push({ from: id, to: r })
      }
      const G = t.graph('g', nodes, edges, { directed: true, label: 'tree with threads' })
      const O = t.array('out', [], { label: 'inorder so far' })
      const right = new Map<string, string | null>(ino.map((id) => [id, T0.kids.get(id)![1]]))
      const left = (id: string) => T0.kids.get(id)![0]
      const val = (id: string) => T0.v.get(id)
      const printed: string[] = []
      const threads = new Set<string>()
      const paint = (cur: string | null, extra: string[] = []) => {
        G.clear()
        for (const p of printed) G.role(p, 'done')
        // the predecessor search: its walk is drawn as lit edges, the node it ends on as compared
        if (extra.length) G.role(extra[extra.length - 1], 'compare')
        let from = cur
        for (const e of extra) {
          if (from) G.edgeRole(from, e, 'compare')
          from = e
        }
        if (cur) G.role(cur, 'active')
        for (const th of threads) {
          const [a, b] = th.split('>')
          G.edgeRole(a, b, 'new')
        }
        G.ptr('cur', cur)
      }
      let cur: string | null = ino.length ? T0.root : null
      let steps = 0
      while (cur && steps++ < 200) {
        const l = left(cur)
        if (!l) {
          printed.push(cur)
          O.clear().push(val(cur)!)
          O.role(O.length - 1, 'new')
          paint(cur)
          const nx = right.get(cur) ?? null
          const viaThread = nx && threads.has(`${cur}>${nx}`)
          t.step('noleft', `${val(cur)} has no left child: print it and go right${nx ? ` to ${val(nx)}${viaThread ? ' (along a thread, back up the tree)' : ''}` : ''}.`, { threads: threads.size })
          cur = nx
          continue
        }
        let pre = l
        const path = [pre]
        while (right.get(pre) && right.get(pre) !== cur) {
          pre = right.get(pre)!
          path.push(pre)
        }
        paint(cur, path)
        t.step('find', `${val(cur)} has a left subtree. Its inorder predecessor is the rightmost node there: ${val(pre)}.`, { threads: threads.size })
        if (!right.get(pre)) {
          right.set(pre, cur)
          G.addEdge(pre, cur)
          threads.add(`${pre}>${cur}`)
          paint(cur, [pre])
          t.step('thread', `${val(pre)}.right is empty: point it back at ${val(cur)} (a temporary thread), then go left to ${val(l)}.`, { threads: threads.size })
          cur = l
        } else {
          right.set(pre, null)
          G.removeEdge(pre, cur)
          threads.delete(`${pre}>${cur}`)
          printed.push(cur)
          O.clear().push(val(cur)!)
          O.role(O.length - 1, 'new')
          paint(cur, [pre])
          t.step('unthread', `${val(pre)}.right already points at ${val(cur)}: we came back along our own thread, so the left side is finished. Remove the thread, print ${val(cur)}, go right.`, { threads: threads.size })
          cur = T0.kids.get(cur)![1]
        }
      }
      paint(null)
      O.clear()
      t.step('noleft', `Done: ${O.values().join(' ')}. Every thread was created once and removed once, so the tree is unchanged. O(n) time, O(1) extra memory.`, { threads: threads.size })
    }),
}

/** A plain (non-traced) copy of a level-order tree: kids, values, inorder ids and depths. */
function levelTreeLocal(x: unknown) {
  const tr = trace((s) => {
    levelTree(s, x, { max: 12 })
    s.step('x', 'x')
  })
  const st = tr[0].structures.find((s) => s.kind === 'tree')
  if (!st || st.kind !== 'tree') throw new Error('Could not read the tree.')
  const kids = new Map<string, [string | null, string | null]>()
  const v = new Map<string, number>()
  for (const nd of st.nodes) {
    kids.set(nd.id, [nd.children[0] ?? null, nd.children[1] ?? null])
    v.set(nd.id, nd.v as number)
  }
  const root = st.roots[0]
  const ino: string[] = []
  const depth = new Map<string, number>()
  const walk = (id: string | null, d: number) => {
    if (!id) return
    depth.set(id, d)
    walk(kids.get(id)![0], d + 1)
    ino.push(id)
    walk(kids.get(id)![1], d + 1)
  }
  walk(root, 0)
  return { kids, v, root, ino, depth }
}

/* ───────────── 21. Maximum width (index the positions) ───────────── */

export const btWidth: Algorithm = {
  id: 'bt-width',
  title: 'Maximum width: number the positions like a heap',
  blurb: 'Give the root position 0, a left child 2i and a right child 2i+1 (relative to the first position of its level). The width of a level is last − first + 1, gaps included.',
  legend: { active: 'popped now', best: 'widest level so far' },
  inputs: [TREE('1 3 2 5 null null 9 6 null null 7')],
  random: () => ({ tree: randomLevel(9) }),
  code: {
    pseudo: `
queue ← [(root, 0)]; best ← 0
while queue not empty
  first ← index of the front; last ← index of the back      // @level
  best ← max(best, last − first + 1)                         // @width
  for each (node, i) of this level
    i ← i − first                      // keep numbers small  // @pop
    push (node.left, 2i), (node.right, 2i + 1) if present`,
    cpp: `
long long width(Node* root) {
    long long best = 0; deque<pair<Node*, long long>> q{{root, 0}};
    while (!q.empty()) {
        long long first = q.front().second, last = q.back().second;    // @level
        best = max(best, last - first + 1);                             // @width
        for (int k = q.size(); k > 0; k--) {
            auto [x, i] = q.front(); q.pop_front(); i -= first;         // @pop
            if (x->left) q.push_back({x->left, 2 * i});
            if (x->right) q.push_back({x->right, 2 * i + 1});
        }
    }
    return best;
}`,
    java: `
long width(TreeNode root) {
    long best = 0; Deque<Object[]> q = new ArrayDeque<>(); q.add(new Object[]{root, 0L});
    while (!q.isEmpty()) {
        long first = (long) q.peekFirst()[1], last = (long) q.peekLast()[1];   // @level
        best = Math.max(best, last - first + 1);                                // @width
        for (int k = q.size(); k > 0; k--) {
            Object[] e = q.poll(); TreeNode x = (TreeNode) e[0]; long i = (long) e[1] - first;   // @pop
            if (x.left != null) q.add(new Object[]{x.left, 2 * i});
            if (x.right != null) q.add(new Object[]{x.right, 2 * i + 1});
        }
    }
    return best;
}`,
    python: `
def width(root):
    best, q = 0, [(root, 0)]
    while q:
        first, last = q[0][1], q[-1][1]      # @level
        best = max(best, last - first + 1)   # @width
        nxt = []
        for x, i in q:
            i -= first                       # @pop
            if x.left: nxt.append((x.left, 2 * i))
            if x.right: nxt.append((x.right, 2 * i + 1))
        q = nxt
    return best`,
    js: `
function width(root) {
    let best = 0, q = [[root, 0]];
    while (q.length) {
        const first = q[0][1], last = q[q.length - 1][1];   // @level
        best = Math.max(best, last - first + 1);            // @width
        const next = [];
        for (let [x, i] of q) {
            i -= first;                                     // @pop
            if (x.left) next.push([x.left, 2 * i]);
            if (x.right) next.push([x.right, 2 * i + 1]);
        }
        q = next;
    }
    return best;
}`,
    c: `
long long width(struct Node* root) {
    struct Node* q[1024]; long long qi[1024]; int head = 0, tail = 0;
    long long best = 0; q[tail] = root; qi[tail++] = 0;
    while (head < tail) {
        long long first = qi[head], last = qi[tail - 1];         // @level
        if (last - first + 1 > best) best = last - first + 1;    // @width
        int end = tail;
        while (head < end) {
            struct Node* x = q[head]; long long i = qi[head++] - first;   // @pop
            if (x->left) { q[tail] = x->left; qi[tail++] = 2 * i; }
            if (x->right) { q[tail] = x->right; qi[tail++] = 2 * i + 1; }
        }
    }
    return best;
}`,
  },
  run: ({ tree }) =>
    traced((t) => {
      const T = levelTree(t, tree, { max: 14 })
      let q: [string, number][] = [[T.root!, 0]]
      let best = 0
      let bestIds: string[] = []
      let level = 0
      const doneIds: string[] = []
      const paint = (cur?: string) => {
        T.clear()
        for (const id of bestIds) T.role(id, 'best')
        if (cur) T.role(cur, 'active')
      }
      while (q.length) {
        for (const [id, i] of q) T.note(id, `#${i}`)
        const first = q[0][1]
        const last = q[q.length - 1][1]
        paint()
        t.step('level', `Level ${level}: positions run from ${first} to ${last}.`, { first, last, best })
        const w = last - first + 1
        if (w > best) {
          best = w
          bestIds = q.map(([id]) => id)
        }
        paint()
        t.step('width', `Width ${last} − ${first} + 1 = ${w}${w === best ? ' (the widest so far)' : ''}. The gaps between count: empty slots lie in between.`, { first, last, best })
        const next: [string, number][] = []
        for (const [x, i0] of q) {
          const i = i0 - first
          doneIds.push(x)
          const kids: string[] = []
          if (T.left(x)) {
            next.push([T.left(x)!, 2 * i])
            kids.push(`${T.v(T.left(x))} at ${2 * i}`)
          }
          if (T.right(x)) {
            next.push([T.right(x)!, 2 * i + 1])
            kids.push(`${T.v(T.right(x))} at ${2 * i + 1}`)
          }
          if (kids.length) {
            paint(x)
            t.step('pop', `${T.v(x)} has position ${i0}${first ? `, ${i} after subtracting the level's first (${first}) so numbers stay small` : ''}. Children: ${kids.join(', ')}.`, { first, last, best })
          }
        }
        q = next
        level++
      }
      paint()
      t.step('width', `Maximum width = ${best}. Re-basing each level at 0 keeps the numbers small even on a deep, thin tree, where 2^depth would overflow.`, { best })
    }),
}

export const algorithms3: Algorithm[] = [btRightView, btVertical, btPathSum, btPathPrefix, btLca, btBuildPreIn, btSerialize, btMorris, btWidth]
