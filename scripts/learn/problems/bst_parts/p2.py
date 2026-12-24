# BST judged problems, part 2: validate, k-th and ranges, building a BST.

TREE_BST_LIMITS = '<p>1 ≤ n ≤ 10<sup>5</sup>; |v| ≤ 10<sup>9</sup>. The tree is at most 1000 levels deep.</p>'


def bst_tree(keys):
    """The node table (shuffled node numbers) of the BST built by inserting keys."""
    b = Bst(keys)
    return relabel([[b.L[i], b.R[i]] for i in range(len(keys))], list(keys))


def _is_bst(t):
    ino = [t.val[x] for x in order(t, 'in')]
    return all(ino[i] < ino[i + 1] for i in range(len(ino) - 1))


# ═══════════════ validate ═══════════════

def _validate(s):
    t, _ = parse(s)
    return 'YES' if _is_bst(t) else 'NO'


def _deep_breaker(keys):
    """A BST where one deep key is moved just across an ancestor's bound: every parent check still passes."""
    t = bst_tree(keys)
    par, dep = parents_depths(t)
    cands = [x for x in range(2, t.n + 1) if dep[x] >= 2 and not t.L[x] and not t.R[x]]
    if not cands:
        return t
    x = random.choice(cands)
    p = par[x]
    g = par[p]
    # the bound that x inherits from g (not from its parent p)
    if t.L[g] == p and t.R[p] == x:
        t.val[x] = t.val[g] + 1 if t.val[g] + 1 not in t.val[1:] else t.val[g]
    elif t.R[g] == p and t.L[p] == x:
        t.val[x] = t.val[g] - 1 if t.val[g] - 1 not in t.val[1:] else t.val[g]
    else:
        t.val[x] = t.val[g]  # a duplicate: also not a BST
    return t


def _dup(keys):
    t = bst_tree(keys)
    if t.n >= 2:
        a, b = random.sample(range(1, t.n + 1), 2)
        t.val[a] = t.val[b]
    return t


add('bst-c-validate', 'Validate a binary search tree', T_BST, 'validate', 1100, ['bst', 'recursion'],
    '<p>Decide whether a binary tree is a <b>binary search tree</b>: for every node, all values in its left subtree are '
    'strictly smaller and all values in its right subtree are strictly larger. Duplicates are not allowed.</p>',
    TREE_IN + TREE_BST_LIMITS,
    '<p><code>YES</code> or <code>NO</code>.</p>',
    _validate,
    samples=[level_tree([50, 30, 70, 20, 40, 60, 80], shuffle=False).text(), level_tree([50, 30, 70, 20, 55], shuffle=False).text()],
    edge=[bst_tree(k).text() for k in key_edges(chain=1000)[:6]]
    + [_deep_breaker(rkeys(n)).text() for n in (7, 50, 600)] + [_deep_breaker(rkeys(1000, kind='zigzag')).text()]
    + [_dup(rkeys(40)).text(), level_tree([5, 5], shuffle=False).text()],
    rand=lambda: random.choice([bst_tree, _deep_breaker, _dup])(rand_keys_small(nmax=800)).text(), n_rand=8,
    viz='bst-validate')


def _recover(s):
    t, _ = parse(s)
    ino = [t.val[x] for x in order(t, 'in')]
    first = second = None
    for i in range(1, len(ino)):
        if ino[i - 1] > ino[i]:
            if first is None:
                first = ino[i - 1]
            second = ino[i]
    return f'{min(first, second)} {max(first, second)}'


def _swap2(keys, adjacent=False):
    t = bst_tree(keys)
    if adjacent:
        ino = order(t, 'in')
        i = random.randrange(len(ino) - 1)
        a, b = ino[i], ino[i + 1]
    else:
        a, b = random.sample(range(1, t.n + 1), 2)
    t.val[a], t.val[b] = t.val[b], t.val[a]
    return t


add('bst-c-recover', 'Two keys were swapped', T_BST, 'validate', 1700, ['bst', 'inorder'],
    '<p>A binary search tree with distinct values had the values of exactly two nodes swapped by mistake. Find those two values.</p>',
    TREE_IN + '<p>2 ≤ n ≤ 10<sup>5</sup>; |v| ≤ 10<sup>9</sup>, all distinct. The tree is at most 1000 levels deep.</p>',
    '<p>The two swapped values, smaller first.</p>',
    _recover,
    samples=[level_tree([50, 30, 70, 20, 60, 40, 80], shuffle=False).text(), level_tree([2, 3, 1], shuffle=False).text()],
    edge=[_swap2(rkeys(2)).text(), _swap2(rkeys(3)).text(), _swap2(rkeys(1000, kind='inc')).text(),
          _swap2(rkeys(1000, kind='zigzag'), True).text(), _swap2(rkeys(1023, kind='balanced'), True).text(),
          _swap2(rkeys(300, -10**9, 10**9)).text()],
    rand=lambda: _swap2(rand_keys_small(nmax=800), random.random() < 0.4).text(), n_rand=8,
    viz='bst-recover')


def _largest_bst(s):
    t, _ = parse(s)
    INF = float('inf')
    ok = [True] * (t.n + 1)
    size = [0] * (t.n + 1)
    lo = [INF] * (t.n + 1)
    hi = [-INF] * (t.n + 1)
    best = 0
    for x in order(t, 'post'):
        l, r = t.L[x], t.R[x]
        good = True
        if l and (not ok[l] or hi[l] >= t.val[x]):
            good = False
        if r and (not ok[r] or lo[r] <= t.val[x]):
            good = False
        ok[x] = good
        size[x] = 1 + size[l] + size[r]
        lo[x] = min(t.val[x], lo[l] if l else INF)
        hi[x] = max(t.val[x], hi[r] if r else -INF)
        if good:
            best = max(best, size[x])
    return str(best)


def _corrupt(keys, k):
    t = bst_tree(keys)
    for _ in range(k):
        x = random.randint(1, t.n)
        t.val[x] = random.randint(-10**6, 10**6)
    return t


add('bst-c-largest-bst', 'Largest BST inside a binary tree', T_BST, 'validate', 1900, ['bst', 'tree-dp'],
    '<p>Find the largest subtree of a binary tree that is a binary search tree (strictly smaller values on the left, strictly '
    'larger on the right, in whole subtrees). A subtree means a node together with <b>all</b> its descendants. Print its number of nodes.</p>',
    TREE_IN + TREE_BST_LIMITS,
    '<p>One integer: the size of the largest BST subtree.</p>',
    _largest_bst,
    samples=[level_tree([10, 5, 15, 1, 8, None, 7], shuffle=False).text()],
    edge=[rtree(1, distinct=True).text(), bst_tree(rkeys(1000, kind='zigzag')).text(), _corrupt(rkeys(1000, kind='inc'), 1).text(),
          _corrupt(rkeys(1023, kind='balanced'), 3).text(), rtree(500, -5, 5).text(), level_tree([3, 3, 3], shuffle=False).text()],
    rand=lambda: _corrupt(rand_keys_small(nmax=800), random.randint(0, 4)).text(), n_rand=8)


def _preorder_valid(s):
    a = ints(s)[1:]
    st, low = [], -float('inf')
    for x in a:
        if x < low:
            return 'NO'
        while st and st[-1] < x:
            low = st.pop()
        st.append(x)
    return 'YES'


def _pre_case(keys, broken):
    b = Bst(keys)
    p = pre_of(b.key, b.L, b.R, 0)
    if broken and len(p) > 2:
        i = random.randrange(1, len(p) - 1)
        p[i], p[i + 1] = p[i + 1], p[i]
    return arr_input(p)


add('bst-c-preorder-valid', 'Could this be a preorder?', T_BST, 'validate', 1600, ['bst', 'stack'],
    '<p>Given n distinct integers, decide whether they can be the <b>preorder</b> of some binary search tree.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 10<sup>5</sup>), the second n distinct integers (|a<sub>i</sub>| ≤ 10<sup>9</sup>).</p>',
    '<p><code>YES</code> or <code>NO</code>.</p>',
    _preorder_valid,
    samples=[arr_input([8, 5, 1, 7, 10, 12]), arr_input([8, 5, 10, 7])],
    edge=[_pre_case(rkeys(1), False), _pre_case(rkeys(2000, kind='inc'), False), _pre_case(rkeys(2000, kind='dec'), True),
          _pre_case(rkeys(2000, kind='zigzag'), False), _pre_case(rkeys(1023, kind='balanced'), True),
          arr_input(random.sample(range(1, 2000), 1500)), arr_input([2, 1, 3]), arr_input([3, 1, 4, 2])],
    rand=lambda: _pre_case(rand_keys_small(), random.random() < 0.5), n_rand=8)


# ═══════════════ kth-range ═══════════════

def _kth(s):
    ks, rest = read_keys(s)
    srt = sorted(ks)
    q = int(rest[0])
    return '\n'.join(str(srt[int(k) - 1]) for k in rest[1:1 + q])


def _kth_case(ks, q=None):
    q = q or min(600, len(ks) + 3)
    xs = [random.randint(1, len(ks)) for _ in range(q)]
    xs[0] = 1
    if q > 1:
        xs[1] = len(ks)
    return keys_text(ks, _q_lines(xs))


add('bst-c-kth', 'k-th smallest key', T_BST, 'kth-range', 1100, ['bst', 'inorder'],
    '<p>Build a binary search tree from the keys and answer q queries: the k-th smallest key (k = 1 is the smallest).</p>',
    KEYS_IN + '<p>Then a line with q, and q lines each holding k (1 ≤ k ≤ n).</p>' + keys_limits('1 ≤ q ≤ 10<sup>5</sup>.'),
    '<p>For each query, the k-th smallest key.</p>',
    _kth,
    samples=[keys_text([50, 30, 70, 20, 40, 60, 80], _q_lines([4, 1, 7]))],
    edge=[_kth_case(k) for k in key_edges()],
    rand=lambda: _kth_case(rand_keys_small()), n_rand=6,
    viz='bst-kth')


def _range_sum(s):
    import bisect
    ks, rest = read_keys(s)
    srt = sorted(ks)
    pre = [0]
    for k in srt:
        pre.append(pre[-1] + k)
    q = int(rest[0])
    out = []
    for i in range(q):
        lo, hi = int(rest[1 + 2 * i]), int(rest[2 + 2 * i])
        a, b = bisect.bisect_left(srt, lo), bisect.bisect_right(srt, hi)
        out.append(str(pre[b] - pre[a]) if a < b else '0')
    return '\n'.join(out)


def _range_case(ks, q=None):
    q = q or min(300, len(ks) + 3)
    lo, hi = min(ks), max(ks)
    ps = []
    for _ in range(q):
        a, b = sorted(random.randint(lo - 5, hi + 5) for _ in range(2))
        ps.append((a, b))
    return keys_text(ks, _q_pairs(ps))


add('bst-c-range-sum', 'Range sum', T_BST, 'kth-range', 1000, ['bst'],
    '<p>Build a binary search tree from the keys and answer q queries: the sum of all keys in [lo, hi]. Skip every subtree that '
    'lies completely outside the range.</p>',
    KEYS_IN + '<p>Then a line with q, and q lines each holding lo and hi (lo ≤ hi, |lo|, |hi| ≤ 2·10<sup>9</sup>).</p>'
    + keys_limits('1 ≤ q ≤ 1000. The answer can exceed 32 bits.'),
    '<p>For each query, the sum (0 if no key is in the range).</p>',
    _range_sum,
    samples=[keys_text([50, 30, 70, 20, 40, 60, 80], _q_pairs([(35, 65), (1, 10), (20, 80)]))],
    edge=[_range_case(k) for k in key_edges()],
    rand=lambda: _range_case(rand_keys_small()), n_rand=6,
    viz='bst-range')


def _lca(s):
    ks, rest = read_keys(s)
    b = Bst(ks)
    q = int(rest[0])
    out = []
    for i in range(q):
        p, r = int(rest[1 + 2 * i]), int(rest[2 + 2 * i])
        cur = 0
        while True:
            k = b.key[cur]
            if p < k and r < k:
                cur = b.L[cur]
            elif p > k and r > k:
                cur = b.R[cur]
            else:
                break
        out.append(str(b.key[cur]))
    return '\n'.join(out)


def _lca_case(ks, q=None):
    q = q or min(600, len(ks) + 3)
    return keys_text(ks, _q_pairs([(random.choice(ks), random.choice(ks)) for _ in range(q)]))


add('bst-c-lca', 'Lowest common ancestor in a BST', T_BST, 'kth-range', 1100, ['bst'],
    '<p>Build a binary search tree from the keys and answer q queries: the lowest common ancestor of the keys p and q '
    '(both in the tree; a node is an ancestor of itself).</p>',
    KEYS_IN + '<p>Then a line with q, and q lines each holding two keys of the tree (they may be equal).</p>' + keys_limits('1 ≤ q ≤ 10<sup>5</sup>.'),
    '<p>For each query, the key of the lowest common ancestor.</p>',
    _lca,
    samples=[keys_text([50, 30, 70, 20, 40, 60, 80, 35, 45], _q_pairs([(35, 45), (20, 45), (30, 40), (45, 80)]))],
    edge=[_lca_case(k) for k in key_edges()],
    rand=lambda: _lca_case(rand_keys_small()), n_rand=6,
    viz='bst-lca')


def _two_sum(s):
    ks, rest = read_keys(s)
    srt = sorted(ks)
    q = int(rest[0])
    out = []
    for t in rest[1:1 + q]:
        x = int(t)
        i, j, ok = 0, len(srt) - 1, False
        while i < j:
            c = srt[i] + srt[j]
            if c == x:
                ok = True
                break
            if c < x:
                i += 1
            else:
                j -= 1
        out.append('YES' if ok else 'NO')
    return '\n'.join(out)


def _two_case(ks, q=None):
    q = q or min(50, len(ks) + 2)
    xs = []
    for _ in range(q):
        if random.random() < 0.5 and len(ks) > 1:
            a, b = random.sample(ks, 2)
            xs.append(a + b)
        else:
            xs.append(random.randint(-2 * 10**6, 2 * 10**6))
    xs[0] = 2 * ks[0]  # one key twice is not a pair
    return keys_text(ks, _q_lines(xs))


add('bst-c-two-sum', 'Two keys with a given sum', T_BST, 'kth-range', 1300, ['bst', 'two-pointers'],
    '<p>Build a binary search tree from the keys. For each target x, decide whether two <b>different</b> keys add up to x.</p>',
    KEYS_IN + '<p>Then a line with q, and q lines each holding a target x (|x| ≤ 2·10<sup>9</sup>).</p>' + keys_limits('1 ≤ q ≤ 50.'),
    '<p>For each target, <code>YES</code> or <code>NO</code>.</p>',
    _two_sum,
    samples=[keys_text([50, 30, 70, 20, 40, 60, 80], _q_lines([100, 75, 160]))],
    edge=[_two_case(k) for k in key_edges()],
    rand=lambda: _two_case(rand_keys_small()), n_rand=6)


def _min_diff(s):
    ks, _ = read_keys(s)
    srt = sorted(ks)
    return str(min(srt[i + 1] - srt[i] for i in range(len(srt) - 1)))


add('bst-c-min-diff', 'Smallest gap between two keys', T_BST, 'kth-range', 1100, ['bst', 'inorder'],
    '<p>Build a binary search tree from the keys and find the smallest difference between any two keys.</p>',
    KEYS_IN + keys_limits('n ≥ 2.'),
    '<p>One integer: the smallest difference.</p>',
    _min_diff,
    samples=[keys_text([50, 30, 70, 20, 40, 60, 80, 45])],
    edge=[keys_text(k) for k in key_edges()[1:]] + [keys_text([-10**9, 10**9])],
    rand=lambda: keys_text(rkeys(random.randint(2, SIZE))), n_rand=6)


# ═══════════════ build ═══════════════

def _mid_pre(a):
    out, st = [], [(0, len(a) - 1)]
    while st:
        lo, hi = st.pop()
        if lo > hi:
            continue
        m = (lo + hi) // 2
        out.append(a[m])
        st.append((m + 1, hi))
        st.append((lo, m - 1))
    return out


def _from_sorted(s):
    return fmt(_mid_pre(ints(s)[1:]))


add('bst-c-from-sorted', 'Balanced BST from a sorted array', T_BST, 'build', 1000, ['bst', 'divide-and-conquer'],
    '<p>Build a BST of minimum height from a sorted array: the middle element (position ⌊(lo + hi) / 2⌋) is the root, '
    'the left part builds its left subtree and the right part its right subtree, recursively. Print the preorder.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 10<sup>5</sup>), the second n distinct integers in increasing order (|a<sub>i</sub>| ≤ 10<sup>9</sup>).</p>',
    '<p>The preorder of the tree.</p>',
    _from_sorted,
    samples=[arr_input([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])],
    edge=[arr_input(sorted(rkeys(n))) for n in (1, 2, 3, 4, 1023, 1024, 2000)] + [arr_input(sorted(rkeys(300, -10**9, 10**9)))],
    rand=lambda: arr_input(sorted(rand_keys_small())), n_rand=6,
    viz='bst-from-sorted')


def _post_from_pre(a):
    """Postorder of the BST with preorder a (bounds window, iterative)."""
    out = []
    i = 0
    n = len(a)
    INF = float('inf')
    # stack of (lo, hi, phase, key)
    st = [(-INF, INF, 0, None)]
    while st:
        lo, hi, phase, key = st.pop()
        if phase == 0:
            if i == n or not (lo < a[i] < hi):
                continue
            key = a[i]
            i += 1
            st.append((lo, hi, 1, key))
            st.append((key, hi, 0, None))
            st.append((lo, key, 0, None))
        else:
            out.append(key)
    return out


def _from_preorder(s):
    return fmt(_post_from_pre(ints(s)[1:]))


def _pre_of_keys(ks):
    b = Bst(ks)
    return pre_of(b.key, b.L, b.R, 0)


add('bst-c-from-preorder', 'Postorder from a preorder', T_BST, 'build', 1400, ['bst', 'recursion'],
    '<p>You are given the preorder of a binary search tree with distinct keys. Rebuild the tree and print its <b>postorder</b>.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 10<sup>5</sup>), the second the n keys in preorder (|key| ≤ 10<sup>9</sup>). '
    'The tree is at most 2000 levels deep.</p>',
    '<p>The postorder of the tree.</p>',
    _from_preorder,
    samples=[arr_input([8, 5, 1, 7, 10, 12])],
    edge=[arr_input(_pre_of_keys(k)) for k in key_edges()],
    rand=lambda: arr_input(_pre_of_keys(rand_keys_small())), n_rand=6,
    viz='bst-from-preorder')


MOD = 10**9 + 7


def _shapes(s):
    n = int(s.split()[0])
    c = [1] + [0] * n
    for m in range(1, n + 1):
        c[m] = sum(c[r] * c[m - 1 - r] for r in range(m)) % MOD
    return str(c[n])


add('bst-c-count-shapes', 'How many BSTs?', T_BST, 'build', 1300, ['bst', 'dp', 'catalan'],
    '<p>How many structurally different binary search trees store exactly the keys 1, 2, …, n? Print the count modulo '
    '10<sup>9</sup> + 7.</p>',
    '<p>One integer n (1 ≤ n ≤ 1000).</p>',
    '<p>The number of BSTs modulo 10<sup>9</sup> + 7.</p>',
    _shapes,
    samples=['3\n', '4\n'],
    edge=[f'{n}\n' for n in (1, 2, 5, 10, 19, 20, 35, 100, 999, 1000)],
    rand=lambda: f'{random.randint(1, 1000)}\n', n_rand=5)


def _rebalance(s):
    ks, _ = read_keys(s)
    h0 = Bst(ks).height()
    srt = sorted(ks)
    h1 = len(srt).bit_length()
    return f'{h0} {h1}\n' + fmt(_mid_pre(srt))


add('bst-c-rebalance', 'Rebalance a BST', T_BST, 'build', 1300, ['bst', 'inorder'],
    '<p>Build a binary search tree from the keys in the given order (it may be badly unbalanced). Rebuild it with minimum height: '
    'read its keys in inorder, then use the middle element (position ⌊(lo + hi) / 2⌋) as the root, recursively. Report both heights and '
    'the new preorder.</p>',
    KEYS_IN + keys_limits(),
    '<p>First line: the height before and after (in nodes). Second line: the preorder of the rebuilt tree.</p>',
    _rebalance,
    samples=[keys_text([1, 2, 3, 4, 5, 6, 7])],
    edge=[keys_text(k) for k in key_edges()],
    rand=lambda: keys_text(rand_keys_small()), n_rand=6)
