# Range queries judged problems, part 2: Fenwick trees.
import bisect


# ═══════════════ fenwick ═══════════════

def _point_sum(s):
    n, q, a, t = read_nq(s)
    p, out = 0, []
    for _ in range(q):
        if t[p] == '1':
            i, x = int(t[p + 1]), int(t[p + 2])
            a[i - 1] += x
            p += 3
        else:
            l, r = int(t[p + 1]), int(t[p + 2])
            out.append(sum(a[l - 1:r]))
            p += 3
    return lines(out) if out else ''


def _point_sum_case(n, q, lo=-10 ** 9, hi=10 ** 9):
    qs = []
    for _ in range(q):
        if random.random() < 0.5:
            qs.append((1, random.randint(1, n), random.randint(lo, hi)))
        else:
            qs.append((2, *rlr(n)))
    qs.append((2, 1, n))
    return nq_text(rvals(n, lo, hi), qs)


add('rq-c-point-sum', 'Point add, range sum', T_RQ, 'fenwick', 1200, ['fenwick-tree'],
    '<p>Process q queries on the array:</p><ul><li><code>1 i x</code>: add x to a<sub>i</sub>;</li>'
    '<li><code>2 l r</code>: print a<sub>l</sub> + … + a<sub>r</sub>.</li></ul>',
    NQ_IN + '<p>1 ≤ n, q ≤ 2·10<sup>5</sup>; |a<sub>i</sub>|, |x| ≤ 10<sup>9</sup>. There is at least one query of type 2.</p>',
    '<p>One line per query of type 2: the sum.</p>',
    _point_sum,
    samples=[nq_text([3, 1, 4, 1, 5], [(2, 1, 5), (1, 3, 6), (2, 2, 4), (1, 1, -3), (2, 1, 2)])],
    edge=[nq_text([5], [(2, 1, 1), (1, 1, -5), (2, 1, 1)]), nq_text([10 ** 9] * 4, [(1, 2, 10 ** 9)] * 3 + [(2, 1, 4)]),
          nq_text([0] * 16, [(1, i, i) for i in range(1, 17)] + [(2, 1, 16), (2, 8, 8), (2, 9, 16)])],
    rand=lambda: _point_sum_case(random.randint(1, 25), random.randint(1, 20), *random.choice([(-9, 9), (-10 ** 9, 10 ** 9)])),
    n_rand=8,
    large=lambda: _point_sum_case(BIG, BIG),
    viz='fw-query')


def _inv_count(a):
    """Inversions by merge sort."""
    def sort(xs):
        if len(xs) <= 1:
            return xs, 0
        m = len(xs) // 2
        L, x = sort(xs[:m])
        R, y = sort(xs[m:])
        out, i, j, c = [], 0, 0, x + y
        while i < len(L) and j < len(R):
            if R[j] < L[i]:
                out.append(R[j])
                c += len(L) - i
                j += 1
            else:
                out.append(L[i])
                i += 1
        out += L[i:] + R[j:]
        return out, c
    return sort(a)[1]


def _arr_text(a):
    return f'{len(a)}\n{fmt(a)}\n'


add('rq-c-inversions', 'Count inversions', T_RQ, 'fenwick', 1400, ['fenwick-tree', 'coordinate-compression'],
    '<p>Count the pairs i &lt; j with a<sub>i</sub> &gt; a<sub>j</sub>. Equal values are not an inversion.</p>',
    '<p>The first line holds n. The second line holds n integers.</p>'
    '<p>1 ≤ n ≤ 2·10<sup>5</sup>; 1 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>.</p>',
    '<p>The number of inversions (it may need 64 bits).</p>',
    lambda s: f'{_inv_count(ints(s)[1:])}\n',
    samples=[_arr_text([3, 5, 2, 4, 1]), _arr_text([1, 2, 2, 3])],
    edge=[_arr_text([7]), _arr_text([5, 5, 5, 5]), _arr_text(list(range(40, 0, -1))), _arr_text([10 ** 9, 1, 10 ** 9, 1])],
    rand=lambda: _arr_text(rvals(random.randint(1, 30), 1, random.choice([5, 10 ** 9]))),
    n_rand=8,
    large=lambda: _arr_text(rvals(BIG, 1, 10 ** 9)),
    viz='fw-inversions')


def _smaller_right(s):
    a = ints(s)[1:]
    seen, out = [], []
    for v in reversed(a):
        out.append(bisect.bisect_left(seen, v))
        bisect.insort(seen, v)
    return fmt(out[::-1]) + '\n'


add('rq-c-smaller-right', 'Smaller values to the right', T_RQ, 'fenwick', 1500, ['fenwick-tree', 'coordinate-compression'],
    '<p>For every position i, count the positions j &gt; i with a<sub>j</sub> &lt; a<sub>i</sub>.</p>',
    '<p>The first line holds n. The second line holds n integers.</p>'
    '<p>1 ≤ n ≤ 2·10<sup>5</sup>; |a<sub>i</sub>| ≤ 10<sup>9</sup>.</p>',
    '<p>n numbers separated by spaces: the count for each position.</p>',
    _smaller_right,
    samples=[_arr_text([5, 2, 6, 1]), _arr_text([-1, -1, 0])],
    edge=[_arr_text([4]), _arr_text([3, 3, 3]), _arr_text(list(range(20, 0, -1))), _arr_text([-10 ** 9, 10 ** 9, 0])],
    rand=lambda: _arr_text(rvals(random.randint(1, 30), *random.choice([(-5, 5), (-10 ** 9, 10 ** 9)]))),
    n_rand=8,
    large=lambda: _arr_text(rvals(BIG, -10 ** 9, 10 ** 9)),
    viz='fw-inversions')


def _add_point(s):
    n, q, a, t = read_nq(s)
    p, out = 0, []
    for _ in range(q):
        if t[p] == '1':
            l, r, x = int(t[p + 1]), int(t[p + 2]), int(t[p + 3])
            a[l - 1:r] = [v + x for v in a[l - 1:r]]
            p += 4
        else:
            out.append(a[int(t[p + 1]) - 1])
            p += 2
    return lines(out)


def _add_point_case(n, q, lo=-10 ** 9, hi=10 ** 9):
    qs = [(1, *rlr(n), random.randint(lo, hi)) if random.random() < 0.5 else (2, random.randint(1, n)) for _ in range(q)]
    qs.append((2, random.randint(1, n)))
    return nq_text(rvals(n, lo, hi), qs)


add('rq-c-range-add-point', 'Range add, point value', T_RQ, 'fenwick', 1400, ['fenwick-tree', 'difference-array'],
    '<p>Process q queries:</p><ul><li><code>1 l r x</code>: add x to every a<sub>i</sub> with l ≤ i ≤ r;</li>'
    '<li><code>2 i</code>: print the current a<sub>i</sub>.</li></ul>',
    NQ_IN + '<p>1 ≤ n, q ≤ 2·10<sup>5</sup>; |a<sub>i</sub>|, |x| ≤ 10<sup>9</sup>. There is at least one query of type 2.</p>',
    '<p>One line per query of type 2.</p>',
    _add_point,
    samples=[nq_text([2, 4, 6, 8, 10], [(1, 2, 4, 3), (2, 3), (1, 1, 5, -1), (2, 1), (2, 5)])],
    edge=[nq_text([0], [(1, 1, 1, 5), (2, 1)]), nq_text([10 ** 9] * 3, [(1, 1, 3, 10 ** 9)] * 4 + [(2, 2)]),
          nq_text([1, 2, 3, 4], [(1, 4, 4, 7), (2, 4), (2, 3)])],
    rand=lambda: _add_point_case(random.randint(1, 25), random.randint(1, 20), *random.choice([(-9, 9), (-10 ** 9, 10 ** 9)])),
    n_rand=8,
    large=lambda: _add_point_case(BIG_U, BIG_U),
    viz='fw-update')


def _add_sum(s):
    n, q, a, t = read_nq(s)
    p, out = 0, []
    for _ in range(q):
        if t[p] == '1':
            l, r, x = int(t[p + 1]), int(t[p + 2]), int(t[p + 3])
            a[l - 1:r] = [v + x for v in a[l - 1:r]]
            p += 4
        else:
            out.append(sum(a[int(t[p + 1]) - 1:int(t[p + 2])]))
            p += 3
    return lines(out)


def _add_sum_case(n, q, lo=-10 ** 6, hi=10 ** 6):
    qs = [(1, *rlr(n), random.randint(lo, hi)) if random.random() < 0.5 else (2, *rlr(n)) for _ in range(q)]
    qs.append((2, 1, n))
    return nq_text(rvals(n, lo, hi), qs)


add('rq-c-range-add-sum', 'Range add, range sum', T_RQ, 'fenwick', 1700, ['fenwick-tree', 'lazy-propagation'],
    '<p>Process q queries:</p><ul><li><code>1 l r x</code>: add x to every a<sub>i</sub> with l ≤ i ≤ r;</li>'
    '<li><code>2 l r</code>: print a<sub>l</sub> + … + a<sub>r</sub>.</li></ul>',
    NQ_IN + '<p>1 ≤ n, q ≤ 2·10<sup>5</sup>; |a<sub>i</sub>|, |x| ≤ 10<sup>6</sup>. Every answer fits in a signed '
    '64-bit integer. There is at least one query of type 2.</p>',
    '<p>One line per query of type 2.</p>',
    _add_sum,
    samples=[nq_text([1, 2, 3, 4, 5], [(2, 1, 5), (1, 2, 4, 10), (2, 1, 3), (2, 4, 5), (1, 1, 5, -1), (2, 1, 5)])],
    edge=[nq_text([0], [(1, 1, 1, 3), (2, 1, 1)]), nq_text([10 ** 6] * 8, [(1, 1, 8, 10 ** 6)] * 5 + [(2, 1, 8), (2, 3, 3)]),
          nq_text([0] * 10, [(1, i, 10, 1) for i in range(1, 11)] + [(2, j, j) for j in range(1, 11)])],
    rand=lambda: _add_sum_case(random.randint(1, 25), random.randint(1, 20), -9, 9),
    n_rand=8,
    large=lambda: _add_sum_case(BIG_U, BIG_U),
    viz='seg-lazy-add')


def _distinct(s):
    n, q, a, t = read_nq(s)
    return lines(len(set(a[int(t[2 * k]) - 1:int(t[2 * k + 1])])) for k in range(q))


add('rq-c-distinct', 'Distinct values in a range', T_RQ, 'fenwick', 1900, ['fenwick-tree', 'offline'],
    '<p>The array never changes. For each query, print how many different values appear among a<sub>l</sub> … '
    'a<sub>r</sub>.</p>',
    NQ_IN + '<p>A query is two integers l r.</p>'
    '<p>1 ≤ n, q ≤ 2·10<sup>5</sup>; 1 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>.</p>',
    '<p>One line per query.</p>',
    _distinct,
    samples=[nq_text([1, 2, 1, 3, 2, 2, 4], [(1, 3), (2, 6), (1, 7), (5, 6)])],
    edge=[nq_text([5], [(1, 1)]), nq_text([7] * 6, [(1, 6), (3, 4)]), nq_text(list(range(1, 21)), [(1, 20), (5, 15)]),
          nq_text([10 ** 9, 1, 10 ** 9], [(1, 3), (1, 2)])],
    rand=lambda: _rq_case(random.randint(1, 30), random.randint(1, 20), 1, random.choice([3, 10, 10 ** 9])),
    n_rand=8,
    large=lambda: _rq_case(BIG, BIG, 1, 3000),
    viz='fw-query')


def _count_le(s):
    n, q, a, t = read_nq(s)
    out = []
    for k in range(q):
        l, r, x = int(t[3 * k]), int(t[3 * k + 1]), int(t[3 * k + 2])
        out.append(sum(1 for v in a[l - 1:r] if v <= x))
    return lines(out)


def _count_le_case(n, q, hi):
    return nq_text(rvals(n, 1, hi), [(*rlr(n), random.randint(0, hi + 1)) for _ in range(q)])


add('rq-c-count-le', 'Count values at most x', T_RQ, 'fenwick', 1900, ['fenwick-tree', 'offline', 'sorting'],
    '<p>The array never changes. For each query l r x, print how many of a<sub>l</sub> … a<sub>r</sub> are at most x.</p>',
    NQ_IN + '<p>A query is three integers l r x.</p>'
    '<p>1 ≤ n, q ≤ 2·10<sup>5</sup>; 1 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>; 0 ≤ x ≤ 10<sup>9</sup>.</p>',
    '<p>One line per query.</p>',
    _count_le,
    samples=[nq_text([5, 1, 4, 2, 8, 3], [(1, 6, 3), (2, 4, 1), (3, 6, 10), (1, 1, 4)])],
    edge=[nq_text([4], [(1, 1, 4), (1, 1, 3)]), nq_text([2, 2, 2], [(1, 3, 1), (1, 3, 2)]),
          nq_text([10 ** 9, 1], [(1, 2, 10 ** 9), (1, 2, 0)])],
    rand=lambda: _count_le_case(random.randint(1, 30), random.randint(1, 20), random.choice([10, 10 ** 9])),
    n_rand=8,
    large=lambda: _count_le_case(BIG, BIG // 2, 10 ** 9),
    viz='fw-query')
