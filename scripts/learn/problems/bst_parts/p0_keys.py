# BST judged problems: shared helpers (exec'd after binary_trees_parts/p0_common.py).

T_BST = 'bst'

KEYS_IN = (
    '<p>The first line holds <code>n</code>. The second line holds n distinct integers: the keys, '
    'in the order they are inserted into an empty binary search tree (smaller keys go left, larger go right).</p>'
)


def keys_limits(extra=''):
    return ('<p>1 ≤ n ≤ 10<sup>5</sup>; |key| ≤ 10<sup>9</sup>. Inserting the keys in this order '
            'builds a tree at most 2000 levels deep.' + (' ' + extra if extra else '') + '</p>')


class Bst:
    """A BST built by plain insertion: node i holds key[i]; L, R child indexes (-1 = none); root 0."""

    def __init__(self, keys):
        self.key = list(keys)
        n = len(keys)
        self.L = [-1] * n
        self.R = [-1] * n
        self.par = [-1] * n
        self.depth = [1] * n
        for i in range(1, n):
            k = keys[i]
            cur = 0
            while True:
                if k < self.key[cur]:
                    if self.L[cur] < 0:
                        self.L[cur] = i
                        break
                    cur = self.L[cur]
                else:
                    if self.R[cur] < 0:
                        self.R[cur] = i
                        break
                    cur = self.R[cur]
            self.par[i] = cur
            self.depth[i] = self.depth[cur] + 1

    def height(self):
        return max(self.depth) if self.key else 0


def pre_of(key, L, R, root):
    out, st = [], ([root] if root >= 0 else [])
    while st:
        x = st.pop()
        out.append(key[x])
        if R[x] >= 0:
            st.append(R[x])
        if L[x] >= 0:
            st.append(L[x])
    return out


def keys_text(keys, extra=''):
    s = f'{len(keys)}\n{fmt(keys)}\n'
    if extra != '':
        s += extra if extra.endswith('\n') else extra + '\n'
    return s


def read_keys(s):
    tok = s.split()
    n = int(tok[0])
    return [int(x) for x in tok[1:1 + n]], tok[1 + n:]


# ── key orders ─────────────────────────────────────────────────────────────

def balanced_order(sorted_keys):
    """Middle first (breadth-first over ranges): inserting in this order gives a balanced BST."""
    out, q = [], [(0, len(sorted_keys) - 1)]
    while q:
        nq = []
        for lo, hi in q:
            if lo > hi:
                continue
            m = (lo + hi) // 2
            out.append(sorted_keys[m])
            nq += [(lo, m - 1), (m + 1, hi)]
        q = nq
    return out


def zigzag_order(sorted_keys):
    """min, max, next min, next max …: a zig-zag chain."""
    a, out = list(sorted_keys), []
    i, j = 0, len(a) - 1
    while i <= j:
        out.append(a[i])
        i += 1
        if i <= j:
            out.append(a[j])
            j -= 1
    return out


def rkeys(n, lo=-10**6, hi=10**6, kind='random'):
    ks = random.sample(range(lo, hi + 1), n)
    if kind == 'random':
        return ks
    ks.sort()
    if kind == 'inc':
        return ks
    if kind == 'dec':
        return ks[::-1]
    if kind == 'zigzag':
        return zigzag_order(ks)
    if kind == 'balanced':
        return balanced_order(ks)
    raise ValueError(kind)


def deep_ok(keys):
    return Bst(keys).height() <= 2000


def key_edges(lo=-10**6, hi=10**6, chain=2000):
    """Edge key orders every BST problem should survive (the last one uses the full key range)."""
    return [rkeys(1, lo, hi), rkeys(2, lo, hi), rkeys(chain, lo, hi, 'inc'), rkeys(chain, lo, hi, 'dec'),
            rkeys(chain, lo, hi, 'zigzag'), rkeys(1023, lo, hi, 'balanced'), rkeys(300, -10**9, 10**9)]


def rand_keys_small(lo=-10**6, hi=10**6, nmax=SIZE):
    return rkeys(random.randint(1, nmax), lo, hi)
