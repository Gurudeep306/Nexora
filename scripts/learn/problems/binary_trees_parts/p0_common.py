# Binary trees judged problems: shared helpers (exec'd first by ../binary-trees.py).
import sys as _bt_sys
from collections import deque as _bt_deque

_bt_sys.setrecursionlimit(1 << 20)

BT = 'binary-trees'

TREE_IN = (
    '<p>The first line holds <code>n</code>, the number of nodes. Each of the next n lines '
    'describes node i (i = 1 … n) as <code>v l r</code>: its value and the numbers of its left and right '
    'child, where 0 means "no child". Node 1 is the root.</p>'
)


def tree_limits(n_max='10<sup>5</sup>', v='|v| ≤ 10<sup>9</sup>', height=True):
    s = f'<p>1 ≤ n ≤ {n_max}; {v}.'
    if height:
        s += ' The tree is at most 1000 levels deep.'
    return s + '</p>'


# ── building trees ─────────────────────────────────────────────────────────

class Tree:
    """A binary tree as arrays: val[i], L[i], R[i] for nodes 1..n (0 = none), root 1."""

    def __init__(self, val, L, R):
        self.val, self.L, self.R = val, L, R

    @property
    def n(self):
        return len(self.val) - 1

    def text(self, extra=''):
        rows = [str(self.n)] + [f'{self.val[i]} {self.L[i]} {self.R[i]}' for i in range(1, self.n + 1)]
        s = '\n'.join(rows) + '\n'
        if extra != '':
            s += extra if extra.endswith('\n') else extra + '\n'
        return s

    def node_of_value(self, v):
        return self.val.index(v, 1)


def relabel(kids, vals):
    """kids[k] = [left, right] over nodes 0..n-1 (−1 = none), 0 the root.
    Shuffles the node numbers (the root stays 1) so the table order hides the shape."""
    n = len(kids)
    perm = [0] + random.sample(range(1, n), n - 1)  # old k -> new index (0-based)
    val = [0] * (n + 1)
    L = [0] * (n + 1)
    R = [0] * (n + 1)
    for k in range(n):
        i = perm[k] + 1
        val[i] = vals[k]
        L[i] = perm[kids[k][0]] + 1 if kids[k][0] >= 0 else 0
        R[i] = perm[kids[k][1]] + 1 if kids[k][1] >= 0 else 0
    return Tree(val, L, R)


def rand_kids(n, maxh=1000):
    """A random shape: each new node takes a uniformly random free child slot
    (the random-BST shape, height about 4.3 ln n), never deeper than maxh levels."""
    kids = [[-1, -1]]
    depth = [1]
    free = [(0, 0), (0, 1)]
    for k in range(1, n):
        while True:
            j = random.randrange(len(free))
            p, side = free[j]
            free[j] = free[-1]
            free.pop()
            if depth[p] < maxh:
                break
        kids[p][side] = k
        kids.append([-1, -1])
        depth.append(depth[p] + 1)
        free.append((k, 0))
        free.append((k, 1))
    return kids


def chain_kids(n, mode='left'):
    """A chain: every node has one child (left, right, or alternating)."""
    kids = [[-1, -1] for _ in range(n)]
    for k in range(n - 1):
        side = 0 if mode == 'left' else 1 if mode == 'right' else k % 2
        kids[k][side] = k + 1
    return kids


def perfect_kids(levels):
    n = (1 << levels) - 1
    return [[2 * k + 1 if 2 * k + 1 < n else -1, 2 * k + 2 if 2 * k + 2 < n else -1] for k in range(n)]


def complete_kids(n):
    return [[2 * k + 1 if 2 * k + 1 < n else -1, 2 * k + 2 if 2 * k + 2 < n else -1] for k in range(n)]


def from_level(vals):
    """kids + values from a LeetCode-style level order (None = missing)."""
    keep = [v for v in vals if v is not None]
    idx = {}
    k = 0
    for i, v in enumerate(vals):
        if v is not None:
            idx[i] = k
            k += 1
    kids = [[-1, -1] for _ in keep]
    q = _bt_deque([0])
    i = 1
    while q and i < len(vals):
        p = q.popleft()
        for side in (0, 1):
            if i < len(vals):
                if vals[i] is not None:
                    kids[idx[p]][side] = idx[i]
                    q.append(i)
                i += 1
    return kids, keep


def level_tree(vals, shuffle=True):
    kids, keep = from_level(vals)
    if not shuffle:
        n = len(keep)
        return Tree([0] + keep, [0] + [c[0] + 1 if c[0] >= 0 else 0 for c in kids], [0] + [c[1] + 1 if c[1] >= 0 else 0 for c in kids])
    return relabel(kids, keep)


def rvals(n, lo, hi, distinct=False):
    if distinct:
        return random.sample(range(lo, hi + 1), n)
    return [random.randint(lo, hi) for _ in range(n)]


def rtree(n, lo=-10**9, hi=10**9, maxh=1000, distinct=False, shape=None):
    kids = shape if shape is not None else rand_kids(n, maxh)
    return relabel(kids, rvals(len(kids), lo, hi, distinct))


# ── reading trees in the reference solutions ───────────────────────────────

def read_tree(tok, p=0):
    """tok = list of ints. Returns (Tree, next position)."""
    n = tok[p]
    p += 1
    val = [0] * (n + 1)
    L = [0] * (n + 1)
    R = [0] * (n + 1)
    for i in range(1, n + 1):
        val[i], L[i], R[i] = tok[p], tok[p + 1], tok[p + 2]
        p += 3
    return Tree(val, L, R), p


def parse(s):
    return read_tree(list(map(int, s.split())))


def order(t, kind):
    """Iterative pre / in / post order (node numbers)."""
    out = []
    if kind == 'pre':
        st = [1]
        while st:
            x = st.pop()
            out.append(x)
            if t.R[x]:
                st.append(t.R[x])
            if t.L[x]:
                st.append(t.L[x])
    elif kind == 'in':
        st, cur = [], 1
        while cur or st:
            while cur:
                st.append(cur)
                cur = t.L[cur]
            cur = st.pop()
            out.append(cur)
            cur = t.R[cur]
    else:
        st = [1]
        while st:
            x = st.pop()
            out.append(x)
            if t.L[x]:
                st.append(t.L[x])
            if t.R[x]:
                st.append(t.R[x])
        out.reverse()
    return out


def levels(t):
    res, q = [], [1]
    while q:
        res.append(q)
        q = [c for x in q for c in (t.L[x], t.R[x]) if c]
    return res


def parents_depths(t):
    par = [0] * (t.n + 1)
    dep = [0] * (t.n + 1)
    for row in levels(t):
        for x in row:
            for c in (t.L[x], t.R[x]):
                if c:
                    par[c] = x
                    dep[c] = dep[x] + 1
    return par, dep


def heights(t):
    """h[x] = nodes on the longest downward path from x (h[0] = 0)."""
    h = [0] * (t.n + 1)
    for x in order(t, 'post'):
        h[x] = 1 + max(h[t.L[x]], h[t.R[x]])
    return h


def check(fast, brute, gen, rounds=200):
    """Cross-checks an efficient reference against a brute force on small inputs."""
    for _ in range(rounds):
        s = gen()
        a, b = fast(s), brute(s)
        assert a == b, (s, a, b)


def standard_tests(lo=-10**9, hi=10**9, distinct=False):
    """Edge shapes every tree problem should survive."""
    return [
        rtree(1, lo, hi, distinct=distinct),
        rtree(2, lo, hi, distinct=distinct),
        rtree(1000, lo, hi, distinct=distinct, shape=chain_kids(1000, 'left')),
        rtree(1000, lo, hi, distinct=distinct, shape=chain_kids(1000, 'zigzag')),
        rtree(1023, lo, hi, distinct=distinct, shape=perfect_kids(10)),
    ]
