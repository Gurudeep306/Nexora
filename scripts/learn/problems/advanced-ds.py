"""Advanced data structures — judged problems.

Reference solutions are written for obvious correctness first. Where the
straightforward method is too slow for the large test, the efficient reference
is cross-checked against a brute force on small random inputs (the asserts
after each section). Trees are kept iterative so deep line-shaped trees work.
"""
import bisect
import random
from collections import defaultdict
from lib import *  # noqa: F401,F403

T = 'advanced-ds'


def nums(s):
    return list(map(int, s.split()))


def out_lines(xs):
    return '\n'.join(map(str, xs)) + ('\n' if xs else '')


# ───────────────────────── trees ─────────────────────────

def rand_parents(n, shape='random'):
    """Parents of nodes 2..n (1-based), each smaller than its child."""
    if shape == 'line':
        return [v - 1 for v in range(2, n + 1)]
    if shape == 'star':
        return [1] * (n - 1)
    if shape == 'caterpillar':
        spine = max(1, n // 2)
        return [v - 1 if v <= spine else random.randint(1, spine) for v in range(2, n + 1)]
    if shape == 'deep':
        return [max(1, v - random.randint(1, 3)) for v in range(2, n + 1)]
    return [random.randint(max(1, v - 50), v - 1) if random.random() < 0.5 else random.randint(1, v - 1) for v in range(2, n + 1)]


def rand_edges(n, shape='random'):
    """A tree on nodes 1..n with shuffled labels and edge order."""
    par = rand_parents(n, shape)
    lab = list(range(1, n + 1))
    random.shuffle(lab)
    edges = [(lab[p - 1], lab[v - 1]) for v, p in zip(range(2, n + 1), par)]
    random.shuffle(edges)
    return [(a, b) if random.random() < 0.5 else (b, a) for a, b in edges]


def depths_from_parents(par):
    """par[v] for v in 1..n (par[1] = 0); returns depth with depth[1] = 0."""
    n = len(par) - 1
    d = [0] * (n + 1)
    for v in range(2, n + 1):
        d[v] = d[par[v]] + 1
    return d


def lifting(par):
    """Jump table for 1-based parents with par[1] = 1 (the root points to itself)."""
    n = len(par) - 1
    up = [par[:]]
    LOG = max(1, n.bit_length())
    for _ in range(1, LOG):
        p = up[-1]
        up.append([p[p[v]] for v in range(n + 1)])
    return up


def lca_of(up, depth, u, v):
    if depth[u] < depth[v]:
        u, v = v, u
    k = depth[u] - depth[v]
    b = 0
    while k:
        if k & 1:
            u = up[b][u]
        k >>= 1
        b += 1
    if u == v:
        return u
    for b in range(len(up) - 1, -1, -1):
        if up[b][u] != up[b][v]:
            u, v = up[b][u], up[b][v]
    return up[0][u]


def lca_brute(par, depth, u, v):
    while depth[u] > depth[v]:
        u = par[u]
    while depth[v] > depth[u]:
        v = par[v]
    while u != v:
        u, v = par[u], par[v]
    return u


def bfs_order(n, adj, root=1):
    """Parent and order of a BFS from root, for adjacency lists of 1..n."""
    par = [0] * (n + 1)
    order = [root]
    seen = [False] * (n + 1)
    seen[root] = True
    for v in order:
        for u in adj[v]:
            if not seen[u]:
                seen[u] = True
                par[u] = v
                order.append(u)
    return par, order


def adj_of(n, edges):
    adj = [[] for _ in range(n + 1)]
    for a, b in edges:
        adj[a].append(b)
        adj[b].append(a)
    return adj


def all_dists_from(n, adj, s):
    d = [-1] * (n + 1)
    d[s] = 0
    q = [s]
    for v in q:
        for u in adj[v]:
            if d[u] < 0:
                d[u] = d[v] + 1
                q.append(u)
    return d


# ───────────────────────── binary lifting ─────────────────────────

def parents_input(n, par, queries):
    return f'{n} {len(queries)}\n' + ' '.join(map(str, par)) + '\n' + ''.join(f'{a} {b}\n' for a, b in queries)


def read_parents(inp):
    v = nums(inp)
    n, q = v[0], v[1]
    par = [0, 1] + v[2:2 + n - 1]
    qs = v[1 + n:]
    return n, par, [(qs[2 * i], qs[2 * i + 1]) for i in range(q)]


def sol_kth_ancestor(inp):
    n, par, qs = read_parents(inp)
    up = lifting(par)
    depth = depths_from_parents([0, 0] + par[2:])
    res = []
    for v, k in qs:
        if k > depth[v]:
            res.append(-1)
            continue
        b = 0
        while k:
            if k & 1:
                v = up[b][v]
            k >>= 1
            b += 1
        res.append(v)
    return out_lines(res)


def kth_case(n, q, shape='random'):
    par = rand_parents(n, shape)
    depth = depths_from_parents([0, 0] + par)
    qs = []
    for _ in range(q):
        v = random.randint(1, n)
        k = random.randint(0, depth[v] + 1) if random.random() < 0.8 else random.randint(0, n)
        qs.append((v, k))
    return parents_input(n, par, qs)


TREE_IN = ('Line 1: n and q. Line 2: n − 1 numbers p<sub>2</sub> … p<sub>n</sub>, where p<sub>i</sub> &lt; i is the parent of node i; '
           'node 1 is the root.')

add('ads-c-kth-ancestor', 'The k-th boss', T, 'binary-lifting', 1500, ['trees', 'binary lifting'],
    '<p>A company has n people, numbered 1 to n. Person 1 is the head; everyone else has one direct boss with a smaller number.</p>'
    '<p>Answer q questions: who is k levels above person v? Zero levels above v is v itself. If v has fewer than k bosses above, print <code>-1</code>.</p>',
    f'<p>{TREE_IN} Then q lines, each with v and k. 1 ≤ n, q ≤ 3·10<sup>4</sup>, 1 ≤ v ≤ n, 0 ≤ k ≤ n.</p>',
    '<p>q lines: the person k levels above v, or -1.</p>',
    sol_kth_ancestor,
    samples=[parents_input(6, [1, 1, 2, 3, 5], [(6, 2), (6, 4), (6, 5), (4, 0), (2, 1)])],
    edge=[parents_input(1, [], [(1, 0), (1, 1)]), parents_input(2, [1], [(2, 1), (2, 2), (1, 1)]),
          kth_case(40, 40, 'line'), kth_case(30, 30, 'star')],
    rand=lambda: kth_case(random.randint(2, 300), random.randint(1, 200), random.choice(['random', 'deep', 'caterpillar'])),
    n_rand=6,
    large=lambda: kth_case(25000, 25000, 'line'),
    viz='ads-kth-ancestor')


def sol_lca(inp):
    n, par, qs = read_parents(inp)
    up = lifting(par)
    depth = depths_from_parents([0, 0] + par[2:])
    return out_lines([lca_of(up, depth, u, v) for u, v in qs])


def lca_case(n, q, shape='random'):
    par = rand_parents(n, shape)
    return parents_input(n, par, [(random.randint(1, n), random.randint(1, n)) for _ in range(q)])


add('ads-c-lca', 'Lowest common manager', T, 'binary-lifting', 1500, ['trees', 'binary lifting', 'lca'],
    '<p>The same company: person 1 is the head, and every other person has a boss with a smaller number.</p>'
    '<p>For each question (u, v), print the lowest common manager: the person furthest from the head who is above (or equal to) both u and v.</p>',
    f'<p>{TREE_IN} Then q lines, each with u and v. 1 ≤ n, q ≤ 3·10<sup>4</sup>.</p>',
    '<p>q lines: the lowest common manager of u and v.</p>',
    sol_lca,
    samples=[parents_input(7, [1, 1, 2, 2, 3, 5], [(4, 7), (6, 7), (2, 5), (3, 3), (1, 6)])],
    edge=[parents_input(1, [], [(1, 1)]), lca_case(50, 50, 'line'), lca_case(40, 40, 'star'), lca_case(60, 60, 'caterpillar')],
    rand=lambda: lca_case(random.randint(2, 400), random.randint(1, 200), random.choice(['random', 'deep'])),
    n_rand=6,
    large=lambda: lca_case(25000, 25000, random.choice(['deep', 'line'])),
    viz='ads-lca')


def weighted_input(n, par, w, queries):
    return (f'{n} {len(queries)}\n' + ''.join(f'{p} {x}\n' for p, x in zip(par, w))
            + ''.join(f'{a} {b}\n' for a, b in queries))


def read_weighted(inp):
    v = nums(inp)
    n, q = v[0], v[1]
    par, w = [0, 1], [0, 0]
    for i in range(n - 1):
        par.append(v[2 + 2 * i])
        w.append(v[3 + 2 * i])
    rest = v[2 + 2 * (n - 1):]
    return n, par, w, [(rest[2 * i], rest[2 * i + 1]) for i in range(q)]


def sol_tree_distance(inp):
    n, par, w, qs = read_weighted(inp)
    depth = depths_from_parents([0, 0] + par[2:])
    dist = [0] * (n + 1)
    for v in range(2, n + 1):
        dist[v] = dist[par[v]] + w[v]
    up = lifting(par)
    return out_lines([dist[u] + dist[v] - 2 * dist[lca_of(up, depth, u, v)] for u, v in qs])


def dist_case(n, q, shape='random', wmax=10 ** 9):
    par = rand_parents(n, shape)
    w = [random.randint(1, wmax) for _ in par]
    return weighted_input(n, par, w, [(random.randint(1, n), random.randint(1, n)) for _ in range(q)])


add('ads-c-tree-distance', 'Roads between towns', T, 'binary-lifting', 1600, ['trees', 'binary lifting', 'lca'],
    '<p>n towns are joined by n − 1 roads into a tree. Town 1 is the capital. For every other town v you are given the town p<sub>v</sub> &lt; v '
    'that its road leads to, and the road’s length w<sub>v</sub>.</p><p>Answer q questions: how long is the route from u to v?</p>',
    '<p>Line 1: n and q. Then n − 1 lines for v = 2 … n: p<sub>v</sub> and w<sub>v</sub>. Then q lines with u and v. '
    '1 ≤ n, q ≤ 2·10<sup>4</sup>, 1 ≤ w<sub>v</sub> ≤ 10<sup>9</sup>.</p>',
    '<p>q lines: the length of the route between u and v (it can exceed 2<sup>31</sup>).</p>',
    sol_tree_distance,
    samples=[weighted_input(5, [1, 1, 2, 2], [3, 5, 2, 7], [(4, 3), (4, 5), (1, 1), (5, 2)])],
    edge=[weighted_input(1, [], [], [(1, 1)]), dist_case(50, 30, 'line'), dist_case(30, 30, 'star')],
    rand=lambda: dist_case(random.randint(2, 300), random.randint(1, 150), random.choice(['random', 'deep', 'caterpillar'])),
    n_rand=6,
    large=lambda: dist_case(17000, 17000, 'deep'))


def sol_path_min(inp):
    n, par, w, qs = read_weighted(inp)
    depth = depths_from_parents([0, 0] + par[2:])
    up = lifting(par)
    INF = float('inf')
    mn = [[INF] + [w[v] if v > 1 else INF for v in range(1, n + 1)]]
    for b in range(1, len(up)):
        p, m = up[b - 1], mn[-1]
        mn.append([min(m[v], m[p[v]]) for v in range(n + 1)])
    res = []
    for u, v in qs:
        best = INF
        if depth[u] < depth[v]:
            u, v = v, u
        k, b = depth[u] - depth[v], 0
        while k:
            if k & 1:
                best = min(best, mn[b][u])
                u = up[b][u]
            k >>= 1
            b += 1
        if u != v:
            for b in range(len(up) - 1, -1, -1):
                if up[b][u] != up[b][v]:
                    best = min(best, mn[b][u], mn[b][v])
                    u, v = up[b][u], up[b][v]
            best = min(best, mn[0][u], mn[0][v])
        res.append(best)
    return out_lines(res)


def path_min_brute(inp):
    n, par, w, qs = read_weighted(inp)
    depth = depths_from_parents([0, 0] + par[2:])
    res = []
    for u, v in qs:
        best = float('inf')
        while u != v:
            if depth[u] >= depth[v]:
                best, u = min(best, w[u]), par[u]
            else:
                best, v = min(best, w[v]), par[v]
        res.append(best)
    return out_lines(res)


def path_min_case(n, q, shape='random', wmax=10 ** 9):
    par = rand_parents(n, shape)
    w = [random.randint(1, wmax) for _ in par]
    qs = []
    while len(qs) < q:
        u, v = random.randint(1, n), random.randint(1, n)
        if u != v:
            qs.append((u, v))
    return weighted_input(n, par, w, qs)


add('ads-c-path-min', 'The weakest bridge', T, 'binary-lifting', 1900, ['trees', 'binary lifting'],
    '<p>n islands are joined by n − 1 bridges into a tree. Island 1 is the harbour. For every other island v you are given the island p<sub>v</sub> &lt; v '
    'that its bridge leads to and the bridge’s strength s<sub>v</sub>.</p>'
    '<p>A truck crossing from u to v can be no heavier than the weakest bridge on its route. For each question, print that strength.</p>',
    '<p>Line 1: n and q. Then n − 1 lines for v = 2 … n: p<sub>v</sub> and s<sub>v</sub>. Then q lines with u ≠ v. '
    '2 ≤ n ≤ 2·10<sup>4</sup>, 1 ≤ q ≤ 2·10<sup>4</sup>, 1 ≤ s<sub>v</sub> ≤ 10<sup>9</sup>.</p>',
    '<p>q lines: the smallest strength on the route from u to v.</p>',
    sol_path_min,
    samples=[weighted_input(6, [1, 1, 2, 2, 3], [8, 4, 6, 9, 2], [(4, 5), (4, 6), (5, 1), (3, 6)])],
    edge=[weighted_input(2, [1], [7], [(1, 2), (2, 1)]), path_min_case(60, 40, 'line', 100), path_min_case(40, 40, 'star', 50)],
    rand=lambda: path_min_case(random.randint(2, 300), random.randint(1, 150), random.choice(['random', 'deep', 'caterpillar']), random.choice([10, 10 ** 9])),
    n_rand=6,
    large=lambda: path_min_case(20000, 20000, 'deep'))

for _ in range(40):
    c = path_min_case(random.randint(2, 40), 20, random.choice(['random', 'line', 'deep']), 30)
    assert sol_path_min(c) == path_min_brute(c)
    c = lca_case(random.randint(1, 40), 20, random.choice(['random', 'line', 'deep']))
    n_, par_, qs_ = read_parents(c)
    d_ = depths_from_parents([0, 0] + par_[2:])
    assert sol_lca(c) == out_lines([lca_brute([0, 0] + par_[2:], d_, u, v) for u, v in qs_])


# ───────────────────────── square-root decomposition ─────────────────────────

def ops_input(a, ops):
    return f'{len(a)} {len(ops)}\n' + ' '.join(map(str, a)) + '\n' + ''.join(' '.join(map(str, o)) + '\n' for o in ops)


def read_ops(inp):
    lines = inp.split('\n')
    n, q = map(int, lines[0].split())
    a = list(map(int, lines[1].split())) if n else []
    ops = [list(map(int, lines[2 + i].split())) for i in range(q)]
    return n, a, ops


def sol_sqrt_sum(inp):
    n, a, ops = read_ops(inp)
    B = 1
    while B * B < n:
        B += 1
    block = [0] * ((n + B - 1) // B)
    for i, x in enumerate(a):
        block[i // B] += x
    res = []
    for o in ops:
        if o[0] == 1:
            i, x = o[1] - 1, o[2]
            block[i // B] += x - a[i]
            a[i] = x
        else:
            l, r, s = o[1] - 1, o[2] - 1, 0
            while l <= r and l % B:
                s += a[l]
                l += 1
            while l + B - 1 <= r:
                s += block[l // B]
                l += B
            while l <= r:
                s += a[l]
                l += 1
            res.append(s)
    return out_lines(res)


def sqrt_sum_brute(inp):
    n, a, ops = read_ops(inp)
    res = []
    for o in ops:
        if o[0] == 1:
            a[o[1] - 1] = o[2]
        else:
            res.append(sum(a[o[1] - 1:o[2]]))
    return out_lines(res)


def point_range_case(n, q, vmax=10 ** 9, kind3=None):
    a = [random.randint(0, vmax) for _ in range(n)]
    ops = []
    for _ in range(q):
        if random.random() < 0.4:
            ops.append([1, random.randint(1, n), random.randint(0, vmax)])
        else:
            l = random.randint(1, n)
            r = random.randint(l, n)
            ops.append([2, l, r] + ([random.randint(0, vmax)] if kind3 else []))
    if not any(o[0] == 2 for o in ops):
        ops.append([2, 1, n] + ([random.randint(0, vmax)] if kind3 else []))
    return ops_input(a, ops)


add('ads-c-sqrt-sum', 'Shop totals', T, 'sqrt-decomposition', 1300, ['square root decomposition'],
    '<p>A street has n shops; shop i made a<sub>i</sub> rupees today. Two kinds of events arrive:</p>'
    '<ul><li><code>1 i x</code>: shop i corrects its total to x.</li><li><code>2 l r</code>: print the total of shops l to r.</li></ul>'
    '<p>Solve it with square-root blocks (a segment tree or Fenwick tree also passes, but practise the blocks).</p>',
    '<p>Line 1: n and q. Line 2: a<sub>1</sub> … a<sub>n</sub>. Then q lines, each an event. '
    '1 ≤ n, q ≤ 2·10<sup>4</sup>, 0 ≤ a<sub>i</sub>, x ≤ 10<sup>9</sup>, 1 ≤ l ≤ r ≤ n.</p>',
    '<p>One line per event of type 2: the total.</p>',
    sol_sqrt_sum,
    samples=[ops_input([3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5, 8], [[2, 2, 11], [1, 6, 2], [2, 5, 8], [2, 12, 12]])],
    edge=[ops_input([7], [[2, 1, 1], [1, 1, 0], [2, 1, 1]]), point_range_case(2, 5, 9), point_range_case(17, 30, 9)],
    rand=lambda: point_range_case(random.randint(1, 500), random.randint(1, 300)),
    n_rand=6,
    large=lambda: point_range_case(20000, 20000),
    viz='ads-sqrt')


def sol_range_add(inp):
    n, a, ops = read_ops(inp)
    B = 1
    while B * B < n:
        B += 1
    nb = (n + B - 1) // B
    bsum, lazy = [0] * nb, [0] * nb
    for i, x in enumerate(a):
        bsum[i // B] += x
    res = []
    for o in ops:
        l, r = o[1] - 1, o[2] - 1
        if o[0] == 1:
            x = o[3]
            while l <= r and l % B:
                a[l] += x
                bsum[l // B] += x
                l += 1
            while l + B - 1 <= r:
                lazy[l // B] += x
                l += B
            while l <= r:
                a[l] += x
                bsum[l // B] += x
                l += 1
        else:
            s = 0
            while l <= r and l % B:
                s += a[l] + lazy[l // B]
                l += 1
            while l + B - 1 <= r:
                b = l // B
                s += bsum[b] + lazy[b] * B
                l += B
            while l <= r:
                s += a[l] + lazy[l // B]
                l += 1
            res.append(s)
    return out_lines(res)


def range_add_brute(inp):
    n, a, ops = read_ops(inp)
    res = []
    for o in ops:
        if o[0] == 1:
            for i in range(o[1] - 1, o[2]):
                a[i] += o[3]
        else:
            res.append(sum(a[o[1] - 1:o[2]]))
    return out_lines(res)


def range_add_case(n, q, vmax=10 ** 6):
    a = [random.randint(-vmax, vmax) for _ in range(n)]
    ops = []
    for _ in range(q):
        l = random.randint(1, n)
        r = random.randint(l, n)
        ops.append([1, l, r, random.randint(-vmax, vmax)] if random.random() < 0.5 else [2, l, r])
    ops.append([2, 1, n])
    return ops_input(a, ops)


add('ads-c-range-add', 'Raise a whole street', T, 'sqrt-decomposition', 1700, ['square root decomposition', 'lazy'],
    '<p>An array of n numbers and q operations:</p>'
    '<ul><li><code>1 l r x</code>: add x to every a<sub>i</sub> with l ≤ i ≤ r.</li><li><code>2 l r</code>: print a<sub>l</sub> + … + a<sub>r</sub>.</li></ul>'
    '<p>Whole blocks inside an update should get a pending add instead of touching each cell.</p>',
    '<p>Line 1: n and q. Line 2: a<sub>1</sub> … a<sub>n</sub>. Then q operations. '
    '1 ≤ n, q ≤ 2·10<sup>4</sup>, |a<sub>i</sub>|, |x| ≤ 10<sup>6</sup>.</p>',
    '<p>One line per operation of type 2: the sum (use 64-bit integers).</p>',
    sol_range_add,
    samples=[ops_input([1, 2, 3, 4, 5, 6, 7], [[2, 1, 7], [1, 2, 6, 10], [2, 1, 3], [2, 5, 7], [1, 1, 7, -3], [2, 4, 4]])],
    edge=[ops_input([5], [[1, 1, 1, -5], [2, 1, 1]]), range_add_case(10, 30, 5), range_add_case(26, 40, 100)],
    rand=lambda: range_add_case(random.randint(1, 400), random.randint(1, 300)),
    n_rand=6,
    large=lambda: range_add_case(20000, 20000))


def sol_count_ge(inp):
    n, a, ops = read_ops(inp)
    B = 1
    while B * B < n:
        B += 1
    blocks = [sorted(a[i:i + B]) for i in range(0, n, B)]
    res = []
    for o in ops:
        if o[0] == 1:
            i, x = o[1] - 1, o[2]
            blk = blocks[i // B]
            del blk[bisect.bisect_left(blk, a[i])]
            bisect.insort(blk, x)
            a[i] = x
        else:
            l, r, x, c = o[1] - 1, o[2] - 1, o[3], 0
            while l <= r and l % B:
                c += a[l] >= x
                l += 1
            while l + B - 1 <= r:
                blk = blocks[l // B]
                c += len(blk) - bisect.bisect_left(blk, x)
                l += B
            while l <= r:
                c += a[l] >= x
                l += 1
            res.append(c)
    return out_lines(res)


def count_ge_brute(inp):
    n, a, ops = read_ops(inp)
    res = []
    for o in ops:
        if o[0] == 1:
            a[o[1] - 1] = o[2]
        else:
            res.append(sum(1 for v in a[o[1] - 1:o[2]] if v >= o[3]))
    return out_lines(res)


add('ads-c-count-ge', 'How many reach the bar?', T, 'sqrt-decomposition', 2000, ['square root decomposition', 'binary search'],
    '<p>n students have scores a<sub>1</sub> … a<sub>n</sub>. Two kinds of events:</p>'
    '<ul><li><code>1 i x</code>: student i’s score becomes x.</li>'
    '<li><code>2 l r x</code>: how many of the students l to r have a score of at least x?</li></ul>',
    '<p>Line 1: n and q. Line 2: the scores. Then q events. 1 ≤ n, q ≤ 2·10<sup>4</sup>, 0 ≤ a<sub>i</sub>, x ≤ 10<sup>9</sup>.</p>',
    '<p>One line per event of type 2: the count.</p>',
    sol_count_ge,
    samples=[ops_input([5, 1, 8, 3, 9, 2, 7], [[2, 1, 7, 5], [2, 2, 4, 3], [1, 2, 6], [2, 1, 3, 6], [2, 6, 6, 3]])],
    edge=[ops_input([4], [[2, 1, 1, 4], [2, 1, 1, 5], [1, 1, 5], [2, 1, 1, 5]]),
          point_range_case(10, 30, 5, kind3=True), point_range_case(30, 40, 3, kind3=True)],
    rand=lambda: point_range_case(random.randint(1, 400), random.randint(1, 300), random.choice([10, 10 ** 9]), kind3=True),
    n_rand=6,
    large=lambda: point_range_case(15000, 15000, kind3=True))

for _ in range(40):
    c = point_range_case(random.randint(1, 30), 25, 20)
    assert sol_sqrt_sum(c) == sqrt_sum_brute(c)
    c = range_add_case(random.randint(1, 30), 25, 20)
    assert sol_range_add(c) == range_add_brute(c)
    c = point_range_case(random.randint(1, 30), 25, 10, kind3=True)
    assert sol_count_ge(c) == count_ge_brute(c)


# ───────────────────────── Mo’s algorithm ─────────────────────────

def range_queries_input(a, qs):
    return f'{len(a)} {len(qs)}\n' + ' '.join(map(str, a)) + '\n' + ''.join(f'{l} {r}\n' for l, r in qs)


def read_range_queries(inp):
    v = nums(inp)
    n, q = v[0], v[1]
    a = v[2:2 + n]
    rest = v[2 + n:]
    return n, a, [(rest[2 * i] - 1, rest[2 * i + 1] - 1) for i in range(q)]


def mo_run(a, qs, add, remove, get):
    """Run Mo’s order over 0-based inclusive queries; add/remove take an index."""
    n = len(a)
    B = 1
    while B * B < n:
        B += 1

    def key(i):
        b = qs[i][0] // B
        return (b, -qs[i][1] if b % 2 else qs[i][1])

    ans = [0] * len(qs)
    L, R = 0, -1
    for i in sorted(range(len(qs)), key=key):
        l, r = qs[i]
        while R < r:
            R += 1
            add(R)
        while L > l:
            L -= 1
            add(L)
        while R > r:
            remove(R)
            R -= 1
        while L < l:
            remove(L)
            L += 1
        ans[i] = get()
    return ans


def compress(a):
    vals = sorted(set(a))
    pos = {x: i for i, x in enumerate(vals)}
    return [pos[x] for x in a], vals


def sol_distinct(inp):
    n, a, qs = read_range_queries(inp)
    c, _ = compress(a)
    cnt = [0] * (n + 1)
    st = [0]

    def add(i):
        cnt[c[i]] += 1
        if cnt[c[i]] == 1:
            st[0] += 1

    def remove(i):
        cnt[c[i]] -= 1
        if cnt[c[i]] == 0:
            st[0] -= 1

    return out_lines(mo_run(a, qs, add, remove, lambda: st[0]))


def rq_case(n, q, vmax):
    a = [random.randint(1, vmax) for _ in range(n)]
    qs = []
    for _ in range(q):
        l = random.randint(1, n)
        qs.append((l, random.randint(l, n)))
    return range_queries_input(a, qs)


def brute_rq(inp, f):
    n, a, qs = read_range_queries(inp)
    return out_lines([f(a[l:r + 1]) for l, r in qs])


add('ads-c-distinct', 'Different values in a range', T, 'mo', 1800, ['mo’s algorithm', 'offline'],
    '<p>An array of n numbers and q questions: how many <b>different</b> values are there among a<sub>l</sub> … a<sub>r</sub>?</p>'
    '<p>All questions are known in advance, and the array never changes.</p>',
    '<p>Line 1: n and q. Line 2: a<sub>1</sub> … a<sub>n</sub>. Then q lines with l and r. '
    '1 ≤ n, q ≤ 2·10<sup>4</sup>, 1 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>, 1 ≤ l ≤ r ≤ n.</p>',
    '<p>q lines: the number of different values in each range, in the order asked.</p>',
    sol_distinct,
    samples=[range_queries_input([1, 2, 1, 3, 2, 2, 4, 1], [(1, 4), (2, 6), (3, 8), (5, 6)])],
    edge=[range_queries_input([7], [(1, 1)]), rq_case(20, 30, 1), rq_case(30, 40, 30)],
    rand=lambda: rq_case(random.randint(1, 400), random.randint(1, 300), random.choice([3, 20, 10 ** 9])),
    n_rand=6,
    large=lambda: rq_case(20000, 20000, random.choice([100, 10 ** 9])),
    viz='ads-mo-run')


def sol_equal_pairs(inp):
    n, a, qs = read_range_queries(inp)
    c, _ = compress(a)
    cnt = [0] * (n + 1)
    st = [0]

    def add(i):
        st[0] += cnt[c[i]]
        cnt[c[i]] += 1

    def remove(i):
        cnt[c[i]] -= 1
        st[0] -= cnt[c[i]]

    return out_lines(mo_run(a, qs, add, remove, lambda: st[0]))


def pairs_brute(xs):
    from collections import Counter
    return sum(k * (k - 1) // 2 for k in Counter(xs).values())


add('ads-c-equal-pairs', 'Matching pairs', T, 'mo', 1800, ['mo’s algorithm', 'offline'],
    '<p>An array of n numbers and q questions (l, r): how many pairs of positions i &lt; j with l ≤ i &lt; j ≤ r have a<sub>i</sub> = a<sub>j</sub>?</p>',
    '<p>Line 1: n and q. Line 2: a<sub>1</sub> … a<sub>n</sub>. Then q lines with l and r. '
    '1 ≤ n, q ≤ 2·10<sup>4</sup>, 1 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>.</p>',
    '<p>q lines: the number of equal pairs in each range (use 64-bit integers).</p>',
    sol_equal_pairs,
    samples=[range_queries_input([1, 2, 1, 3, 2, 2, 4, 1], [(1, 4), (2, 6), (1, 8), (7, 7)])],
    edge=[range_queries_input([5], [(1, 1)]), rq_case(25, 30, 1), rq_case(30, 40, 4)],
    rand=lambda: rq_case(random.randint(1, 400), random.randint(1, 300), random.choice([2, 10, 10 ** 9])),
    n_rand=6,
    large=lambda: rq_case(20000, 20000, random.choice([3, 1000])))


def sol_power_sum(inp):
    n, a, qs = read_range_queries(inp)
    cnt = defaultdict(int)
    st = [0]

    def add(i):
        x = a[i]
        st[0] += (2 * cnt[x] + 1) * x
        cnt[x] += 1

    def remove(i):
        x = a[i]
        cnt[x] -= 1
        st[0] -= (2 * cnt[x] + 1) * x

    return out_lines(mo_run(a, qs, add, remove, lambda: st[0]))


def power_brute(xs):
    from collections import Counter
    return sum(k * k * x for x, k in Counter(xs).items())


add('ads-c-power-sum', 'Weighted repeats', T, 'mo', 2100, ['mo’s algorithm', 'offline'],
    '<p>For a piece of an array, let K<sub>x</sub> be how many times the value x appears in it. Its <b>power</b> is the sum of '
    'K<sub>x</sub> · K<sub>x</sub> · x over all values x. The piece 1, 2, 1 has power 2·2·1 + 1·1·2 = 6.</p>'
    '<p>Print the power of a<sub>l</sub> … a<sub>r</sub> for q given ranges.</p>',
    '<p>Line 1: n and q. Line 2: a<sub>1</sub> … a<sub>n</sub>. Then q lines with l and r. '
    '1 ≤ n, q ≤ 2·10<sup>4</sup>, 1 ≤ a<sub>i</sub> ≤ 10<sup>6</sup>.</p>',
    '<p>q lines: the power of each range (use 64-bit integers).</p>',
    sol_power_sum,
    samples=[range_queries_input([1, 2, 1], [(1, 2), (1, 3)]), range_queries_input([1, 1, 2, 2, 1, 3, 1, 1], [(2, 7), (1, 6), (2, 7)])],
    edge=[range_queries_input([1000000], [(1, 1)]), rq_case(30, 30, 1), rq_case(40, 40, 5)],
    rand=lambda: rq_case(random.randint(1, 400), random.randint(1, 300), random.choice([3, 50, 10 ** 6])),
    n_rand=6,
    large=lambda: rq_case(20000, 20000, random.choice([20, 10 ** 6])))


def sol_top_count(inp):
    n, a, qs = read_range_queries(inp)
    c, _ = compress(a)
    cnt = [0] * (n + 1)
    of = [0] * (n + 2)          # of[k] = how many values appear exactly k times
    st = [0]

    def add(i):
        k = cnt[c[i]]
        of[k] -= 1
        of[k + 1] += 1
        cnt[c[i]] = k + 1
        if k + 1 > st[0]:
            st[0] = k + 1

    def remove(i):
        k = cnt[c[i]]
        of[k] -= 1
        of[k - 1] += 1
        cnt[c[i]] = k - 1
        if k == st[0] and of[k] == 0:
            st[0] = k - 1

    return out_lines(mo_run(a, qs, add, remove, lambda: st[0]))


def top_brute(xs):
    from collections import Counter
    return max(Counter(xs).values())


add('ads-c-top-count', 'How common is the most common?', T, 'mo', 2200, ['mo’s algorithm', 'offline'],
    '<p>An array of n numbers and q questions (l, r): how many times does the most frequent value of a<sub>l</sub> … a<sub>r</sub> appear?</p>'
    '<p>Keeping the maximum is easy while values are added. The hard part is removal: keep, for each k, how many values appear exactly k times.</p>',
    '<p>Line 1: n and q. Line 2: a<sub>1</sub> … a<sub>n</sub>. Then q lines with l and r. '
    '1 ≤ n, q ≤ 2·10<sup>4</sup>, 1 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>.</p>',
    '<p>q lines: the highest frequency in each range.</p>',
    sol_top_count,
    samples=[range_queries_input([1, 2, 1, 3, 2, 2, 4, 1], [(1, 4), (2, 6), (1, 8), (7, 7)])],
    edge=[range_queries_input([9], [(1, 1)]), rq_case(25, 30, 1), rq_case(30, 40, 3)],
    rand=lambda: rq_case(random.randint(1, 400), random.randint(1, 300), random.choice([2, 10, 10 ** 9])),
    n_rand=6,
    large=lambda: rq_case(20000, 20000, random.choice([5, 500])))

for _ in range(40):
    c = rq_case(random.randint(1, 30), 20, random.choice([2, 5, 100]))
    assert sol_distinct(c) == brute_rq(c, lambda xs: len(set(xs)))
    assert sol_equal_pairs(c) == brute_rq(c, pairs_brute)
    assert sol_power_sum(c) == brute_rq(c, power_brute)
    assert sol_top_count(c) == brute_rq(c, top_brute)


# ───────────────────────── persistent segment trees ─────────────────────────

class Persistent:
    """Counting tree over value positions 0..m-1, one root per version."""

    def __init__(self, m):
        self.m = m
        self.lc, self.rc, self.cnt = [0], [0], [0]

    def insert(self, prev, x, d=1):
        lc, rc, cnt = self.lc, self.rc, self.cnt
        path, lo, hi, node = [], 0, self.m - 1, prev
        while True:
            path.append(node)
            if lo == hi:
                break
            mid = (lo + hi) // 2
            if x <= mid:
                node, hi = lc[node], mid
            else:
                node, lo = rc[node], mid + 1
        # build new nodes bottom-up
        child = None
        lo, hi = 0, self.m - 1
        bounds = []
        for _ in path:
            bounds.append((lo, hi))
            if lo == hi:
                break
            mid = (lo + hi) // 2
            if x <= mid:
                hi = mid
            else:
                lo = mid + 1
        for node, (lo, hi) in zip(reversed(path), reversed(bounds)):
            cur = len(cnt)
            lc.append(lc[node])
            rc.append(rc[node])
            cnt.append(cnt[node] + d)
            if child is not None:
                mid = (lo + hi) // 2
                if x <= mid:
                    lc[cur] = child
                else:
                    rc[cur] = child
            child = cur
        return child

    def kth(self, a, b, k):
        lc, rc, cnt = self.lc, self.rc, self.cnt
        lo, hi = 0, self.m - 1
        while lo < hi:
            mid = (lo + hi) // 2
            left = cnt[lc[b]] - cnt[lc[a]]
            if k <= left:
                a, b, hi = lc[a], lc[b], mid
            else:
                k -= left
                a, b, lo = rc[a], rc[b], mid + 1
        return lo

    def count_below(self, a, b, x):
        """How many values with position < x were added after version a up to version b."""
        lc, rc, cnt = self.lc, self.rc, self.cnt
        lo, hi, res = 0, self.m - 1, 0
        if x > hi:
            return cnt[b] - cnt[a]
        while lo < hi and x > lo:
            mid = (lo + hi) // 2
            if x <= mid:
                a, b, hi = lc[a], lc[b], mid
            else:
                res += cnt[lc[b]] - cnt[lc[a]]
                a, b, lo = rc[a], rc[b], mid + 1
        return res

    def sum_from(self, b, x):
        """Total of the counts at positions ≥ x in version b."""
        lc, rc, cnt = self.lc, self.rc, self.cnt
        lo, hi, res = 0, self.m - 1, 0
        while lo < hi:
            mid = (lo + hi) // 2
            if x <= mid:
                res += cnt[rc[b]]
                b, hi = lc[b], mid
            else:
                b, lo = rc[b], mid + 1
        return res + (cnt[b] if lo >= x else 0)


def kq_input(a, qs):
    return f'{len(a)} {len(qs)}\n' + ' '.join(map(str, a)) + '\n' + ''.join(' '.join(map(str, t)) + '\n' for t in qs)


def sol_kth_range(inp):
    v = nums(inp)
    n, q = v[0], v[1]
    a = v[2:2 + n]
    c, vals = compress(a)
    P = Persistent(len(vals))
    root = [0]
    for x in c:
        root.append(P.insert(root[-1], x))
    res = []
    for i in range(q):
        l, r, k = v[2 + n + 3 * i: 5 + n + 3 * i]
        res.append(vals[P.kth(root[l - 1], root[r], k)])
    return out_lines(res)


def kth_range_case(n, q, vmax=10 ** 9):
    a = [random.randint(-vmax, vmax) for _ in range(n)]
    qs = []
    for _ in range(q):
        l = random.randint(1, n)
        r = random.randint(l, n)
        qs.append((l, r, random.randint(1, r - l + 1)))
    return kq_input(a, qs)


def kth_range_brute(inp):
    v = nums(inp)
    n, q = v[0], v[1]
    a = v[2:2 + n]
    res = []
    for i in range(q):
        l, r, k = v[2 + n + 3 * i: 5 + n + 3 * i]
        res.append(sorted(a[l - 1:r])[k - 1])
    return out_lines(res)


add('ads-c-kth-range', 'K-th smallest in a range', T, 'persistent-segment-tree', 1900, ['persistent segment tree'],
    '<p>An array of n numbers and q questions (l, r, k): what is the k-th smallest of a<sub>l</sub> … a<sub>r</sub>? '
    'Equal values count separately: the 2nd smallest of 5, 3, 3 is 3.</p>',
    '<p>Line 1: n and q. Line 2: a<sub>1</sub> … a<sub>n</sub>. Then q lines with l, r and k. '
    '1 ≤ n, q ≤ 2·10<sup>4</sup>, |a<sub>i</sub>| ≤ 10<sup>9</sup>, 1 ≤ k ≤ r − l + 1.</p>',
    '<p>q lines: the k-th smallest value of each range.</p>',
    sol_kth_range,
    samples=[kq_input([5, 1, 3, 8, 2, 7, 6, 4], [(3, 7, 3), (1, 8, 1), (1, 8, 8), (2, 2, 1), (4, 6, 2)])],
    edge=[kq_input([0], [(1, 1, 1)]), kth_range_case(20, 30, 1), kth_range_case(30, 30, 5)],
    rand=lambda: kth_range_case(random.randint(1, 400), random.randint(1, 300), random.choice([3, 10 ** 9])),
    n_rand=6,
    large=lambda: kth_range_case(20000, 20000),
    viz='ads-persist-kth')


def sol_count_less(inp):
    v = nums(inp)
    n, q = v[0], v[1]
    a = v[2:2 + n]
    c, vals = compress(a)
    P = Persistent(len(vals))
    root = [0]
    for x in c:
        root.append(P.insert(root[-1], x))
    res, last = [], 0
    for i in range(q):
        A, Bq, C = v[2 + n + 3 * i: 5 + n + 3 * i]
        l, r, x = A ^ last, Bq ^ last, C ^ last
        last = P.count_below(root[l - 1], root[r], bisect.bisect_left(vals, x))
        res.append(last)
    return out_lines(res)


def count_less_case(n, q, vmax=10 ** 9, encode=True):
    a = [random.randint(0, vmax) for _ in range(n)]
    qs, last = [], 0
    for _ in range(q):
        l = random.randint(1, n)
        r = random.randint(l, n)
        x = random.choice([random.randint(0, vmax + 1), random.choice(a), random.choice(a) + 1])
        qs.append((l ^ last, r ^ last, x ^ last) if encode else (l, r, x))
        last = sum(1 for y in a[l - 1:r] if y < x)
    return kq_input(a, qs)


add('ads-c-count-less', 'Below the line, online', T, 'persistent-segment-tree', 2000, ['persistent segment tree', 'online'],
    '<p>An array of n numbers and q questions: how many of a<sub>l</sub> … a<sub>r</sub> are smaller than x?</p>'
    '<p>The questions are <b>encoded</b>, so you must answer each before reading the next: each line has three numbers A, B, C, and '
    'l = A xor last, r = B xor last, x = C xor last, where last is the previous answer (0 before the first question).</p>',
    '<p>Line 1: n and q. Line 2: a<sub>1</sub> … a<sub>n</sub>. Then q lines with A, B and C. '
    '1 ≤ n, q ≤ 2·10<sup>4</sup>, 0 ≤ a<sub>i</sub>, x ≤ 10<sup>9</sup> + 1, and the decoded 1 ≤ l ≤ r ≤ n.</p>',
    '<p>q lines: the answers.</p>',
    sol_count_less,
    samples=[kq_input([5, 1, 3, 8, 2, 7], [(1, 6, 5), (1, 7, 7), (1, 4, 10)])],
    edge=[count_less_case(1, 3, 1), count_less_case(20, 30, 2), count_less_case(30, 30, 10 ** 9)],
    rand=lambda: count_less_case(random.randint(1, 400), random.randint(1, 300), random.choice([5, 10 ** 9])),
    n_rand=6,
    large=lambda: count_less_case(20000, 20000))


def sol_versions(inp):
    lines = inp.split('\n')
    n, q = map(int, lines[0].split())
    a = list(map(int, lines[1].split()))
    # persistent sum tree over positions 0..n-1
    lc, rc, sm = [0], [0], [0]

    def build(lo, hi):
        if lo == hi:
            lc.append(0); rc.append(0); sm.append(a[lo])
            return len(sm) - 1
        mid = (lo + hi) // 2
        L, R = build(lo, mid), build(mid + 1, hi)
        lc.append(L); rc.append(R); sm.append(sm[L] + sm[R])
        return len(sm) - 1

    def update(node, lo, hi, i, x):
        path = []
        while lo < hi:
            mid = (lo + hi) // 2
            path.append((node, lo <= i <= mid))
            if i <= mid:
                node, hi = lc[node], mid
            else:
                node, lo = rc[node], mid + 1
        lc.append(0); rc.append(0); sm.append(x)
        child = len(sm) - 1
        for node, went_left in reversed(path):
            L, R = (child, rc[node]) if went_left else (lc[node], child)
            lc.append(L); rc.append(R); sm.append(sm[L] + sm[R])
            child = len(sm) - 1
        return child

    def query(node, lo, hi, l, r):
        s, stack = 0, [(node, lo, hi)]
        while stack:
            node, lo, hi = stack.pop()
            if r < lo or hi < l:
                continue
            if l <= lo and hi <= r:
                s += sm[node]
                continue
            mid = (lo + hi) // 2
            stack.append((lc[node], lo, mid))
            stack.append((rc[node], mid + 1, hi))
        return s

    roots = [build(0, n - 1)]
    res = []
    for i in range(q):
        o = list(map(int, lines[2 + i].split()))
        if o[0] == 1:
            roots.append(update(roots[o[1]], 0, n - 1, o[2] - 1, o[3]))
        else:
            res.append(query(roots[o[1]], 0, n - 1, o[2] - 1, o[3] - 1))
    return out_lines(res)


def versions_brute(inp):
    lines = inp.split('\n')
    n, q = map(int, lines[0].split())
    vers = [list(map(int, lines[1].split()))]
    res = []
    for i in range(q):
        o = list(map(int, lines[2 + i].split()))
        if o[0] == 1:
            b = vers[o[1]][:]
            b[o[2] - 1] = o[3]
            vers.append(b)
        else:
            res.append(sum(vers[o[1]][o[2] - 1:o[3]]))
    return out_lines(res)


def versions_case(n, q, vmax=10 ** 9):
    a = [random.randint(0, vmax) for _ in range(n)]
    ops, nv = [], 1
    for _ in range(q):
        v = random.randint(max(0, nv - 5), nv - 1) if random.random() < 0.5 else random.randint(0, nv - 1)
        if random.random() < 0.5:
            ops.append([1, v, random.randint(1, n), random.randint(0, vmax)])
            nv += 1
        else:
            l = random.randint(1, n)
            ops.append([2, v, l, random.randint(l, n)])
    ops.append([2, random.randint(0, nv - 1), 1, n])
    return kq_input(a, ops)


add('ads-c-versions', 'Every version of an array', T, 'persistent-segment-tree', 1900, ['persistent segment tree'],
    '<p>An array of n numbers is version 0. Operations:</p>'
    '<ul><li><code>1 v i x</code>: take version v, set its a<sub>i</sub> to x, and save the result as the next version number '
    '(1, 2, 3, … in the order these operations appear). Version v itself does not change.</li>'
    '<li><code>2 v l r</code>: print a<sub>l</sub> + … + a<sub>r</sub> in version v.</li></ul>',
    '<p>Line 1: n and q. Line 2: a<sub>1</sub> … a<sub>n</sub>. Then q operations; every v names a version that already exists. '
    '1 ≤ n, q ≤ 2·10<sup>4</sup>, 0 ≤ a<sub>i</sub>, x ≤ 10<sup>9</sup>.</p>',
    '<p>One line per operation of type 2: the sum (use 64-bit integers).</p>',
    sol_versions,
    samples=[kq_input([5, 2, 7, 1], [[1, 0, 3, 4], [1, 1, 1, 6], [2, 0, 1, 4], [2, 1, 1, 4], [2, 2, 1, 4], [1, 0, 2, 10], [2, 3, 1, 2]])],
    edge=[kq_input([3], [[2, 0, 1, 1], [1, 0, 1, 9], [2, 1, 1, 1], [2, 0, 1, 1]]), versions_case(5, 40, 10), versions_case(30, 40)],
    rand=lambda: versions_case(random.randint(1, 300), random.randint(1, 300), random.choice([10, 10 ** 9])),
    n_rand=6,
    large=lambda: versions_case(20000, 20000),
    viz='ads-persist-update')


def sol_distinct_online(inp):
    v = nums(inp)
    n, q = v[0], v[1]
    a = v[2:2 + n]
    P = Persistent(n)
    root, last_pos = [0], {}
    for i, x in enumerate(a):
        r = root[-1]
        if x in last_pos:
            r = P.insert(r, last_pos[x], -1)
        r = P.insert(r, i, 1)
        last_pos[x] = i
        root.append(r)
    res, last = [], 0
    for i in range(q):
        A, Bq = v[2 + n + 2 * i: 4 + n + 2 * i]
        l, r = A ^ last, Bq ^ last
        last = P.sum_from(root[r], l - 1)
        res.append(last)
    return out_lines(res)


def distinct_online_case(n, q, vmax):
    a = [random.randint(1, vmax) for _ in range(n)]
    qs, last = [], 0
    for _ in range(q):
        l = random.randint(1, n)
        r = random.randint(l, n)
        qs.append((l ^ last, r ^ last))
        last = len(set(a[l - 1:r]))
    return kq_input(a, qs)


add('ads-c-distinct-online', 'Different values, online', T, 'persistent-segment-tree', 2300, ['persistent segment tree', 'online'],
    '<p>How many different values are among a<sub>l</sub> … a<sub>r</sub>? This time the questions are encoded: each line has A and B, and '
    'l = A xor last, r = B xor last, where last is the previous answer (0 at first). So Mo’s algorithm cannot reorder them.</p>',
    '<p>Line 1: n and q. Line 2: a<sub>1</sub> … a<sub>n</sub>. Then q lines with A and B. '
    '1 ≤ n, q ≤ 2·10<sup>4</sup>, 1 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>, and the decoded 1 ≤ l ≤ r ≤ n.</p>',
    '<p>q lines: the answers.</p>',
    sol_distinct_online,
    samples=[kq_input([1, 2, 1, 3, 2, 2, 4, 1], [(1, 4), (1, 5), (1, 11)])],
    edge=[distinct_online_case(1, 2, 1), distinct_online_case(20, 30, 1), distinct_online_case(30, 40, 5)],
    rand=lambda: distinct_online_case(random.randint(1, 400), random.randint(1, 300), random.choice([3, 30, 10 ** 9])),
    n_rand=6,
    large=lambda: distinct_online_case(20000, 20000, random.choice([50, 10 ** 9])))

for _ in range(40):
    c = kth_range_case(random.randint(1, 30), 20, random.choice([3, 50]))
    assert sol_kth_range(c) == kth_range_brute(c)
    c = versions_case(random.randint(1, 20), 25, 20)
    assert sol_versions(c) == versions_brute(c)

for _ in range(30):
    a_ = [random.randint(0, 6) for _ in range(random.randint(1, 25))]
    raw = []
    for _ in range(15):
        l_ = random.randint(1, len(a_))
        raw.append((l_, random.randint(l_, len(a_)), random.randint(0, 7)))
    enc, last_ = [], 0
    for l_, r_, x_ in raw:
        enc.append((l_ ^ last_, r_ ^ last_, x_ ^ last_))
        last_ = sum(1 for y in a_[l_ - 1:r_] if y < x_)
    assert sol_count_less(kq_input(a_, enc)) == out_lines([sum(1 for y in a_[l_ - 1:r_] if y < x_) for l_, r_, x_ in raw])
    rawd, encd, last_ = [], [], 0
    for _ in range(15):
        l_ = random.randint(1, len(a_))
        r_ = random.randint(l_, len(a_))
        rawd.append((l_, r_))
        encd.append((l_ ^ last_, r_ ^ last_))
        last_ = len(set(a_[l_ - 1:r_]))
    assert sol_distinct_online(kq_input(a_, encd)) == out_lines([len(set(a_[l_ - 1:r_])) for l_, r_ in rawd])


# ───────────────────────── treaps ─────────────────────────

def sol_order_set(inp):
    v = nums(inp)
    q = v[0]
    s, res = [], []
    for i in range(q):
        t, x = v[1 + 2 * i], v[2 + 2 * i]
        j = bisect.bisect_left(s, x)
        if t == 1:
            if j == len(s) or s[j] != x:
                s.insert(j, x)
        elif t == 2:
            if j < len(s) and s[j] == x:
                s.pop(j)
        elif t == 3:
            res.append(s[x - 1] if x <= len(s) else -1)
        else:
            res.append(j)
    return out_lines(res)


def order_set_case(q, vmax=10 ** 9):
    ops, pool = [], [random.randint(-vmax, vmax) for _ in range(max(1, q // 3))]
    for _ in range(q):
        t = random.choice([1, 1, 2, 3, 4])
        if t in (1, 2):
            ops.append((t, random.choice(pool)))
        elif t == 3:
            ops.append((3, random.randint(1, max(1, q // 3))))
        else:
            ops.append((4, random.randint(-vmax, vmax)))
    return f'{q}\n' + ''.join(f'{t} {x}\n' for t, x in ops)


add('ads-c-order-set', 'A ranked set', T, 'treap', 1800, ['treap', 'balanced bst'],
    '<p>Keep a set of numbers, empty at the start, under q operations:</p>'
    '<ul><li><code>1 x</code>: add x (nothing happens if it is already there).</li>'
    '<li><code>2 x</code>: remove x (nothing happens if it is not there).</li>'
    '<li><code>3 k</code>: print the k-th smallest number, or -1 if the set has fewer than k.</li>'
    '<li><code>4 x</code>: print how many numbers in the set are smaller than x.</li></ul>',
    '<p>Line 1: q. Then q operations. 1 ≤ q ≤ 3·10<sup>4</sup>, |x| ≤ 10<sup>9</sup>, 1 ≤ k ≤ 3·10<sup>4</sup>.</p>',
    '<p>One line per operation of type 3 or 4.</p>',
    sol_order_set,
    samples=['9\n1 5\n1 2\n1 9\n3 2\n4 6\n2 5\n3 2\n1 2\n3 3\n'],
    edge=['3\n3 1\n4 0\n2 7\n', order_set_case(40, 3), order_set_case(60, 20)],
    rand=lambda: order_set_case(random.randint(1, 500), random.choice([10, 10 ** 9])),
    n_rand=6,
    large=lambda: order_set_case(30000),
    viz='ads-treap-insert')


def seq_ops_input(a, ops):
    return f'{len(a)} {len(ops)}\n' + ' '.join(map(str, a)) + '\n' + ''.join(' '.join(map(str, o)) + '\n' for o in ops)


def sol_reverse(inp):
    v = nums(inp)
    n, m = v[0], v[1]
    a = v[2:2 + n]
    for i in range(m):
        l, r = v[2 + n + 2 * i] - 1, v[3 + n + 2 * i]
        a[l:r] = a[l:r][::-1]
    return fmt(a) + '\n'


def lr_ops(n, m):
    ops = []
    for _ in range(m):
        l = random.randint(1, n)
        ops.append((l, random.randint(l, n)))
    return ops


add('ads-c-reverse', 'Flip the pieces', T, 'treap', 1900, ['treap', 'implicit treap'],
    '<p>A sequence a<sub>1</sub> … a<sub>n</sub> and m operations. Each operation (l, r) reverses the piece a<sub>l</sub> … a<sub>r</sub>. '
    'Print the sequence after all operations.</p>',
    '<p>Line 1: n and m. Line 2: a<sub>1</sub> … a<sub>n</sub>. Then m lines with l and r. '
    '1 ≤ n, m ≤ 2·10<sup>4</sup>, 1 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>, 1 ≤ l ≤ r ≤ n.</p>',
    '<p>One line: the final sequence, separated by spaces.</p>',
    sol_reverse,
    samples=[seq_ops_input([1, 2, 3, 4, 5, 6], [(2, 5), (1, 3), (4, 6)])],
    edge=[seq_ops_input([7], [(1, 1)]), seq_ops_input(list(range(1, 11)), [(1, 10)] * 3), seq_ops_input(list(range(1, 31)), lr_ops(30, 40))],
    rand=lambda: (lambda n: seq_ops_input([random.randint(1, 10 ** 9) for _ in range(n)], lr_ops(n, random.randint(1, 300))))(random.randint(1, 400)),
    n_rand=6,
    large=lambda: seq_ops_input(list(range(1, 20001)), lr_ops(20000, 20000)))


def sol_cut_paste(inp):
    v = nums(inp)
    n, m = v[0], v[1]
    a = v[2:2 + n]
    for i in range(m):
        l, r = v[2 + n + 2 * i] - 1, v[3 + n + 2 * i]
        a = a[l:r] + a[:l] + a[r:]
    return fmt(a) + '\n'


add('ads-c-cut-paste', 'Cut and paste', T, 'treap', 1900, ['treap', 'implicit treap'],
    '<p>A playlist a<sub>1</sub> … a<sub>n</sub>. Each of m operations (l, r) cuts the songs at positions l … r (in the current order) and pastes them, '
    'in the same order, at the front. Print the final playlist.</p>',
    '<p>Line 1: n and m. Line 2: a<sub>1</sub> … a<sub>n</sub>. Then m lines with l and r. '
    '1 ≤ n, m ≤ 2·10<sup>4</sup>, 1 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>.</p>',
    '<p>One line: the final playlist.</p>',
    sol_cut_paste,
    samples=[seq_ops_input([1, 2, 3, 4, 5, 6], [(3, 4), (5, 6), (2, 2)])],
    edge=[seq_ops_input([9], [(1, 1)]), seq_ops_input(list(range(1, 11)), [(10, 10)] * 4), seq_ops_input(list(range(1, 31)), lr_ops(30, 40))],
    rand=lambda: (lambda n: seq_ops_input([random.randint(1, 10 ** 9) for _ in range(n)], lr_ops(n, random.randint(1, 300))))(random.randint(1, 400)),
    n_rand=6,
    large=lambda: seq_ops_input(list(range(1, 20001)), lr_ops(20000, 20000)),
    viz='ads-treap-split')


def sol_reverse_sum(inp):
    lines = inp.split('\n')
    n, m = map(int, lines[0].split())
    a = list(map(int, lines[1].split()))
    res = []
    for i in range(m):
        t, l, r = map(int, lines[2 + i].split())
        if t == 1:
            a[l - 1:r] = a[l - 1:r][::-1]
        else:
            res.append(sum(a[l - 1:r]))
    return out_lines(res)


def reverse_sum_case(n, m, vmax=10 ** 9):
    ops = [(random.choice([1, 2]), l, r) for l, r in lr_ops(n, m)]
    ops.append((2, 1, max(1, n // 2)))
    return seq_ops_input([random.randint(0, vmax) for _ in range(n)], ops)


add('ads-c-reverse-sum', 'Flip and add up', T, 'treap', 2100, ['treap', 'implicit treap', 'lazy'],
    '<p>A sequence a<sub>1</sub> … a<sub>n</sub> and m operations:</p>'
    '<ul><li><code>1 l r</code>: reverse a<sub>l</sub> … a<sub>r</sub>.</li><li><code>2 l r</code>: print a<sub>l</sub> + … + a<sub>r</sub>.</li></ul>',
    '<p>Line 1: n and m. Line 2: a<sub>1</sub> … a<sub>n</sub>. Then m operations. 1 ≤ n, m ≤ 2·10<sup>4</sup>, 0 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>.</p>',
    '<p>One line per operation of type 2: the sum (use 64-bit integers).</p>',
    sol_reverse_sum,
    samples=[seq_ops_input([5, 1, 4, 2, 3], [(2, 1, 2), (1, 1, 4), (2, 1, 2), (2, 2, 5)])],
    edge=[seq_ops_input([3], [(1, 1, 1), (2, 1, 1)]), reverse_sum_case(10, 40, 9), reverse_sum_case(40, 40)],
    rand=lambda: reverse_sum_case(random.randint(1, 400), random.randint(1, 300)),
    n_rand=6,
    large=lambda: reverse_sum_case(20000, 20000))


# ───────────────────────── heavy-light decomposition ─────────────────────────

def tree_ops_input(n, vals, edges, ops):
    return (f'{n} {len(ops)}\n' + ' '.join(map(str, vals)) + '\n' + ''.join(f'{a} {b}\n' for a, b in edges)
            + ''.join(' '.join(map(str, o)) + '\n' for o in ops))


def read_tree_ops(inp):
    lines = inp.split('\n')
    n, q = map(int, lines[0].split())
    vals = [0] + list(map(int, lines[1].split()))
    edges = [tuple(map(int, lines[2 + i].split())) for i in range(n - 1)]
    ops = [list(map(int, lines[1 + n + i].split())) for i in range(q)]
    return n, vals, edges, ops


class HLD:
    def __init__(self, n, edges, root=1):
        adj = adj_of(n, edges)
        par, order = bfs_order(n, adj, root)
        par[root] = root
        self.par = par
        size = [1] * (n + 1)
        for v in reversed(order[1:]):
            size[par[v]] += size[v]
        heavy = [0] * (n + 1)
        for v in order:
            best = 0
            for u in adj[v]:
                if u != par[v] and size[u] > best:
                    best, heavy[v] = size[u], u
        depth = [0] * (n + 1)
        for v in order[1:]:
            depth[v] = depth[par[v]] + 1
        head, pos, cur = [0] * (n + 1), [0] * (n + 1), 0
        stack = [root]
        head[root] = root
        while stack:                       # each popped node starts a chain
            h = stack.pop()
            v = h
            while v:
                head[v], pos[v] = h, cur
                cur += 1
                for u in adj[v]:
                    if u != par[v] and u != heavy[v]:
                        stack.append(u)
                v = heavy[v]
        self.size, self.depth, self.head, self.pos, self.root = size, depth, head, pos, root

    def path_ranges(self, u, v):
        head, pos, depth, par = self.head, self.pos, self.depth, self.par
        out = []
        while head[u] != head[v]:
            if depth[head[u]] < depth[head[v]]:
                u, v = v, u
            out.append((pos[head[u]], pos[u]))
            u = par[head[u]]
        if depth[u] > depth[v]:
            u, v = v, u
        out.append((pos[u], pos[v]))
        return out


def sol_path_sum(inp):
    n, vals, edges, ops = read_tree_ops(inp)
    H = HLD(n, edges)
    bit = [0] * (n + 1)

    def badd(i, d):
        i += 1
        while i <= n:
            bit[i] += d
            i += i & -i

    def bsum(i):
        s, i = 0, i + 1
        while i > 0:
            s += bit[i]
            i -= i & -i
        return s

    for v in range(1, n + 1):
        badd(H.pos[v], vals[v])
    res = []
    for o in ops:
        if o[0] == 1:
            badd(H.pos[o[1]], o[2] - vals[o[1]])
            vals[o[1]] = o[2]
        else:
            res.append(sum(bsum(r) - (bsum(l - 1) if l else 0) for l, r in H.path_ranges(o[1], o[2])))
    return out_lines(res)


def path_nodes(n, edges, u, v):
    adj = adj_of(n, edges)
    par, _ = bfs_order(n, adj, u)
    out = [v]
    while v != u:
        v = par[v]
        out.append(v)
    return out


def tree_ops_case(n, q, shape='random', vmax=10 ** 9, kind='set'):
    vals = [random.randint(0, vmax) for _ in range(n)]
    edges = rand_edges(n, shape)
    ops = []
    for _ in range(q):
        if random.random() < 0.4:
            ops.append([1, random.randint(1, n), random.randint(0 if kind == 'set' else -1000, vmax if kind == 'set' else 1000)])
        else:
            ops.append([2, random.randint(1, n), random.randint(1, n)])
    ops.append([2, random.randint(1, n), random.randint(1, n)])
    return tree_ops_input(n, vals, edges, ops)


def path_brute(inp, agg):
    n, vals, edges, ops = read_tree_ops(inp)
    res = []
    for o in ops:
        if o[0] == 1:
            vals[o[1]] = o[2]
        else:
            res.append(agg(vals[x] for x in path_nodes(n, edges, o[1], o[2])))
    return out_lines(res)


TREE_OPS_IN = ('Line 1: n and q. Line 2: the values of nodes 1 … n. Then n − 1 lines, each with the two ends of a road. Then q operations. ')

add('ads-c-path-sum', 'Tolls on the way', T, 'heavy-light', 2000, ['heavy-light decomposition', 'fenwick tree'],
    '<p>n towns joined by n − 1 roads into a tree; town v charges a toll of t<sub>v</sub> to pass through it. Operations:</p>'
    '<ul><li><code>1 v x</code>: town v’s toll becomes x.</li>'
    '<li><code>2 u v</code>: print the total toll of all towns on the route from u to v, both ends included.</li></ul>',
    f'<p>{TREE_OPS_IN}1 ≤ n, q ≤ 2·10<sup>4</sup>, 0 ≤ t<sub>v</sub>, x ≤ 10<sup>9</sup>.</p>',
    '<p>One line per operation of type 2: the total (use 64-bit integers).</p>',
    sol_path_sum,
    samples=[tree_ops_input(6, [4, 2, 7, 1, 3, 5], [(1, 2), (1, 3), (2, 4), (2, 5), (3, 6)], [[2, 4, 6], [2, 5, 5], [1, 1, 10], [2, 4, 3]])],
    edge=[tree_ops_input(1, [8], [], [[2, 1, 1], [1, 1, 3], [2, 1, 1]]), tree_ops_case(40, 40, 'line'), tree_ops_case(30, 30, 'star')],
    rand=lambda: tree_ops_case(random.randint(1, 300), random.randint(1, 200), random.choice(['random', 'deep', 'caterpillar'])),
    n_rand=6,
    large=lambda: tree_ops_case(15000, 15000, random.choice(['caterpillar', 'random'])),
    viz='ads-hld-query')


def sol_path_max(inp):
    n, vals, edges, ops = read_tree_ops(inp)
    H = HLD(n, edges)
    size = 1
    while size < n:
        size *= 2
    seg = [-1] * (2 * size)
    for v in range(1, n + 1):
        seg[size + H.pos[v]] = vals[v]
    for i in range(size - 1, 0, -1):
        seg[i] = max(seg[2 * i], seg[2 * i + 1])

    def qmax(l, r):
        best, l, r = -1, l + size, r + size + 1
        while l < r:
            if l & 1:
                best = max(best, seg[l]); l += 1
            if r & 1:
                r -= 1; best = max(best, seg[r])
            l >>= 1; r >>= 1
        return best

    res = []
    for o in ops:
        if o[0] == 1:
            i = size + H.pos[o[1]]
            seg[i] = o[2]
            i >>= 1
            while i:
                seg[i] = max(seg[2 * i], seg[2 * i + 1])
                i >>= 1
        else:
            res.append(max(qmax(l, r) for l, r in H.path_ranges(o[1], o[2])))
    return out_lines(res)


add('ads-c-path-max', 'The tallest tower on the way', T, 'heavy-light', 2100, ['heavy-light decomposition', 'segment tree'],
    '<p>n towns joined by n − 1 roads into a tree; town v has a tower of height h<sub>v</sub>. Operations:</p>'
    '<ul><li><code>1 v x</code>: the tower in town v is rebuilt with height x.</li>'
    '<li><code>2 u v</code>: print the height of the tallest tower in a town on the route from u to v, both ends included.</li></ul>',
    f'<p>{TREE_OPS_IN}1 ≤ n, q ≤ 2·10<sup>4</sup>, 0 ≤ h<sub>v</sub>, x ≤ 10<sup>9</sup>.</p>',
    '<p>One line per operation of type 2: the greatest height.</p>',
    sol_path_max,
    samples=[tree_ops_input(6, [4, 2, 7, 1, 3, 5], [(1, 2), (1, 3), (2, 4), (2, 5), (3, 6)], [[2, 4, 5], [2, 4, 6], [1, 3, 0], [2, 4, 6]])],
    edge=[tree_ops_input(1, [8], [], [[2, 1, 1], [1, 1, 3], [2, 1, 1]]), tree_ops_case(40, 40, 'line', 50), tree_ops_case(30, 30, 'star', 50)],
    rand=lambda: tree_ops_case(random.randint(1, 300), random.randint(1, 200), random.choice(['random', 'deep', 'caterpillar']), random.choice([20, 10 ** 9])),
    n_rand=6,
    large=lambda: tree_ops_case(15000, 15000, random.choice(['caterpillar', 'random'])))


def sol_subtree_path(inp):
    n, vals, edges, ops = read_tree_ops(inp)
    H = HLD(n, edges)
    # range add, range sum with two Fenwick trees over positions
    b1, b2 = [0] * (n + 2), [0] * (n + 2)

    def upd(b, i, d):
        i += 1
        while i <= n + 1:
            b[i] += d
            i += i & -i

    def qry(b, i):
        s, i = 0, i + 1
        while i > 0:
            s += b[i]
            i -= i & -i
        return s

    def range_add(l, r, x):
        upd(b1, l, x); upd(b1, r + 1, -x)
        upd(b2, l, x * l); upd(b2, r + 1, -x * (r + 1))

    def prefix(i):
        return qry(b1, i) * (i + 1) - qry(b2, i)

    for v in range(1, n + 1):
        range_add(H.pos[v], H.pos[v], vals[v])
    res = []
    for o in ops:
        if o[0] == 1:
            v = o[1]
            range_add(H.pos[v], H.pos[v] + H.size[v] - 1, o[2])
        else:
            res.append(sum(prefix(r) - (prefix(l - 1) if l else 0) for l, r in H.path_ranges(o[1], o[2])))
    return out_lines(res)


def subtree_path_brute(inp):
    n, vals, edges, ops = read_tree_ops(inp)
    adj = adj_of(n, edges)
    par, order = bfs_order(n, adj, 1)
    res = []
    for o in ops:
        if o[0] == 1:
            inside = {o[1]}
            for v in order:
                if v != 1 and par[v] in inside:
                    inside.add(v)
            for v in inside:
                vals[v] += o[2]
        else:
            res.append(sum(vals[x] for x in path_nodes(n, edges, o[1], o[2])))
    return out_lines(res)


add('ads-c-subtree-path', 'Departments and chains', T, 'heavy-light', 2300, ['heavy-light decomposition', 'fenwick tree'],
    '<p>A company of n people forms a tree rooted at person 1 (the n − 1 links are given without direction). Person v has a score s<sub>v</sub>. Operations:</p>'
    '<ul><li><code>1 v x</code>: add x to the score of v and of everyone below v (the whole department of v).</li>'
    '<li><code>2 u v</code>: print the total score of everyone on the chain of links from u to v, both ends included.</li></ul>',
    f'<p>{TREE_OPS_IN}1 ≤ n, q ≤ 2·10<sup>4</sup>, 0 ≤ s<sub>v</sub> ≤ 10<sup>9</sup>, |x| ≤ 1000.</p>',
    '<p>One line per operation of type 2: the total (use 64-bit integers).</p>',
    sol_subtree_path,
    samples=[tree_ops_input(6, [4, 2, 7, 1, 3, 5], [(1, 2), (1, 3), (2, 4), (2, 5), (3, 6)], [[2, 4, 6], [1, 2, 10], [2, 4, 6], [2, 4, 5], [1, 1, -1], [2, 6, 6]])],
    edge=[tree_ops_input(1, [8], [], [[1, 1, 3], [2, 1, 1]]), tree_ops_case(40, 40, 'line', 50, 'add'), tree_ops_case(30, 30, 'star', 50, 'add')],
    rand=lambda: tree_ops_case(random.randint(1, 300), random.randint(1, 200), random.choice(['random', 'deep', 'caterpillar']), 10 ** 9, 'add'),
    n_rand=6,
    large=lambda: tree_ops_case(15000, 15000, random.choice(['caterpillar', 'random']), 10 ** 9, 'add'))

for _ in range(30):
    c = tree_ops_case(random.randint(1, 25), 20, random.choice(['random', 'line', 'star', 'caterpillar']), 30)
    assert sol_path_sum(c) == path_brute(c, sum)
    assert sol_path_max(c) == path_brute(c, max)
    c = tree_ops_case(random.randint(1, 25), 20, random.choice(['random', 'line', 'star']), 30, 'add')
    assert sol_subtree_path(c) == subtree_path_brute(c)


# ───────────────────────── centroid decomposition ─────────────────────────

def centroid_order(n, adj):
    """Yields (centroid, nodes of its piece as (node, parent-in-piece, depth, branch)) for every piece."""
    removed = [False] * (n + 1)
    size = [0] * (n + 1)
    pieces = [1]
    while pieces:
        start = pieces.pop()
        # sizes inside the piece
        order, par = [start], {start: 0}
        for v in order:
            for u in adj[v]:
                if not removed[u] and u != par[v]:
                    par[u] = v
                    order.append(u)
        for v in reversed(order):
            size[v] = 1 + sum(size[u] for u in adj[v] if not removed[u] and u != par[v])
        total = len(order)
        c, p = start, 0
        while True:
            nxt = next((u for u in adj[c] if not removed[u] and u != p and par.get(u) == c and size[u] > total // 2), None)
            if nxt is None:
                break
            c, p = nxt, c
        # BFS from the centroid, remembering which branch each node is in
        info = [(c, 0, 0, 0)]
        seen = {c}
        k = 0
        while k < len(info):
            v, pv, d, br = info[k]
            k += 1
            for u in adj[v]:
                if not removed[u] and u not in seen:
                    seen.add(u)
                    info.append((u, v, d + 1, u if v == c else br))
        yield c, info
        removed[c] = True
        for u in adj[c]:
            if not removed[u]:
                pieces.append(u)


def edges_input(n, k, edges):
    return f'{n} {k}\n' + ''.join(f'{a} {b}\n' for a, b in edges)


def read_edges_input(inp):
    v = nums(inp)
    n, k = v[0], v[1]
    return n, k, [(v[2 + 2 * i], v[3 + 2 * i]) for i in range(n - 1)]


def sol_paths_k(inp):
    n, k, edges = read_edges_input(inp)
    adj = adj_of(n, edges)
    total = 0
    for c, info in centroid_order(n, adj):
        cnt = defaultdict(int)
        cnt[0] = 1
        by_branch = defaultdict(list)
        for v, _, d, br in info[1:]:
            by_branch[br].append(d)
        for ds in by_branch.values():
            for d in ds:
                if d <= k:
                    total += cnt[k - d]
            for d in ds:
                cnt[d] += 1
    return f'{total}\n'


def paths_brute(inp, ok):
    n, k, edges = read_edges_input(inp)
    adj = adj_of(n, edges)
    t = 0
    for s in range(1, n + 1):
        d = all_dists_from(n, adj, s)
        t += sum(1 for v in range(s + 1, n + 1) if ok(d[v], k))
    return f'{t}\n'


def paths_case(n, k, shape='random'):
    return edges_input(n, k, rand_edges(n, shape))


add('ads-c-paths-k', 'Exactly k roads apart', T, 'centroid', 2200, ['centroid decomposition', 'trees'],
    '<p>n towns are joined by n − 1 roads into a tree. How many pairs of different towns are exactly k roads apart? '
    'The pair (u, v) is the same as (v, u).</p>',
    '<p>Line 1: n and k. Then n − 1 lines, each with the two ends of a road. 1 ≤ n ≤ 2·10<sup>4</sup>, 1 ≤ k ≤ n.</p>',
    '<p>One number: the count of pairs (use 64-bit integers).</p>',
    sol_paths_k,
    samples=[edges_input(5, 2, [(1, 2), (2, 3), (3, 4), (2, 5)]), edges_input(5, 3, [(1, 2), (2, 3), (3, 4), (4, 5)])],
    edge=[edges_input(1, 1, []), edges_input(2, 1, [(1, 2)]), paths_case(30, 29, 'line'), paths_case(30, 2, 'star')],
    rand=lambda: (lambda n: paths_case(n, random.randint(1, max(1, min(n, 12))), random.choice(['random', 'deep', 'caterpillar'])))(random.randint(2, 300)),
    n_rand=6,
    large=lambda: paths_case(20000, random.choice([3, 50]), random.choice(['random', 'caterpillar'])),
    viz='ads-centroid')


def sol_nearest_red(inp):
    v = nums(inp)
    n, m = v[0], v[1]
    edges = [(v[2 + 2 * i], v[3 + 2 * i]) for i in range(n - 1)]
    ops = v[2 + 2 * (n - 1):]
    adj = adj_of(n, edges)
    anc = [[] for _ in range(n + 1)]
    for c, info in centroid_order(n, adj):
        for x, _, d, _ in info:
            anc[x].append((c, d))
    INF = float('inf')
    best = [INF] * (n + 1)

    def paint(x):
        for c, d in anc[x]:
            if d < best[c]:
                best[c] = d

    paint(1)
    res = []
    for i in range(m):
        t, x = ops[2 * i], ops[2 * i + 1]
        if t == 1:
            paint(x)
        else:
            res.append(min(best[c] + d for c, d in anc[x]))
    return out_lines(res)


def nearest_red_brute(inp):
    v = nums(inp)
    n, m = v[0], v[1]
    edges = [(v[2 + 2 * i], v[3 + 2 * i]) for i in range(n - 1)]
    ops = v[2 + 2 * (n - 1):]
    adj = adj_of(n, edges)
    red, res = {1}, []
    for i in range(m):
        t, x = ops[2 * i], ops[2 * i + 1]
        if t == 1:
            red.add(x)
        else:
            d = all_dists_from(n, adj, x)
            res.append(min(d[r] for r in red))
    return out_lines(res)


def nearest_red_case(n, m, shape='random'):
    edges = rand_edges(n, shape)
    ops = [(1 if random.random() < 0.3 else 2, random.randint(1, n)) for _ in range(m)]
    ops.append((2, random.randint(1, n)))
    return f'{n} {len(ops)}\n' + ''.join(f'{a} {b}\n' for a, b in edges) + ''.join(f'{t} {x}\n' for t, x in ops)


add('ads-c-nearest-red', 'Nearest red town', T, 'centroid', 2300, ['centroid decomposition', 'trees'],
    '<p>n towns are joined by n − 1 roads into a tree. At first only town 1 is painted red. Operations:</p>'
    '<ul><li><code>1 v</code>: paint town v red (it may already be red).</li>'
    '<li><code>2 v</code>: print how many roads separate v from the nearest red town.</li></ul>',
    '<p>Line 1: n and m. Then n − 1 lines with the ends of a road. Then m operations. 1 ≤ n, m ≤ 2·10<sup>4</sup>.</p>',
    '<p>One line per operation of type 2: the distance to the nearest red town.</p>',
    sol_nearest_red,
    samples=['5 4\n1 2\n2 3\n2 4\n4 5\n2 1\n2 5\n1 2\n2 5\n'],
    edge=['1 2\n2 1\n1 1\n', nearest_red_case(30, 40, 'line'), nearest_red_case(30, 40, 'star')],
    rand=lambda: nearest_red_case(random.randint(1, 300), random.randint(1, 200), random.choice(['random', 'deep', 'caterpillar'])),
    n_rand=6,
    large=lambda: nearest_red_case(20000, 20000, random.choice(['random', 'line'])))


def sol_paths_le(inp):
    n, k, edges = read_edges_input(inp)
    adj = adj_of(n, edges)

    def pairs_le(ds, limit):
        ds.sort()
        i, j, t = 0, len(ds) - 1, 0
        while i < j:
            if ds[i] + ds[j] <= limit:
                t += j - i
                i += 1
            else:
                j -= 1
        return t

    total = 0
    for c, info in centroid_order(n, adj):
        alld = [d for _, _, d, _ in info]
        total += pairs_le(alld, k)
        by_branch = defaultdict(list)
        for v, _, d, br in info[1:]:
            by_branch[br].append(d)
        for ds in by_branch.values():
            total -= pairs_le(ds, k)
    return f'{total}\n'


add('ads-c-paths-le', 'Close enough', T, 'centroid', 2300, ['centroid decomposition', 'two pointers'],
    '<p>n towns are joined by n − 1 roads into a tree. How many pairs of different towns are at most k roads apart?</p>',
    '<p>Line 1: n and k. Then n − 1 lines with the ends of a road. 1 ≤ n ≤ 2·10<sup>4</sup>, 1 ≤ k ≤ n.</p>',
    '<p>One number: the count of pairs (use 64-bit integers).</p>',
    sol_paths_le,
    samples=[edges_input(5, 2, [(1, 2), (2, 3), (3, 4), (2, 5)]), edges_input(6, 1, [(1, 2), (1, 3), (1, 4), (4, 5), (4, 6)])],
    edge=[edges_input(1, 1, []), edges_input(2, 1, [(1, 2)]), paths_case(30, 30, 'line'), paths_case(30, 1, 'star')],
    rand=lambda: (lambda n: paths_case(n, random.randint(1, max(1, min(n, 15))), random.choice(['random', 'deep', 'caterpillar'])))(random.randint(2, 300)),
    n_rand=6,
    large=lambda: paths_case(20000, random.choice([4, 100]), random.choice(['random', 'caterpillar'])))

for _ in range(30):
    n_ = random.randint(1, 30)
    c = paths_case(n_, random.randint(1, max(1, n_)), random.choice(['random', 'line', 'star', 'caterpillar']))
    assert sol_paths_k(c) == paths_brute(c, lambda d, k: d == k)
    assert sol_paths_le(c) == paths_brute(c, lambda d, k: d <= k)
    c = nearest_red_case(random.randint(1, 25), 25, random.choice(['random', 'line', 'star']))
    assert sol_nearest_red(c) == nearest_red_brute(c)
