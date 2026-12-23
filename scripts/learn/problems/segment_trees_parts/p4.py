# Range queries judged problems, part 4: walking down the tree and richer nodes.


# ═══════════════ seg-tricks ═══════════════

def _first_reach_step(a, kind, v):
    if kind == '1':
        a[v[0] - 1] = v[1]
        return None
    s = 0
    for i, x in enumerate(a):
        s += x
        if s >= v[0]:
            return i + 1
    return -1


def _first_reach_case(n, q, hi):
    qs = []
    for _ in range(q):
        if random.random() < 0.4:
            qs.append((1, random.randint(1, n), random.randint(0, hi)))
        else:
            qs.append((2, random.randint(1, max(1, hi * n // 2))))
    qs.append((2, 1))
    return nq_text(rvals(n, 0, hi), qs)


add('rq-c-first-reach', 'Where the running total reaches k', T_RQ, 'seg-tricks', 1600, ['segment-tree', 'binary-search'],
    '<p>All values are at least 0. Process q queries:</p><ul><li><code>1 i x</code>: set a<sub>i</sub> to x;</li>'
    '<li><code>2 k</code>: print the smallest i with a<sub>1</sub> + … + a<sub>i</sub> ≥ k, or −1 if the whole array sums '
    'to less than k.</li></ul>',
    NQ_IN + '<p>1 ≤ n, q ≤ 2·10<sup>5</sup>; 0 ≤ a<sub>i</sub>, x ≤ 10<sup>9</sup>; 1 ≤ k ≤ 10<sup>18</sup>. There is at '
    'least one query of type 2.</p>',
    '<p>One line per query of type 2.</p>',
    lambda s: _run(s, {'1': 2, '2': 1}, _first_reach_step),
    samples=[nq_text([5, 3, 7, 9, 6, 4, 1, 2], [(2, 20), (2, 5), (2, 6), (1, 3, 0), (2, 20), (2, 100)])],
    edge=[nq_text([0], [(2, 1), (1, 1, 1), (2, 1)]), nq_text([0, 0, 0, 4], [(2, 4), (2, 1)]),
          nq_text([10 ** 9] * 5, [(2, 5 * 10 ** 9), (2, 5 * 10 ** 9 + 1), (2, 10 ** 18)])],
    rand=lambda: _first_reach_case(random.randint(1, 25), random.randint(1, 20), random.choice([3, 9])),
    n_rand=8,
    large=lambda: _first_reach_case(BIG_U, BIG_U, 10 ** 9),
    viz='seg-walk')


def _hotel(s):
    t = list(map(int, s.split()))
    n, m = t[0], t[1]
    h = t[2:2 + n]
    out = []
    for r in t[2 + n:2 + n + m]:
        for i, v in enumerate(h):
            if v >= r:
                h[i] -= r
                out.append(i + 1)
                break
        else:
            out.append(0)
    return fmt(out) + '\n'


def _hotel_text(h, groups):
    return f'{len(h)} {len(groups)}\n{fmt(h)}\n{fmt(groups)}\n'


add('rq-c-hotel', 'Rooms for every group', T_RQ, 'seg-tricks', 1600, ['segment-tree', 'binary-search'],
    '<p>Hotel i has h<sub>i</sub> free rooms. Groups arrive one by one; group j needs r<sub>j</sub> rooms in one hotel. '
    'Each group takes the <b>first</b> hotel (smallest index) that still has at least r<sub>j</sub> free rooms, which then '
    'has r<sub>j</sub> fewer. Print the hotel each group gets, or 0 if none has enough.</p>',
    '<p>The first line holds n and m. The second line holds h<sub>1</sub> … h<sub>n</sub>. The third line holds '
    'r<sub>1</sub> … r<sub>m</sub>.</p><p>1 ≤ n, m ≤ 2·10<sup>5</sup>; 1 ≤ h<sub>i</sub>, r<sub>j</sub> ≤ 10<sup>9</sup>.</p>',
    '<p>m numbers separated by spaces.</p>',
    _hotel,
    samples=[_hotel_text([3, 2, 4, 1, 5, 5, 2, 6], [4, 4, 7, 1, 1])],
    edge=[_hotel_text([1], [1, 1]), _hotel_text([10 ** 9] * 3, [10 ** 9] * 4), _hotel_text([5, 5], [6, 3, 3, 2, 2])],
    rand=lambda: _hotel_text(rvals(random.randint(1, 20), 1, 9), rvals(random.randint(1, 20), 1, 9)),
    n_rand=8,
    large=lambda: _hotel_text(rvals(BIG_U, 1, 10 ** 9), rvals(BIG_U, 1, 10 ** 9)),
    viz='seg-first-ge', viz_input={'a': '3 2 4 1 5 5 2 6', 'x': '4'})


def _kth_one(s):
    t = s.split()
    n, q, b = int(t[0]), int(t[1]), list(map(int, t[2]))
    p, out = 3, []
    for _ in range(q):
        kind, v = t[p], int(t[p + 1])
        p += 2
        if kind == '1':
            b[v - 1] ^= 1
        else:
            c = 0
            ans = -1
            for i, x in enumerate(b):
                c += x
                if x and c == v:
                    ans = i + 1
                    break
            out.append(ans)
    return lines(out)


def _kth_case(n, q):
    qs = [(1, random.randint(1, n)) if random.random() < 0.4 else (2, random.randint(1, n)) for _ in range(q)] + [(2, 1)]
    return _flip_text(rvals(n, 0, 1), qs)


add('rq-c-kth-one', 'The k-th switch that is on', T_RQ, 'seg-tricks', 1500, ['segment-tree', 'binary-search'],
    '<p>A row of n switches is given as a string of 0s and 1s. Process q queries:</p><ul><li><code>1 i</code>: flip '
    'switch i;</li><li><code>2 k</code>: print the position of the k-th switch that is on (counting from the left), or '
    '−1 if fewer than k are on.</li></ul>',
    '<p>The first line holds n and q. The second line holds the string. Each of the next q lines holds one query.</p>'
    '<p>1 ≤ n, q ≤ 2·10<sup>5</sup>; 1 ≤ i, k ≤ n. There is at least one query of type 2.</p>',
    '<p>One line per query of type 2.</p>',
    _kth_one,
    samples=[_flip_text([0, 1, 1, 0, 1, 0, 1, 1], [(2, 3), (1, 2), (2, 3), (2, 5), (1, 1), (2, 1)])],
    edge=[_flip_text([0], [(2, 1), (1, 1), (2, 1)]), _flip_text([1] * 6, [(2, 6), (1, 6), (2, 6), (2, 5)])],
    rand=lambda: _kth_case(random.randint(1, 25), random.randint(1, 20)),
    n_rand=8,
    large=lambda: _kth_case(BIG_U, BIG_U),
    viz='seg-walk', viz_input={'a': '0 1 1 0 1 0 1 1', 'k': '3'})


def _best_sub(xs):
    best, cur = xs[0], 0
    for v in xs:
        cur = max(cur + v, v)
        best = max(best, cur)
    return best


add('rq-c-max-subarray', 'Best subarray in a range', T_RQ, 'seg-tricks', 2000, ['segment-tree', 'divide-and-conquer'],
    '<p>Process q queries:</p>' + SET_Q + '<li><code>2 l r</code>: print the largest sum of a non-empty contiguous part of '
    'a<sub>l</sub> … a<sub>r</sub>.</li></ul>',
    NQ_IN + '<p>1 ≤ n, q ≤ 2·10<sup>5</sup>; |a<sub>i</sub>|, |x| ≤ 10<sup>9</sup>. There is at least one query of type 2.</p>',
    '<p>One line per query of type 2.</p>',
    lambda s: _run(s, {'1': 2, '2': 2}, _setter(_best_sub)),
    samples=[nq_text([2, -3, 4, -1, 2, 1, -5, 3], [(2, 1, 8), (2, 1, 2), (1, 7, 5), (2, 4, 8), (2, 2, 2)])],
    edge=[nq_text([-5], [(2, 1, 1)]), nq_text([-1, -2, -3], [(2, 1, 3), (2, 2, 3)]),
          nq_text([10 ** 9] * 8, [(2, 1, 8), (1, 4, -10 ** 9), (2, 1, 8), (2, 1, 4)])],
    rand=lambda: _mixed(random.randint(1, 25), random.randint(1, 20), [('1', 'ix'), ('2', 'lr')], -9, 9, ('2', 1, 1)),
    n_rand=8,
    large=lambda: _mixed(BIG_U, BIG_U, [('1', 'ix'), ('2', 'lr')], -10 ** 9, 10 ** 9, ('2', 1, BIG_U)),
    viz='seg-merge')


def _brackets(s):
    t = s.split()
    b, q = t[0], int(t[1])
    out = []
    for k in range(q):
        l, r = int(t[2 + 2 * k]), int(t[3 + 2 * k])
        opened = pairs = 0
        for ch in b[l - 1:r]:
            if ch == '(':
                opened += 1
            elif opened:
                opened -= 1
                pairs += 1
        out.append(2 * pairs)
    return lines(out)


def _br_text(b, qs):
    return f'{b}\n{len(qs)}\n' + ''.join(f'{l} {r}\n' for l, r in qs)


def _br_case(n, q):
    b = ''.join(random.choice('()') for _ in range(n))
    return _br_text(b, [rlr(n) for _ in range(q)])


add('rq-c-brackets', 'Longest correct bracket subsequence', T_RQ, 'seg-tricks', 2000, ['segment-tree', 'strings'],
    '<p>A string s holds only "(" and ")". For each query l r, print the length of the longest subsequence of '
    's<sub>l</sub> … s<sub>r</sub> that is a correct bracket sequence (every "(" closed by a later ")", like "(())()").</p>',
    '<p>The first line holds s. The second line holds q. Each of the next q lines holds l r.</p>'
    '<p>1 ≤ |s| ≤ 10<sup>6</sup>; 1 ≤ q ≤ 10<sup>5</sup>; 1 ≤ l ≤ r ≤ |s|.</p>',
    '<p>One line per query.</p>',
    _brackets,
    samples=[_br_text('())(())(())(', [(1, 1), (2, 3), (1, 2), (1, 12), (8, 12), (5, 11), (2, 10)])],
    edge=[_br_text('(', [(1, 1)]), _br_text(')(', [(1, 2)]), _br_text('((((', [(1, 4)]), _br_text('()' * 20, [(1, 40), (2, 39)])],
    rand=lambda: _br_case(random.randint(1, 30), random.randint(1, 15)),
    n_rand=8,
    large=lambda: _br_case(BIG, BIG // 2),
    viz='seg-merge')


def _kth_small(s):
    t = s.split()
    q = int(t[0])
    import bisect
    have, out = [], []
    for k in range(q):
        op, v = t[1 + 2 * k], int(t[2 + 2 * k])
        if op == '+':
            bisect.insort(have, v)
        elif op == '-':
            have.pop(bisect.bisect_left(have, v))
        else:
            out.append(have[v - 1] if v <= len(have) else -1)
    return lines(out)


def _ks_text(ops):
    return f'{len(ops)}\n' + ''.join(f'{o} {v}\n' for o, v in ops)


def _ks_case(q, hi):
    have, ops = [], []
    for _ in range(q):
        r = random.random()
        if r < 0.45 or not have:
            v = random.randint(1, hi)
            have.append(v)
            ops.append(('+', v))
        elif r < 0.65:
            v = have.pop(random.randrange(len(have)))
            ops.append(('-', v))
        else:
            ops.append(('?', random.randint(1, len(have) + 1)))
    ops.append(('?', 1))
    return _ks_text(ops)


add('rq-c-kth-smallest', 'K-th smallest in a changing bag', T_RQ, 'seg-tricks', 1700, ['segment-tree', 'fenwick-tree'],
    '<p>A bag of numbers starts empty. Process q operations:</p><ul><li><code>+ x</code>: put a copy of x in the bag;</li>'
    '<li><code>- x</code>: take one copy of x out (there is always one);</li><li><code>? k</code>: print the k-th '
    'smallest number in the bag (copies count separately), or −1 if the bag holds fewer than k.</li></ul>',
    '<p>The first line holds q. Each of the next q lines holds one operation.</p>'
    '<p>1 ≤ q ≤ 2·10<sup>5</sup>; 1 ≤ x ≤ 10<sup>6</sup>; 1 ≤ k ≤ 2·10<sup>5</sup>. There is at least one '
    '<code>?</code>.</p>',
    '<p>One line per <code>?</code>.</p>',
    _kth_small,
    samples=[_ks_text([('+', 5), ('+', 2), ('+', 8), ('+', 2), ('?', 2), ('?', 3), ('-', 2), ('?', 2), ('?', 4)])],
    edge=[_ks_text([('?', 1)]), _ks_text([('+', 10 ** 6), ('+', 1), ('?', 2), ('-', 10 ** 6), ('?', 2)]),
          _ks_text([('+', 7)] * 5 + [('?', 5), ('-', 7), ('?', 5)])],
    rand=lambda: _ks_case(random.randint(1, 25), random.choice([5, 10 ** 6])),
    n_rand=8,
    large=lambda: _ks_case(BIG, 10 ** 6),
    viz='seg-walk')


def _first_ge_step(a, kind, v):
    if kind == '1':
        a[v[0] - 1] = v[1]
        return None
    l, x = v
    for i in range(l - 1, len(a)):
        if a[i] >= x:
            return i + 1
    return -1


def _first_ge_case(n, q, lo, hi):
    qs = [(1, random.randint(1, n), random.randint(lo, hi)) if random.random() < 0.4 else
          (2, random.randint(1, n), random.randint(lo, hi)) for _ in range(q)]
    qs.append((2, 1, lo))
    return nq_text(rvals(n, lo, hi), qs)


add('rq-c-first-ge-from', 'First big value from a position', T_RQ, 'seg-tricks', 1800, ['segment-tree', 'binary-search'],
    '<p>Process q queries:</p>' + SET_Q + '<li><code>2 l x</code>: print the smallest i ≥ l with a<sub>i</sub> ≥ x, or −1 '
    'if there is none.</li></ul>',
    NQ_IN + '<p>1 ≤ n, q ≤ 2·10<sup>5</sup>; |a<sub>i</sub>|, |x| ≤ 10<sup>9</sup>. There is at least one query of type 2.</p>',
    '<p>One line per query of type 2.</p>',
    lambda s: _run(s, {'1': 2, '2': 2}, _first_ge_step),
    samples=[nq_text([2, 5, 1, 4, 9, 3, 8, 6], [(2, 1, 7), (2, 6, 7), (2, 8, 7), (1, 7, 0), (2, 6, 7), (2, 3, 4)])],
    edge=[nq_text([3], [(2, 1, 3), (2, 1, 4)]), nq_text([-10 ** 9] * 4, [(2, 1, -10 ** 9), (2, 2, 10 ** 9)]),
          nq_text(list(range(1, 17)), [(2, 1, 16), (2, 16, 1), (1, 16, 0), (2, 1, 16)])],
    rand=lambda: _first_ge_case(random.randint(1, 25), random.randint(1, 20), 0, 12),
    n_rand=8,
    large=lambda: _first_ge_case(BIG_U, BIG_U, -10 ** 9, 10 ** 9),
    viz='seg-first-ge')
