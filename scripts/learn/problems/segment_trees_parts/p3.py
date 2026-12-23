# Range queries judged problems, part 3: segment trees and lazy propagation.
from math import gcd


def _run(s, arity, step):
    """Walk the queries of an nq_text input. arity maps a query type to its number of values;
    step(a, kind, values) returns a line to print or None."""
    n, q, a, t = read_nq(s)
    p, out = 0, []
    for _ in range(q):
        kind = t[p]
        k = arity[kind]
        res = step(a, kind, list(map(int, t[p + 1:p + 1 + k])))
        p += 1 + k
        if res is not None:
            out.append(res)
    return lines(out)


def _mixed(n, q, kinds, lo, hi, last):
    """Random queries. kinds is a list of (type, 'i' | 'lr' | 'ix' | 'lrx' | 'k')."""
    qs = []
    for _ in range(q):
        kind, shape = random.choice(kinds)
        qs.append(_shape(kind, shape, n, lo, hi))
    qs.append(last)
    return nq_text(rvals(n, lo, hi), qs)


def _shape(kind, shape, n, lo, hi):
    if shape == 'i':
        return (kind, random.randint(1, n))
    if shape == 'ix':
        return (kind, random.randint(1, n), random.randint(lo, hi))
    if shape == 'lr':
        return (kind, *rlr(n))
    if shape == 'lrx':
        return (kind, *rlr(n), random.randint(lo, hi))
    raise ValueError(shape)


def _setter(f):
    def step(a, kind, v):
        if kind == '1':
            a[v[0] - 1] = v[1]
            return None
        return f(a[v[0] - 1:v[1]])
    return step


SET_Q = '<ul><li><code>1 i x</code>: set a<sub>i</sub> to x;</li>'


# ═══════════════ segment-tree ═══════════════

add('rq-c-point-min', 'Point set, range minimum', T_RQ, 'segment-tree', 1300, ['segment-tree'],
    '<p>Process q queries:</p>' + SET_Q + '<li><code>2 l r</code>: print the smallest of a<sub>l</sub> … a<sub>r</sub>.</li></ul>',
    NQ_IN + '<p>1 ≤ n, q ≤ 2·10<sup>5</sup>; |a<sub>i</sub>|, |x| ≤ 10<sup>9</sup>. There is at least one query of type 2.</p>',
    '<p>One line per query of type 2.</p>',
    lambda s: _run(s, {'1': 2, '2': 2}, _setter(min)),
    samples=[nq_text([5, 3, 7, 9, 6, 4, 1, 2], [(2, 1, 4), (1, 2, 8), (2, 1, 4), (2, 5, 8), (1, 7, 10), (2, 5, 8)])],
    edge=[nq_text([4], [(2, 1, 1), (1, 1, -4), (2, 1, 1)]), nq_text([10 ** 9, -10 ** 9], [(2, 1, 2), (1, 2, 10 ** 9), (2, 1, 2)]),
          nq_text(list(range(1, 33)), [(1, 32, 0), (2, 1, 32), (2, 1, 31)])],
    rand=lambda: _mixed(random.randint(1, 25), random.randint(1, 20), [('1', 'ix'), ('2', 'lr')], -20, 20, ('2', 1, 1)),
    n_rand=8,
    large=lambda: _mixed(BIG, BIG, [('1', 'ix'), ('2', 'lr')], -10 ** 9, 10 ** 9, ('2', 1, BIG)),
    viz='seg-query', viz_input={'op': 'min'})


def _min_count(xs):
    m = min(xs)
    return f'{m} {xs.count(m)}'


add('rq-c-min-count', 'Minimum and how often', T_RQ, 'segment-tree', 1500, ['segment-tree'],
    '<p>Process q queries:</p>' + SET_Q + '<li><code>2 l r</code>: print the smallest of a<sub>l</sub> … a<sub>r</sub> '
    'and how many times it appears there.</li></ul>',
    NQ_IN + '<p>1 ≤ n, q ≤ 2·10<sup>5</sup>; |a<sub>i</sub>|, |x| ≤ 10<sup>9</sup>. There is at least one query of type 2.</p>',
    '<p>One line per query of type 2: the minimum and its count.</p>',
    lambda s: _run(s, {'1': 2, '2': 2}, _setter(_min_count)),
    samples=[nq_text([3, 1, 4, 1, 5, 1], [(2, 1, 6), (2, 3, 5), (1, 2, 0), (2, 1, 6), (2, 1, 1)])],
    edge=[nq_text([2], [(2, 1, 1)]), nq_text([7] * 10, [(2, 1, 10), (1, 5, 8), (2, 1, 10), (2, 5, 5)]),
          nq_text([-10 ** 9, 10 ** 9, -10 ** 9], [(2, 1, 3), (2, 2, 2)])],
    rand=lambda: _mixed(random.randint(1, 25), random.randint(1, 20), [('1', 'ix'), ('2', 'lr')], 0, 3, ('2', 1, 1)),
    n_rand=8,
    large=lambda: _mixed(BIG, BIG, [('1', 'ix'), ('2', 'lr')], 0, 50, ('2', 1, BIG)),
    viz='seg-query', viz_input={'op': 'min'})


def _gcd_all3(xs):
    g = 0
    for x in xs:
        g = gcd(g, x)
    return g


def _mixed_gcd(n, q):
    pick = lambda: random.choice([6, 12, 18, 24, 36, 10, 15]) * random.choice([1, 1, 2, 7])
    qs = [(1, random.randint(1, n), pick()) if random.random() < 0.4 else (2, *rlr(n)) for _ in range(q)]
    qs.append((2, 1, n))
    return nq_text([pick() for _ in range(n)], qs)


add('rq-c-gcd-update', 'Range GCD with updates', T_RQ, 'segment-tree', 1500, ['segment-tree', 'math'],
    '<p>Process q queries:</p>' + SET_Q + '<li><code>2 l r</code>: print the gcd of a<sub>l</sub> … a<sub>r</sub>.</li></ul>',
    NQ_IN + '<p>1 ≤ n, q ≤ 2·10<sup>5</sup>; 1 ≤ a<sub>i</sub>, x ≤ 10<sup>9</sup>. There is at least one query of type 2.</p>',
    '<p>One line per query of type 2.</p>',
    lambda s: _run(s, {'1': 2, '2': 2}, _setter(_gcd_all3)),
    samples=[nq_text([12, 18, 24, 9], [(2, 1, 3), (1, 4, 30), (2, 1, 4), (1, 2, 7), (2, 1, 2)])],
    edge=[nq_text([5], [(2, 1, 1), (1, 1, 10 ** 9), (2, 1, 1)]), nq_text([4, 6, 8], [(1, 1, 1), (2, 1, 3), (2, 2, 3)])],
    rand=lambda: _mixed_gcd(random.randint(1, 25), random.randint(1, 20)),
    n_rand=8,
    large=lambda: _mixed_gcd(BIG, BIG),
    viz='seg-update')


def _alt(xs):
    return sum(v if k % 2 == 0 else -v for k, v in enumerate(xs))


add('rq-c-alt-sum', 'Alternating sums', T_RQ, 'segment-tree', 1500, ['segment-tree', 'fenwick-tree'],
    '<p>Process q queries:</p>' + SET_Q + '<li><code>2 l r</code>: print a<sub>l</sub> − a<sub>l+1</sub> + a<sub>l+2</sub> '
    '− … ± a<sub>r</sub> (signs alternate, starting with + at l).</li></ul>',
    NQ_IN + '<p>1 ≤ n, q ≤ 2·10<sup>5</sup>; |a<sub>i</sub>|, |x| ≤ 10<sup>9</sup>. There is at least one query of type 2.</p>',
    '<p>One line per query of type 2.</p>',
    lambda s: _run(s, {'1': 2, '2': 2}, _setter(_alt)),
    samples=[nq_text([1, 2, 3, 4, 5], [(2, 1, 5), (2, 2, 4), (1, 3, 10), (2, 1, 3), (2, 4, 4)])],
    edge=[nq_text([9], [(2, 1, 1)]), nq_text([10 ** 9] * 6, [(2, 1, 6), (2, 2, 6), (1, 2, -10 ** 9), (2, 1, 6)])],
    rand=lambda: _mixed(random.randint(1, 25), random.randint(1, 20), [('1', 'ix'), ('2', 'lr')], -9, 9, ('2', 1, 1)),
    n_rand=8,
    large=lambda: _mixed(BIG, BIG, [('1', 'ix'), ('2', 'lr')], -10 ** 9, 10 ** 9, ('2', 1, BIG)),
    viz='seg-update')


# ═══════════════ lazy ═══════════════

def _add_min_step(a, kind, v):
    if kind == '1':
        l, r, x = v
        a[l - 1:r] = [y + x for y in a[l - 1:r]]
        return None
    return min(a[v[0] - 1:v[1]])


add('rq-c-add-min', 'Range add, range minimum', T_RQ, 'lazy', 1800, ['segment-tree', 'lazy-propagation'],
    '<p>Process q queries:</p><ul><li><code>1 l r x</code>: add x to every a<sub>i</sub> with l ≤ i ≤ r;</li>'
    '<li><code>2 l r</code>: print the smallest of a<sub>l</sub> … a<sub>r</sub>.</li></ul>',
    NQ_IN + '<p>1 ≤ n, q ≤ 2·10<sup>5</sup>; |a<sub>i</sub>|, |x| ≤ 10<sup>9</sup>. Every value stays within a signed '
    '64-bit integer. There is at least one query of type 2.</p>',
    '<p>One line per query of type 2.</p>',
    lambda s: _run(s, {'1': 3, '2': 2}, _add_min_step),
    samples=[nq_text([5, 3, 7, 9, 6, 4], [(2, 1, 6), (1, 2, 4, 5), (2, 1, 4), (1, 1, 6, -2), (2, 2, 3)])],
    edge=[nq_text([0], [(1, 1, 1, -7), (2, 1, 1)]), nq_text([10 ** 9] * 5, [(1, 1, 5, 10 ** 9)] * 3 + [(2, 1, 5)]),
          nq_text([1, 2, 3, 4], [(1, 1, 1, 10), (2, 1, 4), (1, 2, 4, 10), (2, 1, 4)])],
    rand=lambda: _mixed(random.randint(1, 25), random.randint(1, 20), [('1', 'lrx'), ('2', 'lr')], -9, 9, ('2', 1, 1)),
    n_rand=8,
    large=lambda: _mixed(BIG_U, BIG_U, [('1', 'lrx'), ('2', 'lr')], -10 ** 9, 10 ** 9, ('2', 1, BIG_U)),
    viz='seg-lazy-add')


def _assign_sum_step(a, kind, v):
    if kind == '1':
        l, r, x = v
        a[l - 1:r] = [x] * (r - l + 1)
        return None
    return sum(a[v[0] - 1:v[1]])


add('rq-c-assign-sum', 'Range assign, range sum', T_RQ, 'lazy', 1800, ['segment-tree', 'lazy-propagation'],
    '<p>Process q queries:</p><ul><li><code>1 l r x</code>: set every a<sub>i</sub> with l ≤ i ≤ r to x;</li>'
    '<li><code>2 l r</code>: print a<sub>l</sub> + … + a<sub>r</sub>.</li></ul>',
    NQ_IN + '<p>1 ≤ n, q ≤ 2·10<sup>5</sup>; |a<sub>i</sub>|, |x| ≤ 10<sup>9</sup>. There is at least one query of type 2.</p>',
    '<p>One line per query of type 2.</p>',
    lambda s: _run(s, {'1': 3, '2': 2}, _assign_sum_step),
    samples=[nq_text([1, 2, 3, 4, 5], [(2, 1, 5), (1, 2, 4, 0), (2, 1, 5), (1, 1, 2, 7), (2, 2, 3)])],
    edge=[nq_text([3], [(1, 1, 1, -3), (2, 1, 1)]), nq_text([0] * 6, [(1, 1, 6, 10 ** 9), (2, 1, 6), (1, 3, 3, -10 ** 9), (2, 1, 6)]),
          nq_text([5, 5, 5, 5], [(1, 1, 4, 1), (1, 2, 3, 2), (1, 3, 3, 3), (2, 1, 4)])],
    rand=lambda: _mixed(random.randint(1, 25), random.randint(1, 20), [('1', 'lrx'), ('2', 'lr')], -9, 9, ('2', 1, 1)),
    n_rand=8,
    large=lambda: _mixed(BIG_U, BIG_U, [('1', 'lrx'), ('2', 'lr')], -10 ** 9, 10 ** 9, ('2', 1, BIG_U)),
    viz='seg-lazy-query')


def _flip(s):
    t = s.split()
    n, q, b = int(t[0]), int(t[1]), list(map(int, t[2]))
    p, out = 3, []
    for _ in range(q):
        k, l, r = t[p], int(t[p + 1]), int(t[p + 2])
        p += 3
        if k == '1':
            b[l - 1:r] = [1 - v for v in b[l - 1:r]]
        else:
            out.append(sum(b[l - 1:r]))
    return lines(out)


def _flip_text(bits, qs):
    return f'{len(bits)} {len(qs)}\n' + ''.join(map(str, bits)) + '\n' + ''.join(' '.join(map(str, q)) + '\n' for q in qs)


def _flip_case(n, q):
    qs = [(random.choice([1, 2]), *rlr(n)) for _ in range(q)] + [(2, 1, n)]
    return _flip_text(rvals(n, 0, 1), qs)


add('rq-c-flip', 'Flip switches, count the lights', T_RQ, 'lazy', 1800, ['segment-tree', 'lazy-propagation'],
    '<p>A row of n switches is given as a string of 0s and 1s. Process q queries:</p><ul><li><code>1 l r</code>: flip '
    'every switch from l to r;</li><li><code>2 l r</code>: print how many switches from l to r are on (1).</li></ul>',
    '<p>The first line holds n and q. The second line holds the string. Each of the next q lines holds one query.</p>'
    '<p>1 ≤ n, q ≤ 2·10<sup>5</sup>. There is at least one query of type 2.</p>',
    '<p>One line per query of type 2.</p>',
    _flip,
    samples=[_flip_text([1, 0, 1, 1, 0, 0], [(2, 1, 6), (1, 2, 5), (2, 1, 6), (2, 3, 4), (1, 1, 6), (2, 1, 3)])],
    edge=[_flip_text([0], [(1, 1, 1), (2, 1, 1), (1, 1, 1), (2, 1, 1)]), _flip_text([1] * 8, [(1, 1, 8)] * 3 + [(2, 1, 8)]),
          _flip_text([0] * 10, [(1, 1, 5), (1, 3, 8), (2, 1, 10), (2, 4, 6)])],
    rand=lambda: _flip_case(random.randint(1, 25), random.randint(1, 20)),
    n_rand=8,
    large=lambda: _flip_case(BIG_U, BIG_U),
    viz='seg-lazy-add')


def _add_assign_step(a, kind, v):
    if kind == '1':
        l, r, x = v
        a[l - 1:r] = [y + x for y in a[l - 1:r]]
        return None
    if kind == '2':
        l, r, x = v
        a[l - 1:r] = [x] * (r - l + 1)
        return None
    return sum(a[v[0] - 1:v[1]])


def _add_assign_case(n, q, lo, hi):
    qs = []
    for _ in range(q):
        k = random.choice([1, 2, 3])
        qs.append((k, *rlr(n)) if k == 3 else (k, *rlr(n), random.randint(lo, hi)))
    qs.append((3, 1, n))
    return nq_text(rvals(n, lo, hi), qs)


add('rq-c-add-assign', 'Add, assign and sum', T_RQ, 'lazy', 2100, ['segment-tree', 'lazy-propagation'],
    '<p>Process q queries:</p><ul><li><code>1 l r x</code>: add x to every a<sub>i</sub> with l ≤ i ≤ r;</li>'
    '<li><code>2 l r x</code>: set every a<sub>i</sub> with l ≤ i ≤ r to x;</li>'
    '<li><code>3 l r</code>: print a<sub>l</sub> + … + a<sub>r</sub>.</li></ul>',
    NQ_IN + '<p>1 ≤ n, q ≤ 2·10<sup>5</sup>; |a<sub>i</sub>|, |x| ≤ 10<sup>6</sup>. Every answer fits in a signed 64-bit '
    'integer. There is at least one query of type 3.</p>',
    '<p>One line per query of type 3.</p>',
    lambda s: _run(s, {'1': 3, '2': 3, '3': 2}, _add_assign_step),
    samples=[nq_text([1, 2, 3, 4, 5], [(3, 1, 5), (1, 1, 3, 2), (2, 2, 4, 6), (1, 3, 5, 1), (3, 1, 5), (3, 2, 3)])],
    edge=[nq_text([0], [(1, 1, 1, 4), (2, 1, 1, -1), (1, 1, 1, 3), (3, 1, 1)]),
          nq_text([10 ** 6] * 6, [(1, 1, 6, 10 ** 6), (2, 2, 5, -10 ** 6), (1, 1, 6, 10 ** 6), (3, 1, 6)]),
          nq_text([1, 1, 1, 1], [(2, 1, 4, 5), (1, 2, 3, 1), (2, 3, 4, 0), (1, 1, 4, 2), (3, 1, 4), (3, 2, 2)])],
    rand=lambda: _add_assign_case(random.randint(1, 25), random.randint(1, 20), -9, 9),
    n_rand=8,
    large=lambda: _add_assign_case(BIG_U, BIG_U, -10 ** 6, 10 ** 6),
    viz='seg-lazy-query')
