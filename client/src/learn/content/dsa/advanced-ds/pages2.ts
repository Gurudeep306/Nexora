import type { Page } from '../../../types'

export const persistentSegmentTree: Page = {
  id: 'persistent-segment-tree',
  title: 'Persistent segment trees: keep every old version',
  summary: 'An update copies only the nodes on one root-to-leaf path. Every past version stays readable, and “version r minus version l” answers range questions.',
  minutes: 18,
  blocks: [
    {
      t: 'md',
      md: 'A shared document has an "undo to any version" button. Saving a full copy after every edit costs O(n) each time. A segment tree changes only one path per update. What if we copied just that path and kept the old one too?',
    },
    {
      t: 'why',
      problem: 'An online shop must answer: what was the total stock of shelves l to r **last Tuesday**? The numbers change thousands of times a day.',
      first: 'Save a full copy of the data after each change.',
      hurts: 'With 10⁵ shelves and 10⁵ changes, that is 10¹⁰ stored numbers, nearly all of them the same.',
      idea: 'One change touches only one path of a segment tree, about 17 nodes. **Make new copies of just those, and share all the rest** with the old version. Old data is never erased.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Segment tree', md: 'A tree in which every node keeps the sum of a range, and its children keep the two halves.' },
        { term: 'Version', md: 'The whole tree as it was after some change. It is found from its own root.' },
        { term: 'Persistent', md: 'Old versions stay readable.' },
        { term: 'Shared node', md: 'One node used by many versions, because its range did not change.' },
      ],
    },
    { t: 'viz', algo: 'ads-backup', caption: 'Each evening only one page is new. The other places in the row point to old pages.' },
    {
      t: 'think',
      items: [
        { ask: 'Why do I lose the past?', md: 'Because I write over it. So: **never write over anything**. Whatever changes, gets a new place.' },
        { ask: 'Do I need a new copy of everything?', md: 'No. What has not changed can be used by both, the old and the new version. Nobody will ever change it.' },
        { ask: 'What changes in a segment tree, when one value changes?', md: 'Only the nodes from that leaf up to the root: about 17 for 10⁵ values. All other subtrees stay as they are.' },
        { ask: 'How do I find an old version?', md: 'Each change creates a new root. Keep the list of roots. From an old root I see only old nodes.' },
        { ask: 'So what is the method?', md: 'Copy the path, share the rest, and remember the root. That is a **persistent** structure.' },
      ],
    },
    {
      t: 'viz',
      algo: 'ads-persist-update',
      caption: 'Each update makes one new node per level. Everything off the path is shared with the old version.',
      ask: [{ at: 'root', nth: 2, q: 'ads-q-persist-nodes' }],
    },
    {
      t: 'md',
      md: `
Each version is just a pointer to its root. Old roots still see their old nodes, because nothing is ever changed in place.

**The famous use: k-th smallest in a[l..r].** Make the tree over **values**, where a node counts how many values in its range were seen. Version i holds a[0..i−1]. Then version r + 1 minus version l counts exactly the values of a[l..r]. Walk both trees down together: if the left side holds at least k values, go left; otherwise subtract and go right.
`,
    },
    {
      t: 'viz',
      algo: 'ads-persist-kth',
      caption: 'Two versions, walked in step. The count on the left decides the direction.',
      ask: [{ at: 'count', nth: 2, q: 'ads-q-pkth-dir' }],
    },
    {
      t: 'idea',
      md: '**Copy the path, share the rest**: O(log n) new nodes per update, and every version is a root you can still query.',
      points: ['Never change a node: make a new one', 'Version = root pointer', 'Range of an array = version r + 1 minus version l'],
    },
    {
      t: 'steps',
      title: 'By hand: [5, 2, 7, 1], then set place 2 to 4',
      items: [
        { title: 'Version 0', md: 'Seven nodes: the root 15, the halves 7 and 8, and four leaves.' },
        { title: 'New leaf', md: 'Make a leaf with 4. The old leaf with 7 stays where it is.' },
        { title: 'New parent', md: 'The right half becomes 4 + 1 = 5. It points to the new leaf and to the **old** leaf with 1.' },
        { title: 'New root', md: '7 + 5 = 12. It points to the old left half and to the new right half.' },
        { title: 'Two versions, ten nodes', md: 'Start at the old root and you read 15. Start at the new one and you read 12.' },
      ],
    },
    {
      t: 'code',
      title: 'K-th smallest in a range',
      code: {
        cpp: `const int MAXNODES = 200005 * 20;
int lc[MAXNODES], rc[MAXNODES], cnt[MAXNODES], nodes = 1;  // node 0 = empty tree

// A copy of tree prev with value x (0 .. m-1) added once.
int insert(int prev, int lo, int hi, int x) {
    int cur = nodes++;
    lc[cur] = lc[prev]; rc[cur] = rc[prev]; cnt[cur] = cnt[prev] + 1;
    if (lo < hi) {
        int mid = (lo + hi) / 2;
        if (x <= mid) lc[cur] = insert(lc[prev], lo, mid, x);
        else rc[cur] = insert(rc[prev], mid + 1, hi, x);
    }
    return cur;
}

// The k-th smallest (k from 1) of the values added after version a, up to version b.
int kth(int a, int b, int lo, int hi, int k) {
    while (lo < hi) {
        int mid = (lo + hi) / 2, left = cnt[lc[b]] - cnt[lc[a]];
        if (k <= left) { a = lc[a]; b = lc[b]; hi = mid; }
        else { k -= left; a = rc[a]; b = rc[b]; lo = mid + 1; }
    }
    return lo;
}
// vals = sorted distinct values (m of them), root[0] = 0,
// root[i + 1] = insert(root[i], 0, m - 1, index of a[i] in vals).
// k-th smallest of a[l..r] = vals[kth(root[l], root[r + 1], 0, m - 1, k)].`,
        java: `static final int MAXNODES = 200005 * 20;
static int[] lc = new int[MAXNODES], rc = new int[MAXNODES], cnt = new int[MAXNODES];
static int nodes = 1;                                      // node 0 = empty tree

// A copy of tree prev with value x (0 .. m-1) added once.
static int insert(int prev, int lo, int hi, int x) {
    int cur = nodes++;
    lc[cur] = lc[prev]; rc[cur] = rc[prev]; cnt[cur] = cnt[prev] + 1;
    if (lo < hi) {
        int mid = (lo + hi) / 2;
        if (x <= mid) lc[cur] = insert(lc[prev], lo, mid, x);
        else rc[cur] = insert(rc[prev], mid + 1, hi, x);
    }
    return cur;
}

// The k-th smallest (k from 1) of the values added after version a, up to version b.
static int kth(int a, int b, int lo, int hi, int k) {
    while (lo < hi) {
        int mid = (lo + hi) / 2, left = cnt[lc[b]] - cnt[lc[a]];
        if (k <= left) { a = lc[a]; b = lc[b]; hi = mid; }
        else { k -= left; a = rc[a]; b = rc[b]; lo = mid + 1; }
    }
    return lo;
}
// vals = sorted distinct values (m of them), root[0] = 0,
// root[i + 1] = insert(root[i], 0, m - 1, index of a[i] in vals).
// k-th smallest of a[l..r] = vals[kth(root[l], root[r + 1], 0, m - 1, k)].`,
        python: `lc, rc, cnt = [0], [0], [0]                 # node 0 = empty tree

def insert(prev, lo, hi, x):
    """A copy of tree prev with value x (0 .. m-1) added once."""
    cur = len(cnt)
    lc.append(lc[prev]); rc.append(rc[prev]); cnt.append(cnt[prev] + 1)
    if lo < hi:
        mid = (lo + hi) // 2
        if x <= mid:
            lc[cur] = insert(lc[prev], lo, mid, x)
        else:
            rc[cur] = insert(rc[prev], mid + 1, hi, x)
    return cur

def kth(a, b, lo, hi, k):
    """The k-th smallest (k from 1) of the values added after version a, up to version b."""
    while lo < hi:
        mid, left = (lo + hi) // 2, cnt[lc[b]] - cnt[lc[a]]
        if k <= left:
            a, b, hi = lc[a], lc[b], mid
        else:
            k -= left
            a, b, lo = rc[a], rc[b], mid + 1
    return lo

# vals = sorted(set(a)); pos = {v: i for i, v in enumerate(vals)}; m = len(vals)
# root = [0]; for x in a: root.append(insert(root[-1], 0, m - 1, pos[x]))
# k-th smallest of a[l..r] = vals[kth(root[l], root[r + 1], 0, m - 1, k)]`,
        js: `const lc = [0], rc = [0], cnt = [0];          // node 0 = empty tree

// A copy of tree prev with value x (0 .. m-1) added once.
function insert(prev, lo, hi, x) {
  const cur = cnt.length;
  lc.push(lc[prev]); rc.push(rc[prev]); cnt.push(cnt[prev] + 1);
  if (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (x <= mid) lc[cur] = insert(lc[prev], lo, mid, x);
    else rc[cur] = insert(rc[prev], mid + 1, hi, x);
  }
  return cur;
}

// The k-th smallest (k from 1) of the values added after version a, up to version b.
function kth(a, b, lo, hi, k) {
  while (lo < hi) {
    const mid = (lo + hi) >> 1, left = cnt[lc[b]] - cnt[lc[a]];
    if (k <= left) { a = lc[a]; b = lc[b]; hi = mid; }
    else { k -= left; a = rc[a]; b = rc[b]; lo = mid + 1; }
  }
  return lo;
}
// vals = sorted distinct values (m of them), root = [0],
// root.push(insert(root.at(-1), 0, m - 1, index of a[i] in vals)) for each a[i].
// k-th smallest of a[l..r] = vals[kth(root[l], root[r + 1], 0, m - 1, k)].`,
        c: `#define MAXNODES (200005 * 20)
int lc[MAXNODES], rc[MAXNODES], cnt[MAXNODES], nodes = 1;  /* node 0 = empty tree */

/* A copy of tree prev with value x (0 .. m-1) added once. */
int insert(int prev, int lo, int hi, int x) {
    int cur = nodes++;
    lc[cur] = lc[prev]; rc[cur] = rc[prev]; cnt[cur] = cnt[prev] + 1;
    if (lo < hi) {
        int mid = (lo + hi) / 2;
        if (x <= mid) lc[cur] = insert(lc[prev], lo, mid, x);
        else rc[cur] = insert(rc[prev], mid + 1, hi, x);
    }
    return cur;
}

/* The k-th smallest (k from 1) of the values added after version a, up to version b. */
int kth(int a, int b, int lo, int hi, int k) {
    while (lo < hi) {
        int mid = (lo + hi) / 2, left = cnt[lc[b]] - cnt[lc[a]];
        if (k <= left) { a = lc[a]; b = lc[b]; hi = mid; }
        else { k -= left; a = rc[a]; b = rc[b]; lo = mid + 1; }
    }
    return lo;
}
/* vals = sorted distinct values (m of them), root[0] = 0,
   root[i + 1] = insert(root[i], 0, m - 1, index of a[i] in vals).
   k-th smallest of a[l..r] = vals[kth(root[l], root[r + 1], 0, m - 1, k)]. */`,
      },
    },
    {
      t: 'world',
      items: [
        { place: 'Version control', md: 'A new Git commit stores new objects for what changed, and points to the old ones for the rest.' },
        { place: 'File systems', md: 'Copy-on-write systems such as ZFS and Btrfs make snapshots by sharing unchanged blocks.' },
        { place: 'Functional languages', md: 'Their standard maps and lists return a new version and keep the old one valid.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'How much memory?',
          ask: '100,000 values and 100,000 changes. Compare full copies with copied paths.',
          work: [
            'Full copies: 100,000 × 100,000 = 10,000,000,000 values.',
            'Paths: about 18 nodes for each change, so 1,800,000.',
            'And about 200,000 nodes for the first tree.',
          ],
          answer: '2 million nodes against 10 thousand million values',
        },
        {
          title: 'Undo and go on',
          ask: 'Versions 0, 1 and 2 exist. You go back to version 1 and change something. What happens to version 2?',
          work: [
            'The new version copies a path of version 1.',
            'Nothing in version 2 is touched.',
            'Versions 2 and 3 both come from version 1, like two branches.',
          ],
          answer: 'it stays; now there is also a version 3 beside it',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Size the node pool',
      md: 'Each insert makes about log₂ m + 1 nodes. For 2·10⁵ values that is up to 19 per insert: allocate n × 20 nodes, not 4n.',
    },
    { t: 'check', title: 'Check yourself', ids: ['ads-q-persist-memory', 'ads-q-persist-why', 'ads-q-pkth-diff', 'ads-q-persist-match'] },
    {
      t: 'deeper',
      title: 'Why the subtraction works, and more uses',
      blocks: [
        {
          t: 'md',
          md: `
**The subtraction.** Every version has the same shape (the full range of values, split in halves), so node by node, version r + 1 and version l describe the same value range. The count in version r + 1 is "values among a[0..r] in this range", in version l "values among a[0..l−1]". The difference is the count for a[l..r]. Walking down by that difference is the usual "k-th one in a counting tree", done on a tree that is never built.

**Memory.** n inserts make n·(⌈log₂ m⌉ + 1) nodes. For n = m = 2·10⁵ that is about 3.8 million nodes, three ints each, about 46 MB.
`,
        },
        {
          t: 'md',
          md: `
**More uses.**
- *Count of values < x in a[l..r]*: the same walk, adding left counts when going right.
- *Distinct values in a[l..r], online*: in version i, mark position i and unmark the previous position of the same value; count marks at positions ≥ l in version r + 1.
- *Version control of an array*: "set a[i] = x in version v, making a new version" is exactly the update shown above.

**Lazy propagation** works too, but pushing a tag down must copy the children instead of changing them.
`,
        },
      ],
    },
  ],
}

export const treap: Page = {
  id: 'treap',
  title: 'Treaps: a search tree balanced by random numbers',
  summary: 'Keys in search-tree order, random priorities in heap order. Split and merge then do everything in expected O(log n).',
  minutes: 18,
  blocks: [
    {
      t: 'md',
      md: 'A plain search tree becomes a long chain if keys arrive sorted. Red-black trees fix this with many rotation cases. A treap uses a coin: give every key a random priority and keep the highest on top. The shape then looks random, whatever the order of the keys.',
    },
    {
      t: 'why',
      problem: 'A leaderboard must insert scores, delete them and say who is 500th, while thousands play.',
      first: 'Keep the scores in a binary search tree.',
      hurts: 'If scores arrive in rising order, each new one hangs below the last. The tree becomes a chain, and each step costs up to n.',
      idea: 'A tree built from keys in **random order** is nearly always short. We cannot choose the order of arrival, so give each key a random ticket, and shape the tree **as if** the highest tickets had come first.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Key', md: 'What we search by. Smaller keys are on the left, larger ones on the right.' },
        { term: 'Priority', md: 'The random ticket. A parent always has a higher one than its children.' },
        { term: 'Rotation', md: 'Swapping a node with its parent without disturbing the order of the keys.' },
        { term: 'Treap', md: '*Tree* and *heap* in one: a search tree by key, a heap by priority.' },
      ],
    },
    { t: 'viz', algo: 'ads-sorted-chain', caption: 'The same five scores twice. Only the order in which they go in is different.' },
    {
      t: 'think',
      items: [
        { ask: 'When does a search tree go wrong?', md: 'When the keys arrive in order. Each goes below the last one, and a chain appears.' },
        { ask: 'And when is it fine?', md: 'When they arrive in a mixed order. Then the root is some middle key, and both sides get their share.' },
        { ask: 'I cannot choose the order. Can I pretend?', md: 'Give each key a random ticket when it arrives. Then build the tree that we **would have**, if the highest ticket had come first.' },
        { ask: 'What does that tree look like?', md: 'Left and right follow the keys, as always. From top to bottom, the tickets get smaller. There is only one such tree.' },
        { ask: 'So what is the method?', md: 'Put the key in, and repair the tree until the tickets are in order, with split and merge. Tree plus heap: a **treap**.' },
      ],
    },
    {
      t: 'viz',
      algo: 'ads-treap-insert',
      caption: 'Insert as a leaf by key, then rotate up while the priority beats the parent’s.',
      ask: [{ at: 'leaf', nth: 5, q: 'ads-q-treap-rot' }],
    },
    {
      t: 'md',
      md: `
A treap is a search tree by **key** and a max-heap by **priority**. For given priorities only one such tree exists.

Two operations build everything else:
- **split(t, k)**: cut into keys < k and keys ≥ k. Walk one path; each node goes left or right with one of its subtrees.
- **merge(a, b)**, all keys of a before b: the root with the higher priority stays on top.

Insert is split, then merge twice. Delete is split twice, then merge.
`,
    },
    {
      t: 'viz',
      algo: 'ads-treap-split',
      caption: 'Split walks a single path. Every node it passes goes to one side together with one whole subtree.',
      ask: [{ at: 'right', q: 'ads-q-split-next' }],
    },
    {
      t: 'idea',
      md: '**Random priorities give expected depth O(log n)**, and split and merge turn every operation into one walk down the tree.',
      points: ['BST by key, heap by priority', 'split: one path; merge: higher priority on top', 'Keep subtree sizes for the k-th key and ranks'],
    },
    {
      t: 'steps',
      title: 'By hand: key 50 (ticket 40), 30 (70), then 40 (90)',
      items: [
        { title: '50 comes first', md: 'It is the root.' },
        { title: '30 comes', md: 'It is smaller, so it goes to the left of 50. Its ticket 70 beats 40, so it rotates up and becomes the root.' },
        { title: '40 comes', md: 'Larger than 30 and smaller than 50, so it goes down to the left of 50.' },
        { title: 'Ticket 90 beats 40', md: 'It rotates above 50. It also beats 30\'s ticket 70, so it rotates once more, to the top.' },
        { title: 'Look at it', md: '40 on top, 30 on the left, 50 on the right. The highest ticket is the root, and the keys are in order.' },
      ],
    },
    {
      t: 'code',
      title: 'Treap with split and merge',
      code: {
        cpp: `mt19937 rng(12345);
struct Node {
    int key, pri, size = 1;
    Node *l = nullptr, *r = nullptr;
    Node(int k) : key(k), pri(rng()) {}
};
int sz(Node* t) { return t ? t->size : 0; }
void pull(Node* t) { t->size = 1 + sz(t->l) + sz(t->r); }

void split(Node* t, int k, Node*& a, Node*& b) {     // a: keys < k, b: keys >= k
    if (!t) { a = b = nullptr; return; }
    if (t->key < k) { split(t->r, k, t->r, b); a = t; }
    else { split(t->l, k, a, t->l); b = t; }
    pull(t);
}
Node* merge(Node* a, Node* b) {                      // every key of a < every key of b
    if (!a || !b) return a ? a : b;
    if (a->pri > b->pri) { a->r = merge(a->r, b); pull(a); return a; }
    b->l = merge(a, b->l); pull(b); return b;
}
Node* insert(Node* t, int key) {
    Node *a, *b;
    split(t, key, a, b);
    return merge(merge(a, new Node(key)), b);
}
Node* erase(Node* t, int key) {                      // removes every copy of key
    Node *a, *b, *mid;
    split(t, key, a, b);
    split(b, key + 1, mid, b);
    return merge(a, b);
}
int kth(Node* t, int k) {                            // k from 1
    while (true) {
        if (k <= sz(t->l)) t = t->l;
        else if (k == sz(t->l) + 1) return t->key;
        else { k -= sz(t->l) + 1; t = t->r; }
    }
}`,
        java: `static Random rng = new Random(12345);
static class Node {
    int key, pri = rng.nextInt(), size = 1;
    Node l, r;
    Node(int k) { key = k; }
}
static int sz(Node t) { return t == null ? 0 : t.size; }
static void pull(Node t) { t.size = 1 + sz(t.l) + sz(t.r); }

static Node[] split(Node t, int k) {                 // [keys < k, keys >= k]
    if (t == null) return new Node[] { null, null };
    if (t.key < k) { Node[] p = split(t.r, k); t.r = p[0]; pull(t); return new Node[] { t, p[1] }; }
    Node[] p = split(t.l, k); t.l = p[1]; pull(t); return new Node[] { p[0], t };
}
static Node merge(Node a, Node b) {                  // every key of a < every key of b
    if (a == null || b == null) return a != null ? a : b;
    if (a.pri > b.pri) { a.r = merge(a.r, b); pull(a); return a; }
    b.l = merge(a, b.l); pull(b); return b;
}
static Node insert(Node t, int key) {
    Node[] p = split(t, key);
    return merge(merge(p[0], new Node(key)), p[1]);
}
static Node erase(Node t, int key) {                 // removes every copy of key
    Node[] p = split(t, key), q = split(p[1], key + 1);
    return merge(p[0], q[1]);
}
static int kth(Node t, int k) {                      // k from 1
    while (true) {
        if (k <= sz(t.l)) t = t.l;
        else if (k == sz(t.l) + 1) return t.key;
        else { k -= sz(t.l) + 1; t = t.r; }
    }
}`,
        python: `import random

class Node:
    __slots__ = ('key', 'pri', 'size', 'l', 'r')
    def __init__(self, key):
        self.key, self.pri, self.size = key, random.random(), 1
        self.l = self.r = None

def sz(t):
    return t.size if t else 0

def pull(t):
    t.size = 1 + sz(t.l) + sz(t.r)

def split(t, k):                                 # (keys < k, keys >= k)
    if not t:
        return None, None
    if t.key < k:
        t.r, b = split(t.r, k)
        pull(t)
        return t, b
    a, t.l = split(t.l, k)
    pull(t)
    return a, t

def merge(a, b):                                 # every key of a < every key of b
    if not a or not b:
        return a or b
    if a.pri > b.pri:
        a.r = merge(a.r, b); pull(a); return a
    b.l = merge(a, b.l); pull(b); return b

def insert(t, key):
    a, b = split(t, key)
    return merge(merge(a, Node(key)), b)

def erase(t, key):                               # removes every copy of key
    a, b = split(t, key)
    _, b = split(b, key + 1)
    return merge(a, b)

def kth(t, k):                                   # k from 1
    while True:
        if k <= sz(t.l):
            t = t.l
        elif k == sz(t.l) + 1:
            return t.key
        else:
            k -= sz(t.l) + 1
            t = t.r`,
        js: `class Node {
  constructor(key) { this.key = key; this.pri = Math.random(); this.size = 1; this.l = this.r = null; }
}
const sz = (t) => (t ? t.size : 0);
const pull = (t) => { t.size = 1 + sz(t.l) + sz(t.r); };

function split(t, k) {                           // [keys < k, keys >= k]
  if (!t) return [null, null];
  if (t.key < k) { const [a, b] = split(t.r, k); t.r = a; pull(t); return [t, b]; }
  const [a, b] = split(t.l, k); t.l = b; pull(t); return [a, t];
}
function merge(a, b) {                           // every key of a < every key of b
  if (!a || !b) return a || b;
  if (a.pri > b.pri) { a.r = merge(a.r, b); pull(a); return a; }
  b.l = merge(a, b.l); pull(b); return b;
}
function insert(t, key) {
  const [a, b] = split(t, key);
  return merge(merge(a, new Node(key)), b);
}
function erase(t, key) {                         // removes every copy of key
  const [a, b] = split(t, key);
  return merge(a, split(b, key + 1)[1]);
}
function kth(t, k) {                             // k from 1
  for (;;) {
    if (k <= sz(t.l)) t = t.l;
    else if (k === sz(t.l) + 1) return t.key;
    else { k -= sz(t.l) + 1; t = t.r; }
  }
}`,
        c: `#define MAXN 200005
int key[MAXN], pri[MAXN], size[MAXN], L[MAXN], R[MAXN], cnt;  /* node 0 = empty */

int new_node(int k) { cnt++; key[cnt] = k; pri[cnt] = rand(); size[cnt] = 1; L[cnt] = R[cnt] = 0; return cnt; }
void pull(int t) { size[t] = 1 + size[L[t]] + size[R[t]]; }

void split(int t, int k, int *a, int *b) {       /* a: keys < k, b: keys >= k */
    if (!t) { *a = *b = 0; return; }
    if (key[t] < k) { split(R[t], k, &R[t], b); *a = t; }
    else { split(L[t], k, a, &L[t]); *b = t; }
    pull(t);
}
int merge(int a, int b) {                        /* every key of a < every key of b */
    if (!a || !b) return a ? a : b;
    if (pri[a] > pri[b]) { R[a] = merge(R[a], b); pull(a); return a; }
    L[b] = merge(a, L[b]); pull(b); return b;
}
int insert(int t, int k) {
    int a, b;
    split(t, k, &a, &b);
    return merge(merge(a, new_node(k)), b);
}
int erase(int t, int k) {                        /* removes every copy of k */
    int a, b, mid;
    split(t, k, &a, &b);
    split(b, k + 1, &mid, &b);
    return merge(a, b);
}
int kth(int t, int k) {                          /* k from 1 */
    for (;;) {
        if (k <= size[L[t]]) t = L[t];
        else if (k == size[L[t]] + 1) return key[t];
        else { k -= size[L[t]] + 1; t = R[t]; }
    }
}`,
      },
    },
    {
      t: 'world',
      items: [
        { place: 'Leaderboards', md: 'With the size of every subtree stored, "who is 500th?" is one walk down.' },
        { place: 'Text editors', md: 'A text kept in an ordered tree can cut, paste and move long parts without shifting every letter.' },
        { place: 'Skip lists', md: 'Redis keeps sorted sets in a skip list, another structure that stays fast because of random choices.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Draw the tree',
          ask: 'Keys with tickets: 10 (5), 20 (9), 30 (2), 40 (7). What does the treap look like?',
          work: [
            'The highest ticket is the root: 20.',
            'To its left is only 10. To its right are 30 and 40.',
            '40 has the higher ticket (7), so it is on top, and 30 is its left child.',
          ],
          answer: 'root 20, left 10, right 40, and 30 below 40 on the left',
        },
        {
          title: 'Who is third?',
          ask: 'Each node also knows how many keys its subtree has. In the tree above (10, 20, 30, 40), find the third smallest key.',
          work: [
            'At 20: the left side has 1 key, so 20 is number 2.',
            'Third means: go right, and look for the 3 − 2 = 1st key there.',
            'At 40: the left side has 1 key, so the first one is there.',
          ],
          answer: '30',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Implicit treaps',
      md: 'Drop the key and order nodes by position, using subtree sizes to split "the first k". The treap becomes an array with O(log n) cut, paste and reverse.',
    },
    { t: 'check', title: 'Check yourself', ids: ['ads-q-treap-unique', 'ads-q-treap-merge', 'ads-q-treap-implicit', 'ads-q-treap-order'] },
    {
      t: 'deeper',
      title: 'Why the depth is O(log n), and the implicit treap',
      blocks: [
        {
          t: 'md',
          md: `
**Expected depth.** Sort the keys. Key j is an ancestor of key i exactly when j has the highest priority among the keys between them (both included). With random priorities that happens with probability 1 / (|i − j| + 1). Summing over j gives the expected depth 2·(1 + 1/2 + 1/3 + …) ≈ 2 ln n, about 1.39·log₂ n. No input order can make it worse; only bad luck with the coins could.

**Rotations or split?** The insert above rotates; the code uses split and merge. Both give the same tree, because the tree is fixed by the keys and priorities.
`,
        },
        {
          t: 'md',
          md: `
**Implicit treap.** Store no key; a node's position is the size of its left subtree plus what lies to its left above it. split(t, k) takes the first k elements. With a lazy "reversed" flag that swaps children when pushed down:
- reverse a[l..r]: split into three, flip the middle's flag, merge;
- move a block elsewhere: split it out, merge it back in another place;
- also range add and range sum, with the usual lazy tags.

This is the standard tool for "rope" problems: text editors and many contest problems.
`,
        },
      ],
    },
  ],
}
