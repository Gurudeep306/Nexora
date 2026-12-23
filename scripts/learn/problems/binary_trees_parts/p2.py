# Binary trees judged problems, part 2: height and balance, diameter and path sums of arms, views.

# ═══════════════ height-depth ═══════════════

add('bt-c-max-depth', 'Maximum depth', BT, 'height-depth', 800, ['tree', 'recursion'],
    '<p>The <b>maximum depth</b> of a binary tree is the number of nodes on its longest path from the root down to a leaf. Find it.</p>',
    TREE_IN + tree_limits(),
    '<p>Print the maximum depth.</p>',
    lambda s: str(heights(parse(s)[0])[1]),
    samples=[level_tree([3, 9, 20, None, None, 15, 7]).text()],
    edge=[x.text() for x in standard_tests()],
    rand=lambda: rtree(random.randint(1, 2000)).text(), n_rand=7,
    viz='bt-height')


def _bt_balanced(s):
    t, _ = parse(s)
    h = [0] * (t.n + 1)
    for x in order(t, 'post'):
        a, b = h[t.L[x]], h[t.R[x]]
        if a < 0 or b < 0 or abs(a - b) > 1:
            return 'NO'
        h[x] = 1 + max(a, b)
    return 'YES'


def _bt_avl_like(n):
    """A random height-balanced shape (built recursively by height)."""
    def make(h):
        if h == 0:
            return None
        if h == 1:
            return []
        a = h - 1
        b = h - 1 if random.random() < 0.5 else h - 2
        if random.random() < 0.5:
            a, b = b, a
        return [make(a), make(b)]
    root = make(n)
    kids = []

    def emit(node):
        if node is None:
            return -1
        k = len(kids)
        kids.append([-1, -1])
        if node:
            l = emit(node[0])
            r = emit(node[1])
            kids[k] = [l, r]
        return k
    emit(root)
    return kids


def _bt_unbalance(kids):
    # hang a 2-node chain under some leaf: often breaks the balance
    leaves = [k for k in range(len(kids)) if kids[k] == [-1, -1]]
    k = random.choice(leaves)
    a = len(kids)
    kids.append([a + 1, -1])
    kids.append([-1, -1])
    kids[k][random.randint(0, 1)] = a
    return kids


add('bt-c-balanced', 'Balanced binary tree', BT, 'height-depth', 1100, ['tree', 'recursion'],
    '<p>A binary tree is <b>height-balanced</b> when, at <b>every</b> node, the heights of the left and right subtrees '
    'differ by at most 1. Decide whether the tree is height-balanced.</p>',
    TREE_IN + tree_limits(),
    '<p>Print <code>YES</code> or <code>NO</code>.</p>',
    _bt_balanced,
    samples=[level_tree([3, 9, 20, None, None, 15, 7]).text(), level_tree([1, 2, 2, 3, 3, None, None, 4, 4]).text()],
    edge=[x.text() for x in standard_tests()] + [level_tree([1, 2, 3, 4, None, None, None, 5]).text(),
                                                level_tree([1, 2, 3, None, 4, 5, None]).text()],
    rand=lambda: rtree(0, 1, 99, shape=(_bt_avl_like(random.randint(3, 9)) if random.random() < 0.5 else _bt_unbalance(_bt_avl_like(random.randint(3, 9))))).text(),
    n_rand=10, viz='bt-balanced')


def _bt_deepest(s):
    t, _ = parse(s)
    return str(sum(t.val[x] for x in levels(t)[-1]))


add('bt-c-deepest-sum', 'Sum of the deepest leaves', BT, 'height-depth', 1100, ['tree', 'bfs'],
    '<p>Find the sum of the values of the nodes on the deepest level of the tree.</p>',
    TREE_IN + tree_limits(),
    '<p>Print the sum.</p>',
    _bt_deepest,
    samples=[level_tree([1, 2, 3, 4, 5, None, 6, 7, None, None, None, None, 8]).text()],
    edge=[x.text() for x in standard_tests()] + [rtree(1023, 10**9, 10**9, shape=perfect_kids(10)).text()],
    rand=lambda: rtree(random.randint(1, 2000)).text(), n_rand=7)


# ═══════════════ diameter ═══════════════

def _bt_diameter(s):
    t, _ = parse(s)
    h = [0] * (t.n + 1)
    best = 0
    for x in order(t, 'post'):
        a, b = h[t.L[x]], h[t.R[x]]
        best = max(best, a + b)
        h[x] = 1 + max(a, b)
    return str(best)


add('bt-c-diameter', 'Diameter of a binary tree', BT, 'diameter', 1200, ['tree', 'recursion'],
    '<p>The <b>diameter</b> of a binary tree is the number of <b>edges</b> on the longest path between any two nodes. '
    'The path does not have to pass through the root.</p>',
    TREE_IN + tree_limits(),
    '<p>Print the diameter.</p>',
    _bt_diameter,
    samples=[level_tree([1, 2, 3, 4, 5]).text(), level_tree([1, 2, 3, 4, 5, None, None, 6, None, None, 7, 8, None, None, 9]).text()],
    edge=[x.text() for x in standard_tests()],
    rand=lambda: rtree(random.randint(1, 2000)).text(), n_rand=7,
    viz='bt-diameter')


def _bt_max_path(s):
    t, _ = parse(s)
    g = [0] * (t.n + 1)
    best = None
    for x in order(t, 'post'):
        a = max(0, g[t.L[x]]) if t.L[x] else 0
        b = max(0, g[t.R[x]]) if t.R[x] else 0
        cur = t.val[x] + a + b
        best = cur if best is None else max(best, cur)
        g[x] = t.val[x] + max(a, b)
    return str(best)


def _bt_max_path_brute(s):
    t, _ = parse(s)
    # every pair (u, v): the path sum through their LCA
    par, dep = parents_depths(t)
    best = None
    for u in range(1, t.n + 1):
        for v in range(u, t.n + 1):
            a, b, sm = u, v, 0
            while dep[a] > dep[b]:
                sm += t.val[a]
                a = par[a]
            while dep[b] > dep[a]:
                sm += t.val[b]
                b = par[b]
            while a != b:
                sm += t.val[a] + t.val[b]
                a, b = par[a], par[b]
            sm += t.val[a]
            best = sm if best is None else max(best, sm)
    return str(best)


check(_bt_max_path, _bt_max_path_brute, lambda: rtree(random.randint(1, 12), -9, 9).text())

add('bt-c-max-path-sum', 'Maximum path sum', BT, 'diameter', 1700, ['tree', 'recursion', 'dp on trees'],
    '<p>A <b>path</b> is a sequence of at least one node where each pair of neighbours is joined by an edge; no node '
    'appears twice, and the path need not pass through the root. Its sum is the sum of its values. Find the largest path sum.</p>',
    TREE_IN + tree_limits(n_max='10<sup>5</sup>', v='|v| ≤ 10<sup>9</sup>'),
    '<p>Print the maximum path sum (it may need 64 bits).</p>',
    _bt_max_path,
    samples=[level_tree([1, 2, 3]).text(), level_tree([-10, 9, 20, None, None, 15, 7]).text()],
    edge=[x.text() for x in standard_tests()] + [rtree(500, -10**9, -1).text(), rtree(1000, 10**9, 10**9, shape=chain_kids(1000, 'zigzag')).text()],
    rand=lambda: rtree(random.randint(1, 2000), -10**9, 10**9).text(), n_rand=7,
    viz='bt-max-path')


def _bt_univalue(s):
    t, _ = parse(s)
    arm = [0] * (t.n + 1)
    best = 0
    for x in order(t, 'post'):
        a = arm[t.L[x]] + 1 if t.L[x] and t.val[t.L[x]] == t.val[x] else 0
        b = arm[t.R[x]] + 1 if t.R[x] and t.val[t.R[x]] == t.val[x] else 0
        best = max(best, a + b)
        arm[x] = max(a, b)
    return str(best)


add('bt-c-univalue-path', 'Longest path of equal values', BT, 'diameter', 1600, ['tree', 'recursion'],
    '<p>Find the length, in <b>edges</b>, of the longest path in which every node has the same value. '
    'The path may bend and need not pass through the root. A single node is a path of length 0.</p>',
    TREE_IN + tree_limits(v='1 ≤ v ≤ 10<sup>9</sup>'),
    '<p>Print the length.</p>',
    _bt_univalue,
    samples=[level_tree([5, 4, 5, 1, 1, None, 5]).text(), level_tree([1, 4, 5, 4, 4, None, 5]).text()],
    edge=[x.text() for x in standard_tests(1, 2)] + [rtree(1000, 7, 7, shape=chain_kids(1000, 'zigzag')).text()],
    rand=lambda: rtree(random.randint(1, 2000), 1, 3).text(), n_rand=7)


def _bt_rob(s):
    t, _ = parse(s)
    take = [0] * (t.n + 1)
    skip = [0] * (t.n + 1)
    for x in order(t, 'post'):
        l, r = t.L[x], t.R[x]
        take[x] = t.val[x] + skip[l] + skip[r]
        skip[x] = max(take[l], skip[l]) + max(take[r], skip[r])
    return str(max(take[1], skip[1]))


def _bt_rob_brute(s):
    t, _ = parse(s)
    par, _d = parents_depths(t)
    best = 0
    for mask in range(1 << t.n):
        ok = True
        sm = 0
        for i in range(1, t.n + 1):
            if mask >> (i - 1) & 1:
                sm += t.val[i]
                if par[i] and mask >> (par[i] - 1) & 1:
                    ok = False
                    break
        if ok:
            best = max(best, sm)
    return str(best)


check(_bt_rob, _bt_rob_brute, lambda: rtree(random.randint(1, 10), 0, 9).text(), rounds=150)

add('bt-c-house-robber', 'Robbing a tree of houses', BT, 'diameter', 1700, ['tree', 'dp on trees'],
    '<p>Houses are arranged as a binary tree; each node holds the amount of money in that house. A thief may take money from '
    'any set of houses, but never from two houses joined by an edge (a parent and its child). What is the largest total?</p>',
    TREE_IN + tree_limits(v='0 ≤ v ≤ 10<sup>9</sup>'),
    '<p>Print the largest total (it may need 64 bits).</p>',
    _bt_rob,
    samples=[level_tree([3, 2, 3, None, 3, None, 1]).text(), level_tree([3, 4, 5, 1, 3, None, 1]).text()],
    edge=[x.text() for x in standard_tests(0, 10**9)],
    rand=lambda: rtree(random.randint(1, 2000), 0, 10**9).text(), n_rand=8)


def _bt_cameras(s):
    t, _ = parse(s)
    # state: 0 = not covered, 1 = has a camera, 2 = covered without a camera (null counts as covered)
    st = [2] * (t.n + 1)
    cams = 0
    for x in order(t, 'post'):
        a = st[t.L[x]] if t.L[x] else 2
        b = st[t.R[x]] if t.R[x] else 2
        if a == 0 or b == 0:
            st[x] = 1
            cams += 1
        elif a == 1 or b == 1:
            st[x] = 2
        else:
            st[x] = 0
    return str(cams + (1 if st[1] == 0 else 0))


def _bt_cameras_brute(s):
    t, _ = parse(s)
    par, _d = parents_depths(t)
    adj = [[] for _ in range(t.n + 1)]
    for i in range(1, t.n + 1):
        for c in (t.L[i], t.R[i]):
            if c:
                adj[i].append(c)
                adj[c].append(i)
    best = t.n
    for mask in range(1 << t.n):
        k = bin(mask).count('1')
        if k >= best:
            continue
        if all(mask >> (i - 1) & 1 or any(mask >> (j - 1) & 1 for j in adj[i]) for i in range(1, t.n + 1)):
            best = k
    return str(best)


check(_bt_cameras, _bt_cameras_brute, lambda: rtree(random.randint(1, 11), 0, 0).text(), rounds=150)

add('bt-c-cameras', 'Cameras on a tree', BT, 'diameter', 2000, ['tree', 'greedy', 'dp on trees'],
    '<p>Cameras can be placed on the nodes of a binary tree. A camera watches its own node, its parent and its children. '
    'Find the smallest number of cameras that watch every node.</p>',
    TREE_IN + tree_limits(v='v = 0'),
    '<p>Print the minimum number of cameras.</p>',
    _bt_cameras,
    samples=[level_tree([0, 0, None, 0, 0]).text(), level_tree([0, 0, None, 0, None, 0, None, None, 0]).text()],
    edge=[x.text() for x in standard_tests(0, 0)],
    rand=lambda: rtree(random.randint(1, 2000), 0, 0).text(), n_rand=8)


# ═══════════════ views ═══════════════

def _bt_side_view(side):
    def solve(s):
        t, _ = parse(s)
        return ' '.join(str(t.val[row[0] if side == 'left' else row[-1]]) for row in levels(t))
    return solve


add('bt-c-right-view', 'Right side view', BT, 'views', 1100, ['tree', 'bfs'],
    '<p>Standing on the right of a binary tree, you see one node on each level: the rightmost one. '
    'Print what you see, from top to bottom.</p>',
    TREE_IN + tree_limits(),
    '<p>Print the values, separated by spaces.</p>',
    _bt_side_view('right'),
    samples=[level_tree([1, 2, 3, None, 5, None, 4]).text(), level_tree([1, 2, 3, 4, None, None, None, 5]).text()],
    edge=[x.text() for x in standard_tests()],
    rand=lambda: rtree(random.randint(1, 2000), -1000, 1000).text(), n_rand=7,
    viz='bt-right-view')

add('bt-c-left-view', 'Left side view', BT, 'views', 1000, ['tree', 'bfs'],
    '<p>Standing on the left of a binary tree, you see the leftmost node of each level. Print what you see, from top to bottom.</p>',
    TREE_IN + tree_limits(),
    '<p>Print the values, separated by spaces.</p>',
    _bt_side_view('left'),
    samples=[level_tree([1, 2, 3, None, 5, None, 4]).text()],
    edge=[x.text() for x in standard_tests()],
    rand=lambda: rtree(random.randint(1, 2000), -1000, 1000).text(), n_rand=7,
    viz='bt-right-view')


def _bt_columns(t):
    """(column, row, bfs index, node) for every node, in BFS order."""
    out = []
    q = [(1, 0)]
    row = 0
    k = 0
    while q:
        nq = []
        for x, c in q:
            out.append((c, row, k, x))
            k += 1
            if t.L[x]:
                nq.append((t.L[x], c - 1))
            if t.R[x]:
                nq.append((t.R[x], c + 1))
        q = nq
        row += 1
    return out


def _bt_top(s):
    t, _ = parse(s)
    top = {}
    for c, _r, _k, x in _bt_columns(t):
        top.setdefault(c, t.val[x])
    return ' '.join(str(top[c]) for c in sorted(top))


def _bt_bottom(s):
    t, _ = parse(s)
    bot = {}
    for c, _r, _k, x in _bt_columns(t):
        bot[c] = t.val[x]
    return ' '.join(str(bot[c]) for c in sorted(bot))


add('bt-c-top-view', 'Top view', BT, 'views', 1400, ['tree', 'bfs', 'columns'],
    '<p>Give the root column 0; a left child is in its parent’s column − 1 and a right child in its parent’s column + 1. '
    'Looking down from above, you see the <b>highest</b> node of each column. If two nodes are equally high in a column, '
    'you see the one that comes first in level order (left to right). Print the top view, columns from left to right.</p>',
    TREE_IN + tree_limits(),
    '<p>Print the values, separated by spaces.</p>',
    _bt_top,
    samples=[level_tree([1, 2, 3, None, 4, None, None, None, 5, None, 6]).text(), level_tree([20, 8, 22, 5, 3, None, 25, None, None, 10, 14]).text()],
    edge=[x.text() for x in standard_tests()],
    rand=lambda: rtree(random.randint(1, 2000), -1000, 1000).text(), n_rand=7,
    viz='bt-vertical')

add('bt-c-bottom-view', 'Bottom view', BT, 'views', 1400, ['tree', 'bfs', 'columns'],
    '<p>Columns as in the top view: the root is column 0, a left child is one column left, a right child one column right. '
    'Looking up from below, you see the <b>lowest</b> node of each column. If two nodes are equally low in a column, '
    'you see the one that comes <b>later</b> in level order. Print the bottom view, columns from left to right.</p>',
    TREE_IN + tree_limits(),
    '<p>Print the values, separated by spaces.</p>',
    _bt_bottom,
    samples=[level_tree([20, 8, 22, 5, 3, None, 25, None, None, 10, 14]).text(), level_tree([1, 2, 3, 4, 5, 6, 7]).text()],
    edge=[x.text() for x in standard_tests()],
    rand=lambda: rtree(random.randint(1, 2000), -1000, 1000).text(), n_rand=7,
    viz='bt-vertical')


def _bt_vertical(s):
    t, _ = parse(s)
    by = {}
    for c, r, _k, x in _bt_columns(t):
        by.setdefault(c, []).append((r, t.val[x]))
    return '\n'.join(' '.join(str(v) for _r, v in sorted(by[c])) for c in sorted(by))


add('bt-c-vertical-order', 'Vertical order', BT, 'views', 1600, ['tree', 'bfs', 'sorting'],
    '<p>Columns as in the top view. Print the tree column by column, from the leftmost column to the rightmost. '
    'Inside a column, list nodes from top to bottom; nodes on the same row of the same column are listed by increasing value.</p>',
    TREE_IN + tree_limits(),
    '<p>Print one line per column.</p>',
    _bt_vertical,
    samples=[level_tree([3, 9, 20, None, None, 15, 7]).text(), level_tree([1, 2, 3, 4, 6, 5, 7]).text()],
    edge=[x.text() for x in standard_tests()],
    rand=lambda: rtree(random.randint(1, 2000), -20, 20).text(), n_rand=7,
    viz='bt-vertical')


def _bt_boundary(s):
    t, _ = parse(s)
    leaf = lambda x: not t.L[x] and not t.R[x]
    out = [1]
    if leaf(1):
        return str(t.val[1])
    x = t.L[1]
    while x and not leaf(x):
        out.append(x)
        x = t.L[x] if t.L[x] else t.R[x]
    out += [y for y in order(t, 'pre') if leaf(y)]
    right = []
    x = t.R[1]
    while x and not leaf(x):
        right.append(x)
        x = t.R[x] if t.R[x] else t.L[x]
    out += right[::-1]
    return ' '.join(str(t.val[y]) for y in out)


add('bt-c-boundary', 'Boundary traversal', BT, 'views', 1700, ['tree', 'dfs'],
    '<p>Print the <b>boundary</b> of a binary tree anticlockwise, starting at the root:</p><ol>'
    '<li>the root;</li>'
    '<li>the <b>left boundary</b> without leaves: start at the root’s left child and keep moving to the left child, '
    'or to the right child when there is no left child, until a leaf (empty if the root has no left child);</li>'
    '<li>all <b>leaves</b> from left to right;</li>'
    '<li>the <b>right boundary</b> without leaves, from the bottom up: start at the root’s right child and keep moving '
    'to the right child, or to the left child when there is no right child, until a leaf (empty if the root has no right child).</li></ol>'
    '<p>A tree with a single node has the boundary consisting of just the root.</p>',
    TREE_IN + tree_limits(),
    '<p>Print the boundary values, separated by spaces.</p>',
    _bt_boundary,
    samples=[level_tree([1, 2, 3, 4, 5, 6, 7, None, None, 8, 9]).text(), level_tree([1, None, 2, 3, 4]).text()],
    edge=[x.text() for x in standard_tests()],
    rand=lambda: rtree(random.randint(1, 2000), -1000, 1000).text(), n_rand=7)
