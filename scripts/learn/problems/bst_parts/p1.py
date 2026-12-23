# BST judged problems, part 1: the rule, search and insert, delete, successor and friends.

def _q_lines(xs):
    return f'{len(xs)}\n' + '\n'.join(str(x) for x in xs) + '\n'


def _q_pairs(ps):
    return f'{len(ps)}\n' + '\n'.join(f'{a} {b}' for a, b in ps) + '\n'


# ═══════════════ bst-rule ═══════════════

def _min_max(s):
    ks, _ = read_keys(s)
    b = Bst(ks)
    left, x = [], 0
    while x >= 0:
        left.append(b.key[x])
        x = b.L[x]
    right, x = [], 0
    while x >= 0:
        right.append(b.key[x])
        x = b.R[x]
    return fmt(left) + '\n' + fmt(right)


add('bst-c-min-max', 'Walk to the smallest and the largest key', T_BST, 'bst-rule', 800, ['bst'],
    '<p>Build a binary search tree by inserting the keys in the given order. Then print the path from the root to '
    'the <b>smallest</b> key (keep going left) and the path from the root to the <b>largest</b> key (keep going right).</p>',
    KEYS_IN + keys_limits(),
    '<p>Two lines: the keys on the path to the smallest key, then the keys on the path to the largest key, each starting at the root.</p>',
    _min_max,
    samples=[keys_text([50, 30, 70, 20, 40, 60, 80, 10, 25])],
    edge=[keys_text(k) for k in key_edges()],
    rand=lambda: keys_text(rand_keys_small()), n_rand=6,
    viz='bst-build')


def _insert_build(s):
    ks, _ = read_keys(s)
    b = Bst(ks)
    return fmt(pre_of(b.key, b.L, b.R, 0))


add('bst-c-insert-build', 'Build a BST and print its preorder', T_BST, 'bst-rule', 900, ['bst'],
    '<p>Insert the keys into an empty binary search tree in the given order, then print the tree’s <b>preorder</b> '
    '(node, left subtree, right subtree).</p>',
    KEYS_IN + keys_limits(),
    '<p>The n keys in preorder, separated by spaces.</p>',
    _insert_build,
    samples=[keys_text([50, 30, 70, 20, 40, 60, 80]), keys_text([1, 2, 3, 4])],
    edge=[keys_text(k) for k in key_edges()],
    rand=lambda: keys_text(rand_keys_small()), n_rand=6,
    viz='bst-build')


def _height_order(s):
    ks, _ = read_keys(s)
    b = Bst(ks)
    h = b.height()
    cnt = [0] * h
    for d in b.depth:
        cnt[d - 1] += 1
    return f'{h}\n{fmt(cnt)}'


add('bst-c-height-order', 'The order decides the shape', T_BST, 'bst-rule', 1000, ['bst'],
    '<p>The same keys inserted in different orders build differently shaped trees. Build the tree for the given order '
    'and report its <b>height</b> (nodes on the longest root-to-leaf path) and how many nodes sit on each level.</p>',
    KEYS_IN + keys_limits(),
    '<p>First line: the height h. Second line: h integers, the number of nodes on levels 1 … h (the root is level 1).</p>',
    _height_order,
    samples=[keys_text([4, 2, 6, 1, 3, 5, 7]), keys_text([1, 2, 3, 4, 5, 6, 7])],
    edge=[keys_text(k) for k in key_edges()],
    rand=lambda: keys_text(rand_keys_small()), n_rand=6)


# ═══════════════ search-insert ═══════════════

def _search(s):
    ks, rest = read_keys(s)
    b = Bst(ks)
    q = int(rest[0])
    out = []
    for t in rest[1:1 + q]:
        x = int(t)
        cur, c = 0, 0
        found = False
        while cur >= 0:
            c += 1
            if x == b.key[cur]:
                found = True
                break
            cur = b.L[cur] if x < b.key[cur] else b.R[cur]
        out.append(f'{"YES" if found else "NO"} {c}')
    return '\n'.join(out)


def _search_case(ks, q=None):
    q = q or min(600, 2 * len(ks) + 5)
    pool = ks + [random.randint(-10**6, 10**6) for _ in range(len(ks) + 5)]
    return keys_text(ks, _q_lines([random.choice(pool) for _ in range(q)]))


add('bst-c-search', 'Search and count the comparisons', T_BST, 'search-insert', 900, ['bst'],
    '<p>Build a binary search tree from the keys, then answer q searches. For each searched value x, walk down from the root: '
    'stop when you meet x, else go left if x is smaller and right if it is larger, until there is no child. Report whether x was '
    'found and how many nodes the walk compared x with.</p>',
    KEYS_IN + '<p>Then a line with q, and q lines each holding one value x.</p>' + keys_limits('1 ≤ q ≤ 10<sup>5</sup>; |x| ≤ 10<sup>9</sup>.'),
    '<p>For each search, a line <code>YES c</code> or <code>NO c</code>, where c is the number of nodes compared.</p>',
    _search,
    samples=[keys_text([50, 30, 70, 20, 40, 60, 80, 35, 45], _q_lines([45, 65, 50]))],
    edge=[_search_case(k) for k in key_edges()],
    rand=lambda: _search_case(rand_keys_small()), n_rand=6,
    viz='bst-search')


def _insert_one(s):
    ks, rest = read_keys(s)
    b = Bst(ks)
    key, L, R = b.key, b.L, b.R
    q = int(rest[0])
    out = []
    for t in rest[1:1 + q]:
        x = int(t)
        cur = 0
        while True:
            if x < key[cur]:
                if L[cur] < 0:
                    L[cur] = len(key)
                    out.append(f'{key[cur]} L')
                    break
                cur = L[cur]
            else:
                if R[cur] < 0:
                    R[cur] = len(key)
                    out.append(f'{key[cur]} R')
                    break
                cur = R[cur]
        key.append(x)
        L.append(-1)
        R.append(-1)
    return '\n'.join(out)


def _insert_case(ks, q=None):
    pool = random.sample(range(-2 * 10**6, 2 * 10**6), len(ks) + (q or 50) + 10)
    have = set(ks)
    new = [x for x in pool if x not in have][:q or min(600, len(ks) + 5)]
    if not deep_ok(ks + new):
        new = new[:5]
    return keys_text(ks, _q_lines(new))


add('bst-c-insert-one', 'Where does each new key hang?', T_BST, 'search-insert', 1000, ['bst'],
    '<p>Build a binary search tree from the keys. Then insert q new keys one after another (each one stays in the tree). '
    'For every new key, report the key of the node it is attached under and whether it becomes that node’s left (<code>L</code>) '
    'or right (<code>R</code>) child.</p>',
    KEYS_IN + '<p>Then a line with q, and q lines each holding a new key. All n + q keys are distinct.</p>'
    + keys_limits('1 ≤ q ≤ 10<sup>5</sup>; the final tree is also at most 2000 levels deep.'),
    '<p>q lines, each <code>parent side</code>.</p>',
    _insert_one,
    samples=[keys_text([50, 30, 70], _q_lines([40, 45, 80, 10]))],
    edge=[_insert_case(k) for k in key_edges()],
    rand=lambda: _insert_case(rand_keys_small()), n_rand=6,
    viz='bst-search')


# ═══════════════ delete ═══════════════

class _Mut:
    """A BST of nodes with parent links that supports the successor-rule delete."""

    def __init__(self, keys):
        b = Bst(keys)
        self.key, self.L, self.R, self.P = b.key, b.L, b.R, b.par
        self.root = 0 if keys else -1

    def find(self, x):
        cur = self.root
        while cur >= 0 and self.key[cur] != x:
            cur = self.L[cur] if x < self.key[cur] else self.R[cur]
        return cur

    def _replace(self, u, v):
        p = self.P[u]
        if p < 0:
            self.root = v
        elif self.L[p] == u:
            self.L[p] = v
        else:
            self.R[p] = v
        if v >= 0:
            self.P[v] = p

    def delete(self, x):
        z = self.find(x)
        if self.L[z] >= 0 and self.R[z] >= 0:
            s = self.R[z]
            while self.L[s] >= 0:
                s = self.L[s]
            self.key[z] = self.key[s]
            z = s
        child = self.L[z] if self.L[z] >= 0 else self.R[z]
        self._replace(z, child)

    def pre(self):
        return pre_of(self.key, self.L, self.R, self.root)

    def height(self):
        best, st = 0, ([(self.root, 1)] if self.root >= 0 else [])
        while st:
            x, d = st.pop()
            best = max(best, d)
            for c in (self.L[x], self.R[x]):
                if c >= 0:
                    st.append((c, d + 1))
        return best


def _delete(s):
    ks, rest = read_keys(s)
    m = _Mut(ks)
    m.delete(int(rest[0]))
    p = m.pre()
    return fmt(p) if p else 'EMPTY'


def _delete_case(ks, x=None):
    if x is None:
        two = [k for k, (l, r) in zip(ks, zip(Bst(ks).L, Bst(ks).R)) if l >= 0 and r >= 0]
        x = random.choice(two) if two and random.random() < 0.7 else random.choice(ks)
    return keys_text(ks, str(x))


add('bst-c-delete', 'Delete a key', T_BST, 'delete', 1300, ['bst'],
    '<p>Build a binary search tree from the keys, then delete the key x, which is in the tree:</p><ul>'
    '<li>a leaf is simply removed;</li><li>a node with one child is replaced by that child;</li>'
    '<li>a node with two children takes the key of its <b>inorder successor</b> (the smallest key in its right subtree), '
    'and that successor node is removed instead (it has at most a right child).</li></ul><p>Print the preorder of the result.</p>',
    KEYS_IN + '<p>Then a line with x.</p>' + keys_limits(),
    '<p>The keys of the new tree in preorder, or <code>EMPTY</code> if no key is left.</p>',
    _delete,
    samples=[keys_text([50, 30, 70, 20, 40, 60, 80, 35, 45], '30'), keys_text([50, 30, 70], '50')],
    edge=[_delete_case([7], 7), _delete_case([5, 9], 5), _delete_case(rkeys(2000, kind='inc'), None),
          _delete_case(rkeys(1023, kind='balanced'), None)] + [_delete_case(k) for k in key_edges()[2:5]],
    rand=lambda: _delete_case(rand_keys_small()), n_rand=6,
    viz='bst-delete')


def _trim(s):
    ks, rest = read_keys(s)
    lo, hi = int(rest[0]), int(rest[1])
    b = Bst(ks)
    L, R, key = b.L, b.R, b.key

    def go(x):
        while x >= 0 and not (lo <= key[x] <= hi):
            x = R[x] if key[x] < lo else L[x]
        if x < 0:
            return -1
        L[x] = go(L[x])
        R[x] = go(R[x])
        return x

    root = go(0)
    p = pre_of(key, L, R, root)
    return fmt(p) if p else 'EMPTY'


def _trim_case(ks, empty=False):
    srt = sorted(ks)
    if empty:
        lo = srt[-1] + 1
        hi = lo + 5
    else:
        i, j = sorted(random.sample(range(len(srt)), 2)) if len(srt) > 1 else (0, 0)
        lo, hi = srt[i] - random.randint(0, 1), srt[j] + random.randint(0, 1)
    return keys_text(ks, f'{lo} {hi}')


add('bst-c-trim', 'Trim a BST to a range', T_BST, 'delete', 1400, ['bst', 'recursion'],
    '<p>Build a binary search tree from the keys, then remove every key outside [lo, hi]. Keep the relative structure of the '
    'keys that stay: if a kept key was a descendant of another kept key, it still is. (When a node is out of range, only one of '
    'its subtrees can hold kept keys, and that trimmed subtree takes the node’s place.)</p>',
    KEYS_IN + '<p>Then a line with lo and hi (lo ≤ hi, |lo|, |hi| ≤ 2·10<sup>9</sup>).</p>' + keys_limits(),
    '<p>The keys of the trimmed tree in preorder, or <code>EMPTY</code> if none is left.</p>',
    _trim,
    samples=[keys_text([50, 30, 70, 20, 40, 60, 80, 35, 65], '33 66')],
    edge=[_trim_case([4], False), _trim_case(rkeys(50), True)] + [_trim_case(k) for k in key_edges()[1:]],
    rand=lambda: _trim_case(rand_keys_small()), n_rand=6,
    viz='bst-trim')


def _delete_many(s):
    ks, rest = read_keys(s)
    m = _Mut(ks)
    q = int(rest[0])
    for t in rest[1:1 + q]:
        m.delete(int(t))
    p = m.pre()
    return (f'{m.height()}\n' + fmt(p)) if p else '0\nEMPTY'


def _many_case(ks, q=None, everything=False):
    q = len(ks) if everything else (q if q is not None else random.randint(1, len(ks)))
    return keys_text(ks, _q_lines(random.sample(ks, q)))


add('bst-c-delete-many', 'Many deletions', T_BST, 'delete', 1500, ['bst'],
    '<p>Build a binary search tree from the keys, then delete q keys one after another with the successor rule '
    '(a node with two children takes its inorder successor’s key, and the successor node is removed). Each deleted key is '
    'in the tree when it is deleted. Print the height and the preorder of what is left.</p>',
    KEYS_IN + '<p>Then a line with q, and q lines each holding a key to delete (all different).</p>' + keys_limits('1 ≤ q ≤ n.'),
    '<p>First line: the height of the final tree (0 if empty). Second line: its preorder, or <code>EMPTY</code>.</p>',
    _delete_many,
    samples=[keys_text([50, 30, 70, 20, 40, 60, 80], _q_lines([50, 20, 60]))],
    edge=[_many_case(rkeys(1), everything=True), _many_case(rkeys(300), everything=True),
          _many_case(rkeys(1023, kind='balanced'), 600)] + [_many_case(k) for k in key_edges()[2:5]],
    rand=lambda: _many_case(rand_keys_small()), n_rand=6,
    viz='bst-delete')


# ═══════════════ successor ═══════════════

def _successor(s):
    ks, rest = read_keys(s)
    srt = sorted(ks)
    pos = {k: i for i, k in enumerate(srt)}
    q = int(rest[0])
    out = []
    for t in rest[1:1 + q]:
        i = pos[int(t)]
        out.append(str(srt[i + 1]) if i + 1 < len(srt) else 'NONE')
    return '\n'.join(out)


def _succ_case(ks, q=None):
    q = q or min(600, 2 * len(ks))
    xs = [random.choice(ks) for _ in range(q)]
    xs[0] = max(ks)
    return keys_text(ks, _q_lines(xs))


add('bst-c-successor', 'Inorder successor', T_BST, 'successor', 1200, ['bst'],
    '<p>Build a binary search tree from the keys. For each query key x (which is in the tree), print its <b>inorder successor</b>: '
    'the smallest key larger than x. Find it in the tree: if x has a right subtree, it is that subtree’s leftmost key; otherwise it '
    'is the last ancestor where the walk from the root turned left.</p>',
    KEYS_IN + '<p>Then a line with q, and q lines each holding a key of the tree.</p>' + keys_limits('1 ≤ q ≤ 10<sup>5</sup>.'),
    '<p>For each query, the successor, or <code>NONE</code> if x is the largest key.</p>',
    _successor,
    samples=[keys_text([50, 30, 70, 20, 40, 60, 80, 35, 45], _q_lines([45, 40, 30, 80]))],
    edge=[_succ_case(k) for k in key_edges()],
    rand=lambda: _succ_case(rand_keys_small()), n_rand=6,
    viz='bst-successor')


def _floor_ceil(s):
    import bisect
    ks, rest = read_keys(s)
    srt = sorted(ks)
    q = int(rest[0])
    out = []
    for t in rest[1:1 + q]:
        x = int(t)
        i = bisect.bisect_right(srt, x)
        f = str(srt[i - 1]) if i > 0 else 'NONE'
        j = bisect.bisect_left(srt, x)
        c = str(srt[j]) if j < len(srt) else 'NONE'
        out.append(f'{f} {c}')
    return '\n'.join(out)


def _fc_case(ks, q=None):
    q = q or min(600, 2 * len(ks) + 5)
    lo, hi = min(ks), max(ks)
    xs = []
    for _ in range(q):
        r = random.random()
        xs.append(random.choice(ks) if r < 0.3 else random.randint(lo - 10, hi + 10))
    xs[0] = lo - 1
    if q > 1:
        xs[1] = hi + 1
    return keys_text(ks, _q_lines(xs))


add('bst-c-floor-ceil', 'Floor and ceiling', T_BST, 'successor', 1300, ['bst'],
    '<p>Build a binary search tree from the keys. For each query value x, print its <b>floor</b> (the largest key ≤ x) and its '
    '<b>ceiling</b> (the smallest key ≥ x), found with one walk from the root each.</p>',
    KEYS_IN + '<p>Then a line with q, and q lines each holding a value x (|x| ≤ 2·10<sup>9</sup>).</p>' + keys_limits('1 ≤ q ≤ 10<sup>5</sup>.'),
    '<p>For each query, the floor and the ceiling separated by a space; write <code>NONE</code> for one that does not exist.</p>',
    _floor_ceil,
    samples=[keys_text([50, 30, 70, 20, 40, 60, 80], _q_lines([62, 60, 10, 85]))],
    edge=[_fc_case(k) for k in key_edges()],
    rand=lambda: _fc_case(rand_keys_small()), n_rand=6,
    viz='bst-floor-ceil')


def _closest(s):
    import bisect
    ks, rest = read_keys(s)
    srt = sorted(ks)
    q = int(rest[0])
    out = []
    for t in rest[1:1 + q]:
        x = int(t)
        j = bisect.bisect_left(srt, x)
        best = None
        for k in (j - 1, j):
            if 0 <= k < len(srt):
                c = srt[k]
                if best is None or abs(c - x) < abs(best - x) or (abs(c - x) == abs(best - x) and c < best):
                    best = c
        out.append(str(best))
    return '\n'.join(out)


def _closest_case(ks, q=None):
    q = q or min(600, 2 * len(ks) + 5)
    srt = sorted(ks)
    xs = []
    for _ in range(q):
        r = random.random()
        if r < 0.25 and len(srt) > 1:
            i = random.randrange(len(srt) - 1)
            a, b = srt[i], srt[i + 1]
            xs.append((a + b) // 2 if (a + b) % 2 == 0 else (a + b - 1) // 2)  # often an exact tie
        else:
            xs.append(random.randint(srt[0] - 10, srt[-1] + 10))
    return keys_text(ks, _q_lines(xs))


add('bst-c-closest', 'Closest key', T_BST, 'successor', 1100, ['bst'],
    '<p>Build a binary search tree from the keys. For each query value x, print the key closest to x. If two keys are equally '
    'close, print the smaller one. Walk down from the root once, keeping the best key seen.</p>',
    KEYS_IN + '<p>Then a line with q, and q lines each holding a value x (|x| ≤ 2·10<sup>9</sup>).</p>' + keys_limits('1 ≤ q ≤ 10<sup>5</sup>.'),
    '<p>For each query, the closest key.</p>',
    _closest,
    samples=[keys_text([50, 30, 70, 20, 40, 60, 80], _q_lines([44, 45, 100, 56]))],
    edge=[_closest_case(k) for k in key_edges()],
    rand=lambda: _closest_case(rand_keys_small()), n_rand=6)
