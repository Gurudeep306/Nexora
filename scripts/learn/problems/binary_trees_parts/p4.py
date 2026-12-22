# Binary trees judged problems, part 4: building from traversals, serialising, Morris.

# ═══════════════ build-from-traversals ═══════════════

def _bt_orders_text(t, kinds):
    rows = [str(t.n)] + [' '.join(str(t.val[x]) for x in order(t, k)) for k in kinds]
    return '\n'.join(rows) + '\n'


def _bt_build_from(pre_or_post, ino, post=False):
    """Rebuild (iteratively safe for depth ≤ 1000) and return (val, L, R) arrays."""
    pos = {v: i for i, v in enumerate(ino)}
    n = len(ino)
    val, L, R = [0], [0], [0]
    seq = pre_or_post[::-1] if post else pre_or_post
    it = iter(seq)

    def build(lo, hi):
        if lo > hi:
            return 0
        v = next(it)
        k = len(val)
        val.append(v)
        L.append(0)
        R.append(0)
        m = pos[v]
        if post:
            R[k] = build(m + 1, hi)
            L[k] = build(lo, m - 1)
        else:
            L[k] = build(lo, m - 1)
            R[k] = build(m + 1, hi)
        return k
    build(0, n - 1)
    return Tree(val, L, R)


def _bt_pre_in(s):
    tok = list(map(int, s.split()))
    n = tok[0]
    pre, ino = tok[1:1 + n], tok[1 + n:1 + 2 * n]
    t = _bt_build_from(pre, ino)
    return ' '.join(str(t.val[x]) for x in order(t, 'post'))


add('bt-c-pre-in', 'Build from preorder and inorder', BT, 'build-from-traversals', 1500, ['tree', 'divide and conquer', 'hashing'],
    '<p>A binary tree with <b>distinct</b> values is given by its preorder and its inorder traversal. '
    'Rebuild it and print its <b>postorder</b> traversal.</p>',
    '<p>The first line holds n. The second line holds the preorder, the third the inorder (n values each).</p>'
    '<p>1 ≤ n ≤ 10<sup>5</sup>; values are distinct, |v| ≤ 10<sup>9</sup>. The tree is at most 1000 levels deep.</p>',
    '<p>Print the postorder, values separated by spaces.</p>',
    _bt_pre_in,
    samples=[_bt_orders_text(level_tree([3, 9, 20, None, None, 15, 7]), ['pre', 'in'])],
    edge=[_bt_orders_text(x, ['pre', 'in']) for x in standard_tests(-10**9, 10**9, distinct=True)],
    rand=lambda: _bt_orders_text(rtree(random.randint(1, 2000), -10**9, 10**9, distinct=True), ['pre', 'in']), n_rand=7,
    viz='bt-build-pre-in')


def _bt_in_post(s):
    tok = list(map(int, s.split()))
    n = tok[0]
    ino, post = tok[1:1 + n], tok[1 + n:1 + 2 * n]
    t = _bt_build_from(post, ino, post=True)
    return ' '.join(str(t.val[x]) for x in order(t, 'pre'))


add('bt-c-in-post', 'Build from inorder and postorder', BT, 'build-from-traversals', 1500, ['tree', 'divide and conquer', 'hashing'],
    '<p>A binary tree with <b>distinct</b> values is given by its inorder and its postorder traversal. '
    'Rebuild it and print its <b>preorder</b> traversal.</p>',
    '<p>The first line holds n. The second line holds the inorder, the third the postorder (n values each).</p>'
    '<p>1 ≤ n ≤ 10<sup>5</sup>; values are distinct, |v| ≤ 10<sup>9</sup>. The tree is at most 1000 levels deep.</p>',
    '<p>Print the preorder, values separated by spaces.</p>',
    _bt_in_post,
    samples=[_bt_orders_text(level_tree([3, 9, 20, None, None, 15, 7]), ['in', 'post'])],
    edge=[_bt_orders_text(x, ['in', 'post']) for x in standard_tests(-10**9, 10**9, distinct=True)],
    rand=lambda: _bt_orders_text(rtree(random.randint(1, 2000), -10**9, 10**9, distinct=True), ['in', 'post']), n_rand=7,
    viz='bt-build-pre-in')


def _bt_full_kids(n_inner):
    """A random full binary tree with n_inner inner nodes (2·n_inner + 1 nodes)."""
    kids = [[-1, -1]]
    leaves = [0]
    for _ in range(n_inner):
        j = random.randrange(len(leaves))
        x = leaves[j]
        leaves[j] = leaves[-1]
        leaves.pop()
        a, b = len(kids), len(kids) + 1
        kids += [[-1, -1], [-1, -1]]
        kids[x] = [a, b]
        leaves += [a, b]
    return kids


def _bt_caterpillar(levels_):
    """A full tree shaped like a spine: every inner node has a leaf on one side."""
    kids = [[-1, -1]]
    cur = 0
    for k in range(levels_ - 1):
        a, b = len(kids), len(kids) + 1
        kids += [[-1, -1], [-1, -1]]
        kids[cur] = [a, b]
        cur = a if k % 2 else b
    return kids


def _bt_pre_post(s):
    tok = list(map(int, s.split()))
    n = tok[0]
    pre, post = tok[1:1 + n], tok[1 + n:1 + 2 * n]
    ppos = {v: i for i, v in enumerate(post)}
    out = []
    # inorder of a full tree: build(pl, pr, ql) over preorder [pl, pr]
    def build(pl, pr, ql):
        if pl > pr:
            return
        if pl == pr:
            out.append(pre[pl])
            return
        left_root = pre[pl + 1]
        size = ppos[left_root] - ql + 1
        build(pl + 1, pl + size, ql)
        out.append(pre[pl])
        build(pl + size + 1, pr, ql + size)
    build(0, n - 1, 0)
    return ' '.join(map(str, out))


def _bt_full_case(k=None):
    t = rtree(0, -10**9, 10**9, distinct=True, shape=_bt_full_kids(k if k is not None else random.randint(0, 900)))
    return _bt_orders_text(t, ['pre', 'post'])


def _bt_pre_post_brute(s):
    # rebuild by recursion on the definition, then print inorder
    tok = list(map(int, s.split()))
    n = tok[0]
    pre, post = tok[1:1 + n], tok[1 + n:1 + 2 * n]

    def go(pre, post):
        if not pre:
            return []
        if len(pre) == 1:
            return [pre[0]]
        k = post.index(pre[1]) + 1
        return go(pre[1:k + 1], post[:k]) + [pre[0]] + go(pre[k + 1:], post[k:-1])
    return ' '.join(map(str, go(pre, post)))


check(_bt_pre_post, _bt_pre_post_brute, lambda: _bt_full_case(random.randint(0, 15)))

add('bt-c-pre-post-full', 'Build a full tree from preorder and postorder', BT, 'build-from-traversals', 1800, ['tree', 'divide and conquer'],
    '<p>Preorder and postorder together do not always fix a binary tree, but they do when the tree is <b>full</b>: every node has 0 or 2 children. '
    'Given the preorder and postorder of a full binary tree with distinct values, print its <b>inorder</b>.</p>',
    '<p>The first line holds n (odd). The second line holds the preorder, the third the postorder.</p>'
    '<p>1 ≤ n ≤ 10<sup>5</sup>; values are distinct, |v| ≤ 10<sup>9</sup>. The tree is at most 1000 levels deep.</p>',
    '<p>Print the inorder, values separated by spaces.</p>',
    _bt_pre_post,
    samples=[_bt_orders_text(level_tree([1, 2, 3, 4, 5, 6, 7]), ['pre', 'post'])],
    edge=[_bt_full_case(0), _bt_full_case(1),
          _bt_orders_text(rtree(0, -10**9, 10**9, distinct=True, shape=_bt_caterpillar(999)), ['pre', 'post']),
          _bt_orders_text(rtree(0, -10**9, 10**9, distinct=True, shape=perfect_kids(10)), ['pre', 'post'])],
    rand=_bt_full_case, n_rand=8)


# ═══════════════ serialise ═══════════════

def _bt_ser(t):
    out = []
    st = [1]
    while st:
        x = st.pop()
        if x == 0:
            out.append('#')
            continue
        out.append(str(t.val[x]))
        st.append(t.R[x])
        st.append(t.L[x])
    return ' '.join(out)


add('bt-c-serialize', 'Serialise a tree', BT, 'serialise', 1200, ['tree', 'dfs', 'design'],
    '<p>Write a binary tree as one line of tokens: its <b>preorder</b>, with a <code>#</code> token for every missing child. '
    'For example, the root 1 with only a left child 2 is written <code>1 2 # # #</code>.</p>',
    TREE_IN + tree_limits(),
    '<p>Print the tokens separated by spaces.</p>',
    lambda s: _bt_ser(parse(s)[0]),
    samples=[level_tree([1, 2, 3, None, None, 4, 5]).text()],
    edge=[x.text() for x in standard_tests()],
    rand=lambda: rtree(random.randint(1, 2000), -1000, 1000).text(), n_rand=7,
    viz='bt-serialize')


def _bt_des(s):
    toks = s.split()
    m = int(toks[0])
    toks = toks[1:1 + m]
    val, L, R = [0], [0], [0]
    # iterative reader: a stack of (node, which child is next)
    i = 0
    root = 0
    st = []
    while i < len(toks):
        tk = toks[i]
        i += 1
        k = 0
        if tk != '#':
            k = len(val)
            val.append(int(tk))
            L.append(0)
            R.append(0)
        if st:
            node, side = st[-1]
            if side == 0:
                L[node] = k
                st[-1] = (node, 1)
            else:
                R[node] = k
                st.pop()
        else:
            root = k
        if k:
            st.append((k, 0))
    assert root == 1
    t = Tree(val, L, R)
    return '\n'.join(' '.join(str(t.val[x]) for x in row) for row in levels(t))


def _bt_ser_text(t):
    s = _bt_ser(t)
    return f'{len(s.split())}\n{s}\n'


add('bt-c-deserialize', 'Read a serialised tree', BT, 'serialise', 1300, ['tree', 'dfs', 'parsing'],
    '<p>A binary tree was written as its preorder with a <code>#</code> token for every missing child '
    '(the root 1 with only a left child 2 is <code>1 2 # # #</code>). Read it back and print the tree level by level.</p>',
    '<p>The first line holds m, the number of tokens. The second line holds the tokens: integers or <code>#</code>. '
    'They describe one non-empty tree exactly.</p><p>1 ≤ m ≤ 2·10<sup>5</sup>; |v| ≤ 10<sup>9</sup>. The tree is at most 1000 levels deep.</p>',
    '<p>Print one line per level, values from left to right separated by spaces.</p>',
    _bt_des,
    samples=['11\n1 2 # # 3 4 # # 5 # #\n', '5\n1 # 2 # #\n'],
    edge=[_bt_ser_text(x) for x in standard_tests()],
    rand=lambda: _bt_ser_text(rtree(random.randint(1, 2000), -1000, 1000)), n_rand=7,
    viz='bt-serialize')


def _bt_dups(s):
    t, _ = parse(s)
    ids = {}
    cnt = {}
    sid = [0] * (t.n + 1)
    for x in order(t, 'post'):
        key = (sid[t.L[x]] if t.L[x] else 0, t.val[x], sid[t.R[x]] if t.R[x] else 0)
        if key not in ids:
            ids[key] = len(ids) + 1
        sid[x] = ids[key]
        cnt[sid[x]] = cnt.get(sid[x], 0) + 1
    return str(sum(1 for c in cnt.values() if c >= 2))


def _bt_dups_brute(s):
    t, _ = parse(s)
    c = [''] * (t.n + 1)
    for x in order(t, 'post'):
        c[x] = '(' + (c[t.L[x]] if t.L[x] else '#') + ',' + str(t.val[x]) + ',' + (c[t.R[x]] if t.R[x] else '#') + ')'
    from collections import Counter
    return str(sum(1 for v in Counter(c[1:]).values() if v >= 2))


check(_bt_dups, _bt_dups_brute, lambda: rtree(random.randint(1, 40), 1, 2).text())

add('bt-c-dup-subtrees', 'Count duplicate subtrees', BT, 'serialise', 1800, ['tree', 'hashing', 'serialisation'],
    '<p>A <b>subtree</b> here is a node together with all its descendants. Two subtrees are identical when they have the same '
    'shape and the same values in the same places. Count how many <b>different</b> subtrees occur at least twice in the tree.</p>',
    TREE_IN + tree_limits(v='|v| ≤ 10<sup>9</sup>'),
    '<p>Print the count.</p>',
    _bt_dups,
    samples=[level_tree([1, 2, 3, 4, None, 2, 4, None, None, 4]).text(), level_tree([2, 1, 1]).text()],
    edge=[x.text() for x in standard_tests(1, 1)],
    rand=lambda: rtree(random.randint(1, 2000), 1, random.choice([1, 2, 3])).text(), n_rand=7,
    large=lambda: rtree(25000, 1, 2).text())


# ═══════════════ morris ═══════════════

def _bt_kth(s):
    tok = list(map(int, s.split()))
    t, p = read_tree(tok)
    k = tok[p]
    return str(t.val[order(t, 'in')[k - 1]])


def _bt_kth_case(n=None, shape=None):
    t = rtree(n or random.randint(1, 1500), 0, 10**9, shape=shape)
    return t.text(str(random.randint(1, t.n)))


add('bt-c-kth-inorder', 'The k-th node in inorder', BT, 'morris', 1400, ['tree', 'morris', 'iterative'],
    '<p>Print the value of the k-th node (1-based) in the <b>inorder</b> traversal of a binary tree. '
    'The tree can be as deep as it has nodes, so a recursive walk may overflow the call stack: use an explicit stack or Morris traversal.</p>',
    TREE_IN + '<p>The last line holds k.</p><p>1 ≤ k ≤ n ≤ 2·10<sup>5</sup>; 0 ≤ v ≤ 10<sup>9</sup>. The tree can have up to n levels.</p>',
    '<p>Print the value.</p>',
    _bt_kth,
    samples=[level_tree([6, 2, 7, 1, 4, None, 9, None, None, 3, 5, 8]).text('4')],
    edge=[_bt_kth_case(1), _bt_kth_case(5000, chain_kids(5000, 'right')), _bt_kth_case(5000, chain_kids(5000, 'zigzag'))],
    rand=_bt_kth_case, n_rand=7,
    large=lambda: _bt_kth_case(20000, chain_kids(20000, 'left')),
    viz='bt-morris')
