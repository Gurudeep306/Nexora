import { trace } from '../../../engine/tracer'
import type { TTree } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { depths, levelTree, randomLevel } from './shared'

/* Binary trees — animations, part 2: height, balance, diameter, max path sum, mirror, symmetry. */

const TREE = (def: string) => ({ name: 'tree', label: 'Tree (level order, null = no child)', type: 'string' as const, default: def })

/** Roles: finished nodes stay 'done', the current one is 'active'. */
const paintDone = (T: TTree, finished: Iterable<string>, cur?: string | null) => {
  T.clear()
  for (const id of finished) T.role(id, 'done')
  if (cur) T.role(cur, 'active')
}

/* ───────────── 6. Height, bottom-up ───────────── */

export const btHeight: Algorithm = {
  id: 'bt-height',
  title: 'Height: ask the children, add one',
  blurb: 'A node cannot know its height until both children have answered. So the answers flow upwards: each node writes h = 1 + max(left, right) under itself, leaves first.',
  legend: { active: 'asking its children', done: 'height known' },
  inputs: [TREE('1 2 3 4 5 null 6 null null 7')],
  random: () => ({ tree: randomLevel(9) }),
  code: {
    pseudo: `
function height(node)
  if node = null: return 0                 // @null
  l ← height(node.left)                    // @left
  r ← height(node.right)                   // @right
  return 1 + max(l, r)                     // @ret`,
    cpp: `
int height(Node* node) {
    if (!node) return 0;                     // @null
    int l = height(node->left);              // @left
    int r = height(node->right);             // @right
    return 1 + max(l, r);                    // @ret
}`,
    java: `
int height(TreeNode node) {
    if (node == null) return 0;              // @null
    int l = height(node.left);               // @left
    int r = height(node.right);              // @right
    return 1 + Math.max(l, r);               // @ret
}`,
    python: `
def height(node):
    if node is None: return 0     # @null
    l = height(node.left)         # @left
    r = height(node.right)        # @right
    return 1 + max(l, r)          # @ret`,
    js: `
function height(node) {
    if (!node) return 0;                     // @null
    const l = height(node.left);             // @left
    const r = height(node.right);            // @right
    return 1 + Math.max(l, r);               // @ret
}`,
    c: `
int height(struct Node* node) {
    if (!node) return 0;                     // @null
    int l = height(node->left);              // @left
    int r = height(node->right);             // @right
    return 1 + (l > r ? l : r);              // @ret
}`,
  },
  run: ({ tree }) =>
    trace((t) => {
      const T = levelTree(t, tree, { max: 14 })
      const S = t.stack('calls', 'call stack')
      const fin: string[] = []
      const go = (id: string | null, parent: string | null, side: string): number => {
        if (!id) {
          if (parent) {
            paintDone(T, fin, parent)
            t.step('null', `${T.v(parent)} has no ${side} child: an empty tree has height 0.`)
          }
          return 0
        }
        S.push(`h(${T.v(id)})`)
        paintDone(T, fin, id)
        t.step('left', `height(${T.v(id)}) must first hear from its left child.`)
        const l = go(T.left(id), id, 'left')
        paintDone(T, fin, id)
        t.step('right', `Left of ${T.v(id)} answered ${l}. Now ask the right child.`, { l })
        const r = go(T.right(id), id, 'right')
        const h = 1 + Math.max(l, r)
        T.note(id, `h=${h}`)
        fin.push(id)
        paintDone(T, fin, id)
        S.pop()
        t.step('ret', `${T.v(id)}: 1 + max(${l}, ${r}) = ${h}. Return it to the parent.`, { l, r, h })
        return h
      }
      const h = go(T.root, null, '')
      paintDone(T, fin)
      t.step('ret', `The root's answer is the tree's height: ${h} (counting nodes on the longest root-to-leaf path). Each node answered once: O(n).`, { h })
    }),
}

/* ───────────── 7. Balanced check (height or -1) ───────────── */

export const btBalanced: Algorithm = {
  id: 'bt-balanced',
  title: 'Is it height-balanced? One pass, with a -1 alarm',
  blurb: 'Every node checks |left height − right height| ≤ 1. Instead of computing heights again and again, one bottom-up pass returns the height, or −1 as soon as something is unbalanced.',
  legend: { active: 'checking', done: 'balanced below', removed: 'unbalanced' },
  inputs: [TREE('1 2 3 4 5 null null 6 null null null 7')],
  random: () => ({ tree: randomLevel(9) }),
  code: {
    pseudo: `
function check(node)            // height, or −1 if unbalanced
  if node = null: return 0                       // @null
  l ← check(node.left); r ← check(node.right)    // @kids
  if l = −1 or r = −1 or |l − r| > 1: return −1  // @bad
  return 1 + max(l, r)                           // @ok`,
    cpp: `
int check(Node* node) {
    if (!node) return 0;                                   // @null
    int l = check(node->left), r = check(node->right);     // @kids
    if (l < 0 || r < 0 || abs(l - r) > 1) return -1;       // @bad
    return 1 + max(l, r);                                  // @ok
}
bool isBalanced(Node* root) { return check(root) >= 0; }`,
    java: `
int check(TreeNode node) {
    if (node == null) return 0;                            // @null
    int l = check(node.left), r = check(node.right);       // @kids
    if (l < 0 || r < 0 || Math.abs(l - r) > 1) return -1;  // @bad
    return 1 + Math.max(l, r);                             // @ok
}`,
    python: `
def check(node):
    if node is None: return 0                        # @null
    l, r = check(node.left), check(node.right)       # @kids
    if l < 0 or r < 0 or abs(l - r) > 1: return -1   # @bad
    return 1 + max(l, r)                             # @ok`,
    js: `
function check(node) {
    if (!node) return 0;                                   // @null
    const l = check(node.left), r = check(node.right);     // @kids
    if (l < 0 || r < 0 || Math.abs(l - r) > 1) return -1;  // @bad
    return 1 + Math.max(l, r);                             // @ok
}`,
    c: `
int check(struct Node* node) {
    if (!node) return 0;                                   // @null
    int l = check(node->left), r = check(node->right);     // @kids
    if (l < 0 || r < 0 || abs(l - r) > 1) return -1;       // @bad
    return 1 + (l > r ? l : r);                            // @ok
}`,
  },
  run: ({ tree }) =>
    trace((t) => {
      const T = levelTree(t, tree, { max: 14 })
      const fin: string[] = []
      const bad: string[] = []
      const paint = (cur?: string) => {
        paintDone(T, fin, cur)
        for (const b of bad) T.role(b, 'removed')
      }
      const go = (id: string | null): number => {
        if (!id) return 0
        const l = go(T.left(id))
        const r = go(T.right(id))
        paint(id)
        t.step('kids', `${T.v(id)}: left says ${l}, right says ${r}.`, { l, r })
        if (l < 0 || r < 0 || Math.abs(l - r) > 1) {
          bad.push(id)
          T.note(id, '−1')
          paint(id)
          t.step('bad', l < 0 || r < 0 ? `A child already reported −1, so ${T.v(id)} passes the alarm up without checking anything.` : `|${l} − ${r}| = ${Math.abs(l - r)} > 1: ${T.v(id)} is unbalanced. Return −1.`, { l, r })
          return -1
        }
        const h = 1 + Math.max(l, r)
        fin.push(id)
        T.note(id, `h=${h}`)
        paint(id)
        t.step('ok', `|${l} − ${r}| ≤ 1, so ${T.v(id)} is balanced with height ${h}.`, { l, r })
        return h
      }
      const res = go(T.root)
      paint()
      t.step(res < 0 ? 'bad' : 'ok', res < 0 ? 'The root got −1: the tree is NOT height-balanced. One pass, O(n).' : `The root returned ${res}: the tree is height-balanced. One pass, O(n), instead of O(n²) for "compute height at every node".`)
    }),
}

/* ───────────── 8. Diameter ───────────── */

export const btDiameter: Algorithm = {
  id: 'bt-diameter',
  title: 'Diameter: the longest path bends at one node',
  blurb: 'Every path has a highest node where it bends. At each node the longest path bending there has length left height + right height. Compute heights bottom-up and keep the best sum.',
  legend: { active: 'bend point being tried', done: 'height known', best: 'best path so far' },
  inputs: [TREE('1 2 3 4 5 null null 6 null null 7 8 null null 9')],
  random: () => ({ tree: randomLevel(10) }),
  code: {
    pseudo: `
best ← 0
function h(node)
  if node = null: return 0                // @null
  l ← h(node.left); r ← h(node.right)     // @kids
  best ← max(best, l + r)                 // @bend
  return 1 + max(l, r)                    // @ret`,
    cpp: `
int best = 0;
int h(Node* node) {
    if (!node) return 0;                          // @null
    int l = h(node->left), r = h(node->right);    // @kids
    best = max(best, l + r);  // edges through node   // @bend
    return 1 + max(l, r);                         // @ret
}`,
    java: `
int best = 0;
int h(TreeNode node) {
    if (node == null) return 0;                   // @null
    int l = h(node.left), r = h(node.right);      // @kids
    best = Math.max(best, l + r);                 // @bend
    return 1 + Math.max(l, r);                    // @ret
}`,
    python: `
def diameter(root):
    best = 0
    def h(node):
        nonlocal best
        if node is None: return 0             # @null
        l, r = h(node.left), h(node.right)    # @kids
        best = max(best, l + r)               # @bend
        return 1 + max(l, r)                  # @ret
    h(root)
    return best`,
    js: `
function diameter(root) {
    let best = 0;
    const h = (node) => {
        if (!node) return 0;                      // @null
        const l = h(node.left), r = h(node.right);    // @kids
        best = Math.max(best, l + r);             // @bend
        return 1 + Math.max(l, r);                // @ret
    };
    h(root);
    return best;
}`,
    c: `
int best = 0;
int h(struct Node* node) {
    if (!node) return 0;                          // @null
    int l = h(node->left), r = h(node->right);    // @kids
    if (l + r > best) best = l + r;               // @bend
    return 1 + (l > r ? l : r);                   // @ret
}`,
  },
  run: ({ tree }) =>
    trace((t) => {
      const T = levelTree(t, tree, { max: 14 })
      const fin: string[] = []
      const hOf = new Map<string, number>()
      let best = 0
      let bestPath: string[] = []
      // the longest downward chain from a node (ids), following the taller child
      const chain = (id: string | null): string[] => {
        if (!id) return []
        const l = hOf.get(T.left(id) ?? '') ?? 0
        const r = hOf.get(T.right(id) ?? '') ?? 0
        return [id, ...chain(l >= r ? T.left(id) : T.right(id))]
      }
      const paint = (cur?: string) => {
        paintDone(T, fin, undefined)
        for (const id of bestPath) T.role(id, 'best')
        if (cur) T.role(cur, 'active')
      }
      const go = (id: string | null): number => {
        if (!id) return 0
        const l = go(T.left(id))
        const r = go(T.right(id))
        paint(id)
        t.step('kids', `At ${T.v(id)}: the left side reaches ${l} node${l === 1 ? '' : 's'} down, the right side ${r}.`, { l, r, best })
        if (l + r > best) {
          best = l + r
          bestPath = [...chain(T.left(id)).reverse(), id, ...chain(T.right(id))]
          paint(id)
          t.step('bend', `A path bending at ${T.v(id)} has ${l} + ${r} = ${l + r} edges: a new best.`, { l, r, best })
        } else {
          t.step('bend', `Bending at ${T.v(id)} gives ${l + r} edges, not more than the best ${best}.`, { l, r, best })
        }
        const h = 1 + Math.max(l, r)
        hOf.set(id, h)
        fin.push(id)
        T.note(id, `h=${h}`)
        paint(id)
        t.step('ret', `Return height ${h} to the parent: the parent only needs the taller side.`, { l, r, best })
        return h
      }
      go(T.root)
      paint()
      t.step('ret', `Diameter = ${best} edges, along ${bestPath.map((id) => T.v(id)).join(' – ')}. It need not pass through the root.`, { best })
    }),
}

/* ───────────── 9. Maximum path sum ───────────── */

export const btMaxPath: Algorithm = {
  id: 'bt-max-path',
  title: 'Maximum path sum: drop the negative branches',
  blurb: 'Same shape as the diameter, with sums instead of lengths. A child that offers a negative sum is ignored (take 0). The answer is the best "left + node + right"; the parent only gets one arm.',
  legend: { active: 'bend point', done: 'gain known', best: 'best path so far' },
  inputs: [TREE('-10 9 20 null null 15 7 null null -3')],
  random: () => ({ tree: randomLevel(9, -10, 15) }),
  code: {
    pseudo: `
best ← −∞
function gain(node)                         // best downward sum from node
  if node = null: return 0                  // @null
  l ← max(0, gain(node.left))               // @left
  r ← max(0, gain(node.right))              // @right
  best ← max(best, node.val + l + r)        // @bend
  return node.val + max(l, r)               // @ret`,
    cpp: `
long long best = LLONG_MIN;
long long gain(Node* node) {
    if (!node) return 0;                                  // @null
    long long l = max(0LL, gain(node->left));             // @left
    long long r = max(0LL, gain(node->right));            // @right
    best = max(best, node->val + l + r);                  // @bend
    return node->val + max(l, r);                         // @ret
}`,
    java: `
long best = Long.MIN_VALUE;
long gain(TreeNode node) {
    if (node == null) return 0;                           // @null
    long l = Math.max(0, gain(node.left));                // @left
    long r = Math.max(0, gain(node.right));               // @right
    best = Math.max(best, node.val + l + r);              // @bend
    return node.val + Math.max(l, r);                     // @ret
}`,
    python: `
def max_path(root):
    best = float('-inf')
    def gain(node):
        nonlocal best
        if node is None: return 0                # @null
        l = max(0, gain(node.left))              # @left
        r = max(0, gain(node.right))             # @right
        best = max(best, node.val + l + r)       # @bend
        return node.val + max(l, r)              # @ret
    gain(root)
    return best`,
    js: `
function maxPath(root) {
    let best = -Infinity;
    const gain = (node) => {
        if (!node) return 0;                          // @null
        const l = Math.max(0, gain(node.left));       // @left
        const r = Math.max(0, gain(node.right));      // @right
        best = Math.max(best, node.val + l + r);      // @bend
        return node.val + Math.max(l, r);             // @ret
    };
    gain(root);
    return best;
}`,
    c: `
long long best = LLONG_MIN;
long long gain(struct Node* node) {
    if (!node) return 0;                                  // @null
    long long l = gain(node->left);  if (l < 0) l = 0;    // @left
    long long r = gain(node->right); if (r < 0) r = 0;    // @right
    if (node->val + l + r > best) best = node->val + l + r;   // @bend
    return node->val + (l > r ? l : r);                   // @ret
}`,
  },
  run: ({ tree }) =>
    trace((t) => {
      const T = levelTree(t, tree, { max: 14, lo: -99, hi: 99 })
      const fin: string[] = []
      const g = new Map<string, number>()
      let best = -Infinity
      let bestIds: string[] = []
      const arm = (id: string | null): string[] => {
        if (!id || (g.get(id) ?? 0) <= 0) return []
        const l = Math.max(0, g.get(T.left(id) ?? '') ?? 0)
        const r = Math.max(0, g.get(T.right(id) ?? '') ?? 0)
        if (l === 0 && r === 0) return [id]
        return [id, ...arm(l >= r ? T.left(id) : T.right(id))]
      }
      const paint = (cur?: string) => {
        paintDone(T, fin)
        for (const id of bestIds) T.role(id, 'best')
        if (cur) T.role(cur, 'active')
      }
      const go = (id: string | null): number => {
        if (!id) return 0
        const gl = go(T.left(id))
        const l = Math.max(0, gl)
        paint(id)
        t.step('left', T.left(id) ? `Left arm of ${T.v(id)} offers ${gl}${gl < 0 ? ', which is negative: take 0 instead (just don’t go there)' : ''}.` : `${T.v(id)} has no left child: its left arm is 0.`, { l, best: best === -Infinity ? '-∞' : best })
        const gr = go(T.right(id))
        const r = Math.max(0, gr)
        paint(id)
        t.step('right', T.right(id) ? `Right arm of ${T.v(id)} offers ${gr}${gr < 0 ? ': negative, take 0' : ''}.` : `${T.v(id)} has no right child: its right arm is 0.`, { l, r, best: best === -Infinity ? '-∞' : best })
        const v = T.v(id) as number
        const through = v + l + r
        if (through > best) {
          best = through
          const la = l > 0 ? arm(T.left(id)).reverse() : []
          const ra = r > 0 ? arm(T.right(id)) : []
          bestIds = [...la, id, ...ra]
        }
        paint(id)
        t.step('bend', `Path bending at ${v}: ${l} + ${v} + ${r} = ${through}. Best so far ${best}.`, { l, r, best })
        const up = v + Math.max(l, r)
        g.set(id, up)
        fin.push(id)
        T.note(id, `g=${up}`)
        paint(id)
        t.step('ret', `Give the parent only one arm: ${v} + max(${l}, ${r}) = ${up}. A path cannot fork.`, { l, r, best })
        return up
      }
      go(T.root)
      paint()
      t.step('ret', `Maximum path sum = ${best}, along ${bestIds.map((id) => T.v(id)).join(' – ')}.`, { best })
    }),
}

/* ───────────── 10. Mirror (invert) ───────────── */

export const btInvert: Algorithm = {
  id: 'bt-invert',
  title: 'Mirror a tree: swap the children everywhere',
  blurb: 'At every node, swap left and right. Order does not matter: preorder, postorder or BFS all give the same mirror, because each swap only touches one node.',
  legend: { active: 'swapping here', done: 'mirrored' },
  inputs: [TREE('4 2 7 1 3 6 9')],
  random: () => ({ tree: randomLevel(8) }),
  code: {
    pseudo: `
function invert(node)
  if node = null: return null                       // @null
  swap(node.left, node.right)                       // @swap
  invert(node.left); invert(node.right)             // @down
  return node`,
    cpp: `
Node* invert(Node* node) {
    if (!node) return nullptr;                       // @null
    swap(node->left, node->right);                   // @swap
    invert(node->left); invert(node->right);         // @down
    return node;
}`,
    java: `
TreeNode invert(TreeNode node) {
    if (node == null) return null;                   // @null
    TreeNode t = node.left; node.left = node.right; node.right = t;   // @swap
    invert(node.left); invert(node.right);           // @down
    return node;
}`,
    python: `
def invert(node):
    if node is None: return None                         # @null
    node.left, node.right = node.right, node.left        # @swap
    invert(node.left); invert(node.right)                # @down
    return node`,
    js: `
function invert(node) {
    if (!node) return null;                                  // @null
    [node.left, node.right] = [node.right, node.left];       // @swap
    invert(node.left); invert(node.right);                   // @down
    return node;
}`,
    c: `
struct Node* invert(struct Node* node) {
    if (!node) return NULL;                                  // @null
    struct Node* t = node->left; node->left = node->right; node->right = t;   // @swap
    invert(node->left); invert(node->right);                 // @down
    return node;
}`,
  },
  run: ({ tree }) =>
    trace((t) => {
      const T = levelTree(t, tree, { max: 14 })
      const fin: string[] = []
      const go = (id: string | null) => {
        if (!id) return
        paintDone(T, fin, id)
        const l = T.left(id)
        const r = T.right(id)
        t.step('down', `Visit ${T.v(id)}: left is ${l ? T.v(l) : 'null'}, right is ${r ? T.v(r) : 'null'}.`)
        T.setChild(id, 0, r).setChild(id, 1, l)
        fin.push(id)
        paintDone(T, fin, id)
        t.step('swap', l || r ? `Swap them: ${T.v(id)}'s children trade sides (their whole subtrees move with them).` : `${T.v(id)} is a leaf: swapping two nulls changes nothing.`)
        go(T.left(id))
        go(T.right(id))
      }
      go(T.root)
      paintDone(T, fin)
      t.step('null', 'Every node swapped its children once: the tree is now its own mirror image. O(n) time, O(h) stack.')
    }),
}

/* ───────────── 11. Symmetric tree ───────────── */

export const btSymmetric: Algorithm = {
  id: 'bt-symmetric',
  title: 'Is it a mirror of itself? Walk two pointers outside-in',
  blurb: 'Compare the left subtree with the right subtree, mirrored: outer with outer (a.left with b.right) and inner with inner (a.right with b.left).',
  legend: { compare: 'the pair compared now', done: 'matched', removed: 'mismatch' },
  inputs: [TREE('1 2 2 3 4 4 3 null 5 null null null null 5')],
  random: () => {
    // half the time a symmetric tree
    if (Math.random() < 0.5) return { tree: '1 2 2 3 4 4 3' }
    return { tree: randomLevel(7, 1, 3) }
  },
  code: {
    pseudo: `
function mirror(a, b)
  if a = null and b = null: return true            // @both
  if a = null or b = null or a.val ≠ b.val: return false   // @cmp
  return mirror(a.left, b.right) and mirror(a.right, b.left)   // @recurse`,
    cpp: `
bool mirror(Node* a, Node* b) {
    if (!a && !b) return true;                                   // @both
    if (!a || !b || a->val != b->val) return false;              // @cmp
    return mirror(a->left, b->right) && mirror(a->right, b->left);   // @recurse
}
bool isSymmetric(Node* root) { return mirror(root->left, root->right); }`,
    java: `
boolean mirror(TreeNode a, TreeNode b) {
    if (a == null && b == null) return true;                     // @both
    if (a == null || b == null || a.val != b.val) return false;  // @cmp
    return mirror(a.left, b.right) && mirror(a.right, b.left);   // @recurse
}`,
    python: `
def mirror(a, b):
    if a is None and b is None: return True                    # @both
    if a is None or b is None or a.val != b.val: return False  # @cmp
    return mirror(a.left, b.right) and mirror(a.right, b.left) # @recurse`,
    js: `
function mirror(a, b) {
    if (!a && !b) return true;                                   // @both
    if (!a || !b || a.val !== b.val) return false;               // @cmp
    return mirror(a.left, b.right) && mirror(a.right, b.left);   // @recurse
}`,
    c: `
int mirror(struct Node* a, struct Node* b) {
    if (!a && !b) return 1;                                      // @both
    if (!a || !b || a->val != b->val) return 0;                  // @cmp
    return mirror(a->left, b->right) && mirror(a->right, b->left);   // @recurse
}`,
  },
  run: ({ tree }) =>
    trace((t) => {
      const T = levelTree(t, tree, { max: 15 })
      const ok: string[] = []
      const paint = (a: string | null, b: string | null, bad = false) => {
        T.clear()
        for (const id of ok) T.role(id, 'done')
        if (a) T.role(a, bad ? 'removed' : 'compare')
        if (b) T.role(b, bad ? 'removed' : 'compare')
        T.ptr('a', a).ptr('b', b)
      }
      const nm = (x: string | null) => (x ? String(T.v(x)) : 'null')
      const go = (a: string | null, b: string | null): boolean => {
        if (!a && !b) return true
        paint(a, b)
        if (!a || !b || T.v(a) !== T.v(b)) {
          paint(a, b, true)
          t.step('cmp', !a || !b ? `One side is ${nm(a)} and the other is ${nm(b)}: a node faces an empty spot. Not a mirror.` : `${T.v(a)} ≠ ${T.v(b)}: mirror positions hold different values. Not a mirror.`)
          return false
        }
        ok.push(a, b)
        paint(a, b)
        t.step('recurse', `${T.v(a)} = ${T.v(b)}. Next compare outer with outer (${nm(T.left(a))} with ${nm(T.right(b))}), then inner with inner (${nm(T.right(a))} with ${nm(T.left(b))}).`)
        return go(T.left(a), T.right(b)) && go(T.right(a), T.left(b))
      }
      const root = T.root!
      T.role(root, 'done')
      t.step('both', `The root mirrors itself. The question is whether ${nm(T.left(root))}'s subtree mirrors ${nm(T.right(root))}'s.`)
      const res = go(T.left(root), T.right(root))
      T.ptr('a', undefined).ptr('b', undefined)
      if (res) {
        T.clear()
        for (const id of ok) T.role(id, 'done')
        T.role(root, 'done')
      }
      t.step(res ? 'both' : 'cmp', res ? 'Every mirrored pair matched: the tree is symmetric.' : 'One mismatch is enough: the tree is not symmetric. The walk stopped early.')
    }),
}

/* ───────────── 12. Depth of every node (for the anatomy lesson) ───────────── */

export const btAnatomy: Algorithm = {
  id: 'bt-anatomy',
  title: 'Anatomy of a tree: depth, leaves and levels',
  blurb: 'Walk the tree from the root, writing each node’s depth (edges from the root). Nodes with no children are leaves.',
  legend: { active: 'visiting', done: 'internal node', found: 'leaf' },
  inputs: [TREE('8 3 10 1 6 null 14 null null 4 7 13')],
  random: () => ({ tree: randomLevel(9) }),
  code: {
    pseudo: `
function walk(node, d)
  if node = null: return                      // @null
  node.depth ← d                              // @depth
  if node.left = null and node.right = null: leaves ← leaves + 1   // @leaf
  walk(node.left, d + 1); walk(node.right, d + 1)                  // @down`,
    cpp: `
int leaves = 0;
void walk(Node* node, int d) {
    if (!node) return;                                 // @null
    node->depth = d;                                   // @depth
    if (!node->left && !node->right) leaves++;         // @leaf
    walk(node->left, d + 1); walk(node->right, d + 1); // @down
}`,
    java: `
int leaves = 0;
void walk(TreeNode node, int d) {
    if (node == null) return;                              // @null
    node.depth = d;                                        // @depth
    if (node.left == null && node.right == null) leaves++; // @leaf
    walk(node.left, d + 1); walk(node.right, d + 1);       // @down
}`,
    python: `
def walk(node, d):
    global leaves
    if node is None: return                            # @null
    node.depth = d                                     # @depth
    if node.left is None and node.right is None:       # @leaf
        leaves += 1
    walk(node.left, d + 1); walk(node.right, d + 1)    # @down`,
    js: `
let leaves = 0;
function walk(node, d) {
    if (!node) return;                                 // @null
    node.depth = d;                                    // @depth
    if (!node.left && !node.right) leaves++;           // @leaf
    walk(node.left, d + 1); walk(node.right, d + 1);   // @down
}`,
    c: `
int leaves = 0;
void walk(struct Node* node, int d) {
    if (!node) return;                                     // @null
    node->depth = d;                                       // @depth
    if (!node->left && !node->right) leaves++;             // @leaf
    walk(node->left, d + 1); walk(node->right, d + 1);     // @down
}`,
  },
  run: ({ tree }) =>
    trace((t) => {
      const T = levelTree(t, tree, { max: 15 })
      const D = depths(T)
      const seen: string[] = []
      let leaves = 0
      let n = 0
      const go = (id: string | null) => {
        if (!id) return
        n++
        T.note(id, `d=${D.get(id)}`)
        T.clear()
        for (const s of seen) T.role(s, T.children(s).length ? 'done' : 'found')
        T.role(id, 'active')
        t.step('depth', id === T.root ? `${T.v(id)} is the root: depth 0, no parent.` : `${T.v(id)} is ${D.get(id)} edge${D.get(id) === 1 ? '' : 's'} below the root: depth ${D.get(id)}. Its parent is ${T.v(T.parent(id))}.`, { nodes: n, leaves })
        seen.push(id)
        if (!T.children(id).length) {
          leaves++
          T.role(id, 'found')
          t.step('leaf', `${T.v(id)} has no children: a leaf.`, { nodes: n, leaves })
        }
        go(T.left(id))
        go(T.right(id))
      }
      go(T.root)
      T.clear()
      for (const s of seen) T.role(s, T.children(s).length ? 'done' : 'found')
      const h = Math.max(...D.values())
      t.step('down', `${n} nodes, ${leaves} leaves, ${n - leaves} internal nodes. The deepest node has depth ${h}, so the tree has ${h + 1} levels: height ${h + 1} counting nodes, ${h} counting edges.`, { nodes: n, leaves })
    }),
}

export const algorithms2: Algorithm[] = [btHeight, btBalanced, btDiameter, btMaxPath, btInvert, btSymmetric, btAnatomy]
