# BST judged problems, part 3: AVL, red-black trees, ordered sets at work.

# ═══════════════ avl ═══════════════

def avl_build(keys):
    """Standard AVL insertion. Returns (key, L, R, root, height array)."""
    key, L, R, H = [], [], [], []

    def h(x):
        return H[x] if x >= 0 else 0

    def upd(x):
        H[x] = 1 + max(h(L[x]), h(R[x]))

    def rot_right(y):
        x = L[y]
        L[y] = R[x]
        R[x] = y
        upd(y)
        upd(x)
        return x

    def rot_left(x):
        y = R[x]
        R[x] = L[y]
        L[y] = x
        upd(x)
        upd(y)
        return y

    root = -1
    for k in keys:
        i = len(key)
        key.append(k)
        L.append(-1)
        R.append(-1)
        H.append(1)
        if root < 0:
            root = i
            continue
        path, cur = [], root
        while cur >= 0:
            path.append(cur)
            cur = L[cur] if k < key[cur] else R[cur]
        p = path[-1]
        if k < key[p]:
            L[p] = i
        else:
            R[p] = i
        # walk back up, fixing heights and rotating
        for d in range(len(path) - 1, -1, -1):
            x = path[d]
            upd(x)
            bal = h(L[x]) - h(R[x])
            nx = x
            if bal > 1:
                if k > key[L[x]]:
                    L[x] = rot_left(L[x])
                nx = rot_right(x)
            elif bal < -1:
                if k < key[R[x]]:
                    R[x] = rot_right(R[x])
                nx = rot_left(x)
            if nx != x:
                if d == 0:
                    root = nx
                else:
                    pp = path[d - 1]
                    if L[pp] == x:
                        L[pp] = nx
                    else:
                        R[pp] = nx
    return key, L, R, root, H


def _avl(s):
    ks, _ = read_keys(s)
    key, L, R, root, H = avl_build(ks)
    return f'{H[root]}\n' + fmt(pre_of(key, L, R, root))


AVL_IN = ('<p>The first line holds <code>n</code>, the second n distinct integers: the keys, in the order they are inserted '
          '(1 ≤ n ≤ 10<sup>5</sup>; |key| ≤ 10<sup>9</sup>). The keys can come in any order, sorted included.</p>')

add('bst-c-avl', 'Build an AVL tree', T_BST, 'avl', 1900, ['bst', 'avl', 'rotations'],
    '<p>Insert the keys one by one into an empty <b>AVL tree</b>. Each key goes in as in a plain BST; then, walking back up, the '
    'first node whose two subtree heights differ by 2 is fixed with the usual rotations:</p><ul>'
    '<li>left-left: rotate right at the node; right-right: rotate left at the node;</li>'
    '<li>left-right: rotate left at its left child, then right at the node; right-left: the mirror.</li></ul>'
    '<p>Print the final height and preorder.</p>',
    AVL_IN,
    '<p>First line: the height of the final tree (in nodes). Second line: its preorder.</p>',
    _avl,
    samples=[keys_text([10, 20, 30, 40, 50, 25]), keys_text([3, 1, 2])],
    edge=[keys_text(k) for k in key_edges()] + [keys_text(rkeys(3000, kind='inc'))],
    rand=lambda: keys_text(rand_keys_small()), n_rand=6,
    large=lambda: keys_text(list(range(1, 15001))),
    viz='bst-avl')


def _avl_check(s):
    t, _ = parse(s)
    if not _is_bst(t):
        return 'NO'
    h = heights(t)
    ok = all(abs(h[t.L[x]] - h[t.R[x]]) <= 1 for x in range(1, t.n + 1))
    return 'YES' if ok else 'NO'


def avl_tree(keys):
    key, L, R, root, _ = avl_build(keys)
    # renumber so the root is node 0, as relabel expects
    idx, order_ = {}, []
    st = [root]
    while st:
        x = st.pop()
        idx[x] = len(order_)
        order_.append(x)
        for c in (R[x], L[x]):
            if c >= 0:
                st.append(c)
    kids = [[idx[L[x]] if L[x] >= 0 else -1, idx[R[x]] if R[x] >= 0 else -1] for x in order_]
    return relabel(kids, [key[x] for x in order_])


def _avl_bad(keys):
    """An AVL tree with one leaf hung two levels lower: still a BST, no longer balanced (unless the tree is tiny)."""
    key, L, R, root, _ = avl_build(keys)
    x = root
    while L[x] >= 0:
        x = L[x]
    lo = key[x]
    extra = [lo - 3, lo - 2, lo - 1]
    return avl_tree_from(key + extra, L + [-1, -1, -1], R + [-1, -1, -1], root, x)


def avl_tree_from(key, L, R, root, leftmost):
    n0 = len(key) - 3
    a, b, c = n0, n0 + 1, n0 + 2
    # hang a chain lo-1 -> lo-2 -> lo-3 to the left of the leftmost node
    L[leftmost] = c
    L[c] = b
    L[b] = a
    idx, order_ = {}, []
    st = [root]
    while st:
        x = st.pop()
        idx[x] = len(order_)
        order_.append(x)
        for ch in (R[x], L[x]):
            if ch >= 0:
                st.append(ch)
    kids = [[idx[L[x]] if L[x] >= 0 else -1, idx[R[x]] if R[x] >= 0 else -1] for x in order_]
    return relabel(kids, [key[x] for x in order_])


add('bst-c-avl-check', 'Is it an AVL tree?', T_BST, 'avl', 1200, ['bst', 'avl', 'recursion'],
    '<p>Decide whether a binary tree is a valid <b>AVL tree</b>: a binary search tree (strictly smaller on the left, strictly larger '
    'on the right, in whole subtrees) in which, at every node, the heights of the two subtrees differ by at most 1.</p>',
    TREE_IN + TREE_BST_LIMITS,
    '<p><code>YES</code> or <code>NO</code>.</p>',
    _avl_check,
    samples=[level_tree([20, 10, 30, 5, 15], shuffle=False).text(), level_tree([20, 10, 30, 5, None, None, None, 1], shuffle=False).text()],
    edge=[avl_tree(rkeys(1)).text(), avl_tree(rkeys(1000, kind='inc')).text(), _avl_bad(rkeys(1000, kind='inc')).text(),
          bst_tree(rkeys(1023, kind='balanced')).text(), bst_tree(rkeys(800)).text(), _deep_breaker(rkeys(1023, kind='balanced')).text(),
          level_tree([2, 1, 3, None, None, None, 4], shuffle=False).text()],
    rand=lambda: random.choice([avl_tree, avl_tree, _avl_bad, bst_tree])(rand_keys_small(nmax=800)).text(), n_rand=8)


# ═══════════════ red-black ═══════════════

def rb_build(keys):
    """Red-black insertion as in CLRS. Returns (key, L, R, P, red, root)."""
    key, L, R, P, red = [], [], [], [], []
    root = -1

    def rot_left(x):
        nonlocal root
        y = R[x]
        R[x] = L[y]
        if L[y] >= 0:
            P[L[y]] = x
        P[y] = P[x]
        if P[x] < 0:
            root = y
        elif x == L[P[x]]:
            L[P[x]] = y
        else:
            R[P[x]] = y
        L[y] = x
        P[x] = y

    def rot_right(x):
        nonlocal root
        y = L[x]
        L[x] = R[y]
        if R[y] >= 0:
            P[R[y]] = x
        P[y] = P[x]
        if P[x] < 0:
            root = y
        elif x == R[P[x]]:
            R[P[x]] = y
        else:
            L[P[x]] = y
        R[y] = x
        P[x] = y

    for k in keys:
        z = len(key)
        key.append(k)
        L.append(-1)
        R.append(-1)
        P.append(-1)
        red.append(True)
        y, x = -1, root
        while x >= 0:
            y = x
            x = L[x] if k < key[x] else R[x]
        P[z] = y
        if y < 0:
            root = z
        elif k < key[y]:
            L[y] = z
        else:
            R[y] = z
        while P[z] >= 0 and red[P[z]]:
            p = P[z]
            g = P[p]
            if p == L[g]:
                u = R[g]
                if u >= 0 and red[u]:
                    red[p] = red[u] = False
                    red[g] = True
                    z = g
                else:
                    if z == R[p]:
                        z = p
                        rot_left(z)
                        p = P[z]
                    red[p] = False
                    red[g] = True
                    rot_right(g)
            else:
                u = L[g]
                if u >= 0 and red[u]:
                    red[p] = red[u] = False
                    red[g] = True
                    z = g
                else:
                    if z == L[p]:
                        z = p
                        rot_right(z)
                        p = P[z]
                    red[p] = False
                    red[g] = True
                    rot_left(g)
        red[root] = False
    return key, L, R, P, red, root


def _rb_insert(s):
    ks, _ = read_keys(s)
    key, L, R, _P, red, root = rb_build(ks)
    out, st = [], [root]
    while st:
        x = st.pop()
        out.append(f'{key[x]}{"R" if red[x] else "B"}')
        if R[x] >= 0:
            st.append(R[x])
        if L[x] >= 0:
            st.append(L[x])
    return ' '.join(out)


add('bst-c-rb-insert', 'Build a red-black tree', T_BST, 'red-black', 2100, ['bst', 'red-black', 'rotations'],
    '<p>Insert the keys one by one into an empty <b>red-black tree</b>, using the standard insertion (as in CLRS). The new node '
    'is red; while its parent is red, look at its uncle:</p><ul>'
    '<li>uncle red: parent and uncle turn black, grandparent turns red, continue from the grandparent;</li>'
    '<li>uncle black (or missing) and the node is an inner grandchild (zig-zag): rotate at the parent to make a straight line, '
    'and continue with the former parent as the node;</li>'
    '<li>uncle black and a straight line: the parent turns black, the grandparent red, and rotate at the grandparent.</li></ul>'
    '<p>Finally the root is coloured black. Print the final tree’s preorder with each key’s colour.</p>',
    AVL_IN,
    '<p>The preorder, each key followed by its colour letter <code>R</code> or <code>B</code> (for example <code>20B 10R</code>).</p>',
    _rb_insert,
    samples=[keys_text([10, 20, 30, 15, 25, 5, 1])],
    edge=[keys_text(k) for k in key_edges()] + [keys_text(rkeys(3000, kind='inc'))],
    rand=lambda: keys_text(rand_keys_small()), n_rand=6,
    viz='bst-rb')


RB_IN = ('<p>The first line holds <code>n</code>, the number of nodes. Each of the next n lines describes node i (i = 1 … n) as '
         '<code>v c l r</code>: its value, its colour (<code>R</code> or <code>B</code>), and the numbers of its left and right '
         'child, where 0 means "no child". Node 1 is the root.</p><p>1 ≤ n ≤ 10<sup>5</sup>; |v| ≤ 10<sup>9</sup>. '
         'The tree is at most 1000 levels deep.</p>')


def _rb_text(key, L, R, red, root):
    """Node table with colours, node numbers shuffled (root = 1)."""
    nodes, st = [], [root]
    while st:
        x = st.pop()
        nodes.append(x)
        for c in (R[x], L[x]):
            if c >= 0:
                st.append(c)
    perm = [0] + random.sample(range(1, len(nodes)), len(nodes) - 1)
    num = {x: perm[i] + 1 for i, x in enumerate(nodes)}
    rows = [None] * len(nodes)
    for x in nodes:
        rows[num[x] - 1] = f'{key[x]} {"R" if red[x] else "B"} {num[L[x]] if L[x] >= 0 else 0} {num[R[x]] if R[x] >= 0 else 0}'
    return f'{len(nodes)}\n' + '\n'.join(rows) + '\n'


def _rb_case(keys, fault=None):
    key, L, R, _P, red, root = rb_build(keys)
    red = list(red)
    key = list(key)
    n = len(key)
    if fault == 'root':
        red[root] = True
    elif fault == 'redred':
        reds = [x for x in range(n) if red[x] and (L[x] >= 0 or R[x] >= 0)]
        blacks_under_red = [c for x in range(n) if red[x] for c in (L[x], R[x]) if c >= 0]
        if blacks_under_red:
            red[random.choice(blacks_under_red)] = True
        elif reds:
            red[root] = True
    elif fault == 'black':
        reds = [x for x in range(n) if red[x]]
        if reds:
            red[random.choice(reds)] = False  # one path gains a black
        else:
            red[root] = True
    elif fault == 'order':
        if n >= 2:
            a, b = random.sample(range(n), 2)
            key[a], key[b] = key[b], key[a]
    return _rb_text(key, L, R, red, root)


def _rb_valid(s):
    tok = s.split()
    n = int(tok[0])
    v = [0] * (n + 1)
    red = [False] * (n + 1)
    L = [0] * (n + 1)
    R = [0] * (n + 1)
    for i in range(1, n + 1):
        v[i] = int(tok[4 * i - 3])
        red[i] = tok[4 * i - 2] == 'R'
        L[i] = int(tok[4 * i - 1])
        R[i] = int(tok[4 * i])
    t = Tree(v, L, R)
    if red[1] or not _is_bst(t):
        return 'NO'
    bh = [0] * (n + 1)  # black height of each subtree (null = 1)
    for x in order(t, 'post'):
        for c in (L[x], R[x]):
            if c and red[x] and red[c]:
                return 'NO'
        hl = bh[L[x]] if L[x] else 1
        hr = bh[R[x]] if R[x] else 1
        if hl != hr:
            return 'NO'
        bh[x] = hl + (0 if red[x] else 1)
    return 'YES'


add('bst-c-rb-valid', 'Is it a red-black tree?', T_BST, 'red-black', 1700, ['bst', 'red-black', 'recursion'],
    '<p>Decide whether a coloured binary tree is a valid <b>red-black tree</b>:</p><ul>'
    '<li>it is a binary search tree (strictly smaller on the left, strictly larger on the right, in whole subtrees);</li>'
    '<li>the root is black;</li><li>no red node has a red child;</li>'
    '<li>every path from a node down to a missing child passes the same number of black nodes.</li></ul>',
    RB_IN,
    '<p><code>YES</code> or <code>NO</code>.</p>',
    _rb_valid,
    samples=['4\n20 B 2 3\n10 B 0 4\n30 B 0 0\n15 R 0 0\n', '3\n20 B 2 3\n10 B 0 0\n30 R 0 0\n'],
    edge=[_rb_case(rkeys(1)), _rb_case(rkeys(1), 'root'), _rb_case(rkeys(1000, kind='inc')), _rb_case(rkeys(1000, kind='inc'), 'black'),
          _rb_case(rkeys(1023, kind='balanced')), _rb_case(rkeys(700), 'redred'), _rb_case(rkeys(700), 'order'),
          '3\n2 B 2 3\n1 B 0 0\n3 B 0 0\n', '2\n2 B 2 0\n1 B 0 0\n'],
    rand=lambda: _rb_case(rand_keys_small(nmax=800), random.choice([None, None, 'root', 'redred', 'black', 'order'])), n_rand=8)


# ═══════════════ ordered-sets ═══════════════

def _near_dup(s):
    import bisect
    tok = ints(s)
    n, k, t = tok[0], tok[1], tok[2]
    a = tok[3:3 + n]
    win = []
    for i, x in enumerate(a):
        j = bisect.bisect_left(win, x - t)
        if j < len(win) and win[j] <= x + t:
            return 'YES'
        bisect.insort(win, x)
        if i >= k:
            win.pop(bisect.bisect_left(win, a[i - k]))
    return 'NO'


def _nd_case(n, k, t, spread, plant=False):
    a = random.sample(range(-spread, spread), n) if spread > n else [random.randint(-spread, spread) for _ in range(n)]
    if plant and n > k:
        i = random.randrange(k, n)
        j = i - random.randint(1, k)
        a[i] = a[j] + random.randint(-t, t)
    return f'{n} {k} {t}\n{fmt(a)}\n'


def _nd_far(n, k, t):
    """Values spaced 2t + 1 apart within every window: the answer is NO, but only an ordered search sees it quickly."""
    step = 2 * t + 1
    a = [((i * 7919) % n) * step for i in range(n)]
    return f'{n} {k} {t}\n{fmt(a)}\n'


add('bst-c-near-dup', 'Close values in a sliding window', T_BST, 'ordered-sets', 1700, ['ordered-set', 'sliding-window'],
    '<p>Given an array a, and integers k and t, decide whether there are two indices i ≠ j with |i − j| ≤ k and '
    '|a<sub>i</sub> − a<sub>j</sub>| ≤ t.</p>',
    '<p>The first line holds n, k and t (1 ≤ n ≤ 10<sup>5</sup>; 1 ≤ k ≤ n; 0 ≤ t ≤ 10<sup>9</sup>). The second line holds n integers '
    '(|a<sub>i</sub>| ≤ 10<sup>9</sup>).</p>',
    '<p><code>YES</code> or <code>NO</code>.</p>',
    _near_dup,
    samples=['7 3 2\n8 1 15 4 22 9 30\n', '4 3 0\n1 2 3 1\n'],
    edge=['1 1 0\n5\n', '2 1 0\n7 7\n', '2 1 1000000000\n-1000000000 1000000000\n', '2 1 1000000000\n0 1000000000\n',
          _nd_far(2000, 1000, 3), _nd_far(2000, 2000, 0), _nd_case(2000, 50, 0, 10**9, True), _nd_case(2000, 1, 5, 10**9)],
    rand=lambda: _nd_case(random.randint(2, SIZE), random.randint(1, 40), random.randint(0, 1000), random.choice([10**5, 10**9]), random.random() < 0.5), n_rand=8)


def _calendar(s):
    import bisect
    tok = ints(s)
    q = tok[0]
    starts, ends, out = [], [], []
    for i in range(q):
        a, b = tok[1 + 2 * i], tok[2 + 2 * i]
        j = bisect.bisect_left(starts, a)
        ok = (j == len(starts) or starts[j] >= b) and (j == 0 or ends[j - 1] <= a)
        if ok:
            starts.insert(j, a)
            ends.insert(j, b)
        out.append('YES' if ok else 'NO')
    return '\n'.join(out)


def _cal_case(q, span, maxlen):
    ps = []
    for _ in range(q):
        a = random.randint(0, span)
        ps.append((a, a + random.randint(1, maxlen)))
    return f'{q}\n' + '\n'.join(f'{a} {b}' for a, b in ps) + '\n'


add('bst-c-calendar', 'Book a meeting room', T_BST, 'ordered-sets', 1500, ['ordered-set'],
    '<p>Bookings arrive one by one as half-open intervals [s, e): the room is used from time s up to, but not including, e. '
    'Accept a booking if it overlaps no booking accepted so far; otherwise reject it. Rejected bookings are forgotten.</p>',
    '<p>The first line holds q (1 ≤ q ≤ 2·10<sup>4</sup>). Each of the next q lines holds s and e (0 ≤ s &lt; e ≤ 10<sup>9</sup>).</p>',
    '<p>For each booking, <code>YES</code> if it is accepted, else <code>NO</code>.</p>',
    _calendar,
    samples=['4\n10 20\n15 25\n20 30\n5 10\n'],
    edge=['1\n0 1000000000\n', '3\n0 5\n5 10\n4 6\n', _cal_case(2000, 10**9, 10**5), _cal_case(2000, 10**5, 50),
          '5\n10 20\n0 10\n20 30\n9 11\n19 21\n'],
    rand=lambda: _cal_case(random.randint(1, SIZE), random.choice([1000, 10**6, 10**9]), random.choice([10, 1000, 10**5])), n_rand=8)


def _smaller_before(s):
    import bisect
    a = ints(s)[1:]
    seen, out = [], []
    for x in a:
        out.append(bisect.bisect_left(seen, x))
        bisect.insort(seen, x)
    return fmt(out)


add('bst-c-smaller-before', 'How many smaller ones came before?', T_BST, 'ordered-sets', 1600, ['ordered-set', 'fenwick'],
    '<p>For every position i of an array, count the earlier positions j &lt; i with a<sub>j</sub> &lt; a<sub>i</sub>. '
    'This is a rank query on everything seen so far.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 10<sup>5</sup>), the second n integers (|a<sub>i</sub>| ≤ 10<sup>9</sup>; values may repeat).</p>',
    '<p>n integers: the count for each position.</p>',
    _smaller_before,
    samples=[arr_input([5, 2, 6, 1, 6, 3])],
    edge=[arr_input([7]), arr_input(list(range(2000))), arr_input(list(range(2000, 0, -1))), arr_input([4] * 500),
          arr_input([random.randint(-10**9, 10**9) for _ in range(500)])],
    rand=lambda: arr_input([random.randint(-50, 50) if random.random() < 0.5 else random.randint(-10**6, 10**6) for _ in range(random.randint(1, SIZE))]), n_rand=8,
    large=lambda: arr_input([random.randint(-10**6, 10**6) for _ in range(LARGE)]))


def _merge(s):
    tok = s.split()
    n = int(tok[0])
    a = [int(x) for x in tok[1:1 + n]]
    m = int(tok[1 + n])
    b = [int(x) for x in tok[2 + n:2 + n + m]]
    return fmt(sorted(a + b))


def _merge_case(ka, kb):
    return f'{len(ka)}\n{fmt(ka)}\n{len(kb)}\n{fmt(kb)}\n'


add('bst-c-merge', 'Merge two BSTs into one sorted list', T_BST, 'ordered-sets', 1200, ['bst', 'inorder', 'merge'],
    '<p>Two binary search trees are given by their insertion orders. Print all keys of both trees in increasing order '
    '(a key that is in both trees is printed twice). Walk both trees in inorder at the same time and merge.</p>',
    '<p>A line with n, a line with the n distinct keys of the first tree in insertion order, then a line with m and a line with the '
    'm distinct keys of the second tree. 1 ≤ n, m ≤ 10<sup>5</sup>; |key| ≤ 10<sup>9</sup>; each tree is at most 2000 levels deep.</p>',
    '<p>The n + m keys in increasing order.</p>',
    _merge,
    samples=[_merge_case([50, 30, 70], [40, 10, 60, 30])],
    edge=[_merge_case(rkeys(1), rkeys(1)), _merge_case(rkeys(2000, kind='inc'), rkeys(2000, kind='dec')),
          _merge_case(rkeys(1023, kind='balanced'), rkeys(1000, kind='zigzag')), _merge_case([5], [5])],
    rand=lambda: _merge_case(rand_keys_small(nmax=800), rand_keys_small(nmax=800)), n_rand=8)
