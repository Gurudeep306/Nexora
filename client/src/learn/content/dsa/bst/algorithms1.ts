import type { TTree } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { bstOf, inorderIds, KEYS, keysOf, keysText, levelTree, randomKeys, traced } from './shared'

/* Binary search trees — animations, part 1: the rule, search, insert, delete, successor, validate. */

const NUM = (name: string, label: string, def: number) => ({ name, label, type: 'number' as const, default: String(def) })
const TREE = (def: string) => ({ name: 'tree', label: 'Tree (level order, null = no child)', type: 'string' as const, default: def })

/** Light the walked path as edges (lines never crowd the one current node). */
function pathEdges(T: TTree, path: string[]) {
  for (let k = 1; k < path.length; k++) T.edgeRole(path[k - 1], path[k], 'active')
}

/* ───────────── 1. Build by inserting ───────────── */

export const bstBuild: Algorithm = {
  id: 'bst-build',
  title: 'Build a BST: every key walks down to its place',
  blurb: 'Each new key starts at the root. Smaller goes left, larger goes right, until an empty spot appears. That spot is the only place where the BST rule still holds.',
  legend: { active: 'compared now', new: 'just placed' },
  inputs: [KEYS('50 30 70 20 40 60 80 35', 12)],
  random: () => ({ keys: keysText(randomKeys(8)) }),
  code: {
    pseudo: `
function insert(root, key)
  if root = null: return new Node(key)            // @root
  cur ← root
  loop
    if key < cur.key                               // @cmp
      if cur.left = null: cur.left ← new Node(key); stop    // @place
      cur ← cur.left                               // @go
    else
      if cur.right = null: cur.right ← new Node(key); stop  // @place
      cur ← cur.right                              // @go`,
    cpp: `
Node* insert(Node* root, int key) {
    if (!root) return new Node(key);                     // @root
    Node* cur = root;
    while (true) {
        if (key < cur->key) {                            // @cmp
            if (!cur->left) { cur->left = new Node(key); break; }   // @place
            cur = cur->left;                             // @go
        } else {
            if (!cur->right) { cur->right = new Node(key); break; } // @place
            cur = cur->right;                            // @go
        }
    }
    return root;
}`,
    java: `
TreeNode insert(TreeNode root, int key) {
    if (root == null) return new TreeNode(key);          // @root
    TreeNode cur = root;
    while (true) {
        if (key < cur.key) {                             // @cmp
            if (cur.left == null) { cur.left = new TreeNode(key); break; }   // @place
            cur = cur.left;                              // @go
        } else {
            if (cur.right == null) { cur.right = new TreeNode(key); break; } // @place
            cur = cur.right;                             // @go
        }
    }
    return root;
}`,
    python: `
def insert(root, key):
    if root is None: return Node(key)        # @root
    cur = root
    while True:
        if key < cur.key:                    # @cmp
            if cur.left is None:
                cur.left = Node(key); break  # @place
            cur = cur.left                   # @go
        else:
            if cur.right is None:
                cur.right = Node(key); break # @place
            cur = cur.right                  # @go
    return root`,
    js: `
function insert(root, key) {
    if (!root) return new Node(key);                     // @root
    let cur = root;
    while (true) {
        if (key < cur.key) {                             // @cmp
            if (!cur.left) { cur.left = new Node(key); break; }   // @place
            cur = cur.left;                              // @go
        } else {
            if (!cur.right) { cur.right = new Node(key); break; } // @place
            cur = cur.right;                             // @go
        }
    }
    return root;
}`,
    c: `
struct Node* insert(struct Node* root, int key) {
    if (!root) return newNode(key);                      // @root
    struct Node* cur = root;
    while (1) {
        if (key < cur->key) {                            // @cmp
            if (!cur->left) { cur->left = newNode(key); break; }   // @place
            cur = cur->left;                             // @go
        } else {
            if (!cur->right) { cur->right = newNode(key); break; } // @place
            cur = cur->right;                            // @go
        }
    }
    return root;
}`,
  },
  run: ({ keys }) =>
    traced((t) => {
      const ks = keysOf(keys, 12)
      const T = t.tree('T', { binary: true, label: 'BST' })
      const A = t.array('keys', ks, { label: 'keys to insert' })
      ks.forEach((key, i) => {
        A.clear()
        for (let k = 0; k < i; k++) A.role(k, 'done')
        A.role(i, 'active').ptr('next', i)
        if (!T.root) {
          const id = T.node(key)
          T.setRoot(id).clear().role(id, 'new')
          t.step('root', `The tree is empty, so ${key} becomes the root. Every later key starts its walk here.`, { key })
          return
        }
        let cur: string = T.root
        const path = [cur]
        for (;;) {
          const cv = T.v(cur) as number
          const left = key < cv
          T.clear().role(cur, 'active')
          pathEdges(T, path)
          t.step('cmp', `${key} ${left ? '<' : '>'} ${cv}: go ${left ? 'left' : 'right'}.`, { key, cur: cv })
          const next = left ? T.left(cur) : T.right(cur)
          if (!next) {
            const id = T.node(key)
            T.setChild(cur, left ? 0 : 1, id)
            T.clear().role(id, 'new')
            pathEdges(T, [...path, id])
            t.step('place', `${cv} has no ${left ? 'left' : 'right'} child: ${key} goes there. It took ${path.length} comparison${path.length > 1 ? 's' : ''}.`, { key })
            return
          }
          cur = next
          path.push(cur)
        }
      })
      T.clear()
      A.clear()
      for (let k = 0; k < ks.length; k++) A.role(k, 'done')
      t.step('place', 'Done. Read the tree left to right and the keys come out sorted. A different insertion order gives a different shape for the same keys.')
    }),
}

/* ───────────── 2. Inorder is sorted ───────────── */

export const bstInorder: Algorithm = {
  id: 'bst-inorder',
  title: 'Inorder of a BST comes out sorted',
  blurb: 'Inorder prints the left subtree, then the node, then the right subtree. In a BST, everything left is smaller and everything right is larger, so the keys appear in increasing order.',
  legend: { active: 'visited now', found: 'printed' },
  inputs: [KEYS('50 30 70 20 40 60 80 35 65', 12)],
  random: () => ({ keys: keysText(randomKeys(9)) }),
  code: {
    pseudo: `
function inorder(node)
  if node = null: return
  inorder(node.left)              // @left
  print node.key                  // @visit
  inorder(node.right)             // @right`,
    cpp: `
void inorder(Node* node, vector<int>& out) {
    if (!node) return;
    inorder(node->left, out);                // @left
    out.push_back(node->key);                // @visit
    inorder(node->right, out);               // @right
}`,
    java: `
void inorder(TreeNode node, List<Integer> out) {
    if (node == null) return;
    inorder(node.left, out);                 // @left
    out.add(node.key);                       // @visit
    inorder(node.right, out);                // @right
}`,
    python: `
def inorder(node, out):
    if node is None: return
    inorder(node.left, out)       # @left
    out.append(node.key)          # @visit
    inorder(node.right, out)      # @right`,
    js: `
function inorder(node, out) {
    if (!node) return;
    inorder(node.left, out);                 // @left
    out.push(node.key);                      // @visit
    inorder(node.right, out);                // @right
}`,
    c: `
void inorder(struct Node* node, int* out, int* n) {
    if (!node) return;
    inorder(node->left, out, n);             // @left
    out[(*n)++] = node->key;                 // @visit
    inorder(node->right, out, n);            // @right
}`,
  },
  run: ({ keys }) =>
    traced((t) => {
      const ks = keysOf(keys, 12)
      const T = bstOf(t, ks)
      const O = t.array('out', [], { label: 'printed so far' })
      const printed: string[] = []
      const paint = (cur: string) => {
        T.clear()
        for (const p of printed) T.role(p, 'found')
        T.role(cur, 'active')
      }
      const go = (id: string | null) => {
        if (!id) return
        if (T.left(id)) {
          paint(id)
          t.step('left', `At ${T.v(id)}: its left subtree holds only smaller keys, so print all of them first.`)
          go(T.left(id))
        }
        printed.push(id)
        O.push(T.v(id) as number)
        O.clear().role(O.length - 1, 'new')
        paint(id)
        t.step('visit', `Print ${T.v(id)}. Everything smaller is already printed${T.right(id) ? '; the larger keys on its right come next' : ''}.`)
        if (T.right(id)) {
          paint(id)
          t.step('right', `Now the right subtree of ${T.v(id)}: all larger than ${T.v(id)}.`)
          go(T.right(id))
        }
      }
      go(T.root)
      T.clear()
      O.clear()
      t.step('visit', `Out came ${O.values().join(', ')}: sorted. This is the BST's defining promise, and the quickest way to check one.`)
    }),
}

/* ───────────── 3. Search ───────────── */

export const bstSearch: Algorithm = {
  id: 'bst-search',
  title: 'Search: one comparison throws away half the tree',
  blurb: 'Compare the key with the current node. Equal: found. Smaller: the key can only be in the left subtree. Larger: only in the right. Each step goes one level down.',
  legend: { active: 'compared now', found: 'found' },
  inputs: [KEYS('50 30 70 20 40 60 80 35 45 65'), NUM('key', 'Search for', 45)],
  random: () => {
    const ks = randomKeys(10)
    return { keys: keysText(ks), key: String(Math.random() < 0.7 ? ks[rint(0, ks.length - 1)] : rint(1, 99)) }
  },
  code: {
    pseudo: `
function search(node, key)
  while node ≠ null
    if key = node.key: return node          // @found
    if key < node.key: node ← node.left     // @left
    else node ← node.right                  // @right
  return null                               // @miss`,
    cpp: `
Node* search(Node* node, int key) {
    while (node) {
        if (key == node->key) return node;           // @found
        if (key < node->key) node = node->left;      // @left
        else node = node->right;                     // @right
    }
    return nullptr;                                  // @miss
}`,
    java: `
TreeNode search(TreeNode node, int key) {
    while (node != null) {
        if (key == node.key) return node;            // @found
        if (key < node.key) node = node.left;        // @left
        else node = node.right;                      // @right
    }
    return null;                                     // @miss
}`,
    python: `
def search(node, key):
    while node is not None:
        if key == node.key: return node     # @found
        if key < node.key: node = node.left # @left
        else: node = node.right             # @right
    return None                             # @miss`,
    js: `
function search(node, key) {
    while (node) {
        if (key === node.key) return node;           // @found
        if (key < node.key) node = node.left;        // @left
        else node = node.right;                      // @right
    }
    return null;                                     // @miss
}`,
    c: `
struct Node* search(struct Node* node, int key) {
    while (node) {
        if (key == node->key) return node;           // @found
        if (key < node->key) node = node->left;      // @left
        else node = node->right;                     // @right
    }
    return NULL;                                     // @miss
}`,
  },
  run: ({ keys, key }) =>
    traced((t) => {
      const ks = keysOf(keys)
      const k = Number(key)
      const T = bstOf(t, ks)
      let cur: string | null = T.root
      const path: string[] = []
      let steps = 0
      while (cur) {
        path.push(cur)
        steps++
        const cv = T.v(cur) as number
        T.clear()
        pathEdges(T, path)
        if (k === cv) {
          T.role(cur, 'found')
          t.step('found', `${k} = ${cv}: found after ${steps} comparison${steps > 1 ? 's' : ''}. The tree has ${ks.length} keys, but the walk only touched one per level.`, { key: k, cur: cv })
          return
        }
        T.role(cur, 'active')
        const left = k < cv
        const skipped = left ? T.right(cur) : T.left(cur)
        t.step(left ? 'left' : 'right', `${k} ${left ? '<' : '>'} ${cv}: it can only be ${left ? 'left' : 'right'}.${skipped ? ` The whole ${left ? 'right' : 'left'} subtree is skipped.` : ''}`, { key: k, cur: cv })
        cur = left ? T.left(cur) : T.right(cur)
      }
      T.clear()
      pathEdges(T, path)
      t.step('miss', `Fell off the tree: ${k} is not here. If it were, it would have to be exactly where the walk ended, so this is also where insert would put it.`, { key: k })
    }),
}

/* ───────────── 4. Delete ───────────── */

export const bstDelete: Algorithm = {
  id: 'bst-delete',
  title: 'Delete: three cases, and the successor trick',
  blurb: 'A leaf just goes. A node with one child is replaced by that child. A node with two children takes the key of its inorder successor (the smallest key on its right), and that successor, which has no left child, is deleted instead.',
  legend: { active: 'walking', removed: 'to delete', compare: 'successor' },
  inputs: [KEYS('50 30 70 20 40 60 80 35 45 65'), NUM('key', 'Delete', 30)],
  random: () => {
    const ks = randomKeys(10)
    return { keys: keysText(ks), key: String(ks[rint(0, ks.length - 1)]) }
  },
  code: {
    pseudo: `
function delete(node, key)
  if node = null: return null
  if key < node.key: node.left ← delete(node.left, key)      // @find
  else if key > node.key: node.right ← delete(node.right, key) // @find
  else
    if node.left = null: return node.right       // @one
    if node.right = null: return node.left       // @one
    s ← leftmost node of node.right              // @succ
    node.key ← s.key                             // @copy
    node.right ← delete(node.right, s.key)       // @copy
  return node`,
    cpp: `
Node* del(Node* node, int key) {
    if (!node) return nullptr;
    if (key < node->key) node->left = del(node->left, key);          // @find
    else if (key > node->key) node->right = del(node->right, key);   // @find
    else {
        if (!node->left) return node->right;                         // @one
        if (!node->right) return node->left;                         // @one
        Node* s = node->right;
        while (s->left) s = s->left;                                 // @succ
        node->key = s->key;                                          // @copy
        node->right = del(node->right, s->key);                      // @copy
    }
    return node;
}`,
    java: `
TreeNode del(TreeNode node, int key) {
    if (node == null) return null;
    if (key < node.key) node.left = del(node.left, key);             // @find
    else if (key > node.key) node.right = del(node.right, key);      // @find
    else {
        if (node.left == null) return node.right;                    // @one
        if (node.right == null) return node.left;                    // @one
        TreeNode s = node.right;
        while (s.left != null) s = s.left;                           // @succ
        node.key = s.key;                                            // @copy
        node.right = del(node.right, s.key);                         // @copy
    }
    return node;
}`,
    python: `
def delete(node, key):
    if node is None: return None
    if key < node.key: node.left = delete(node.left, key)      # @find
    elif key > node.key: node.right = delete(node.right, key)  # @find
    else:
        if node.left is None: return node.right    # @one
        if node.right is None: return node.left    # @one
        s = node.right
        while s.left: s = s.left                   # @succ
        node.key = s.key                           # @copy
        node.right = delete(node.right, s.key)     # @copy
    return node`,
    js: `
function del(node, key) {
    if (!node) return null;
    if (key < node.key) node.left = del(node.left, key);             // @find
    else if (key > node.key) node.right = del(node.right, key);      // @find
    else {
        if (!node.left) return node.right;                           // @one
        if (!node.right) return node.left;                           // @one
        let s = node.right;
        while (s.left) s = s.left;                                   // @succ
        node.key = s.key;                                            // @copy
        node.right = del(node.right, s.key);                         // @copy
    }
    return node;
}`,
    c: `
struct Node* del(struct Node* node, int key) {
    if (!node) return NULL;
    if (key < node->key) node->left = del(node->left, key);          // @find
    else if (key > node->key) node->right = del(node->right, key);   // @find
    else {
        if (!node->left) { struct Node* r = node->right; free(node); return r; }  // @one
        if (!node->right) { struct Node* l = node->left; free(node); return l; }  // @one
        struct Node* s = node->right;
        while (s->left) s = s->left;                                 // @succ
        node->key = s->key;                                          // @copy
        node->right = del(node->right, s->key);                      // @copy
    }
    return node;
}`,
  },
  run: ({ keys, key }) =>
    traced((t) => {
      const ks = keysOf(keys)
      const k = Number(key)
      const T = bstOf(t, ks)
      // walk to the node, remembering the parent
      let cur: string | null = T.root
      let parent: string | null = null
      const path: string[] = []
      while (cur && T.v(cur) !== k) {
        path.push(cur)
        T.clear().role(cur, 'active')
        pathEdges(T, path)
        const left: boolean = k < (T.v(cur) as number)
        t.step('find', `${k} ${left ? '<' : '>'} ${T.v(cur)}: look ${left ? 'left' : 'right'}.`, { key: k })
        parent = cur
        cur = left ? T.left(cur) : T.right(cur)
      }
      if (!cur) {
        T.clear()
        pathEdges(T, path)
        t.step('find', `${k} is not in the tree: nothing to delete.`, { key: k })
        return
      }
      /** Hang `child` where `node` was. */
      const replace = (node: string, par: string | null, child: string | null) => {
        if (!par) T.setRoot(child)
        else T.setChild(par, T.left(par) === node ? 0 : 1, child)
        T.remove(node)
        if (!par && child) T.setRoot(child)
      }
      const l = T.left(cur)
      const r = T.right(cur)
      if (!l || !r) {
        const child = l ?? r
        T.clear().role(cur, 'removed')
        t.step('one', child ? `${k} has one child, ${T.v(child)}. Lift that child (with its whole subtree) into ${k}'s place: everything in it is on the same side of ${parent ? T.v(parent) : 'the parent'} as ${k} was.` : `${k} is a leaf: just cut it off.`, { key: k })
        replace(cur, parent, child)
        T.clear()
        if (child) T.role(child, 'found')
        t.step('one', `Done. Inorder still reads in sorted order, with ${k} gone.`)
        return
      }
      // two children: find the successor
      let sp = cur
      let s = r
      const spath = [cur, r]
      T.clear().role(cur, 'removed').role(s, 'compare')
      pathEdges(T, spath)
      t.step('succ', `${k} has two children, so it cannot simply go. Its inorder successor is the smallest key on its right: step right to ${T.v(s)}, then left as far as possible.`, { key: k })
      while (T.left(s)) {
        sp = s
        s = T.left(s)!
        spath.push(s)
        T.clear().role(cur, 'removed').role(s, 'compare')
        pathEdges(T, spath)
        t.step('succ', `Go left to ${T.v(s)}.`, { key: k })
      }
      const sv = T.v(s) as number
      T.set(cur, sv)
      T.clear().role(cur, 'found').role(s, 'removed')
      t.step('copy', `The successor is ${sv}: larger than everything on the left, smaller than everything else on the right. Copy ${sv} into ${k}'s node.`, { key: k, succ: sv })
      // remove s: it has no left child
      const sr = T.right(s)
      replace(s, sp, sr)
      T.clear().role(cur, 'found')
      if (sr) T.role(sr, 'done')
      t.step('copy', `Now delete the old ${sv} below. It has no left child, so it is an easy case: ${sr ? `its right child ${T.v(sr)} moves up` : 'it is a leaf'}. Inorder is still sorted.`, { key: k, succ: sv })
    }),
}

/* ───────────── 5. Trim to a range ───────────── */

export const bstTrim: Algorithm = {
  id: 'bst-trim',
  title: 'Trim a BST to [lo, hi]',
  blurb: 'If a node is below lo, it and its whole left subtree are too small: the answer is the trimmed right subtree. Above hi: the trimmed left subtree. Otherwise keep the node and trim both sides.',
  legend: { active: 'deciding', removed: 'cut off', found: 'kept' },
  inputs: [KEYS('50 30 70 20 40 60 80 35 45 65 75'), NUM('lo', 'lo', 33), NUM('hi', 'hi', 66)],
  random: () => {
    const ks = randomKeys(11)
    const a = rint(10, 50)
    return { keys: keysText(ks), lo: String(a), hi: String(a + rint(15, 40)) }
  },
  code: {
    pseudo: `
function trim(node, lo, hi)
  if node = null: return null
  if node.key < lo: return trim(node.right, lo, hi)   // @low
  if node.key > hi: return trim(node.left, lo, hi)    // @high
  node.left ← trim(node.left, lo, hi)                 // @keep
  node.right ← trim(node.right, lo, hi)
  return node`,
    cpp: `
Node* trim(Node* node, int lo, int hi) {
    if (!node) return nullptr;
    if (node->key < lo) return trim(node->right, lo, hi);   // @low
    if (node->key > hi) return trim(node->left, lo, hi);    // @high
    node->left = trim(node->left, lo, hi);                  // @keep
    node->right = trim(node->right, lo, hi);
    return node;
}`,
    java: `
TreeNode trim(TreeNode node, int lo, int hi) {
    if (node == null) return null;
    if (node.key < lo) return trim(node.right, lo, hi);     // @low
    if (node.key > hi) return trim(node.left, lo, hi);      // @high
    node.left = trim(node.left, lo, hi);                    // @keep
    node.right = trim(node.right, lo, hi);
    return node;
}`,
    python: `
def trim(node, lo, hi):
    if node is None: return None
    if node.key < lo: return trim(node.right, lo, hi)   # @low
    if node.key > hi: return trim(node.left, lo, hi)    # @high
    node.left = trim(node.left, lo, hi)                 # @keep
    node.right = trim(node.right, lo, hi)
    return node`,
    js: `
function trim(node, lo, hi) {
    if (!node) return null;
    if (node.key < lo) return trim(node.right, lo, hi);     // @low
    if (node.key > hi) return trim(node.left, lo, hi);      // @high
    node.left = trim(node.left, lo, hi);                    // @keep
    node.right = trim(node.right, lo, hi);
    return node;
}`,
    c: `
struct Node* trim(struct Node* node, int lo, int hi) {
    if (!node) return NULL;
    if (node->key < lo) return trim(node->right, lo, hi);   // @low
    if (node->key > hi) return trim(node->left, lo, hi);    // @high
    node->left = trim(node->left, lo, hi);                  // @keep
    node->right = trim(node->right, lo, hi);
    return node;
}`,
  },
  run: ({ keys, lo, hi }) =>
    traced((t) => {
      const ks = keysOf(keys)
      const L = Number(lo)
      const H = Number(hi)
      if (L > H) throw new Error('lo must not be larger than hi.')
      const T = bstOf(t, ks)
      const kept: string[] = []
      const paint = (cur?: string) => {
        T.clear()
        for (const k of kept) T.role(k, 'found')
        if (cur) T.role(cur, 'active')
      }
      const drop = (id: string | null) => {
        if (!id) return
        drop(T.left(id))
        drop(T.right(id))
        T.remove(id)
      }
      /** Returns the trimmed subtree's root; `attach` hangs it in place of id. */
      const go = (id: string | null, attach: (x: string | null) => void) => {
        if (!id) return
        const v = T.v(id) as number
        if (v < L) {
          paint(id)
          T.role(id, 'removed')
          t.step('low', `${v} < ${L}: ${v} is too small, and so is everything on its left. Cut them off; only its right side can survive.`, { lo: L, hi: H })
          const keep = T.right(id)
          T.setChild(id, 1, null)
          attach(keep)
          drop(id)
          if (keep) {
            paint()
            t.step('low', `${T.v(keep)} moves up into the gap. Trim it next.`, { lo: L, hi: H })
          }
          go(keep, attach)
          return
        }
        if (v > H) {
          paint(id)
          T.role(id, 'removed')
          t.step('high', `${v} > ${H}: ${v} is too big, and so is everything on its right. Only its left side can survive.`, { lo: L, hi: H })
          const keep = T.left(id)
          T.setChild(id, 0, null)
          attach(keep)
          drop(id)
          if (keep) {
            paint()
            t.step('high', `${T.v(keep)} moves up into the gap. Trim it next.`, { lo: L, hi: H })
          }
          go(keep, attach)
          return
        }
        kept.push(id)
        paint(id)
        t.step('keep', `${L} ≤ ${v} ≤ ${H}: keep ${v}, then trim its two subtrees.`, { lo: L, hi: H })
        go(T.left(id), (x) => T.setChild(id, 0, x))
        go(T.right(id), (x) => T.setChild(id, 1, x))
      }
      go(T.root, (x) => T.setRoot(x))
      paint()
      t.step('keep', T.root ? `Left: only the keys in [${L}, ${H}], still a BST. Each node was looked at once at most: O(n).` : `No key lies in [${L}, ${H}]: the tree is empty.`, { lo: L, hi: H })
    }),
}

/* ───────────── 6. Successor ───────────── */

export const bstSuccessor: Algorithm = {
  id: 'bst-successor',
  title: 'Inorder successor: the last time you turned left',
  blurb: 'Walk down from the root as if searching for the key. Every time you go left, the node you leave is bigger than the key: a candidate. The last such node is the successor, the next key in sorted order.',
  legend: { active: 'compared now', compare: 'best candidate so far', found: 'successor' },
  inputs: [KEYS('50 30 70 20 40 60 80 35 45 65'), NUM('key', 'Successor of', 45)],
  random: () => {
    const ks = randomKeys(10)
    return { keys: keysText(ks), key: String(ks[rint(0, ks.length - 1)]) }
  },
  code: {
    pseudo: `
function successor(root, key)
  succ ← null; cur ← root
  while cur ≠ null
    if key < cur.key
      succ ← cur; cur ← cur.left      // @cand
    else
      cur ← cur.right                 // @right
  return succ                         // @done`,
    cpp: `
Node* successor(Node* root, int key) {
    Node* succ = nullptr;
    Node* cur = root;
    while (cur) {
        if (key < cur->key) { succ = cur; cur = cur->left; }   // @cand
        else cur = cur->right;                                 // @right
    }
    return succ;                                               // @done
}`,
    java: `
TreeNode successor(TreeNode root, int key) {
    TreeNode succ = null, cur = root;
    while (cur != null) {
        if (key < cur.key) { succ = cur; cur = cur.left; }     // @cand
        else cur = cur.right;                                  // @right
    }
    return succ;                                               // @done
}`,
    python: `
def successor(root, key):
    succ, cur = None, root
    while cur:
        if key < cur.key:
            succ, cur = cur, cur.left   # @cand
        else:
            cur = cur.right             # @right
    return succ                         # @done`,
    js: `
function successor(root, key) {
    let succ = null, cur = root;
    while (cur) {
        if (key < cur.key) { succ = cur; cur = cur.left; }     // @cand
        else cur = cur.right;                                  // @right
    }
    return succ;                                               // @done
}`,
    c: `
struct Node* successor(struct Node* root, int key) {
    struct Node *succ = NULL, *cur = root;
    while (cur) {
        if (key < cur->key) { succ = cur; cur = cur->left; }   // @cand
        else cur = cur->right;                                 // @right
    }
    return succ;                                               // @done
}`,
  },
  run: ({ keys, key }) =>
    traced((t) => {
      const ks = keysOf(keys)
      const k = Number(key)
      const T = bstOf(t, ks)
      let succ: string | null = null
      let cur: string | null = T.root
      const path: string[] = []
      while (cur) {
        path.push(cur)
        const cv = T.v(cur) as number
        T.clear().role(cur, 'active')
        if (succ) T.role(succ, 'compare')
        pathEdges(T, path)
        if (k < cv) {
          succ = cur
          T.role(cur, 'active')
          t.step('cand', `${k} < ${cv}: ${cv} is bigger than ${k}, so it is a candidate. Anything smaller but still above ${k} must be on its left: go left.`, { key: k, succ: cv })
          cur = T.left(cur)
        } else {
          t.step('right', `${k} ${k === cv ? '=' : '>'} ${cv}: ${cv} is not bigger than ${k}, and neither is anything on its left. The successor can only be on the right.`, { key: k, succ: succ ? (T.v(succ) as number) : 'none' })
          cur = T.right(cur)
        }
      }
      T.clear()
      pathEdges(T, path)
      if (succ) T.role(succ, 'found')
      t.step('done', succ ? `The walk fell off. The last left turn was at ${T.v(succ)}: that is the successor of ${k}. O(h) time, no parent pointers needed.` : `The walk never turned left: nothing is bigger than ${k}. It has no successor.`, { key: k, succ: succ ? (T.v(succ) as number) : 'none' })
    }),
}

/* ───────────── 7. Floor and ceiling ───────────── */

export const bstFloorCeil: Algorithm = {
  id: 'bst-floor-ceil',
  title: 'Floor and ceiling in one walk',
  blurb: 'Floor: the largest key ≤ x. Ceiling: the smallest key ≥ x. Search for x; every node where you go right is a floor candidate, every node where you go left is a ceiling candidate.',
  legend: { active: 'compared now', compare: 'floor / ceiling so far', found: 'answer' },
  inputs: [KEYS('50 30 70 20 40 60 80 35 45 65'), NUM('x', 'x', 62)],
  random: () => ({ keys: keysText(randomKeys(10)), x: String(rint(1, 99)) }),
  code: {
    pseudo: `
function floorCeil(root, x)
  fl ← none; ce ← none; cur ← root
  while cur ≠ null
    if cur.key = x: return (x, x)                  // @exact
    if x < cur.key: ce ← cur.key; cur ← cur.left   // @ceil
    else: fl ← cur.key; cur ← cur.right            // @floor
  return (fl, ce)                                  // @done`,
    cpp: `
pair<int,int> floorCeil(Node* root, int x) {   // NONE = INT_MIN / INT_MAX
    int fl = INT_MIN, ce = INT_MAX;
    for (Node* cur = root; cur; ) {
        if (cur->key == x) return {x, x};                          // @exact
        if (x < cur->key) { ce = cur->key; cur = cur->left; }      // @ceil
        else { fl = cur->key; cur = cur->right; }                  // @floor
    }
    return {fl, ce};                                               // @done
}`,
    java: `
int[] floorCeil(TreeNode root, int x) {        // NONE = MIN_VALUE / MAX_VALUE
    int fl = Integer.MIN_VALUE, ce = Integer.MAX_VALUE;
    for (TreeNode cur = root; cur != null; ) {
        if (cur.key == x) return new int[]{x, x};                  // @exact
        if (x < cur.key) { ce = cur.key; cur = cur.left; }         // @ceil
        else { fl = cur.key; cur = cur.right; }                    // @floor
    }
    return new int[]{fl, ce};                                      // @done
}`,
    python: `
def floor_ceil(root, x):
    fl = ce = None
    cur = root
    while cur:
        if cur.key == x: return x, x              # @exact
        if x < cur.key: ce, cur = cur.key, cur.left   # @ceil
        else: fl, cur = cur.key, cur.right        # @floor
    return fl, ce                                 # @done`,
    js: `
function floorCeil(root, x) {
    let fl = null, ce = null;
    for (let cur = root; cur; ) {
        if (cur.key === x) return [x, x];                          // @exact
        if (x < cur.key) { ce = cur.key; cur = cur.left; }         // @ceil
        else { fl = cur.key; cur = cur.right; }                    // @floor
    }
    return [fl, ce];                                               // @done
}`,
    c: `
void floorCeil(struct Node* root, int x, int* fl, int* ce) {  /* NONE = INT_MIN / INT_MAX */
    *fl = INT_MIN; *ce = INT_MAX;
    for (struct Node* cur = root; cur; ) {
        if (cur->key == x) { *fl = *ce = x; return; }              // @exact
        if (x < cur->key) { *ce = cur->key; cur = cur->left; }     // @ceil
        else { *fl = cur->key; cur = cur->right; }                 // @floor
    }
}                                                                  // @done`,
  },
  run: ({ keys, x }) =>
    traced((t) => {
      const ks = keysOf(keys)
      const X = Number(x)
      const T = bstOf(t, ks)
      let fl: string | null = null
      let ce: string | null = null
      let cur: string | null = T.root
      const path: string[] = []
      const show = (id: string | null) => (id ? (T.v(id) as number) : 'none')
      while (cur) {
        path.push(cur)
        const cv = T.v(cur) as number
        T.clear()
        pathEdges(T, path)
        if (cv === X) {
          T.role(cur, 'found')
          t.step('exact', `${X} is in the tree, so floor = ceiling = ${X}.`, { x: X, floor: X, ceil: X })
          return
        }
        T.role(cur, 'active')
        if (fl) T.role(fl, 'compare')
        if (ce) T.role(ce, 'compare')
        if (X < cv) {
          ce = cur
          t.step('ceil', `${X} < ${cv}: ${cv} is ≥ x, the best ceiling so far. A closer one could only be on the left.`, { x: X, floor: show(fl), ceil: cv })
          cur = T.left(cur)
        } else {
          fl = cur
          t.step('floor', `${X} > ${cv}: ${cv} is ≤ x, the best floor so far. A closer one could only be on the right.`, { x: X, floor: cv, ceil: show(ce) })
          cur = T.right(cur)
        }
      }
      T.clear()
      pathEdges(T, path)
      if (fl) T.role(fl, 'found')
      if (ce) T.role(ce, 'compare')
      t.step('done', `Fell off the tree. Floor of ${X} = ${show(fl)}, ceiling = ${show(ce)}: the two keys that would sit on either side of ${X} in sorted order.`, { x: X, floor: show(fl), ceil: show(ce) })
    }),
}

/* ───────────── 8. Validate with bounds ───────────── */

export const bstValidate: Algorithm = {
  id: 'bst-validate',
  title: 'Validate: pass a (low, high) window down',
  blurb: 'Every node must fit between bounds set by its ancestors, not just beat its parent. Going left tightens the upper bound to the node; going right tightens the lower bound.',
  legend: { active: 'checking', found: 'fits its window', removed: 'breaks the rule' },
  inputs: [TREE('50 30 70 20 40 60 80 null null 35 55')],
  random: () => {
    const ks = randomKeys(9)
    // a valid BST in level order, sometimes with one key swapped to break it
    return { tree: levelOfKeys(ks, Math.random() < 0.6) }
  },
  code: {
    pseudo: `
function valid(node, low, high)
  if node = null: return true
  if not (low < node.key < high): return false     // @bad
  return valid(node.left, low, node.key)           // @check
     and valid(node.right, node.key, high)
// call valid(root, −∞, +∞)                       // @ok`,
    cpp: `
bool valid(Node* node, long long low, long long high) {
    if (!node) return true;
    if (node->key <= low || node->key >= high) return false;   // @bad
    return valid(node->left, low, node->key)                   // @check
        && valid(node->right, node->key, high);
}
// valid(root, LLONG_MIN, LLONG_MAX)                           // @ok`,
    java: `
boolean valid(TreeNode node, long low, long high) {
    if (node == null) return true;
    if (node.key <= low || node.key >= high) return false;     // @bad
    return valid(node.left, low, node.key)                     // @check
        && valid(node.right, node.key, high);
}
// valid(root, Long.MIN_VALUE, Long.MAX_VALUE)                 // @ok`,
    python: `
def valid(node, low=float('-inf'), high=float('inf')):
    if node is None: return True
    if not (low < node.key < high): return False      # @bad
    return (valid(node.left, low, node.key)           # @check
            and valid(node.right, node.key, high))
# valid(root)                                         # @ok`,
    js: `
function valid(node, low = -Infinity, high = Infinity) {
    if (!node) return true;
    if (node.key <= low || node.key >= high) return false;     // @bad
    return valid(node.left, low, node.key)                     // @check
        && valid(node.right, node.key, high);
}
// valid(root)                                                 // @ok`,
    c: `
int valid(struct Node* node, long long low, long long high) {
    if (!node) return 1;
    if (node->key <= low || node->key >= high) return 0;       // @bad
    return valid(node->left, low, node->key)                   // @check
        && valid(node->right, node->key, high);
}
/* valid(root, LLONG_MIN, LLONG_MAX) */                        // @ok`,
  },
  run: ({ tree }) =>
    traced((t) => {
      const T = levelTree(t, tree, { max: 15, label: 'binary tree' })
      const good: string[] = []
      const fmt = (b: number) => (b === -Infinity ? '−∞' : b === Infinity ? '+∞' : String(b))
      const paint = (cur?: string) => {
        T.clear()
        for (const g of good) T.role(g, 'found')
        if (cur) T.role(cur, 'active')
      }
      const go = (id: string | null, lo: number, hi: number): boolean => {
        if (!id) return true
        const v = T.v(id) as number
        T.note(id, `(${fmt(lo)}, ${fmt(hi)})`)
        if (!(lo < v && v < hi)) {
          paint()
          T.role(id, 'removed')
          t.step('bad', `${v} must lie strictly inside (${fmt(lo)}, ${fmt(hi)}), set by its ancestors, and it does not. Not a BST: stop here.`, { low: fmt(lo), high: fmt(hi) })
          return false
        }
        good.push(id)
        paint(id)
        t.step('check', `${fmt(lo)} < ${v} < ${fmt(hi)}: fine. Its left side must stay below ${v}, its right side above ${v}.`, { low: fmt(lo), high: fmt(hi) })
        return go(T.left(id), lo, v) && go(T.right(id), v, hi)
      }
      const ok = go(T.root, -Infinity, Infinity)
      if (ok) {
        paint()
        t.step('ok', 'Every node fits the window its ancestors set: this is a valid BST. One visit per node: O(n).')
      }
    }),
}

/** A level-order string of the BST made by `ks`; when `broken`, two keys are swapped. */
export function levelOfKeys(ks: number[], broken = false): string {
  type N = { v: number; l: N | null; r: N | null }
  let root: N | null = null
  for (const k of ks) {
    const n: N = { v: k, l: null, r: null }
    if (!root) {
      root = n
      continue
    }
    let c: N = root
    for (;;) {
      if (k < c.v) {
        if (!c.l) { c.l = n; break }
        c = c.l
      } else {
        if (!c.r) { c.r = n; break }
        c = c.r
      }
    }
  }
  const order: (N | null)[] = []
  const q: (N | null)[] = [root]
  while (q.length) {
    const x = q.shift()!
    order.push(x)
    if (x) q.push(x.l, x.r)
  }
  while (order.length && order[order.length - 1] === null) order.pop()
  const vals = order.map((x) => (x ? x.v : null))
  if (broken) {
    const idx = vals.map((v, i) => (v === null ? -1 : i)).filter((i) => i >= 0)
    const a = idx[rint(0, idx.length - 1)]
    let b = idx[rint(0, idx.length - 1)]
    if (a === b) b = idx[(idx.indexOf(a) + 1) % idx.length]
    ;[vals[a], vals[b]] = [vals[b], vals[a]]
  }
  return vals.map((v) => (v === null ? 'null' : v)).join(' ')
}

/* ───────────── 9. The parent-only check (wrong) ───────────── */

export const bstValidateWrong: Algorithm = {
  id: 'bst-validate-wrong',
  title: 'The tempting wrong check: only compare with the parent',
  blurb: 'Checking left.key < node.key < right.key at every node looks right, and passes every node of this tree. But 55 sits in 50’s left subtree, so the tree is not a BST.',
  legend: { active: 'checked locally', found: 'passes the local check', removed: 'the hidden problem' },
  inputs: [TREE('50 30 70 20 55')],
  random: () => ({ tree: levelOfKeys(randomKeys(8), true) }),
  code: {
    pseudo: `
function looksValid(node)            // WRONG
  if node = null: return true
  if node.left ≠ null and node.left.key ≥ node.key: return false    // @local
  if node.right ≠ null and node.right.key ≤ node.key: return false  // @local
  return looksValid(node.left) and looksValid(node.right)           // @pass`,
    cpp: `
bool looksValid(Node* node) {   // WRONG: misses grandparents
    if (!node) return true;
    if (node->left && node->left->key >= node->key) return false;    // @local
    if (node->right && node->right->key <= node->key) return false;  // @local
    return looksValid(node->left) && looksValid(node->right);        // @pass
}`,
    java: `
boolean looksValid(TreeNode node) {   // WRONG: misses grandparents
    if (node == null) return true;
    if (node.left != null && node.left.key >= node.key) return false;    // @local
    if (node.right != null && node.right.key <= node.key) return false;  // @local
    return looksValid(node.left) && looksValid(node.right);              // @pass
}`,
    python: `
def looks_valid(node):   # WRONG: misses grandparents
    if node is None: return True
    if node.left and node.left.key >= node.key: return False    # @local
    if node.right and node.right.key <= node.key: return False  # @local
    return looks_valid(node.left) and looks_valid(node.right)   # @pass`,
    js: `
function looksValid(node) {   // WRONG: misses grandparents
    if (!node) return true;
    if (node.left && node.left.key >= node.key) return false;    // @local
    if (node.right && node.right.key <= node.key) return false;  // @local
    return looksValid(node.left) && looksValid(node.right);      // @pass
}`,
    c: `
int looksValid(struct Node* node) {   /* WRONG: misses grandparents */
    if (!node) return 1;
    if (node->left && node->left->key >= node->key) return 0;    // @local
    if (node->right && node->right->key <= node->key) return 0;  // @local
    return looksValid(node->left) && looksValid(node->right);    // @pass
}`,
  },
  run: ({ tree }) =>
    traced((t) => {
      const T = levelTree(t, tree, { max: 15, label: 'binary tree' })
      const passed: string[] = []
      let ok = true
      const go = (id: string | null): boolean => {
        if (!id) return true
        const v = T.v(id) as number
        const l = T.left(id)
        const r = T.right(id)
        T.clear()
        for (const p of passed) T.role(p, 'found')
        T.role(id, 'active')
        const lbad = l !== null && (T.v(l) as number) >= v
        const rbad = r !== null && (T.v(r) as number) <= v
        t.step('local', `${v}: ${l ? `left ${T.v(l)} ${lbad ? '≥' : '<'} ${v}` : 'no left child'}, ${r ? `right ${T.v(r)} ${rbad ? '≤' : '>'} ${v}` : 'no right child'}.${lbad || rbad ? ' The local check fails here.' : ''}`)
        if (lbad || rbad) {
          ok = false
          return false
        }
        passed.push(id)
        return go(l) && go(r)
      }
      go(T.root)
      // where does the real rule break?
      const ino = inorderIds(T)
      let bad: string | null = null
      for (let i = 1; i < ino.length; i++) if ((T.v(ino[i]) as number) <= (T.v(ino[i - 1]) as number)) {
        bad = ino[i - 1]
        break
      }
      T.clear()
      for (const p of passed) T.role(p, 'found')
      if (bad) T.role(bad, 'removed')
      const order = ino.map((x) => T.v(x)).join(', ')
      t.step('pass', ok
        ? bad
          ? `The local check says "valid". But inorder reads ${order}: not sorted, so this is NOT a BST. Each node beat its parent, yet ${T.v(bad)} is on the wrong side of an ancestor. Pass bounds down instead.`
          : `The local check says "valid", and this time it is right: inorder reads ${order}. It is still the wrong method, because it cannot see grandparents.`
        : bad
          ? `The local check caught this one. It only catches a parent and child out of order, not a grandparent.`
          : 'Done.')
    }),
}

/* ───────────── 10. Recover two swapped keys ───────────── */

export const bstRecover: Algorithm = {
  id: 'bst-recover',
  title: 'Recover a BST where two keys were swapped',
  blurb: 'Inorder should rise all the way. A swap makes it drop once (neighbours swapped) or twice. The first wrong key is the bigger one at the first drop; the second is the smaller one at the last drop.',
  legend: { active: 'visited now', compare: 'previous in inorder', removed: 'out of place', found: 'fixed' },
  inputs: [TREE('50 30 70 20 60 40 80')],
  random: () => ({ tree: levelOfKeys(randomKeys(9), true) }),
  code: {
    pseudo: `
prev ← null; first ← null; second ← null
inorder walk, at each node x:
  if prev ≠ null and prev.key > x.key            // @drop
    if first = null: first ← prev
    second ← x
  prev ← x                                       // @visit
swap(first.key, second.key)                      // @fix`,
    cpp: `
Node *prev = nullptr, *first = nullptr, *second = nullptr;
void walk(Node* x) {
    if (!x) return;
    walk(x->left);
    if (prev && prev->key > x->key) {                 // @drop
        if (!first) first = prev;
        second = x;
    }
    prev = x;                                         // @visit
    walk(x->right);
}
// walk(root); swap(first->key, second->key);         // @fix`,
    java: `
TreeNode prev, first, second;
void walk(TreeNode x) {
    if (x == null) return;
    walk(x.left);
    if (prev != null && prev.key > x.key) {           // @drop
        if (first == null) first = prev;
        second = x;
    }
    prev = x;                                         // @visit
    walk(x.right);
}
// walk(root); int t = first.key; first.key = second.key; second.key = t;  // @fix`,
    python: `
prev = first = second = None
def walk(x):
    global prev, first, second
    if x is None: return
    walk(x.left)
    if prev and prev.key > x.key:      # @drop
        if first is None: first = prev
        second = x
    prev = x                           # @visit
    walk(x.right)
# walk(root); first.key, second.key = second.key, first.key   # @fix`,
    js: `
let prev = null, first = null, second = null;
function walk(x) {
    if (!x) return;
    walk(x.left);
    if (prev && prev.key > x.key) {                   // @drop
        if (!first) first = prev;
        second = x;
    }
    prev = x;                                         // @visit
    walk(x.right);
}
// walk(root); [first.key, second.key] = [second.key, first.key];   // @fix`,
    c: `
struct Node *prev = NULL, *first = NULL, *second = NULL;
void walk(struct Node* x) {
    if (!x) return;
    walk(x->left);
    if (prev && prev->key > x->key) {                 // @drop
        if (!first) first = prev;
        second = x;
    }
    prev = x;                                         // @visit
    walk(x->right);
}
/* walk(root); swap first->key and second->key */     // @fix`,
  },
  run: ({ tree }) =>
    traced((t) => {
      const T = levelTree(t, tree, { max: 15 })
      const O = t.array('ino', [], { label: 'inorder so far' })
      let prev: string | null = null
      let first: string | null = null
      let second: string | null = null
      const paint = (x: string) => {
        T.clear().role(x, 'active')
        if (prev) T.role(prev, 'compare')
        if (first) T.role(first, 'removed')
      }
      const walk = (x: string | null) => {
        if (!x) return
        walk(T.left(x))
        O.push(T.v(x) as number)
        O.clear().role(O.length - 1, 'new')
        paint(x)
        if (prev && (T.v(prev) as number) > (T.v(x) as number)) {
          const was = first
          if (!first) first = prev
          second = x
          O.role(O.length - 2, 'removed')
          t.step('drop', `${T.v(prev)} > ${T.v(x)}: inorder drops here. ${was ? `Second drop: the smaller key, ${T.v(x)}, is the other misplaced one.` : `The bigger key, ${T.v(prev)}, is misplaced. For now ${T.v(x)} is the second suspect.`}`, { first: T.v(first) as number, second: T.v(second) as number })
        } else {
          t.step('visit', `Visit ${T.v(x)}${prev ? `: ${T.v(prev)} < ${T.v(x)}, still rising` : ''}.`)
        }
        prev = x
        walk(T.right(x))
      }
      walk(T.root)
      if (!first || !second) {
        T.clear()
        t.step('fix', 'Inorder never dropped: nothing was swapped.')
        return
      }
      const a = T.v(first) as number
      const b = T.v(second) as number
      T.set(first, b).set(second, a)
      T.clear().role(first, 'found').role(second, 'found')
      O.clear()
      t.step('fix', `Swap ${a} and ${b} back. The tree is a BST again, found in one inorder pass with O(h) extra memory.`, { first: a, second: b })
    }),
}

export const algorithms1: Algorithm[] = [bstBuild, bstInorder, bstSearch, bstDelete, bstTrim, bstSuccessor, bstFloorCeil, bstValidate, bstValidateWrong, bstRecover]
