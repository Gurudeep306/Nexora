# Range queries judged problems, part 1: prefix sums and sparse tables.
from math import gcd


# ═══════════════ prefix-limits ═══════════════

def _static_sum(s):
    n, q, a, t = read_nq(s)
    p = [0]
    for v in a:
        p.append(p[-1] + v)
    out = []
    for k in range(q):
        l, r = int(t[2 * k]), int(t[2 * k + 1])
        out.append(p[r] - p[l - 1])
    return lines(out)


def _static_sum_case(n, q, lo=-10 ** 9, hi=10 ** 9):
    return nq_text(rvals(n, lo, hi), [rlr(n) for _ in range(q)])


add('rq-c-static-sum', 'Range sums on a fixed array', T_RQ, 'prefix-limits', 900, ['prefix-sums'],
    '<p>Answer q questions of the form "what is a<sub>l</sub> + a<sub>l+1</sub> + … + a<sub>r</sub>?". The array never '
    'changes.</p>',
    NQ_IN + '<p>A query is two integers l r.</p>'
    '<p>1 ≤ n, q ≤ 2·10<sup>5</sup>; |a<sub>i</sub>| ≤ 10<sup>9</sup>; 1 ≤ l ≤ r ≤ n.</p>',
    '<p>One line per query: the sum.</p>',
    _static_sum,
    samples=[nq_text([3, 1, 4, 1, 5, 9, 2, 6], [(3, 6), (1, 8), (5, 5)])],
    edge=[nq_text([7], [(1, 1)]), nq_text([10 ** 9] * 5, [(1, 5), (2, 4)]), nq_text([-10 ** 9] * 4, [(1, 4)]),
          nq_text([1, -1, 1, -1], [(1, 2), (2, 3), (1, 4)])],
    rand=lambda: _static_sum_case(random.randint(1, 30), random.randint(1, 20), *random.choice([(-9, 9), (-10 ** 9, 10 ** 9)])),
    n_rand=8,
    large=lambda: _static_sum_case(BIG, BIG),
    viz='rq-prefix')


def _grid_text(g, qs):
    return f'{len(g)} {len(g[0])} {len(qs)}\n' + ''.join(' '.join(map(str, row)) + '\n' for row in g) + \
        ''.join(' '.join(map(str, q)) + '\n' for q in qs)


def _matrix(s):
    t = list(map(int, s.split()))
    n, m, q = t[0], t[1], t[2]
    g = [t[3 + i * m: 3 + (i + 1) * m] for i in range(n)]
    P = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(n):
        for j in range(m):
            P[i + 1][j + 1] = g[i][j] + P[i][j + 1] + P[i + 1][j] - P[i][j]
    out = []
    pos = 3 + n * m
    for _ in range(q):
        r1, c1, r2, c2 = t[pos:pos + 4]
        pos += 4
        out.append(P[r2][c2] - P[r1 - 1][c2] - P[r2][c1 - 1] + P[r1 - 1][c1 - 1])
    return lines(out)


def _matrix_case(n, m, q, lo=-1000, hi=1000):
    qs = []
    for _ in range(q):
        r1, r2 = rlr(n)
        c1, c2 = rlr(m)
        qs.append((r1, c1, r2, c2))
    return _grid_text([rvals(m, lo, hi) for _ in range(n)], qs)


add('rq-c-matrix-sum', 'Rectangle sums in a grid', T_RQ, 'prefix-limits', 1200, ['prefix-sums', 'matrix'],
    '<p>A grid has n rows and m columns of integers. Answer q questions: the sum of the rectangle with top-left '
    'corner (r<sub>1</sub>, c<sub>1</sub>) and bottom-right corner (r<sub>2</sub>, c<sub>2</sub>), both included.</p>',
    '<p>The first line holds n, m and q. Then n lines of m integers. Then q lines, each r<sub>1</sub> c<sub>1</sub> '
    'r<sub>2</sub> c<sub>2</sub>.</p>'
    '<p>1 ≤ n·m ≤ 10<sup>6</sup>; 1 ≤ q ≤ 2·10<sup>5</sup>; |value| ≤ 10<sup>6</sup>; 1 ≤ r<sub>1</sub> ≤ r<sub>2</sub> ≤ n; '
    '1 ≤ c<sub>1</sub> ≤ c<sub>2</sub> ≤ m.</p>',
    '<p>One line per query: the sum.</p>',
    _matrix,
    samples=[_grid_text([[1, 2, 3], [4, 5, 6], [7, 8, 9]], [(1, 1, 2, 2), (2, 2, 3, 3), (1, 1, 3, 3), (3, 1, 3, 3)])],
    edge=[_grid_text([[5]], [(1, 1, 1, 1)]), _grid_text([[1, -1, 1, -1, 1]], [(1, 2, 1, 4), (1, 1, 1, 5)]),
          _grid_text([[10 ** 6]] * 6, [(1, 1, 6, 1), (2, 1, 3, 1)]),
          _grid_text([[10 ** 6] * 40 for _ in range(40)], [(1, 1, 40, 40)])],
    rand=lambda: _matrix_case(random.randint(1, 8), random.randint(1, 8), random.randint(1, 12)),
    n_rand=8,
    large=lambda: _matrix_case(100, 100, BIG, -10 ** 6, 10 ** 6),
    viz='rq-prefix')


def _diff(s):
    n, q, a, t = read_nq(s)
    d = [0] * (n + 2)
    for k in range(q):
        l, r, x = int(t[3 * k]), int(t[3 * k + 1]), int(t[3 * k + 2])
        d[l] += x
        d[r + 1] -= x
    out, run = [], 0
    for i in range(n):
        run += d[i + 1]
        out.append(a[i] + run)
    return fmt(out) + '\n'


def _diff_case(n, q, lo=-10 ** 9, hi=10 ** 9):
    return nq_text(rvals(n, lo, hi), [(*rlr(n), random.randint(lo, hi)) for _ in range(q)])


add('rq-c-diff-array', 'Many range additions', T_RQ, 'prefix-limits', 1000, ['prefix-sums', 'difference-array'],
    '<p>Apply q updates "add x to every a<sub>i</sub> with l ≤ i ≤ r", then print the final array. You never need an '
    'answer in the middle.</p>',
    NQ_IN + '<p>An update is three integers l r x.</p>'
    '<p>1 ≤ n, q ≤ 2·10<sup>5</sup>; |a<sub>i</sub>|, |x| ≤ 10<sup>9</sup>.</p>',
    '<p>The n final values, separated by spaces.</p>',
    _diff,
    samples=[nq_text([0, 0, 0, 0, 0], [(1, 3, 2), (2, 5, 1), (4, 4, -3)])],
    edge=[nq_text([4], [(1, 1, 6)]), nq_text([1, 2, 3], [(1, 3, 10 ** 9)] * 3),
          nq_text([10 ** 9] * 3, [(1, 3, 10 ** 9), (2, 2, -10 ** 9)])],
    rand=lambda: _diff_case(random.randint(1, 25), random.randint(1, 20), *random.choice([(-9, 9), (-10 ** 9, 10 ** 9)])),
    n_rand=8,
    large=lambda: _diff_case(BIG, BIG),
    viz='rq-prefix-update')


def _subk(s):
    t = list(map(int, s.split()))
    n, k = t[0], t[1]
    seen = {0: 1}
    p = ans = 0
    for v in t[2:2 + n]:
        p += v
        ans += seen.get(p - k, 0)
        seen[p] = seen.get(p, 0) + 1
    return f'{ans}\n'


def _subk_text(a, k):
    return f'{len(a)} {k}\n{fmt(a)}\n'


add('rq-c-subarray-k', 'Subarrays with sum k', T_RQ, 'prefix-limits', 1300, ['prefix-sums', 'hashing'],
    '<p>Count the pairs (l, r) with l ≤ r and a<sub>l</sub> + … + a<sub>r</sub> = k. Values may be negative.</p>',
    '<p>The first line holds n and k. The second line holds n integers.</p>'
    '<p>1 ≤ n ≤ 2·10<sup>5</sup>; |a<sub>i</sub>| ≤ 10<sup>4</sup>; |k| ≤ 10<sup>9</sup>.</p>',
    '<p>The number of such subarrays (it may need 64 bits).</p>',
    _subk,
    samples=[_subk_text([1, 2, 3, -2, 2, 1], 3), _subk_text([1, 1, 1], 2)],
    edge=[_subk_text([5], 5), _subk_text([5], 4), _subk_text([0] * 50, 0), _subk_text([1, -1] * 10, 0),
          _subk_text([10 ** 4] * 5, 10 ** 9)],
    rand=lambda: _subk_text(rvals(random.randint(1, 30), -3, 3), random.randint(-4, 4)),
    n_rand=8,
    large=lambda: _subk_text([0] * BIG, 0),
    viz='rq-prefix')


# ═══════════════ sparse-table ═══════════════

def _range_fn(f):
    def solve(s):
        n, q, a, t = read_nq(s)
        return lines(f(a[int(t[2 * k]) - 1:int(t[2 * k + 1])]) for k in range(q))
    return solve


def _rq_case(n, q, lo, hi):
    return nq_text(rvals(n, lo, hi), [rlr(n) for _ in range(q)])


add('rq-c-static-min', 'Range minimum on a fixed array', T_RQ, 'sparse-table', 1200, ['sparse-table'],
    '<p>The array never changes. Answer q queries: the smallest of a<sub>l</sub> … a<sub>r</sub>.</p>',
    NQ_IN + '<p>A query is two integers l r.</p>'
    '<p>1 ≤ n ≤ 2·10<sup>5</sup>; 1 ≤ q ≤ 10<sup>6</sup>; |a<sub>i</sub>| ≤ 10<sup>9</sup>.</p>',
    '<p>One line per query: the minimum.</p>',
    _range_fn(min),
    samples=[nq_text([5, 2, 8, 6, 3, 7, 1, 4], [(2, 6), (1, 1), (3, 5), (1, 8)])],
    edge=[nq_text([9], [(1, 1)]), nq_text([3, 3, 3], [(1, 3), (2, 2)]), nq_text([-10 ** 9, 10 ** 9], [(1, 2), (2, 2)]),
          nq_text(list(range(64, 0, -1)), [(1, 64), (1, 33), (32, 64)])],
    rand=lambda: _rq_case(random.randint(1, 30), random.randint(1, 20), -50, 50),
    n_rand=8,
    large=lambda: _rq_case(BIG, BIG, -10 ** 9, 10 ** 9),
    viz='rq-sparse-query')


def _gcd_all(xs):
    g = 0
    for x in xs:
        g = gcd(g, x)
    return g


def _gcd_case(n):
    a = [random.choice([2, 3, 4, 6, 8, 12, 18, 30]) * random.choice([1, 1, 5, 7]) for _ in range(n)]
    return nq_text(a, [rlr(n) for _ in range(random.randint(1, 15))])


add('rq-c-range-gcd', 'Range GCD', T_RQ, 'sparse-table', 1300, ['sparse-table', 'math'],
    '<p>The array never changes. Answer q queries: the greatest common divisor of a<sub>l</sub> … a<sub>r</sub>.</p>',
    NQ_IN + '<p>A query is two integers l r.</p>'
    '<p>1 ≤ n, q ≤ 2·10<sup>5</sup>; 1 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>.</p>',
    '<p>One line per query: the gcd.</p>',
    _range_fn(_gcd_all),
    samples=[nq_text([12, 18, 24, 9, 27, 36], [(1, 3), (3, 6), (4, 5), (2, 2)])],
    edge=[nq_text([7], [(1, 1)]), nq_text([10 ** 9, 999999999], [(1, 2)]), nq_text([6, 10, 15], [(1, 3), (1, 2), (2, 3)]),
          nq_text([2 ** 20] * 5, [(1, 5)])],
    rand=lambda: _gcd_case(random.randint(1, 25)),
    n_rand=8,
    large=lambda: nq_text([random.choice([6, 12, 18, 24, 36]) * random.randint(1, 3) for _ in range(BIG)], [rlr(BIG) for _ in range(BIG)]),
    viz='rq-sparse-query')


add('rq-c-max-minus-min', 'Spread of a range', T_RQ, 'sparse-table', 1300, ['sparse-table'],
    '<p>The array never changes. For each query, print the largest of a<sub>l</sub> … a<sub>r</sub> minus the '
    'smallest.</p>',
    NQ_IN + '<p>A query is two integers l r.</p>'
    '<p>1 ≤ n, q ≤ 2·10<sup>5</sup>; 0 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>.</p>',
    '<p>One line per query: max − min.</p>',
    _range_fn(lambda xs: max(xs) - min(xs)),
    samples=[nq_text([4, 9, 1, 7, 3, 8], [(1, 3), (2, 4), (5, 5), (1, 6)])],
    edge=[nq_text([5], [(1, 1)]), nq_text([0, 10 ** 9], [(1, 2)]), nq_text([2, 2, 2, 2], [(1, 4)])],
    rand=lambda: _rq_case(random.randint(1, 30), random.randint(1, 20), 0, 40),
    n_rand=8,
    large=lambda: _rq_case(BIG, BIG, 0, 10 ** 9),
    viz='rq-sparse-query')


def _calm(s):
    t = list(map(int, s.split()))
    n, k = t[0], t[1]
    a = t[2:2 + n]
    from collections import deque
    mx, mn = deque(), deque()
    best = l = 0
    for r, v in enumerate(a):
        while mx and a[mx[-1]] <= v:
            mx.pop()
        mx.append(r)
        while mn and a[mn[-1]] >= v:
            mn.pop()
        mn.append(r)
        while a[mx[0]] - a[mn[0]] > k:
            l += 1
            if mx[0] < l:
                mx.popleft()
            if mn[0] < l:
                mn.popleft()
        best = max(best, r - l + 1)
    return f'{best}\n'


def _calm_text(a, k):
    return f'{len(a)} {k}\n{fmt(a)}\n'


add('rq-c-longest-calm', 'Longest calm stretch', T_RQ, 'sparse-table', 1600, ['sparse-table', 'two-pointers'],
    '<p>A stretch a<sub>l</sub> … a<sub>r</sub> is <b>calm</b> if its largest value minus its smallest value is at most k. '
    'Print the length of the longest calm stretch.</p>',
    '<p>The first line holds n and k. The second line holds n integers.</p>'
    '<p>1 ≤ n ≤ 2·10<sup>5</sup>; 0 ≤ k, a<sub>i</sub> ≤ 10<sup>9</sup>.</p>',
    '<p>The length of the longest calm stretch.</p>',
    _calm,
    samples=[_calm_text([8, 2, 4, 7, 5, 6, 1], 3), _calm_text([1, 5, 9], 0)],
    edge=[_calm_text([3], 0), _calm_text([5, 5, 5, 5], 0), _calm_text([0, 10 ** 9, 0], 10 ** 9), _calm_text(list(range(30)), 4)],
    rand=lambda: _calm_text(rvals(random.randint(1, 30), 0, 15), random.randint(0, 6)),
    n_rand=8,
    large=lambda: _calm_text(rvals(BIG, 0, 10 ** 9), 10 ** 8),
    viz='rq-sparse-query')
