# Binary trees judged problems, part 1: nodes and shapes, DFS orders, recursion, level order.

# ═══════════════ nodes-and-shapes ═══════════════

def _bt_anatomy(s):
    t, _ = parse(s)
    leaves = sum(1 for i in range(1, t.n + 1) if not t.L[i] and not t.R[i])
    return f'{leaves} {t.n - leaves} {heights(t)[1]}'


add('bt-c-anatomy', 'Leaves, inner nodes and height', BT, 'nodes-and-shapes', 800, ['tree', 'recursion'],
    '<p>Count the <b>leaves</b> (nodes with no children) and the <b>inner nodes</b> (all others) of a binary tree, '
    'and find its <b>height</b>: the number of nodes on its longest root-to-leaf path.</p>',
    TREE_IN + tree_limits(),
    '<p>Print three integers: the number of leaves, the number of inner nodes and the height.</p>',
    _bt_anatomy,
    samples=[level_tree([8, 3, 10, 1, 6, None, 14, None, None, 4, 7, 13], shuffle=False).text()],
    edge=[x.text() for x in standard_tests()],
    rand=lambda: rtree(random.randint(1, 1500)).text(), n_rand=8,
    viz='bt-anatomy')


def _bt_shapes(s):
    t, _ = parse(s)
    full = all((t.L[i] == 0) == (t.R[i] == 0) for i in range(1, t.n + 1))
    # complete: in level order with nulls, no node appears after the first null
    seen_gap, complete = False, True
    q = _bt_deque([1])
    while q:
        x = q.popleft()
        for c in (t.L[x], t.R[x]):
            if c == 0:
                seen_gap = True
            else:
                if seen_gap:
                    complete = False
                q.append(c)
    h = heights(t)[1]
    perfect = t.n == (1 << h) - 1 if h < 60 else False
    yn = lambda b: 'YES' if b else 'NO'
    return f'{yn(full)}\n{yn(complete)}\n{yn(perfect)}'


def _bt_shape_cases():
    out = []
    for lv in (3, 5, 8):
        out.append(rtree(0, shape=perfect_kids(lv), lo=1, hi=9))
    for n in (6, 10, 100, 777):
        out.append(rtree(0, shape=complete_kids(n), lo=1, hi=9))
    # full but not complete: a "caterpillar" where every inner node has two children
    kids = [[-1, -1]]
    cur = 0
    for _ in range(30):
        a, b = len(kids), len(kids) + 1
        kids += [[-1, -1], [-1, -1]]
        kids[cur] = [a, b]
        cur = random.choice([a, b])
    out.append(rtree(0, shape=kids, lo=1, hi=9))
    # complete with one hole in the middle of the last level: not complete
    kids = complete_kids(14)
    kids[5] = [-1, -1]
    kids[6][0] = -1
    k2 = [kids[i] for i in range(14) if i not in (11, 12, 13)]
    out.append(rtree(0, shape=k2, lo=1, hi=9))
    return out


add('bt-c-shapes', 'Full, complete or perfect?', BT, 'nodes-and-shapes', 1200, ['tree', 'bfs'],
    '<p>Decide three things about a binary tree:</p><ul>'
    '<li><b>Full</b>: every node has 0 or 2 children.</li>'
    '<li><b>Complete</b>: every level is completely filled except possibly the last, and the last level’s nodes are as far left as possible.</li>'
    '<li><b>Perfect</b>: every level is completely filled.</li></ul>',
    TREE_IN + tree_limits(v='1 ≤ v ≤ 10<sup>9</sup>'),
    '<p>Print three lines, <code>YES</code> or <code>NO</code> for full, complete and perfect, in that order.</p>',
    _bt_shapes,
    samples=[level_tree([1, 2, 3, 4, 5, 6], shuffle=False).text(), level_tree([1, 2, 3, None, 4], shuffle=False).text()],
    edge=[x.text() for x in standard_tests(1, 9) + _bt_shape_cases()],
    rand=lambda: rtree(random.randint(1, 60), 1, 9).text(), n_rand=6)


def _bt_level_read(s):
    toks = s.split()
    m = int(toks[0])
    vals = [None if x == 'null' else int(x) for x in toks[1:1 + m]]
    kids, keep = from_level(vals)
    t = Tree([0] + keep, [0] + [c[0] + 1 if c[0] >= 0 else 0 for c in kids], [0] + [c[1] + 1 if c[1] >= 0 else 0 for c in kids])
    return ' '.join(str(t.val[x]) for x in order(t, 'pre'))


def _bt_level_text(t):
    """The tree in LeetCode level order with null markers, trailing nulls removed."""
    out, q = [], _bt_deque([1])
    while q:
        x = q.popleft()
        if x == 0:
            out.append('null')
            continue
        out.append(str(t.val[x]))
        q.append(t.L[x])
        q.append(t.R[x])
    while out[-1] == 'null':
        out.pop()
    return f'{len(out)}\n' + ' '.join(out) + '\n'


add('bt-c-level-read', 'Read a tree from level order', BT, 'nodes-and-shapes', 1100, ['tree', 'bfs', 'parsing'],
    '<p>Problems often print a tree in <b>level order</b>: row by row, left to right, with <code>null</code> where a child '
    'is missing (trailing nulls are dropped). Rebuild the tree from such a list and print its <b>preorder</b> '
    '(node, then left subtree, then right subtree).</p>'
    '<p>Reading rule: the first value is the root. Then each node, in the order the nodes were created, takes the next two '
    'entries as its left and right child; a <code>null</code> entry means that child is missing (and creates no node).</p>',
    '<p>The first line holds <code>m</code>, the number of entries. The second line holds the m entries: integers or the word <code>null</code>. '
    'The first entry is an integer and the last one is not null.</p><p>1 ≤ m ≤ 2·10<sup>5</sup>; values are between −10<sup>9</sup> and 10<sup>9</sup>.</p>',
    '<p>Print the preorder of the tree, values separated by spaces.</p>',
    _bt_level_read,
    samples=['9\n1 2 3 4 null 5 6 null 7\n', '5\n1 null 2 null 3\n'],
    edge=['1\n42\n'] + [_bt_level_text(x) for x in standard_tests()[1:4]],
    rand=lambda: _bt_level_text(rtree(random.randint(1, 1200))), n_rand=8,
    viz='bt-build')


# ═══════════════ dfs-traversals ═══════════════

def _bt_order_solver(kind):
    def solve(s):
        t, _ = parse(s)
        return ' '.join(str(t.val[x]) for x in order(t, kind))
    return solve


for _slug, _kind, _title, _rating, _what in (
    ('bt-c-preorder', 'pre', 'Preorder traversal', 800, 'the node first, then its left subtree, then its right subtree'),
    ('bt-c-inorder', 'in', 'Inorder traversal', 800, 'the left subtree first, then the node, then its right subtree'),
    ('bt-c-postorder', 'post', 'Postorder traversal', 800, 'the left subtree, then the right subtree, and the node last'),
):
    add(_slug, _title, BT, 'dfs-traversals', _rating, ['tree', 'dfs'],
        f'<p>Print the values of a binary tree in <b>{_kind}order</b>: {_what}.</p>',
        TREE_IN + tree_limits(),
        '<p>Print the n values on one line, separated by spaces.</p>',
        _bt_order_solver(_kind),
        samples=[level_tree([1, 2, 3, 4, 5, None, 6], shuffle=False).text()],
        edge=[x.text() for x in standard_tests()],
        rand=lambda: rtree(random.randint(1, 2000), -1000, 1000).text(), n_rand=7,
        viz='bt-dfs', viz_input={'tree': '1 2 3 4 5 null 6', 'order': _kind})


add('bt-c-deep-inorder', 'Inorder of a very deep tree', BT, 'dfs-traversals', 1300, ['tree', 'stack', 'iterative'],
    '<p>Print the inorder traversal of a binary tree. This time the tree may be a long chain: it can be as deep as it has nodes, '
    'so a recursive walk can overflow the call stack in many languages. Walk it with your own stack (or with Morris traversal).</p>',
    TREE_IN + '<p>1 ≤ n ≤ 2·10<sup>5</sup>; 0 ≤ v ≤ 10<sup>9</sup>. The tree can have up to n levels.</p>',
    '<p>Print the n values in inorder on one line, separated by spaces.</p>',
    _bt_order_solver('in'),
    samples=[level_tree([4, 2, 6, 1, 3, 5, 7], shuffle=False).text()],
    edge=[rtree(1, 0, 9).text(), rtree(5000, 0, 999, shape=chain_kids(5000, 'zigzag')).text(),
          rtree(4000, 0, 999, shape=chain_kids(4000, 'right')).text()],
    rand=lambda: rtree(random.randint(1, 1500), 0, 10**9).text(), n_rand=6,
    large=lambda: rtree(20000, 0, 999, shape=chain_kids(20000, 'left')).text(),
    viz='bt-iter-inorder')


# ═══════════════ tree-recursion ═══════════════

def _bt_invert(s):
    t, _ = parse(s)
    # preorder of the mirror = root, then the mirrored right subtree, then the mirrored left
    out, st = [], [1]
    while st:
        x = st.pop()
        out.append(t.val[x])
        if t.L[x]:
            st.append(t.L[x])
        if t.R[x]:
            st.append(t.R[x])
    return ' '.join(map(str, out))


add('bt-c-invert', 'Mirror a tree', BT, 'tree-recursion', 900, ['tree', 'recursion'],
    '<p>Turn a binary tree into its mirror image: at every node, swap the left and the right child. '
    'Print the <b>preorder</b> of the mirrored tree.</p>',
    TREE_IN + tree_limits(),
    '<p>Print the preorder of the mirrored tree, values separated by spaces.</p>',
    _bt_invert,
    samples=[level_tree([4, 2, 7, 1, 3, 6, 9], shuffle=False).text()],
    edge=[x.text() for x in standard_tests()],
    rand=lambda: rtree(random.randint(1, 2000), -1000, 1000).text(), n_rand=7,
    viz='bt-invert')


def _bt_same_trees(a, b):
    st = [(1, 1)]
    while st:
        x, y = st.pop()
        if x == 0 or y == 0:
            if x != y:
                return False
            continue
        if a.val[x] != b.val[y]:
            return False
        st.append((a.L[x], b.L[y]))
        st.append((a.R[x], b.R[y]))
    return True


def _bt_same(s):
    tok = list(map(int, s.split()))
    a, p = read_tree(tok)
    b, _ = read_tree(tok, p)
    return 'YES' if _bt_same_trees(a, b) else 'NO'


def _bt_same_case(kind):
    n = random.randint(1, 400)
    a = rtree(n, 1, 3)
    if kind == 'equal':
        b = relabel_copy(a)
    elif kind == 'value':
        b = relabel_copy(a)
        i = random.randint(1, b.n)
        b.val[i] = 4
    else:  # move one leaf to the other side of its parent
        b = relabel_copy(a)
        leaves = [i for i in range(1, b.n + 1) if b.L[i] == 0 and b.R[i] == 0 and i != 1]
        if leaves:
            par, _ = parents_depths(b)
            x = random.choice(leaves)
            p = par[x]
            if (b.L[p] == x and b.R[p] == 0) or (b.R[p] == x and b.L[p] == 0):
                b.L[p], b.R[p] = b.R[p], b.L[p]
    return a.text() + b.text()


def relabel_copy(t):
    """The same tree under new node numbers."""
    pre = order(t, 'pre')
    kids_of = {}
    for x in pre:
        kids_of[x] = [t.L[x], t.R[x]]
    pos = {x: k for k, x in enumerate(pre)}
    kids = [[pos[kids_of[x][0]] if kids_of[x][0] else -1, pos[kids_of[x][1]] if kids_of[x][1] else -1] for x in pre]
    return relabel(kids, [t.val[x] for x in pre])


add('bt-c-same', 'Same tree?', BT, 'tree-recursion', 900, ['tree', 'recursion'],
    '<p>Two binary trees are the <b>same</b> when they have the same shape and equal values in the same places. '
    'Node numbers do not matter: only the shape and the values. Decide whether two trees are the same.</p>',
    '<p>The first tree, then the second, each in this format: ' + TREE_IN[3:-4] + '</p>' + tree_limits(v='|v| ≤ 10<sup>9</sup> (for each tree)'),
    '<p>Print <code>YES</code> or <code>NO</code>.</p>',
    _bt_same,
    samples=[level_tree([1, 2, 3]).text() + level_tree([1, 2, 3]).text(), level_tree([1, 2]).text() + level_tree([1, None, 2]).text()],
    edge=[level_tree([1]).text() + level_tree([1]).text(), level_tree([1]).text() + level_tree([2]).text(),
          level_tree([1, 2, 1]).text() + level_tree([1, 1, 2]).text()],
    rand=lambda: _bt_same_case(random.choice(['equal', 'value', 'move'])), n_rand=12)


def _bt_symmetric(s):
    t, _ = parse(s)
    st = [(t.L[1], t.R[1])]
    while st:
        x, y = st.pop()
        if x == 0 or y == 0:
            if x != y:
                return 'NO'
            continue
        if t.val[x] != t.val[y]:
            return 'NO'
        st.append((t.L[x], t.R[y]))
        st.append((t.R[x], t.L[y]))
    return 'YES'


def _bt_sym_case(broken):
    # build a random half, mirror it under a root
    half = rand_kids(random.randint(1, 300), 400)
    hv = rvals(len(half), 1, 5)
    n = len(half)
    kids = [[1, 1 + n]]
    for k in range(n):
        kids.append([half[k][0] + 1 if half[k][0] >= 0 else -1, half[k][1] + 1 if half[k][1] >= 0 else -1])
    for k in range(n):  # mirrored copy
        kids.append([half[k][1] + 1 + n if half[k][1] >= 0 else -1, half[k][0] + 1 + n if half[k][0] >= 0 else -1])
    vals = [random.randint(1, 5)] + hv + hv
    if broken:
        k = random.randint(1, 2 * n)
        vals[k] = 6
    return relabel(kids, vals).text()


add('bt-c-symmetric', 'Symmetric tree', BT, 'tree-recursion', 1000, ['tree', 'recursion'],
    '<p>A binary tree is <b>symmetric</b> when it is a mirror image of itself around a vertical line through the root. '
    'Decide whether a tree is symmetric.</p>',
    TREE_IN + tree_limits(),
    '<p>Print <code>YES</code> or <code>NO</code>.</p>',
    _bt_symmetric,
    samples=[level_tree([1, 2, 2, 3, 4, 4, 3]).text(), level_tree([1, 2, 2, None, 3, None, 3]).text()],
    edge=[level_tree([1]).text(), level_tree([1, 2]).text(), level_tree([1, 2, 2, 2, None, 2]).text()],
    rand=lambda: _bt_sym_case(random.random() < 0.4), n_rand=10,
    viz='bt-symmetric')


def _bt_subtree(s):
    tok = list(map(int, s.split()))
    a, p = read_tree(tok)
    b, _ = read_tree(tok, p)
    # canonical strings of every subtree of a (postorder), compare with b's
    def canon(t):
        c = [''] * (t.n + 1)
        for x in order(t, 'post'):
            c[x] = '(' + (c[t.L[x]] if t.L[x] else '#') + ',' + str(t.val[x]) + ',' + (c[t.R[x]] if t.R[x] else '#') + ')'
        return c
    ca = canon(a)
    target = canon(b)[1]
    return 'YES' if target in set(ca[1:]) else 'NO'


def _bt_subtree_case():
    a = rtree(random.randint(1, 1500), 1, 2)
    nodes = list(range(1, a.n + 1))
    x = random.choice(nodes)
    # extract the subtree at x as its own tree
    pre = []
    st = [x]
    while st:
        y = st.pop()
        pre.append(y)
        if a.R[y]:
            st.append(a.R[y])
        if a.L[y]:
            st.append(a.L[y])
    pos = {y: k for k, y in enumerate(pre)}
    kids = [[pos[a.L[y]] if a.L[y] else -1, pos[a.R[y]] if a.R[y] else -1] for y in pre]
    vals = [a.val[y] for y in pre]
    r = random.random()
    if r < 0.35:
        vals[random.randrange(len(vals))] = 3  # change a value
    elif r < 0.5:
        # add a child to some leaf
        leaves = [k for k in range(len(kids)) if kids[k] == [-1, -1]]
        k = random.choice(leaves)
        kids[k][random.randint(0, 1)] = len(kids)
        kids.append([-1, -1])
        vals.append(1)
    return a.text() + relabel(kids, vals).text()


add('bt-c-subtree', 'Subtree of another tree', BT, 'tree-recursion', 1500, ['tree', 'recursion'],
    '<p>Given trees S and T, decide whether T is a <b>subtree</b> of S: some node of S, together with <b>all</b> of its '
    'descendants, forms a tree with exactly the same shape and values as T. A part of S that matches T but has extra '
    'nodes below does not count.</p>',
    '<p>Tree S, then tree T, each in this format: ' + TREE_IN[3:-4] + '</p><p>1 ≤ |S|, |T| ≤ 2000; |v| ≤ 10<sup>4</sup>. Each tree is at most 1000 levels deep.</p>',
    '<p>Print <code>YES</code> or <code>NO</code>.</p>',
    _bt_subtree,
    samples=[level_tree([3, 4, 5, 1, 2]).text() + level_tree([4, 1, 2]).text(),
             level_tree([3, 4, 5, 1, 2, None, None, None, None, 0]).text() + level_tree([4, 1, 2]).text()],
    edge=[level_tree([1]).text() + level_tree([1]).text(), level_tree([1, 1]).text() + level_tree([1]).text(),
          rtree(1000, 1, 1, shape=chain_kids(1000, 'left')).text() + rtree(999, 1, 1, shape=chain_kids(999, 'left')).text(),
          rtree(1000, 1, 1, shape=chain_kids(1000, 'left')).text() + rtree(999, 1, 1, shape=chain_kids(999, 'right')).text()],
    rand=_bt_subtree_case, n_rand=10)


def _bt_good(s):
    t, _ = parse(s)
    cnt = 0
    st = [(1, -10**18)]
    while st:
        x, mx = st.pop()
        if t.val[x] >= mx:
            cnt += 1
        m2 = max(mx, t.val[x])
        for c in (t.L[x], t.R[x]):
            if c:
                st.append((c, m2))
    return str(cnt)


add('bt-c-good-nodes', 'Count the good nodes', BT, 'tree-recursion', 1100, ['tree', 'dfs'],
    '<p>A node is <b>good</b> when no node on the path from the root down to it (the node itself excluded) has a '
    'larger value. The root is always good. Count the good nodes.</p>',
    TREE_IN + tree_limits(v='|v| ≤ 10<sup>4</sup>'),
    '<p>Print the number of good nodes.</p>',
    _bt_good,
    samples=[level_tree([3, 1, 4, 3, None, 1, 5]).text()],
    edge=[x.text() for x in standard_tests(-3, 3)],
    rand=lambda: rtree(random.randint(1, 2000), -50, 50).text(), n_rand=8)


# ═══════════════ level-order ═══════════════

def _bt_levels(s):
    t, _ = parse(s)
    return '\n'.join(' '.join(str(t.val[x]) for x in row) for row in levels(t))


add('bt-c-levels', 'Level order, one line per level', BT, 'level-order', 900, ['tree', 'bfs'],
    '<p>Print a binary tree level by level: the root on the first line, its children on the second, and so on, '
    'each level from left to right.</p>',
    TREE_IN + tree_limits(),
    '<p>Print one line per level, values separated by spaces.</p>',
    _bt_levels,
    samples=[level_tree([3, 9, 20, None, None, 15, 7]).text()],
    edge=[x.text() for x in standard_tests()],
    rand=lambda: rtree(random.randint(1, 2000), -1000, 1000).text(), n_rand=7,
    viz='bt-bfs')


def _bt_zigzag(s):
    t, _ = parse(s)
    out = []
    for k, row in enumerate(levels(t)):
        vals = [str(t.val[x]) for x in row]
        out.append(' '.join(vals if k % 2 == 0 else vals[::-1]))
    return '\n'.join(out)


add('bt-c-zigzag', 'Zigzag level order', BT, 'level-order', 1100, ['tree', 'bfs'],
    '<p>Print a binary tree level by level, alternating direction: the root level left to right, the next level right to left, '
    'the next left to right again, and so on.</p>',
    TREE_IN + tree_limits(),
    '<p>Print one line per level.</p>',
    _bt_zigzag,
    samples=[level_tree([1, 2, 3, 4, 5, 6, 7, None, None, 8, 9]).text()],
    edge=[x.text() for x in standard_tests()],
    rand=lambda: rtree(random.randint(1, 2000), -1000, 1000).text(), n_rand=7,
    viz='bt-zigzag')


def _bt_level_sum(s):
    t, _ = parse(s)
    best, at = None, 0
    for k, row in enumerate(levels(t), 1):
        sm = sum(t.val[x] for x in row)
        if best is None or sm > best:
            best, at = sm, k
    return f'{at} {best}'


add('bt-c-level-sum', 'The level with the largest sum', BT, 'level-order', 1200, ['tree', 'bfs'],
    '<p>Number the levels 1, 2, 3, … from the root down. Find the level whose values have the largest sum. '
    'If several levels tie, choose the smallest level number.</p>',
    TREE_IN + tree_limits(),
    '<p>Print the level number and its sum.</p>',
    _bt_level_sum,
    samples=[level_tree([1, 7, 0, 7, -8, None, None]).text()],
    edge=[x.text() for x in standard_tests()] + [rtree(1023, 0, 0, shape=perfect_kids(10)).text(), rtree(500, -10**9, -10**9 + 5).text()],
    rand=lambda: rtree(random.randint(1, 2000)).text(), n_rand=7)


def _bt_min_depth(s):
    t, _ = parse(s)
    for k, row in enumerate(levels(t), 1):
        if any(not t.L[x] and not t.R[x] for x in row):
            return str(k)


add('bt-c-min-depth', 'Minimum depth', BT, 'level-order', 1000, ['tree', 'bfs'],
    '<p>The <b>minimum depth</b> of a binary tree is the number of nodes on the shortest path from the root down to a '
    '<b>leaf</b> (a node with no children). Find it.</p>',
    TREE_IN + tree_limits(),
    '<p>Print the minimum depth.</p>',
    _bt_min_depth,
    samples=[level_tree([3, 9, 20, None, None, 15, 7]).text(), level_tree([2, None, 3, None, 4, None, 5]).text()],
    edge=[x.text() for x in standard_tests()],
    rand=lambda: rtree(random.randint(1, 2000)).text(), n_rand=7)


def _bt_width(s):
    t, _ = parse(s)
    best = 0
    q = [(1, 0)]
    while q:
        best = max(best, q[-1][1] - q[0][1] + 1)
        first = q[0][1]
        nq = []
        for x, i in q:
            i -= first
            if t.L[x]:
                nq.append((t.L[x], 2 * i))
            if t.R[x]:
                nq.append((t.R[x], 2 * i + 1))
        q = nq
    return str(best)


def _bt_width_tree():
    while True:
        t = rtree(random.randint(1, 2000), -1000, 1000, maxh=60)
        if int(_bt_width(t.text())) < 1 << 62:
            return t.text()


def _bt_two_chains(a, b):
    # a left chain of a nodes and a right chain of b nodes under the root
    kids = [[-1, -1]]
    prev, side = 0, 0
    for k in range(a):
        kids.append([-1, -1])
        kids[prev][side] = len(kids) - 1
        prev, side = len(kids) - 1, 0
    prev, side = 0, 1
    for k in range(b):
        kids.append([-1, -1])
        kids[prev][side] = len(kids) - 1
        prev, side = len(kids) - 1, 1
    return rtree(0, 1, 9, shape=kids).text()


add('bt-c-max-width', 'Maximum width', BT, 'level-order', 1500, ['tree', 'bfs', 'indexing'],
    '<p>Picture each level of the tree as slots: the root is slot 0 of its level, and a node in slot i has its children in '
    'slots 2i and 2i + 1 of the next level. The <b>width</b> of a level is the number of slots from its leftmost node to its '
    'rightmost node, inclusive, counting the empty slots in between. Find the largest width over all levels.</p>',
    TREE_IN + tree_limits() + '<p>The answer is less than 2<sup>62</sup>.</p>',
    '<p>Print the maximum width.</p>',
    _bt_width,
    samples=[level_tree([1, 3, 2, 5, 3, None, 9]).text(), level_tree([1, 3, 2, 5, None, None, 9, 6, None, 7]).text()],
    edge=[rtree(1, 1, 9).text(), rtree(1000, 1, 9, shape=chain_kids(1000, 'zigzag')).text(),
          _bt_two_chains(40, 40), _bt_two_chains(61, 61), rtree(1023, 1, 9, shape=perfect_kids(10)).text()],
    rand=_bt_width_tree, n_rand=8,
    viz='bt-width')


def _bt_cousins(s):
    tok = list(map(int, s.split()))
    t, p = read_tree(tok)
    x, y = tok[p], tok[p + 1]
    a, b = t.node_of_value(x), t.node_of_value(y)
    par, dep = parents_depths(t)
    return 'YES' if dep[a] == dep[b] and par[a] != par[b] else 'NO'


def _bt_cousin_case():
    t = rtree(random.randint(3, 1500), 1, 10**6, distinct=True)
    par, dep = parents_depths(t)
    r = random.random()
    nodes = list(range(1, t.n + 1))
    if r < 0.5:  # same depth
        by = {}
        for i in nodes:
            by.setdefault(dep[i], []).append(i)
        rows = [v for v in by.values() if len(v) >= 2]
        if rows:
            a, b = random.sample(random.choice(rows), 2)
            return t.text(f'{t.val[a]} {t.val[b]}')
    a, b = random.sample(nodes, 2)
    return t.text(f'{t.val[a]} {t.val[b]}')


add('bt-c-cousins', 'Cousins', BT, 'level-order', 1200, ['tree', 'bfs'],
    '<p>Two nodes are <b>cousins</b> when they are on the same level but have <b>different parents</b>. '
    'Given two different values x and y in a tree with distinct values, decide whether their nodes are cousins.</p>',
    TREE_IN + '<p>The last line holds x and y.</p>' + tree_limits(v='values are distinct, 1 ≤ v ≤ 10<sup>9</sup>'),
    '<p>Print <code>YES</code> or <code>NO</code>.</p>',
    _bt_cousins,
    samples=[level_tree([1, 2, 3, None, 4, None, 5]).text('5 4'), level_tree([1, 2, 3, 4]).text('4 3'), level_tree([1, 2, 3]).text('2 3')],
    edge=[level_tree([1, 2]).text('1 2'), level_tree([1, 2, 3, 4, 5, 6, 7]).text('4 5'), level_tree([1, 2, 3, 4, 5, 6, 7]).text('5 6')],
    rand=_bt_cousin_case, n_rand=10)
