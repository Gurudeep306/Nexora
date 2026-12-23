# Binary trees judged problems, part 3: path sums and lowest common ancestors.

# ═══════════════ path-sums ═══════════════

def _bt_root_sums(t):
    """run[x] = sum of the values from the root down to x."""
    run = [0] * (t.n + 1)
    run[1] = t.val[1]
    for x in order(t, 'pre'):
        for c in (t.L[x], t.R[x]):
            if c:
                run[c] = run[x] + t.val[c]
    return run


def _bt_has_path(s):
    tok = list(map(int, s.split()))
    t, p = read_tree(tok)
    k = tok[p]
    run = _bt_root_sums(t)
    return 'YES' if any(run[x] == k for x in range(1, t.n + 1) if not t.L[x] and not t.R[x]) else 'NO'


def _bt_path_case():
    t = rtree(random.randint(1, 1500), -20, 20)
    run = _bt_root_sums(t)
    leaves = [x for x in range(1, t.n + 1) if not t.L[x] and not t.R[x]]
    k = run[random.choice(leaves)] if random.random() < 0.6 else random.randint(-60, 60)
    return t.text(str(k))


add('bt-c-has-path-sum', 'Root-to-leaf path with a given sum', BT, 'path-sums', 900, ['tree', 'dfs'],
    '<p>Is there a path from the root down to a <b>leaf</b> whose values add up to exactly k?</p>',
    TREE_IN + '<p>The last line holds k.</p>' + tree_limits(v='|v| ≤ 10<sup>4</sup>, |k| ≤ 10<sup>9</sup>'),
    '<p>Print <code>YES</code> or <code>NO</code>.</p>',
    _bt_has_path,
    samples=[level_tree([5, 4, 8, 11, None, 13, 4, 7, 2, None, None, None, 1]).text('22'), level_tree([1, 2, 3]).text('5')],
    edge=[level_tree([1, 2]).text('1'), level_tree([-2, None, -3]).text('-5'), level_tree([7]).text('7')],
    rand=_bt_path_case, n_rand=10,
    viz='bt-path-sum')


def _bt_target_paths(s):
    tok = list(map(int, s.split()))
    t, p = read_tree(tok)
    k = tok[p]
    out = []
    path = []

    def walk(x, rest):
        path.append(t.val[x])
        rest -= t.val[x]
        if not t.L[x] and not t.R[x] and rest == 0:
            out.append(' '.join(map(str, path)))
        for c in (t.L[x], t.R[x]):
            if c:
                walk(c, rest)
        path.pop()
    walk(1, k)
    return '\n'.join([str(len(out))] + out)


def _bt_target_case():
    t = rtree(random.randint(1, 400), -3, 3, maxh=30)
    run = _bt_root_sums(t)
    leaves = [x for x in range(1, t.n + 1) if not t.L[x] and not t.R[x]]
    return t.text(str(run[random.choice(leaves)]))


add('bt-c-target-paths', 'All root-to-leaf paths with a given sum', BT, 'path-sums', 1200, ['tree', 'dfs', 'backtracking'],
    '<p>List every path from the root down to a <b>leaf</b> whose values add up to exactly k. List the paths in the order '
    'their leaves appear from left to right.</p>',
    TREE_IN + '<p>The last line holds k.</p><p>1 ≤ n ≤ 5000; |v| ≤ 1000; |k| ≤ 10<sup>9</sup>. The tree is at most 30 levels deep.</p>',
    '<p>Print the number of such paths on the first line, then each path on its own line, values from the root down.</p>',
    _bt_target_paths,
    samples=[level_tree([5, 4, 8, 11, None, 13, 4, 7, 2, None, None, 5, 1]).text('22'), level_tree([1, 2, 3]).text('5')],
    edge=[level_tree([1]).text('1'), rtree(0, 0, 0, shape=perfect_kids(9)).text('0'), level_tree([1, 2]).text('1')],
    rand=_bt_target_case, n_rand=10,
    viz='bt-path-sum')


MOD_BT = 10**9 + 7


def _bt_sum_numbers(s):
    t, _ = parse(s)
    num = [0] * (t.n + 1)
    num[1] = t.val[1]
    total = 0
    for x in order(t, 'pre'):
        for c in (t.L[x], t.R[x]):
            if c:
                num[c] = (num[x] * 10 + t.val[c]) % MOD_BT
        if not t.L[x] and not t.R[x]:
            total = (total + num[x]) % MOD_BT
    return str(total)


add('bt-c-sum-numbers', 'Sum of root-to-leaf numbers', BT, 'path-sums', 1100, ['tree', 'dfs'],
    '<p>Every node holds a digit 0–9. Each root-to-leaf path spells a number: the path 1 → 2 → 3 is 123. '
    'Find the sum of all these numbers, modulo 10<sup>9</sup> + 7 (the numbers can have up to 1000 digits).</p>',
    TREE_IN + tree_limits(v='0 ≤ v ≤ 9'),
    '<p>Print the sum modulo 1 000 000 007.</p>',
    _bt_sum_numbers,
    samples=[level_tree([1, 2, 3]).text(), level_tree([4, 9, 0, 5, 1]).text()],
    edge=[x.text() for x in standard_tests(0, 9)],
    rand=lambda: rtree(random.randint(1, 2000), 0, 9).text(), n_rand=7)


def _bt_count_k(s):
    tok = list(map(int, s.split()))
    t, p = read_tree(tok)
    k = tok[p]
    seen = {0: 1}
    cnt = 0
    # iterative DFS with an undo step
    st = [(1, 0, False)]
    while st:
        x, run, leaving = st.pop()
        if leaving:
            seen[run] -= 1
            continue
        run += t.val[x]
        cnt += seen.get(run - k, 0)
        seen[run] = seen.get(run, 0) + 1
        st.append((x, run, True))
        for c in (t.R[x], t.L[x]):
            if c:
                st.append((c, run, False))
    return str(cnt)


def _bt_count_k_brute(s):
    tok = list(map(int, s.split()))
    t, p = read_tree(tok)
    k = tok[p]
    cnt = 0
    for u in range(1, t.n + 1):
        st = [(u, 0)]
        while st:
            x, sm = st.pop()
            sm += t.val[x]
            cnt += sm == k
            for c in (t.L[x], t.R[x]):
                if c:
                    st.append((c, sm))
    return str(cnt)


def _bt_count_k_case(n=None):
    t = rtree(n or random.randint(1, 1500), -3, 3)
    return t.text(str(random.randint(-4, 4)))


check(_bt_count_k, _bt_count_k_brute, lambda: _bt_count_k_case(random.randint(1, 30)), rounds=300)

add('bt-c-path-sum-k', 'Count downward paths with sum k', BT, 'path-sums', 1700, ['tree', 'prefix sums', 'hashing'],
    '<p>Count the paths whose values add up to exactly k. A path may start at <b>any</b> node and end at any node below it '
    '(or at the same node), always going downwards from parent to child.</p>',
    TREE_IN + '<p>The last line holds k.</p>' + tree_limits(v='|v| ≤ 10<sup>9</sup>, |k| ≤ 10<sup>14</sup>'),
    '<p>Print the number of paths (it may need 64 bits).</p>',
    _bt_count_k,
    samples=[level_tree([10, 5, -3, 3, 2, None, 11, 3, -2, None, 1]).text('8'), level_tree([1, 1, 1]).text('2')],
    edge=[rtree(1000, 0, 0, shape=chain_kids(1000, 'left')).text('0'), level_tree([5]).text('5'), level_tree([5]).text('4')],
    rand=_bt_count_k_case, n_rand=8,
    large=lambda: rtree(25000, -2, 2).text('1'),
    viz='bt-path-prefix')


# ═══════════════ lca ═══════════════

def _bt_lca_nodes(t, a, b):
    par, dep = parents_depths(t)
    while dep[a] > dep[b]:
        a = par[a]
    while dep[b] > dep[a]:
        b = par[b]
    while a != b:
        a, b = par[a], par[b]
    return a


def _bt_pair_case(lo=1, hi=10**6, n=None):
    t = rtree(n or random.randint(2, 1500), lo, hi, distinct=True)
    a, b = random.sample(range(1, t.n + 1), 2) if random.random() < 0.8 else (lambda x: (x, x))(random.randint(1, t.n))
    return t.text(f'{t.val[a]} {t.val[b]}')


def _bt_lca(s):
    tok = list(map(int, s.split()))
    t, p = read_tree(tok)
    a, b = t.node_of_value(tok[p]), t.node_of_value(tok[p + 1])
    return str(t.val[_bt_lca_nodes(t, a, b)])


def _bt_chain_pair():
    t = rtree(1000, 1, 10**6, distinct=True, shape=chain_kids(1000, 'zigzag'))
    pre = order(t, 'pre')
    return t.text(f'{t.val[pre[-1]]} {t.val[pre[499]]}')


def _bt_lca_samples():
    t = level_tree([3, 5, 1, 6, 2, 0, 8, None, None, 7, 4])
    return [t.text('5 1'), t.text('5 4')]


add('bt-c-lca', 'Lowest common ancestor', BT, 'lca', 1300, ['tree', 'recursion', 'lca'],
    '<p>The <b>lowest common ancestor</b> (LCA) of two nodes p and q is the deepest node that has both p and q in its subtree '
    '(a node is in its own subtree). The values in the tree are distinct; given the values of p and q, print the value of their LCA.</p>',
    TREE_IN + '<p>The last line holds the values of p and q (both occur in the tree; they may be equal).</p>'
    + tree_limits(v='values are distinct, |v| ≤ 10<sup>9</sup>'),
    '<p>Print the value of the LCA.</p>',
    _bt_lca,
    samples=_bt_lca_samples(),
    edge=[level_tree([1, 2]).text('1 2'), level_tree([1, 2, 3]).text('2 3'),
          _bt_chain_pair()],
    rand=_bt_pair_case, n_rand=10,
    viz='bt-lca')


def _bt_distance(s):
    tok = list(map(int, s.split()))
    t, p = read_tree(tok)
    a, b = t.node_of_value(tok[p]), t.node_of_value(tok[p + 1])
    _par, dep = parents_depths(t)
    c = _bt_lca_nodes(t, a, b)
    return str(dep[a] + dep[b] - 2 * dep[c])


add('bt-c-distance', 'Distance between two nodes', BT, 'lca', 1500, ['tree', 'lca'],
    '<p>The values in the tree are distinct. Given the values of two nodes, print the number of <b>edges</b> on the path between them.</p>',
    TREE_IN + '<p>The last line holds the two values (both occur in the tree; they may be equal).</p>'
    + tree_limits(v='values are distinct, |v| ≤ 10<sup>9</sup>'),
    '<p>Print the distance.</p>',
    _bt_distance,
    samples=_bt_lca_samples() + [level_tree([3, 5, 1, 6, 2, 0, 8, None, None, 7, 4]).text('7 8')],
    edge=[level_tree([1]).text('1 1'), level_tree([1, 2, 3]).text('2 3')],
    rand=_bt_pair_case, n_rand=10,
    viz='bt-lca')


def _bt_graph(t):
    adj = [[] for _ in range(t.n + 1)]
    for i in range(1, t.n + 1):
        for c in (t.L[i], t.R[i]):
            if c:
                adj[i].append(c)
                adj[c].append(i)
    return adj


def _bt_dists(t, src):
    adj = _bt_graph(t)
    d = [-1] * (t.n + 1)
    d[src] = 0
    q = _bt_deque([src])
    while q:
        x = q.popleft()
        for y in adj[x]:
            if d[y] < 0:
                d[y] = d[x] + 1
                q.append(y)
    return d


def _bt_k_away(s):
    tok = list(map(int, s.split()))
    t, p = read_tree(tok)
    src, k = t.node_of_value(tok[p]), tok[p + 1]
    d = _bt_dists(t, src)
    res = sorted(t.val[i] for i in range(1, t.n + 1) if d[i] == k)
    return ' '.join(map(str, res)) if res else 'NONE'


def _bt_k_case():
    t = rtree(random.randint(1, 1500), 1, 10**6, distinct=True)
    return t.text(f'{t.val[random.randint(1, t.n)]} {random.randint(0, 12)}')


add('bt-c-k-away', 'All nodes at distance k', BT, 'lca', 1600, ['tree', 'bfs', 'parent pointers'],
    '<p>The values in the tree are distinct. Given a target value and a number k, find every node exactly k <b>edges</b> '
    'away from the target. Paths may go up through parents as well as down.</p>',
    TREE_IN + '<p>The last line holds the target value and k.</p>' + tree_limits(v='values are distinct, 1 ≤ v ≤ 10<sup>9</sup>; 0 ≤ k ≤ 10<sup>5</sup>'),
    '<p>Print the values in increasing order, separated by spaces, or <code>NONE</code> if there are none.</p>',
    _bt_k_away,
    samples=[level_tree([3, 5, 1, 6, 2, 0, 8, None, None, 7, 4]).text('5 2'), level_tree([1]).text('1 3')],
    edge=[level_tree([1, 2, 3]).text('2 0'), level_tree([1, 2, 3, 4, 5, 6, 7]).text('4 4')],
    rand=_bt_k_case, n_rand=10)


def _bt_burn(s):
    tok = list(map(int, s.split()))
    t, p = read_tree(tok)
    return str(max(_bt_dists(t, t.node_of_value(tok[p]))))


add('bt-c-burn', 'Burning a tree', BT, 'lca', 1700, ['tree', 'bfs', 'parent pointers'],
    '<p>A fire starts at one node of a binary tree. Every minute, it spreads from each burning node to all its neighbours '
    '(its parent and its children). How many minutes until the whole tree is burning? The values are distinct; '
    'the fire starts at the node with the given value.</p>',
    TREE_IN + '<p>The last line holds the starting value.</p>' + tree_limits(v='values are distinct, 1 ≤ v ≤ 10<sup>9</sup>'),
    '<p>Print the number of minutes.</p>',
    _bt_burn,
    samples=[level_tree([1, 5, 3, None, 4, 10, 6, 9, 2]).text('3'), level_tree([1]).text('1')],
    edge=[(lambda t: t.text(str(t.val[order(t, 'pre')[300]])))(rtree(1000, 1, 10**6, distinct=True, shape=chain_kids(1000, 'left')))],
    rand=lambda: (lambda t: t.text(str(t.val[random.randint(1, t.n)])))(rtree(random.randint(1, 1500), 1, 10**6, distinct=True)),
    n_rand=10)


def _bt_lca_queries(s):
    tok = list(map(int, s.split()))
    t, p = read_tree(tok)
    q = tok[p]
    p += 1
    par, dep = parents_depths(t)
    LOG = max(1, (t.n).bit_length())
    up = [par[:]]
    up[0][1] = 1
    for j in range(1, LOG):
        prev = up[-1]
        up.append([prev[prev[x]] for x in range(t.n + 1)])
    out = []
    for _ in range(q):
        a, b = tok[p], tok[p + 1]
        p += 2
        if dep[a] < dep[b]:
            a, b = b, a
        diff = dep[a] - dep[b]
        j = 0
        while diff:
            if diff & 1:
                a = up[j][a]
            diff >>= 1
            j += 1
        if a != b:
            for j in range(LOG - 1, -1, -1):
                if up[j][a] != up[j][b]:
                    a, b = up[j][a], up[j][b]
            a = par[a]
        out.append(str(a))
    return '\n'.join(out)


def _bt_lca_queries_brute(s):
    tok = list(map(int, s.split()))
    t, p = read_tree(tok)
    q = tok[p]
    p += 1
    out = []
    for _ in range(q):
        out.append(str(_bt_lca_nodes(t, tok[p], tok[p + 1])))
        p += 2
    return '\n'.join(out)


def _bt_lcaq_case(n, q, maxh=10**9, shape=None):
    t = rtree(n, 0, 0, maxh=maxh, shape=shape)
    t.val = [0] * (t.n + 1)
    qs = [f'{random.randint(1, t.n)} {random.randint(1, t.n)}' for _ in range(q)]
    s = f'{t.n}\n' + '\n'.join(f'{t.L[i]} {t.R[i]}' for i in range(1, t.n + 1)) + f'\n{q}\n' + '\n'.join(qs) + '\n'
    return s


def _bt_lcaq_wrap(fn):
    # the input has no values: put zeros in so the shared reader works
    def solve(s):
        tok = s.split()
        n = int(tok[0])
        rows = ['0 ' + tok[1 + 2 * i] + ' ' + tok[2 + 2 * i] for i in range(n)]
        rest = tok[1 + 2 * n:]
        return fn(f'{n}\n' + '\n'.join(rows) + '\n' + ' '.join(rest) + '\n')
    return solve


check(_bt_lcaq_wrap(_bt_lca_queries), _bt_lcaq_wrap(_bt_lca_queries_brute), lambda: _bt_lcaq_case(random.randint(1, 40), 20), rounds=100)

add('bt-c-lca-queries', 'Many LCA queries', BT, 'lca', 1900, ['tree', 'lca', 'binary lifting'],
    '<p>Answer q lowest-common-ancestor queries on one binary tree. Nodes are identified by their numbers here. '
    'The tree can be a long chain, so walking from both nodes up to their LCA for every query is too slow.</p>',
    '<p>The first line holds n. Each of the next n lines describes node i as <code>l r</code>: the numbers of its left and right child '
    '(0 = none). Node 1 is the root. Then a line with q, and q lines each with two node numbers a and b.</p>'
    '<p>1 ≤ n, q ≤ 10<sup>5</sup>. The tree can have up to n levels.</p>',
    '<p>For each query print the number of the LCA of a and b on its own line.</p>',
    _bt_lcaq_wrap(_bt_lca_queries),
    samples=['7\n2 3\n4 5\n6 7\n0 0\n0 0\n0 0\n0 0\n3\n4 5\n4 6\n7 3\n'],
    edge=[_bt_lcaq_case(1, 3), _bt_lcaq_case(3000, 3000, shape=chain_kids(3000, 'zigzag'))],
    rand=lambda: _bt_lcaq_case(random.randint(2, 1500), random.randint(1, 1500)), n_rand=7,
    large=lambda: _bt_lcaq_case(12000, 12000, shape=[[k + 1 if k + 1 < 12000 and k % 3 != 2 else -1, k + 1 if k + 1 < 12000 and k % 3 == 2 else -1] for k in range(12000)]),
    viz='bt-lca', viz_input={'tree': '3 5 1 6 2 0 8 null null 7 4', 'p': '7', 'q': '4'})
