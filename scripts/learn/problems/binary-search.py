"""Binary search — judged problems."""
import math
import random
from bisect import bisect_left, bisect_right
from lib import *  # noqa: F401,F403

T = 'binary-search'


# ─────────────────────────── input helpers ───────────────────────────

def read_aq(s):
    """n q / a (n values) / q queries."""
    v = ints(s)
    n, q = v[0], v[1]
    return v[2:2 + n], v[2 + n:2 + n + q]


def in_aq(a, qs):
    return f"{len(a)} {len(qs)}\n{fmt(a)}\n{fmt(qs)}\n"


def read_arr(s):
    v = ints(s)
    return v[1:1 + v[0]]


def in_arr(a):
    return f"{len(a)}\n{fmt(a)}\n"


def read_nk(s):
    v = ints(s)
    return v[1], v[2:2 + v[0]]


def in_nk(a, k):
    return f"{len(a)} {k}\n{fmt(a)}\n"


def read_qs(s):
    v = ints(s)
    return v[1:1 + v[0]]


def in_qs(qs):
    return f"{len(qs)}\n" + '\n'.join(map(str, qs)) + '\n'


def rand_arr(n, lo, hi):
    return [random.randint(lo, hi) for _ in range(n)]


def sorted_arr(n, lo, hi):
    return sorted(rand_arr(n, lo, hi))


def distinct_sorted(n, lo, hi):
    return sorted(random.sample(range(lo, hi + 1), n))


def lines(xs):
    return '\n'.join(map(str, xs))


def check(fast, brute, gen, rounds=300):
    for _ in range(rounds):
        s = gen()
        assert fast(s) == brute(s), (s, fast(s), brute(s))


def first_true(lo, hi, ok):
    while lo < hi:
        mid = (lo + hi) // 2
        if ok(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo


def last_true(lo, hi, ok):
    while lo < hi:
        mid = (lo + hi + 1) // 2
        if ok(mid):
            lo = mid
        else:
            hi = mid - 1
    return lo


AQ_SPEC = '<p>The first line contains n and q (1 ≤ n, q ≤ 2·10<sup>5</sup>). The second line contains n integers in {order}. The third line contains q queries x (all values satisfy |x| ≤ 10<sup>9</sup>).</p>'
INC = 'non-decreasing order'
STRICT = 'strictly increasing order'


def gen_aq(nmax, qmax, lo, hi, distinct=False, hit=0.6):
    n = random.randint(1, nmax)
    a = distinct_sorted(min(n, hi - lo + 1), lo, hi) if distinct else sorted_arr(n, lo, hi)
    q = random.randint(1, qmax)
    qs = [random.choice(a) if random.random() < hit else random.randint(lo - 2, hi + 2) for _ in range(q)]
    return in_aq(a, qs)


# ─────────────────────────── Halving ───────────────────────────

def sol_search(s):
    a, qs = read_aq(s)
    out = []
    for x in qs:
        lo, hi, ans = 0, len(a) - 1, -1
        while lo <= hi:
            mid = (lo + hi) // 2
            if a[mid] == x:
                ans = mid
                break
            if a[mid] < x:
                lo = mid + 1
            else:
                hi = mid - 1
        out.append(ans)
    return lines(out)


def brute_search(s):
    a, qs = read_aq(s)
    return lines(a.index(x) if x in a else -1 for x in qs)


check(sol_search, brute_search, lambda: gen_aq(10, 6, -9, 9, distinct=True))
add('bs-c-search', 'Binary search', T, 'halving', 800, ['binary search'],
    '<p>A sorted list of different numbers is given. For each query x, print the index (0-based) of x in the list, or −1 if x is not there.</p><p>With up to 2·10<sup>5</sup> queries, a linear scan per query is too slow.</p>',
    AQ_SPEC.format(order=STRICT), '<p>q lines: the index of each query, or −1.</p>', sol_search,
    [in_aq([2, 5, 8, 12, 16, 23, 38, 56, 72, 91], [23, 2, 91, 7]), in_aq([-5, 0, 5], [0, 6])],
    [in_aq([7], [7, 6, 8]), in_aq([1, 2], [1, 2, 3, 0]), in_aq([-10**9, 10**9], [-10**9, 10**9, 0])],
    lambda: gen_aq(SIZE, SIZE, -10**9, 10**9, distinct=True),
    large=lambda: gen_aq(LARGE, LARGE // 4, -10**9, 10**9, distinct=True), viz='bs-classic')


def worst_guesses(n):
    return n.bit_length()


def sol_worst(s):
    return lines(worst_guesses(n) for n in read_qs(s))


def brute_worst(s):
    def cnt(n):
        # the worst number of guesses on 1..n, by trying the middle each time
        if n == 0:
            return 0
        m = (n + 1) // 2
        return 1 + max(cnt(m - 1), cnt(n - m))
    return lines(cnt(n) for n in read_qs(s))


check(sol_worst, brute_worst, lambda: in_qs([random.randint(1, 300) for _ in range(5)]))
add('bs-c-worst-guesses', 'Guesses in the worst case', T, 'halving', 900, ['binary search', 'math'],
    '<p>A friend picks a whole number from 1 to n and answers each guess with "higher", "lower" or "right". You always guess the middle of the numbers still possible. For each n, print the largest number of guesses this can take, counting the final right guess.</p><p>n can be as large as 10<sup>18</sup>, so do not simulate.</p>',
    '<p>The first line contains t (1 ≤ t ≤ 10<sup>5</sup>). Each of the next t lines contains n (1 ≤ n ≤ 10<sup>18</sup>).</p>',
    '<p>t lines: the worst number of guesses for each n.</p>', sol_worst,
    [in_qs([31, 32, 1, 1000000])],
    [in_qs([1, 2, 3, 4, 7, 8, 15, 16]), in_qs([10**18, 2**59, 2**59 - 1, 2**60 - 1])],
    lambda: in_qs([random.choice([random.randint(1, 1000), random.randint(1, 10**18), 2 ** random.randint(0, 59)]) for _ in range(random.randint(1, 300))]),
    n_rand=5, viz='bs-guess')


def sol_exists(s):
    a, qs = read_aq(s)
    out = []
    for x in qs:
        i = bisect_left(a, x)
        out.append('YES' if i < len(a) and a[i] == x else 'NO')
    return lines(out)


check(sol_exists, lambda s: lines('YES' if x in read_aq(s)[0] else 'NO' for x in read_aq(s)[1]), lambda: gen_aq(10, 6, -5, 5))
add('bs-c-exists', 'Is it in the list?', T, 'halving', 800, ['binary search'],
    '<p>A sorted list (values may repeat) and q queries. For each query x, print YES if x appears in the list and NO otherwise.</p>',
    AQ_SPEC.format(order=INC), '<p>q lines, each YES or NO.</p>', sol_exists,
    [in_aq([1, 3, 3, 5, 8], [3, 4, 8, 0])],
    [in_aq([5], [5, 4]), in_aq([2, 2, 2, 2], [2, 1, 3]), in_aq([-10**9, 10**9], [10**9, -10**9 + 1])],
    lambda: gen_aq(SIZE, SIZE, -50, 50), large=lambda: gen_aq(LARGE, LARGE // 4, -10**9, 10**9), viz='bs-classic')


def sol_insert(s):
    a, qs = read_aq(s)
    return lines(bisect_left(a, x) for x in qs)


check(sol_insert, lambda s: lines(sum(1 for v in read_aq(s)[0] if v < x) for x in read_aq(s)[1]), lambda: gen_aq(10, 6, -9, 9, distinct=True))
add('bs-c-insert-position', 'Search insert position', T, 'halving', 900, ['binary search'],
    '<p>A sorted list of different numbers. For each query x, print the index of x if it is present; otherwise print the index where it would be inserted to keep the list sorted.</p>',
    AQ_SPEC.format(order=STRICT), '<p>q lines: an index from 0 to n for each query.</p>', sol_insert,
    [in_aq([1, 3, 5, 6], [5, 2, 7, 0])],
    [in_aq([4], [3, 4, 5]), in_aq([-3, 3], [-3, 0, 3, 9])],
    lambda: gen_aq(SIZE, SIZE, -10**9, 10**9, distinct=True, hit=0.3),
    large=lambda: gen_aq(LARGE, LARGE // 4, -10**9, 10**9, distinct=True, hit=0.3), viz='bs-lower')


def sol_closest(s):
    a, qs = read_aq(s)
    out = []
    for x in qs:
        i = bisect_left(a, x)
        best = None
        for j in (i - 1, i):
            if 0 <= j < len(a) and (best is None or abs(a[j] - x) < abs(best - x)):
                best = a[j]
        out.append(best)
    return lines(out)


def brute_closest(s):
    a, qs = read_aq(s)
    return lines(min(a, key=lambda v: (abs(v - x), v)) for x in qs)


check(sol_closest, brute_closest, lambda: gen_aq(10, 6, -9, 9, hit=0.2))
add('bs-c-closest', 'Closest value', T, 'halving', 1100, ['binary search'],
    '<p>A sorted list and q queries. For each query x, print the value in the list closest to x. If two values are equally close, print the smaller one.</p>',
    AQ_SPEC.format(order=INC), '<p>q lines: the closest value for each query.</p>', sol_closest,
    [in_aq([1, 4, 4, 9, 15], [5, 7, 20, -3])],
    [in_aq([10], [-10**9, 10**9]), in_aq([1, 3], [2]), in_aq([-10**9, 10**9], [0, 1, -1])],
    lambda: gen_aq(SIZE, SIZE, -10**9, 10**9, hit=0.1), large=lambda: gen_aq(LARGE, LARGE // 4, -10**9, 10**9, hit=0.1),
    viz='bs-classic')


def mids_of(a, x):
    lo, hi, out = 0, len(a) - 1, []
    while lo <= hi:
        mid = (lo + hi) // 2
        out.append(mid)
        if a[mid] == x:
            break
        if a[mid] < x:
            lo = mid + 1
        else:
            hi = mid - 1
    return out


def sol_steps(s):
    a, qs = read_aq(s)
    return lines(fmt(mids_of(a, x)) for x in qs)


def brute_steps(s):
    a, qs = read_aq(s)
    out = []
    for x in qs:
        rng, seq = list(range(len(a))), []
        while rng:
            mid = rng[(len(rng) - 1) // 2]
            seq.append(mid)
            if a[mid] == x:
                break
            rng = [i for i in rng if (i > mid if a[mid] < x else i < mid)]
        out.append(fmt(seq))
    return lines(out)


check(sol_steps, brute_steps, lambda: gen_aq(12, 5, -9, 9, distinct=True))
add('bs-c-search-steps', 'Trace a binary search', T, 'halving', 1000, ['binary search', 'simulation'],
    '<p>Run the standard binary search on a sorted list of different numbers: lo = 0, hi = n − 1; while lo ≤ hi, mid = ⌊(lo + hi) / 2⌋; stop if a[mid] = x, else move lo to mid + 1 or hi to mid − 1.</p><p>For each query, print every mid the search looks at, in order.</p>',
    '<p>The first line contains n and q (1 ≤ n ≤ 2·10<sup>5</sup>, 1 ≤ q ≤ 10<sup>4</sup>). The second line contains n integers in strictly increasing order. The third line contains q queries (|values| ≤ 10<sup>9</sup>).</p>',
    '<p>q lines: the indices of mid, in order, separated by spaces.</p>', sol_steps,
    [in_aq([2, 5, 8, 12, 16, 23, 38, 56, 72, 91], [23, 3])],
    [in_aq([5], [5, 4]), in_aq([1, 2], [2, 0, 3]), in_aq(list(range(1, 17)), [16, 1, 8])],
    lambda: gen_aq(SIZE, 400, -10**9, 10**9, distinct=True, hit=0.5), viz='bs-classic')


# ─────────────────────────── Bounds ───────────────────────────

def sol_first_last(s):
    a, qs = read_aq(s)
    out = []
    for x in qs:
        L, R = bisect_left(a, x), bisect_right(a, x)
        out.append(f"{L} {R - 1}" if L < R else "-1 -1")
    return lines(out)


def brute_first_last(s):
    a, qs = read_aq(s)
    out = []
    for x in qs:
        idx = [i for i, v in enumerate(a) if v == x]
        out.append(f"{idx[0]} {idx[-1]}" if idx else "-1 -1")
    return lines(out)


check(sol_first_last, brute_first_last, lambda: gen_aq(12, 6, -4, 4))
add('bs-c-first-last', 'First and last position', T, 'bounds', 1000, ['binary search'],
    '<p>A sorted list (values may repeat). For each query x, print the first and the last index where x appears, or −1 −1 if it does not appear.</p>',
    AQ_SPEC.format(order=INC), '<p>q lines, each with two integers.</p>', sol_first_last,
    [in_aq([5, 7, 7, 8, 8, 10], [8, 6, 5])],
    [in_aq([1], [1, 0]), in_aq([3, 3, 3], [3]), in_aq([1, 2, 3], [0, 4])],
    lambda: gen_aq(SIZE, SIZE, -30, 30), large=lambda: gen_aq(LARGE, LARGE // 4, -1000, 1000), viz='bs-count')


def sol_count(s):
    a, qs = read_aq(s)
    return lines(bisect_right(a, x) - bisect_left(a, x) for x in qs)


check(sol_count, lambda s: lines(read_aq(s)[0].count(x) for x in read_aq(s)[1]), lambda: gen_aq(12, 6, -4, 4))
add('bs-c-count', 'Count occurrences', T, 'bounds', 900, ['binary search'],
    '<p>A sorted list (values may repeat). For each query x, print how many times x appears.</p>',
    AQ_SPEC.format(order=INC), '<p>q lines: the count for each query.</p>', sol_count,
    [in_aq([2, 4, 4, 4, 4, 7, 9, 9, 11], [4, 9, 5])],
    [in_aq([1], [1, 2]), in_aq([0] * 10, [0, 1])],
    lambda: gen_aq(SIZE, SIZE, -20, 20), large=lambda: gen_aq(LARGE, LARGE // 4, -100, 100), viz='bs-count')


def read_ranges(s):
    v = ints(s)
    n, q = v[0], v[1]
    a = v[2:2 + n]
    qs = [(v[2 + n + 2 * i], v[3 + n + 2 * i]) for i in range(q)]
    return a, qs


def in_ranges(a, qs):
    return f"{len(a)} {len(qs)}\n{fmt(a)}\n" + '\n'.join(f"{l} {r}" for l, r in qs) + '\n'


def gen_ranges(nmax, qmax, lo, hi):
    a = rand_arr(random.randint(1, nmax), lo, hi)
    qs = []
    for _ in range(random.randint(1, qmax)):
        l, r = sorted((random.randint(lo - 2, hi + 2), random.randint(lo - 2, hi + 2)))
        qs.append((l, r))
    return in_ranges(a, qs)


def sol_range_count(s):
    a, qs = read_ranges(s)
    a = sorted(a)
    return lines(bisect_right(a, r) - bisect_left(a, l) for l, r in qs)


check(sol_range_count, lambda s: lines(sum(1 for v in read_ranges(s)[0] if l <= v <= r) for l, r in read_ranges(s)[1]), lambda: gen_ranges(10, 5, -9, 9))
add('bs-c-range-count', 'Values in a range', T, 'bounds', 1100, ['binary search', 'sorting'],
    '<p>An unsorted list of n numbers and q questions. Each question gives l and r: how many numbers in the list satisfy l ≤ value ≤ r?</p><p>Sort once, then answer each question with two binary searches.</p>',
    '<p>The first line contains n and q (1 ≤ n, q ≤ 2·10<sup>5</sup>). The second line contains n integers. Each of the next q lines contains l and r (l ≤ r). All values satisfy |x| ≤ 10<sup>9</sup>.</p>',
    '<p>q lines: the answer to each question.</p>', sol_range_count,
    [in_ranges([10, 1, 10, 3, 4], [(1, 10), (2, 9), (3, 4), (11, 20)])],
    [in_ranges([5], [(5, 5), (6, 7)]), in_ranges([-10**9, 10**9], [(-10**9, 10**9)])],
    lambda: gen_ranges(SIZE, SIZE, -10**9, 10**9), large=lambda: gen_ranges(LARGE, LARGE // 4, -10**9, 10**9), viz='bs-count')


def sol_floor_ceil(s):
    a, qs = read_aq(s)
    out = []
    for x in qs:
        r = bisect_right(a, x)
        L = bisect_left(a, x)
        f = str(a[r - 1]) if r > 0 else 'none'
        c = str(a[L]) if L < len(a) else 'none'
        out.append(f"{f} {c}")
    return lines(out)


def brute_floor_ceil(s):
    a, qs = read_aq(s)
    out = []
    for x in qs:
        lo = [v for v in a if v <= x]
        hi = [v for v in a if v >= x]
        out.append(f"{max(lo) if lo else 'none'} {min(hi) if hi else 'none'}")
    return lines(out)


check(sol_floor_ceil, brute_floor_ceil, lambda: gen_aq(10, 6, -9, 9, hit=0.3))
add('bs-c-floor-ceil', 'Floor and ceiling', T, 'bounds', 1000, ['binary search'],
    '<p>A sorted list and q queries. For each query x, print its floor (the largest value ≤ x) and its ceiling (the smallest value ≥ x). Print <code>none</code> when such a value does not exist.</p>',
    AQ_SPEC.format(order=INC), '<p>q lines, each with the floor and the ceiling.</p>', sol_floor_ceil,
    [in_aq([1, 2, 8, 10, 10, 12, 19], [5, 10, 0, 20])],
    [in_aq([3], [3, 2, 4]), in_aq([-10**9, 10**9], [0, -10**9, 10**9])],
    lambda: gen_aq(SIZE, SIZE, -10**9, 10**9, hit=0.2), large=lambda: gen_aq(LARGE, LARGE // 4, -10**9, 10**9, hit=0.2), viz='bs-lower')


def sol_pairs_le(s):
    k, a = read_nk(s)
    a = sorted(a)
    total = 0
    for i, x in enumerate(a):
        j = bisect_right(a, k - x, i + 1)
        total += j - (i + 1)
    return str(total)


def brute_pairs_le(s):
    k, a = read_nk(s)
    return str(sum(1 for i in range(len(a)) for j in range(i + 1, len(a)) if a[i] + a[j] <= k))


def gen_nk(nmax, lo, hi, klo, khi, nmin=1):
    return in_nk(rand_arr(random.randint(nmin, nmax), lo, hi), random.randint(klo, khi))


check(sol_pairs_le, brute_pairs_le, lambda: gen_nk(10, -9, 9, -20, 20))
add('bs-c-pairs-sum-le', 'Pairs with a small sum', T, 'bounds', 1300, ['binary search', 'sorting'],
    '<p>Count the pairs of positions i &lt; j with a<sub>i</sub> + a<sub>j</sub> ≤ k.</p><p>After sorting, for each value x the partners are the values ≤ k − x that come after it: one upper bound each.</p>',
    '<p>The first line contains n and k (1 ≤ n ≤ 2·10<sup>5</sup>, |k| ≤ 2·10<sup>9</sup>). The second line contains n integers (|a<sub>i</sub>| ≤ 10<sup>9</sup>).</p>',
    '<p>One integer: the number of pairs (it may need 64 bits).</p>', sol_pairs_le,
    [in_nk([3, 1, 4, 1, 5], 5), in_nk([7], 100)],
    [in_nk([1, 1, 1, 1], 2), in_nk([5, 5], 9), in_nk([-10**9, 10**9, 0], 0)],
    lambda: gen_nk(SIZE, -10**9, 10**9, -10**9, 10**9), large=lambda: gen_nk(LARGE, -10**9, 10**9, -10**9, 10**9, LARGE),
    viz='bs-upper')


def read_two(s):
    v = ints(s)
    n = v[0]
    a = v[1:1 + n]
    m = v[1 + n]
    return a, v[2 + n:2 + n + m]


def in_two(a, b):
    return f"{len(a)}\n{fmt(a)}\n{len(b)}\n{fmt(b)}\n"


def gen_two(nmax, lo, hi, sort=False):
    a = rand_arr(random.randint(1, nmax), lo, hi)
    b = rand_arr(random.randint(1, nmax), lo, hi)
    if sort:
        a.sort()
        b.sort()
    return in_two(a, b)


def sol_shorter(s):
    a, b = read_two(s)
    a = sorted(a)
    return fmt(bisect_left(a, x) for x in b)


check(sol_shorter, lambda s: fmt(sum(1 for v in read_two(s)[0] if v < x) for x in read_two(s)[1]), lambda: gen_two(10, 1, 9))
add('bs-c-shorter-count', 'How many are shorter?', T, 'bounds', 1100, ['binary search', 'sorting'],
    '<p>Class A has n students and class B has m. For every student of class B, in order, print how many students of class A are strictly shorter.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 2·10<sup>5</sup>) and the second line the n heights of class A. The third line contains m (1 ≤ m ≤ 2·10<sup>5</sup>) and the fourth line the m heights of class B. Heights are between 1 and 10<sup>9</sup>.</p>',
    '<p>m integers separated by spaces.</p>', sol_shorter,
    [in_two([150, 160, 160, 172], [160, 140, 180])],
    [in_two([5], [5, 6, 4]), in_two([1, 1, 1], [1, 2])],
    lambda: gen_two(SIZE, 1, 10**9), large=lambda: gen_two(LARGE, 1, 10**9), viz='bs-lower')


# ─────────────────────────── Invariant ───────────────────────────

def triangle_min(s):
    return first_true(0, 2 * 10**9, lambda n: n * (n + 1) // 2 >= s)


def sol_triangle(s):
    return lines(triangle_min(x) for x in read_qs(s))


def brute_triangle(s):
    out = []
    for x in read_qs(s):
        n = 0
        while n * (n + 1) // 2 < x:
            n += 1
        out.append(n)
    return lines(out)


check(sol_triangle, brute_triangle, lambda: in_qs([random.randint(1, 5000) for _ in range(5)]))
add('bs-c-triangle', 'Enough steps', T, 'invariant', 1100, ['binary search', 'math'],
    '<p>On day 1 you climb 1 step, on day 2 two steps, on day d you climb d steps. For each s, print the first day at the end of which you have climbed at least s steps in total.</p><p>The total after n days, n(n + 1)/2, only grows, so the answer is the first n where "total ≥ s" becomes true.</p>',
    '<p>The first line contains t (1 ≤ t ≤ 10<sup>5</sup>). Each of the next t lines contains s (1 ≤ s ≤ 10<sup>18</sup>).</p>',
    '<p>t lines: the day for each s.</p>', sol_triangle,
    [in_qs([1, 2, 6, 7, 1000000000000000000])],
    [in_qs([3, 4, 10, 11]), in_qs([10**18 - 1, 999999999500000000, 999999999500000001])],
    lambda: in_qs([random.choice([random.randint(1, 10**6), random.randint(1, 10**18)]) for _ in range(random.randint(1, 300))]),
    n_rand=5, viz='bs-first-bad')


def icbrt(x):
    return last_true(0, 10**6, lambda r: r * r * r <= x)


def sol_cbrt_int(s):
    return lines(icbrt(x) for x in read_qs(s))


check(sol_cbrt_int, lambda s: lines(max(r for r in range(0, 30) if r ** 3 <= x) for x in read_qs(s)), lambda: in_qs([random.randint(0, 20000) for _ in range(5)]))
add('bs-c-cube-root-int', 'Integer cube root', T, 'invariant', 1100, ['binary search', 'math'],
    '<p>For each x, print the largest whole number r with r³ ≤ x.</p><p>Floating-point cube roots can be off by one near perfect cubes, so search the integer answer directly.</p>',
    '<p>The first line contains t (1 ≤ t ≤ 10<sup>5</sup>). Each of the next t lines contains x (0 ≤ x ≤ 10<sup>18</sup>).</p>',
    '<p>t lines: ⌊∛x⌋ for each x.</p>', sol_cbrt_int,
    [in_qs([27, 26, 0, 1000000000000000000])],
    [in_qs([1, 7, 8, 9, 63, 64, 65]), in_qs([999999999999999999, 999998999999999999, 999999000000000000 - 1])],
    lambda: in_qs([random.choice([random.randint(0, 10**6), random.randint(0, 10**18), random.randint(1, 10**6) ** 3 + random.randint(-1, 1)]) for _ in range(random.randint(1, 300))]),
    n_rand=5, viz='bs-sqrt')


def zeros(n):
    z = 0
    while n:
        n //= 5
        z += n
    return z


def sol_zeros(s):
    return lines(first_true(0, 5 * 10**12 + 5, lambda n: zeros(n) >= k) for k in read_qs(s))


def brute_zeros(s):
    out = []
    for k in read_qs(s):
        n = 0
        while zeros(n) < k:
            n += 1
        out.append(n)
    return lines(out)


check(sol_zeros, brute_zeros, lambda: in_qs([random.randint(1, 300) for _ in range(5)]))
add('bs-c-factorial-zeros', 'Trailing zeros of n!', T, 'invariant', 1400, ['binary search', 'math'],
    '<p>For each k, print the smallest n such that n! ends with at least k zeros.</p><p>The number of trailing zeros of n! is ⌊n/5⌋ + ⌊n/25⌋ + ⌊n/125⌋ + …, and it never decreases as n grows.</p>',
    '<p>The first line contains t (1 ≤ t ≤ 10<sup>4</sup>). Each of the next t lines contains k (1 ≤ k ≤ 10<sup>12</sup>).</p>',
    '<p>t lines: the smallest n for each k.</p>', sol_zeros,
    [in_qs([1, 5, 6, 100])],
    [in_qs([2, 4, 7, 24, 25, 30]), in_qs([10**12, 999999999999])],
    lambda: in_qs([random.choice([random.randint(1, 1000), random.randint(1, 10**12)]) for _ in range(random.randint(1, 200))]),
    n_rand=5, viz='bs-first-bad')


def sol_kth_missing(s):
    k, a = read_nk(s)
    # missing numbers before index i: a[i] - (i + 1); find the first i where it reaches k
    i = first_true(0, len(a), lambda i: a[i] - (i + 1) >= k if i < len(a) else True)
    return str(i + k)


def brute_kth_missing(s):
    k, a = read_nk(s)
    have, x, c = set(a), 0, 0
    while c < k:
        x += 1
        if x not in have:
            c += 1
    return str(x)


check(sol_kth_missing, brute_kth_missing, lambda: in_nk(distinct_sorted(random.randint(1, 10), 1, 20), random.randint(1, 15)))
add('bs-c-kth-missing', 'The k-th missing number', T, 'invariant', 1300, ['binary search'],
    '<p>A strictly increasing list of positive integers is given. Counting 1, 2, 3, … and skipping the numbers in the list, print the k-th number that is missing.</p><p>Before index i, exactly a<sub>i</sub> − (i + 1) numbers are missing, and this count never decreases.</p>',
    '<p>The first line contains n and k (1 ≤ n ≤ 2·10<sup>5</sup>, 1 ≤ k ≤ 10<sup>9</sup>). The second line contains n integers in strictly increasing order (1 ≤ a<sub>i</sub> ≤ 2·10<sup>9</sup>).</p>',
    '<p>One integer: the k-th missing number.</p>', sol_kth_missing,
    [in_nk([2, 3, 4, 7, 11], 5), in_nk([1, 2, 3, 4], 2)],
    [in_nk([1], 1), in_nk([5], 4), in_nk([5], 5), in_nk([2 * 10**9], 10**9)],
    lambda: in_nk(distinct_sorted(random.randint(1, SIZE), 1, 10**6), random.randint(1, 10**6)),
    large=lambda: in_nk(distinct_sorted(LARGE, 1, 2 * 10**9), random.randint(1, 10**9)), viz='bs-first-bad')


def read_abk(s):
    v = ints(s)
    return v[0], v[1], v[2]


def sol_magic(s):
    a, b, k = read_abk(s)
    l = a * b // math.gcd(a, b)
    return str(first_true(1, k * min(a, b), lambda x: x // a + x // b - x // l >= k))


def brute_magic(s):
    a, b, k = read_abk(s)
    x, c = 0, 0
    while c < k:
        x += 1
        if x % a == 0 or x % b == 0:
            c += 1
    return str(x)


check(sol_magic, brute_magic, lambda: f"{random.randint(1, 12)} {random.randint(1, 12)} {random.randint(1, 60)}\n")
add('bs-c-multiples', 'The k-th multiple of a or b', T, 'invariant', 1500, ['binary search', 'math'],
    '<p>List every positive integer divisible by a or by b (or both), in increasing order. Print the k-th number in this list.</p><p>How many such numbers are ≤ x? By inclusion and exclusion, ⌊x/a⌋ + ⌊x/b⌋ − ⌊x/lcm(a, b)⌋. Search the first x where this reaches k.</p>',
    '<p>One line with a, b and k (1 ≤ a, b ≤ 4·10<sup>4</sup>, 1 ≤ k ≤ 10<sup>9</sup>).</p>',
    '<p>One integer: the k-th number.</p>', sol_magic,
    ["2 3 4\n", "4 6 5\n"],
    ["1 1 1\n", "7 7 10\n", "40000 39999 1000000000\n", "3 5 1000000000\n", "1 40000 1000000000\n"],
    lambda: f"{random.randint(1, 40000)} {random.randint(1, 40000)} {random.randint(1, 10**9)}\n",
    n_rand=8, viz='bs-first-bad')


# ─────────────────────────── Rotated arrays and peaks ───────────────────────────

def gen_rotated(nmax, lo, hi):
    n = random.randint(1, nmax)
    a = distinct_sorted(n, lo, hi)
    k = random.randint(0, n - 1)
    return a[k:] + a[:k]


def sol_rot_min(s):
    a = read_arr(s)
    lo, hi = 0, len(a) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] > a[hi]:
            lo = mid + 1
        else:
            hi = mid
    return str(a[lo])


check(sol_rot_min, lambda s: str(min(read_arr(s))), lambda: in_arr(gen_rotated(10, -9, 9)))
add('bs-c-rotated-min', 'Minimum of a rotated array', T, 'rotated', 1000, ['binary search'],
    '<p>A list of different numbers was sorted in increasing order and then rotated: some prefix was moved to the end. Print the smallest value. Aim for O(log n).</p>',
    '<p>The first line contains n (1 ≤ n ≤ 2·10<sup>5</sup>). The second line contains the rotated list (|a<sub>i</sub>| ≤ 10<sup>9</sup>, all different).</p>',
    '<p>One integer: the minimum.</p>', sol_rot_min,
    [in_arr([15, 18, 22, 27, 31, 3, 6, 9, 12]), in_arr([1, 2, 3])],
    [in_arr([7]), in_arr([2, 1]), in_arr([1, 2]), in_arr([5, 6, 7, 1]), in_arr([9, 1, 2, 3, 4])],
    lambda: in_arr(gen_rotated(SIZE, -10**9, 10**9)), large=lambda: in_arr(gen_rotated(LARGE, -10**9, 10**9)),
    viz='bs-rotated-min')


def sol_rot_count(s):
    a = read_arr(s)
    lo, hi = 0, len(a) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] > a[hi]:
            lo = mid + 1
        else:
            hi = mid
    return str(lo)


check(sol_rot_count, lambda s: str(read_arr(s).index(min(read_arr(s)))), lambda: in_arr(gen_rotated(10, -9, 9)))
add('bs-c-rotation-count', 'How far was it rotated?', T, 'rotated', 1000, ['binary search'],
    '<p>A sorted list of different numbers was rotated right by k positions, 0 ≤ k &lt; n: the last k values moved to the front. Print k.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 2·10<sup>5</sup>). The second line contains the rotated list (|a<sub>i</sub>| ≤ 10<sup>9</sup>, all different).</p>',
    '<p>One integer: k.</p>', sol_rot_count,
    [in_arr([15, 18, 2, 3, 6, 12]), in_arr([7, 9, 11, 12, 5])],
    [in_arr([4]), in_arr([1, 2, 3, 4]), in_arr([2, 3, 4, 1]), in_arr([4, 1, 2, 3])],
    lambda: in_arr(gen_rotated(SIZE, -10**9, 10**9)), large=lambda: in_arr(gen_rotated(LARGE, -10**9, 10**9)),
    viz='bs-rotated-min')


def rot_search(a, x):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == x:
            return mid
        if a[lo] <= a[mid]:
            if a[lo] <= x < a[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:
            if a[mid] < x <= a[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return -1


def gen_rot_q(nmax, qmax, lo, hi):
    a = gen_rotated(nmax, lo, hi)
    qs = [random.choice(a) if random.random() < 0.6 else random.randint(lo - 2, hi + 2) for _ in range(random.randint(1, qmax))]
    return in_aq(a, qs)


def sol_rot_search(s):
    a, qs = read_aq(s)
    return lines(rot_search(a, x) for x in qs)


check(sol_rot_search, brute_search, lambda: gen_rot_q(10, 6, -9, 9))
add('bs-c-rotated-search', 'Search a rotated array', T, 'rotated', 1200, ['binary search'],
    '<p>A sorted list of different numbers was rotated. For each query x, print its index, or −1 if it is not there. Each query must take O(log n).</p>',
    '<p>The first line contains n and q (1 ≤ n, q ≤ 2·10<sup>5</sup>). The second line contains the rotated list (all different). The third line contains q queries. All values satisfy |x| ≤ 10<sup>9</sup>.</p>',
    '<p>q lines: an index or −1.</p>', sol_rot_search,
    [in_aq([4, 5, 6, 7, 0, 1, 2], [0, 3, 4, 2])],
    [in_aq([1], [1, 0]), in_aq([3, 1], [1, 3, 2]), in_aq([1, 3], [3, 1]), in_aq([5, 1, 3], [5, 3, 1, 4])],
    lambda: gen_rot_q(SIZE, SIZE, -10**9, 10**9), large=lambda: gen_rot_q(LARGE, LARGE // 4, -10**9, 10**9),
    viz='bs-rotated-search')


def gen_rot_dups(nmax, lo, hi):
    n = random.randint(1, nmax)
    a = sorted_arr(n, lo, hi)
    k = random.randint(0, n - 1)
    return a[k:] + a[:k]


def sol_rot_dups(s):
    a = read_arr(s)
    lo, hi = 0, len(a) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] > a[hi]:
            lo = mid + 1
        elif a[mid] < a[hi]:
            hi = mid
        else:
            hi -= 1
    return str(a[lo])


check(sol_rot_dups, lambda s: str(min(read_arr(s))), lambda: in_arr(gen_rot_dups(10, 0, 3)))
add('bs-c-rotated-dups-min', 'Rotated minimum with repeats', T, 'rotated', 1300, ['binary search'],
    '<p>A list sorted in non-decreasing order (values may repeat) was rotated. Print its smallest value.</p><p>When a[mid] equals a[hi], neither half can be ruled out; dropping hi alone is safe.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 2·10<sup>5</sup>). The second line contains the rotated list (|a<sub>i</sub>| ≤ 10<sup>9</sup>).</p>',
    '<p>One integer: the minimum.</p>', sol_rot_dups,
    [in_arr([2, 2, 2, 0, 1]), in_arr([1, 3, 5])],
    [in_arr([3, 1, 3, 3, 3]), in_arr([3, 3, 3, 1, 3]), in_arr([1, 1, 1]), in_arr([10, 1, 10, 10, 10])],
    lambda: in_arr(gen_rot_dups(SIZE, -5, 5)), large=lambda: in_arr(gen_rot_dups(LARGE, -10**9, 10**9)),
    viz='bs-rotated-min')


def gen_mountain(nmax, lo, hi):
    n = random.randint(3, nmax)
    vals = sorted(random.sample(range(lo, hi + 1), n))
    top, rest = vals[-1], vals[:-1]
    random.shuffle(rest)
    p = random.randint(1, n - 2)
    return sorted(rest[:p]) + [top] + sorted(rest[p:], reverse=True)


def sol_mountain(s):
    a = read_arr(s)
    lo, hi = 0, len(a) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] < a[mid + 1]:
            lo = mid + 1
        else:
            hi = mid
    return str(lo)


check(sol_mountain, lambda s: str(read_arr(s).index(max(read_arr(s)))), lambda: in_arr(gen_mountain(10, -20, 20)))
add('bs-c-mountain-peak', 'Peak of a mountain', T, 'rotated', 1000, ['binary search'],
    '<p>A mountain list rises strictly to one highest value and then falls strictly. Print the index of the highest value in O(log n).</p>',
    '<p>The first line contains n (3 ≤ n ≤ 2·10<sup>5</sup>). The second line contains the list; there is an index p (0 &lt; p &lt; n − 1) with a<sub>0</sub> &lt; … &lt; a<sub>p</sub> &gt; … &gt; a<sub>n−1</sub>. |a<sub>i</sub>| ≤ 10<sup>9</sup>.</p>',
    '<p>One integer: p.</p>', sol_mountain,
    [in_arr([1, 3, 8, 12, 4, 2]), in_arr([0, 10, 5, 2])],
    [in_arr([1, 2, 1]), in_arr([1, 2, 3, 4, 5, 0]), in_arr([0, 9, 8, 7, 6, 5])],
    lambda: in_arr(gen_mountain(SIZE, -10**9, 10**9)), large=lambda: in_arr(gen_mountain(LARGE, -10**9, 10**9)),
    viz='bs-peak')


def bitonic_find(a, x):
    lo, hi = 0, len(a) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] < a[mid + 1]:
            lo = mid + 1
        else:
            hi = mid
    p = lo
    i = bisect_left(a, x, 0, p + 1)
    if i <= p and a[i] == x:
        return i
    lo, hi = p + 1, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == x:
            return mid
        if a[mid] > x:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1


def gen_bitonic_q(nmax, qmax, lo, hi):
    a = gen_mountain(nmax, lo, hi)
    qs = [random.choice(a) if random.random() < 0.6 else random.randint(lo - 2, hi + 2) for _ in range(random.randint(1, qmax))]
    return in_aq(a, qs)


def sol_bitonic(s):
    a, qs = read_aq(s)
    return lines(bitonic_find(a, x) for x in qs)


check(sol_bitonic, brute_search, lambda: gen_bitonic_q(10, 6, -9, 9))
add('bs-c-bitonic-search', 'Search a mountain', T, 'rotated', 1400, ['binary search'],
    '<p>A mountain list of different values rises strictly, then falls strictly. For each query x, print its index, or −1. Find the peak first, then binary search each side; the falling side is sorted the other way round.</p>',
    '<p>The first line contains n and q (3 ≤ n ≤ 2·10<sup>5</sup>, 1 ≤ q ≤ 2·10<sup>5</sup>). The second line contains the mountain (all different, the peak not at either end). The third line contains q queries. All values satisfy |x| ≤ 10<sup>9</sup>.</p>',
    '<p>q lines: an index or −1.</p>', sol_bitonic,
    [in_aq([1, 3, 8, 12, 4, 2], [4, 12, 1, 5])],
    [in_aq([1, 3, 2], [1, 2, 3, 0]), in_aq([-5, 10, 9, -6], [-6, -5, 9, 10])],
    lambda: gen_bitonic_q(SIZE, SIZE, -10**9, 10**9), large=lambda: gen_bitonic_q(LARGE, LARGE // 4, -10**9, 10**9),
    viz='bs-peak')


# ─────────────────────────── Search on the answer ───────────────────────────

def days_needed(w, cap):
    d, load = 1, 0
    for x in w:
        if load + x > cap:
            d += 1
            load = 0
        load += x
    return d


def sol_ship(s):
    D, w = read_nk(s)
    return str(first_true(max(w), sum(w), lambda c: days_needed(w, c) <= D))


def brute_ship(s):
    D, w = read_nk(s)
    c = max(w)
    while days_needed(w, c) > D:
        c += 1
    return str(c)


def gen_ship(nmax, hi):
    w = rand_arr(random.randint(1, nmax), 1, hi)
    return in_nk(w, random.randint(1, len(w)))


check(sol_ship, brute_ship, lambda: gen_ship(10, 9))
add('bs-c-ship', 'Ship within D days', T, 'answer', 1300, ['binary search', 'greedy'],
    '<p>Packages with weights w<sub>1</sub> … w<sub>n</sub> must be shipped in this order within D days. Each day the truck takes the next packages as long as their total stays within its capacity. Print the smallest capacity that ships everything in at most D days.</p>',
    '<p>The first line contains n and D (1 ≤ D ≤ n ≤ 2·10<sup>5</sup>). The second line contains n weights (1 ≤ w<sub>i</sub> ≤ 10<sup>9</sup>).</p>',
    '<p>One integer: the smallest capacity.</p>', sol_ship,
    [in_nk([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5), in_nk([3, 2, 2, 4, 1, 4, 6, 2], 3)],
    [in_nk([7], 1), in_nk([1, 1, 1, 1], 4), in_nk([1, 1, 1, 1], 1), in_nk([10**9] * 5, 2)],
    lambda: gen_ship(SIZE, 10**9), large=lambda: in_nk(rand_arr(LARGE, 1, 10**9), random.randint(1, LARGE)), viz='bs-ship')


def hours(p, k):
    return sum((x + k - 1) // k for x in p)


def sol_koko(s):
    h, p = read_nk(s)
    return str(first_true(1, max(p), lambda k: hours(p, k) <= h))


def brute_koko(s):
    h, p = read_nk(s)
    k = 1
    while hours(p, k) > h:
        k += 1
    return str(k)


def gen_koko(nmax, hi):
    p = rand_arr(random.randint(1, nmax), 1, hi)
    return in_nk(p, random.randint(len(p), len(p) * 3))


check(sol_koko, brute_koko, lambda: gen_koko(8, 30))
add('bs-c-koko', 'Eating speed', T, 'answer', 1300, ['binary search'],
    '<p>There are n piles of bananas and h hours. Each hour you pick one pile and eat up to k bananas from it (if the pile has fewer, you finish it and wait for the hour to end). Print the smallest whole speed k that finishes every pile within h hours.</p>',
    '<p>The first line contains n and h (1 ≤ n ≤ h ≤ 10<sup>9</sup>, n ≤ 2·10<sup>5</sup>). The second line contains the n pile sizes (1 ≤ p<sub>i</sub> ≤ 10<sup>9</sup>).</p>',
    '<p>One integer: the smallest k.</p>', sol_koko,
    [in_nk([3, 6, 7, 11], 8), in_nk([30, 11, 23, 4, 20], 5)],
    [in_nk([1], 1), in_nk([10**9], 1), in_nk([10**9], 10**9), in_nk([5, 5, 5], 7)],
    lambda: gen_koko(SIZE, 10**9), large=lambda: in_nk(rand_arr(LARGE, 1, 10**9), random.randint(LARGE, 10**9)), viz='bs-ship')


def parts_needed(a, limit):
    parts, cur = 1, 0
    for x in a:
        if cur + x > limit:
            parts += 1
            cur = 0
        cur += x
    return parts


def sol_split(s):
    k, a = read_nk(s)
    return str(first_true(max(a), sum(a), lambda lim: parts_needed(a, lim) <= k))


def brute_split(s):
    k, a = read_nk(s)
    n = len(a)
    from functools import lru_cache

    @lru_cache(None)
    def f(i, k):
        if i == n:
            return 0 if k >= 0 else 10**18
        if k == 0:
            return 10**18
        best, cur = 10**18, 0
        for j in range(i, n):
            cur += a[j]
            best = min(best, max(cur, f(j + 1, k - 1)))
        return best
    return str(min(f(0, kk) for kk in range(1, k + 1)))


def gen_split(nmax, hi):
    a = rand_arr(random.randint(1, nmax), 0, hi)
    if max(a) == 0:
        a[0] = 1
    return in_nk(a, random.randint(1, len(a)))


check(sol_split, brute_split, lambda: gen_split(8, 9), rounds=200)
add('bs-c-split-array', 'Split into k parts', T, 'answer', 1500, ['binary search', 'greedy'],
    '<p>Split the list into at most k non-empty contiguous parts so that the largest part sum is as small as possible. Print that smallest possible largest sum.</p><p>This is the same problem as giving books to k students or boards to k painters.</p>',
    '<p>The first line contains n and k (1 ≤ k ≤ n ≤ 2·10<sup>5</sup>). The second line contains n integers (0 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>, not all zero).</p>',
    '<p>One integer: the smallest largest part sum.</p>', sol_split,
    [in_nk([7, 2, 5, 10, 8], 2), in_nk([1, 2, 3, 4, 5], 2)],
    [in_nk([5], 1), in_nk([1, 4, 4], 3), in_nk([0, 0, 3, 0], 2), in_nk([10**9] * 4, 1)],
    lambda: gen_split(SIZE, 10**9), large=lambda: in_nk(rand_arr(LARGE, 1, 10**9), random.randint(1, LARGE)), viz='bs-ship')


def cows_fit(p, gap):
    cnt, last = 1, p[0]
    for x in p[1:]:
        if x - last >= gap:
            cnt += 1
            last = x
    return cnt


def sol_cows(s):
    k, p = read_nk(s)
    p = sorted(p)
    return str(last_true(1, p[-1] - p[0], lambda g: cows_fit(p, g) >= k))


def brute_cows(s):
    from itertools import combinations
    k, p = read_nk(s)
    p = sorted(p)
    return str(max(min(c[i + 1] - c[i] for i in range(k - 1)) for c in combinations(p, k)))


def gen_cows(nmax, hi):
    p = random.sample(range(0, hi + 1), random.randint(2, nmax))
    return in_nk(p, random.randint(2, len(p)))


check(sol_cows, brute_cows, lambda: gen_cows(8, 30), rounds=200)
add('bs-c-aggressive-cows', 'Aggressive cows', T, 'answer', 1500, ['binary search', 'greedy', 'sorting'],
    '<p>A barn has n stalls at different positions on a line. Put k cows into k different stalls so that the smallest distance between any two cows is as large as possible. Print that distance.</p>',
    '<p>The first line contains n and k (2 ≤ k ≤ n ≤ 2·10<sup>5</sup>). The second line contains the n stall positions (0 ≤ x<sub>i</sub> ≤ 10<sup>9</sup>, all different, in any order).</p>',
    '<p>One integer: the largest possible smallest distance.</p>', sol_cows,
    [in_nk([1, 2, 8, 4, 9], 3), in_nk([1, 2, 4, 8, 9, 12, 15], 3)],
    [in_nk([0, 10**9], 2), in_nk([5, 1], 2), in_nk([1, 2, 3, 4, 5], 5), in_nk([0, 3, 4, 7, 10], 4)],
    lambda: gen_cows(SIZE, 10**9), large=lambda: in_nk(random.sample(range(10**9 + 1), LARGE), random.randint(2, LARGE)), viz='bs-cows')


def read_bouquet(s):
    v = ints(s)
    n, m, k = v[0], v[1], v[2]
    return m, k, v[3:3 + n]


def in_bouquet(a, m, k):
    return f"{len(a)} {m} {k}\n{fmt(a)}\n"


def bouquets(a, day, k):
    made = run = 0
    for x in a:
        if x <= day:
            run += 1
            if run == k:
                made += 1
                run = 0
        else:
            run = 0
    return made


def sol_bouquets(s):
    m, k, a = read_bouquet(s)
    if m * k > len(a):
        return '-1'
    return str(first_true(min(a), max(a), lambda d: bouquets(a, d, k) >= m))


def brute_bouquets(s):
    m, k, a = read_bouquet(s)
    for d in sorted(set(a)):
        if bouquets(a, d, k) >= m:
            return str(d)
    return '-1'


def gen_bouquet(nmax, hi):
    a = rand_arr(random.randint(1, nmax), 1, hi)
    k = random.randint(1, len(a))
    return in_bouquet(a, random.randint(1, max(1, len(a) // k + 1)), k)


check(sol_bouquets, brute_bouquets, lambda: gen_bouquet(10, 9))
add('bs-c-bouquets', 'Days to make bouquets', T, 'answer', 1500, ['binary search'],
    '<p>Flower i in a row blooms on day b<sub>i</sub> and stays open. A bouquet needs k flowers that stand next to each other, and each flower can be used once. Print the first day on which m bouquets can be made, or −1 if it is never possible.</p>',
    '<p>The first line contains n, m and k (1 ≤ n ≤ 2·10<sup>5</sup>, 1 ≤ m, k ≤ n). The second line contains n bloom days (1 ≤ b<sub>i</sub> ≤ 10<sup>9</sup>).</p>',
    '<p>One integer: the first day, or −1.</p>', sol_bouquets,
    [in_bouquet([1, 10, 3, 10, 2], 3, 1), in_bouquet([7, 7, 7, 7, 12, 7, 7], 2, 3), in_bouquet([1, 10, 3, 10, 2], 3, 2)],
    [in_bouquet([5], 1, 1), in_bouquet([3, 1], 1, 2), in_bouquet([10**9] * 4, 2, 2)],
    lambda: gen_bouquet(SIZE, 10**9), large=lambda: in_bouquet(rand_arr(LARGE, 1, 10**9), random.randint(1, 50), random.randint(1, 300)), viz='bs-ship')


def sol_divisor(s):
    th, a = read_nk(s)
    return str(first_true(1, max(a), lambda d: sum((x + d - 1) // d for x in a) <= th))


def brute_divisor(s):
    th, a = read_nk(s)
    d = 1
    while sum((x + d - 1) // d for x in a) > th:
        d += 1
    return str(d)


def gen_divisor(nmax, hi):
    a = rand_arr(random.randint(1, nmax), 1, hi)
    return in_nk(a, random.randint(len(a), len(a) * 4))


check(sol_divisor, brute_divisor, lambda: gen_divisor(8, 40))
add('bs-c-smallest-divisor', 'Smallest divisor under a limit', T, 'answer', 1300, ['binary search'],
    '<p>Choose a positive integer d, divide every a<sub>i</sub> by d and round each result up. Print the smallest d for which the sum of the results is at most the limit L.</p>',
    '<p>The first line contains n and L (1 ≤ n ≤ L ≤ 10<sup>9</sup>, n ≤ 2·10<sup>5</sup>). The second line contains n integers (1 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>).</p>',
    '<p>One integer: the smallest d.</p>', sol_divisor,
    [in_nk([1, 2, 5, 9], 6), in_nk([44, 22, 33, 11, 1], 5)],
    [in_nk([1], 1), in_nk([10**9], 1), in_nk([7, 7], 4)],
    lambda: gen_divisor(SIZE, 10**9), large=lambda: in_nk(rand_arr(LARGE, 1, 10**9), random.randint(LARGE, 10**9)), viz='bs-ship')


def sol_machines(s):
    p, t = read_nk(s)
    return str(first_true(1, min(t) * p, lambda T_: sum(T_ // x for x in t) >= p))


def brute_machines(s):
    p, t = read_nk(s)
    T_ = 0
    while sum(T_ // x for x in t) < p:
        T_ += 1
    return str(T_)


def gen_machines(nmax, thi, phi):
    return in_nk(rand_arr(random.randint(1, nmax), 1, thi), random.randint(1, phi))


check(sol_machines, brute_machines, lambda: gen_machines(5, 10, 30))
add('bs-c-machines', 'Factory machines', T, 'answer', 1400, ['binary search'],
    '<p>A factory has n machines; machine i makes one product every t<sub>i</sub> seconds, and all machines work at the same time. Print the least time needed to make p products.</p><p>In T seconds the machines make Σ ⌊T / t<sub>i</sub>⌋ products, which only grows with T.</p>',
    '<p>The first line contains n and p (1 ≤ n ≤ 2·10<sup>5</sup>, 1 ≤ p ≤ 10<sup>9</sup>). The second line contains n integers (1 ≤ t<sub>i</sub> ≤ 10<sup>9</sup>).</p>',
    '<p>One integer: the least time (it may need 64 bits).</p>', sol_machines,
    [in_nk([3, 2, 5], 7), in_nk([1], 10)],
    [in_nk([10**9], 10**9), in_nk([10**9] * 3, 10**9), in_nk([2, 3], 1)],
    lambda: gen_machines(SIZE, 10**9, 10**9), large=lambda: gen_machines(LARGE, 10**9, 10**9), viz='bs-ship')


def wood(h, H):
    return sum(x - H for x in h if x > H)


def sol_wood(s):
    m, h = read_nk(s)
    return str(last_true(0, max(h), lambda H: wood(h, H) >= m))


def brute_wood(s):
    m, h = read_nk(s)
    H = max(h)
    while wood(h, H) < m:
        H -= 1
    return str(H)


def gen_wood(nmax, hi):
    h = rand_arr(random.randint(1, nmax), 1, hi)
    return in_nk(h, random.randint(1, sum(h)))


check(sol_wood, brute_wood, lambda: gen_wood(8, 30))
add('bs-c-wood', 'Cutting trees', T, 'answer', 1400, ['binary search'],
    '<p>A saw set at height H cuts every tree taller than H down to H, and you keep the cut tops. You need at least m metres of wood. Print the highest whole height H that still gives at least m metres.</p>',
    '<p>The first line contains n and m (1 ≤ n ≤ 2·10<sup>5</sup>, 1 ≤ m ≤ the total height of all trees). The second line contains n tree heights (1 ≤ h<sub>i</sub> ≤ 10<sup>9</sup>).</p>',
    '<p>One integer: the highest H.</p>', sol_wood,
    [in_nk([20, 15, 10, 17], 7), in_nk([4, 42, 40, 26, 46], 20)],
    [in_nk([5], 5), in_nk([5], 1), in_nk([10**9] * 3, 3 * 10**9), in_nk([3, 3, 3], 2)],
    lambda: gen_wood(SIZE, 10**9), large=lambda: gen_wood(LARGE, 10**9), viz='bs-sqrt')


def sol_max_median(s):
    k, a = read_nk(s)
    a = sorted(a)
    n = len(a)
    half = a[n // 2:]

    def ok(m):
        need = 0
        for x in half:
            if x < m:
                need += m - x
            else:
                break
        return need <= k
    return str(last_true(a[n // 2], a[n // 2] + k, ok))


def brute_max_median(s):
    k, a = read_nk(s)
    a = sorted(a)
    for _ in range(k):
        a[len(a) // 2] += 1
        a.sort()
    return str(a[len(a) // 2])


def gen_med(nmax, hi, khi):
    n = random.randrange(1, nmax + 1, 2)
    return in_nk(rand_arr(n, 1, hi), random.randint(1, khi))


check(sol_max_median, brute_max_median, lambda: gen_med(9, 10, 20))
add('bs-c-max-median', 'Raise the median', T, 'answer', 1600, ['binary search', 'greedy', 'sorting'],
    '<p>n is odd. In one move you add 1 to any element. Using at most k moves, make the median (the middle element after sorting) as large as possible, and print it.</p><p>To reach median m, every element in the upper half that is below m must be raised to m. That cost grows with m.</p>',
    '<p>The first line contains n and k (1 ≤ n ≤ 2·10<sup>5</sup>, n odd, 1 ≤ k ≤ 10<sup>9</sup>). The second line contains n integers (1 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>).</p>',
    '<p>One integer: the largest possible median.</p>', sol_max_median,
    [in_nk([1, 3, 5], 2), in_nk([1, 1, 1, 1, 1], 5), in_nk([4, 1, 2, 4, 1, 7, 1], 5)],
    [in_nk([7], 10**9), in_nk([10**9, 1, 1], 10**9), in_nk([5, 5, 5], 1)],
    lambda: gen_med(SIZE, 10**9, 10**9), large=lambda: gen_med(LARGE - 1, 10**9, 10**9), viz='bs-sqrt')


# ─────────────────────────── Real numbers and unknown sizes ───────────────────────────
# Every reference uses a fixed number of halvings, and the five solutions do the same
# arithmetic in the same order, so their doubles match bit for bit.

def f6(x):
    return f"{x:.6f}"


def cbrt_real(x):
    neg = x < 0
    y = -x if neg else x
    lo, hi = 0.0, max(1.0, float(y))
    for _ in range(100):
        mid = (lo + hi) / 2
        if mid * mid * mid < y:
            lo = mid
        else:
            hi = mid
    return -lo if neg else lo


def sol_cbrt_real(s):
    return lines(f6(cbrt_real(x)) for x in read_qs(s))


def brute_cbrt_real(s):
    return lines(f6(math.copysign(abs(x) ** (1 / 3), x)) for x in read_qs(s))


def nonzero(lo, hi):
    x = 0
    while x == 0:
        x = random.randint(lo, hi)
    return x


for _ in range(300):
    s = in_qs([nonzero(-10**9, 10**9)])
    assert abs(float(sol_cbrt_real(s)) - float(brute_cbrt_real(s))) <= 2e-6
add('bs-c-cube-root-real', 'Cube root to six decimals', T, 'real', 1200, ['binary search', 'numeric'],
    '<p>For each integer x, print ∛x with exactly 6 digits after the decimal point. x may be negative; the cube root of a negative number is negative.</p><p>Use bisection on [0, max(1, |x|)] with 100 halvings, then put the sign back.</p>',
    '<p>The first line contains t (1 ≤ t ≤ 10<sup>4</sup>). Each of the next t lines contains a non-zero integer x (|x| ≤ 10<sup>9</sup>).</p>',
    '<p>t lines: each cube root, with 6 decimals.</p>', sol_cbrt_real,
    [in_qs([27, 20, -8, 2])],
    [in_qs([1, -1, 1000000000, -1000000000]), in_qs([3, 9, 26, 28, 999999999])],
    lambda: in_qs([nonzero(-10**9, 10**9) for _ in range(random.randint(1, 300))]), n_rand=5, viz='bs-real')


def equation(c):
    lo, hi = 0.0, float(c)
    for _ in range(100):
        mid = (lo + hi) / 2
        if mid * mid + math.sqrt(mid) < c:
            lo = mid
        else:
            hi = mid
    return lo


def sol_equation(s):
    return lines(f6(equation(c)) for c in read_qs(s))


for c in [1, 2, 10, 10**10]:
    x = equation(c)
    assert abs(x * x + math.sqrt(x) - c) < 1e-6 * max(1, c)
add('bs-c-equation', 'Solve x² + √x = c', T, 'real', 1300, ['binary search', 'numeric'],
    '<p>For each c, find the x ≥ 0 with x² + √x = c and print it with 6 decimals. The left side only grows with x, so bisection on [0, c] works.</p><p>Use 100 halvings: while mid² + √mid &lt; c, move lo up, otherwise move hi down; print lo.</p>',
    '<p>The first line contains t (1 ≤ t ≤ 10<sup>4</sup>). Each of the next t lines contains an integer c (1 ≤ c ≤ 10<sup>10</sup>).</p>',
    '<p>t lines: each x with 6 decimals.</p>', sol_equation,
    [in_qs([2, 18, 1])],
    [in_qs([10**10, 3, 4, 5]), in_qs([6, 7, 100, 12345])],
    lambda: in_qs([random.choice([random.randint(1, 1000), random.randint(1, 10**10)]) for _ in range(random.randint(1, 300))]), n_rand=5, viz='bs-real')


def ropes(L, k):
    lo, hi = 0.0, float(max(L))
    for _ in range(100):
        mid = (lo + hi) / 2
        cnt = 0
        for x in L:
            cnt += int(x / mid)
        if cnt >= k:
            lo = mid
        else:
            hi = mid
    return lo


def sol_ropes(s):
    k, L = read_nk(s)
    return f6(ropes(L, k))


def gen_ropes(nmax, hi, khi):
    return in_nk(rand_arr(random.randint(1, nmax), 1, hi), random.randint(1, khi))


add('bs-c-ropes', 'Cutting ropes', T, 'real', 1400, ['binary search', 'numeric'],
    '<p>n ropes have lengths L<sub>i</sub>. Cut k pieces of the same length from them (each piece from a single rope; leftovers are thrown away). Print the greatest possible piece length with 6 decimals.</p><p>Bisect the length on [0, max L] with 100 halvings: a length mid works if Σ ⌊L<sub>i</sub> / mid⌋ ≥ k.</p>',
    '<p>The first line contains n and k (1 ≤ n ≤ 10<sup>4</sup>, 1 ≤ k ≤ 10<sup>4</sup>). The second line contains n integers (1 ≤ L<sub>i</sub> ≤ 10<sup>7</sup>).</p>',
    '<p>One number with 6 decimals: the greatest length.</p>', sol_ropes,
    [in_nk([802, 743, 457, 539], 11), in_nk([10], 4)],
    [in_nk([1], 1), in_nk([7], 2), in_nk([10**7] * 3, 10**4), in_nk([5, 5], 3)],
    lambda: gen_ropes(300, 10**7, 10**4), n_rand=5, large=lambda: gen_ropes(2000, 10**7, 10**4), viz='bs-real')


def read_meet(s):
    v = ints(s)
    n = v[0]
    return [(v[1 + 2 * i], v[2 + 2 * i]) for i in range(n)]


def in_meet(ps):
    return f"{len(ps)}\n" + '\n'.join(f"{x} {v}" for x, v in ps) + '\n'


def meet(ps):
    lo, hi = 0.0, 2e9
    for _ in range(100):
        mid = (lo + hi) / 2
        L, R = -1e30, 1e30
        for x, v in ps:
            L = max(L, x - v * mid)
            R = min(R, x + v * mid)
        if L <= R:
            hi = mid
        else:
            lo = mid
    return hi


def sol_meet(s):
    return f6(meet(read_meet(s)))


def gen_meet(nmax, xhi):
    return in_meet([(random.randint(-xhi, xhi), random.randint(1, 10**9 if xhi > 100 else 5)) for _ in range(random.randint(1, nmax))])


add('bs-c-meeting', 'Meeting on a line', T, 'real', 1600, ['binary search', 'numeric'],
    '<p>n people stand on a line; person i is at x<sub>i</sub> and walks at most v<sub>i</sub> units per second, in either direction. Print the least time after which all of them can stand at one point, with 6 decimals.</p><p>In time T, person i can reach [x<sub>i</sub> − v<sub>i</sub>T, x<sub>i</sub> + v<sub>i</sub>T]. They can meet when all these intervals share a point. Bisect T on [0, 2·10<sup>9</sup>] with 100 halvings and print hi.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 2·10<sup>4</sup>). Each of the next n lines contains x<sub>i</sub> and v<sub>i</sub> (|x<sub>i</sub>| ≤ 10<sup>9</sup>, 1 ≤ v<sub>i</sub> ≤ 10<sup>9</sup>).</p>',
    '<p>One number with 6 decimals: the least time.</p>', sol_meet,
    [in_meet([(-1, 1), (1, 1)]), in_meet([(0, 1), (10, 4), (4, 2)])],
    [in_meet([(5, 3)]), in_meet([(-10**9, 1), (10**9, 1)]), in_meet([(7, 2), (7, 9)])],
    lambda: gen_meet(300, 10**9), n_rand=5, large=lambda: gen_meet(3000, 10**9), viz='bs-real')


def best_average(a, k):
    lo, hi = float(min(a)), float(max(a))
    for _ in range(60):
        mid = (lo + hi) / 2
        pre, best_min, ok, prev = 0.0, 0.0, False, [0.0]
        for i, x in enumerate(a):
            pre += x - mid
            prev.append(pre)
            if i + 1 >= k:
                best_min = min(best_min, prev[i + 1 - k])
                if pre - best_min >= 0:
                    ok = True
                    break
        if ok:
            lo = mid
        else:
            hi = mid
    return lo


def sol_average(s):
    k, a = read_nk(s)
    return f6(best_average(a, k))


def brute_average(a, k):
    best = -1e18
    for i in range(len(a)):
        t = 0
        for j in range(i, len(a)):
            t += a[j]
            if j - i + 1 >= k:
                best = max(best, t / (j - i + 1))
    return best


for _ in range(200):
    a = rand_arr(random.randint(1, 9), -20, 20)
    k = random.randint(1, len(a))
    assert abs(best_average(a, k) - brute_average(a, k)) < 1e-6, (a, k)
add('bs-c-max-average', 'Best average of a long subarray', T, 'real', 1700, ['binary search', 'prefix sums', 'numeric'],
    '<p>Print the largest average of a contiguous subarray with at least k elements, with 6 decimals.</p><p>"Is some average ≥ m?" is the same as "does some subarray of length ≥ k have Σ (a<sub>i</sub> − m) ≥ 0?", which prefix sums answer in O(n). Bisect m on [min a, max a] with 60 halvings and print lo.</p>',
    '<p>The first line contains n and k (1 ≤ k ≤ n ≤ 2·10<sup>4</sup>). The second line contains n integers (|a<sub>i</sub>| ≤ 10<sup>4</sup>).</p>',
    '<p>One number with 6 decimals: the best average.</p>', sol_average,
    [in_nk([1, 12, -5, -6, 50, 3], 4), in_nk([5], 1)],
    [in_nk([-3, -1, -2], 1), in_nk([4, 4, 4], 2), in_nk([10**4, -10**4], 2)],
    lambda: (lambda a: in_nk(a, random.randint(1, min(50, len(a)))))(rand_arr(random.randint(1, 300), -10**4, 10**4)), n_rand=5,
    large=lambda: in_nk(rand_arr(5000, -10**4, 10**4), random.randint(1, 2000)), viz='bs-real')


# ─────────────────────────── Matrix search ───────────────────────────

def read_mq(s):
    v = ints(s)
    r, c, q = v[0], v[1], v[2]
    M = [v[3 + i * c:3 + (i + 1) * c] for i in range(r)]
    return M, v[3 + r * c:3 + r * c + q]


def in_mq(M, qs):
    return f"{len(M)} {len(M[0])} {len(qs)}\n" + '\n'.join(fmt(row) for row in M) + f"\n{fmt(qs)}\n"


def gen_flat(rmax, cmax, lo, hi):
    r, c = random.randint(1, rmax), random.randint(1, cmax)
    vals = sorted_arr(r * c, lo, hi)
    return [vals[i * c:(i + 1) * c] for i in range(r)]


def gen_young(rmax, cmax, step):
    r, c = random.randint(1, rmax), random.randint(1, cmax)
    M = [[0] * c for _ in range(r)]
    base = random.randint(-10**6, 10**6)
    for i in range(r):
        for j in range(c):
            M[i][j] = max(M[i - 1][j] if i else base, M[i][j - 1] if j else base) + random.randint(0, step)
    return M


def queries_for(M, qmax, spread=3):
    flat = [x for row in M for x in row]
    return [random.choice(flat) if random.random() < 0.6 else random.randint(min(flat) - spread, max(flat) + spread) for _ in range(random.randint(1, qmax))]


def sol_matrix_flat(s):
    M, qs = read_mq(s)
    r, c = len(M), len(M[0])
    out = []
    for x in qs:
        lo, hi, ok = 0, r * c - 1, False
        while lo <= hi:
            mid = (lo + hi) // 2
            v = M[mid // c][mid % c]
            if v == x:
                ok = True
                break
            if v < x:
                lo = mid + 1
            else:
                hi = mid - 1
        out.append('YES' if ok else 'NO')
    return lines(out)


def brute_matrix(s):
    M, qs = read_mq(s)
    flat = {x for row in M for x in row}
    return lines('YES' if x in flat else 'NO' for x in qs)


check(sol_matrix_flat, brute_matrix, lambda: (lambda M: in_mq(M, queries_for(M, 5)))(gen_flat(4, 4, -9, 9)))
add('bs-c-matrix-search', 'Search a sorted matrix', T, 'matrix', 1000, ['binary search', 'matrix'],
    '<p>Every row of an r × c matrix is sorted, and each row starts at or above where the previous row ended, so reading the rows one after another gives a sorted list. For each query, print YES if the value is in the matrix, else NO. Each query must take O(log(r·c)).</p>',
    '<p>The first line contains r, c and q (1 ≤ r·c ≤ 2·10<sup>5</sup>, 1 ≤ q ≤ 2·10<sup>5</sup>). The next r lines hold the matrix. The last line holds the q queries. All values satisfy |x| ≤ 10<sup>9</sup>.</p>',
    '<p>q lines, each YES or NO.</p>', sol_matrix_flat,
    [in_mq([[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], [16, 13, 60, 0])],
    [in_mq([[5]], [5, 6]), in_mq([[1], [2], [3]], [2, 4]), in_mq([[1, 1, 2, 2]], [2, 0])],
    lambda: (lambda M: in_mq(M, queries_for(M, SIZE)))(gen_flat(40, 30, -10**9, 10**9)),
    large=lambda: (lambda M: in_mq(M, queries_for(M, LARGE)))(gen_flat(140, 140, -10**9, 10**9)), viz='bs-matrix-flat')


def sol_matrix_2d(s):
    M, qs = read_mq(s)
    r, c = len(M), len(M[0])
    out = []
    for x in qs:
        i, j, ok = 0, c - 1, False
        while i < r and j >= 0:
            if M[i][j] == x:
                ok = True
                break
            if M[i][j] > x:
                j -= 1
            else:
                i += 1
        out.append('YES' if ok else 'NO')
    return lines(out)


check(sol_matrix_2d, brute_matrix, lambda: (lambda M: in_mq(M, queries_for(M, 5)))(gen_young(4, 4, 3)))
add('bs-c-matrix-2d', 'Search rows and columns', T, 'matrix', 1200, ['matrix', 'two pointers'],
    '<p>Every row of the matrix grows from left to right and every column grows from top to bottom (rows do not continue each other). For each query, print YES if it is in the matrix, else NO. Each query must take O(r + c).</p>',
    '<p>The first line contains r, c and q (1 ≤ r, c ≤ 500, 1 ≤ q ≤ 500). The next r lines hold the matrix (non-decreasing along rows and columns). The last line holds the q queries. All values satisfy |x| ≤ 10<sup>9</sup>.</p>',
    '<p>q lines, each YES or NO.</p>', sol_matrix_2d,
    [in_mq([[1, 4, 7, 11], [2, 5, 8, 12], [3, 6, 9, 16], [10, 13, 14, 17]], [9, 15, 1, 17])],
    [in_mq([[5]], [5, 4]), in_mq([[1, 2, 3]], [3, 0]), in_mq([[1], [5], [9]], [5, 6])],
    lambda: (lambda M: in_mq(M, queries_for(M, 200)))(gen_young(60, 60, 5)),
    large=lambda: (lambda M: in_mq(M, queries_for(M, 500)))(gen_young(300, 300, 5)), viz='bs-staircase')


def count_le(M, v):
    r, c = len(M), len(M[0])
    i, j, cnt = r - 1, 0, 0
    while i >= 0 and j < c:
        if M[i][j] <= v:
            cnt += i + 1
            j += 1
        else:
            i -= 1
    return cnt


def sol_matrix_count(s):
    M, qs = read_mq(s)
    return lines(count_le(M, x) for x in qs)


check(sol_matrix_count, lambda s: lines(sum(1 for row in read_mq(s)[0] for v in row if v <= x) for x in read_mq(s)[1]), lambda: (lambda M: in_mq(M, queries_for(M, 5)))(gen_young(4, 4, 3)))
add('bs-c-matrix-count', 'Cells at most x', T, 'matrix', 1300, ['matrix', 'two pointers'],
    '<p>Rows and columns of the matrix are sorted in non-decreasing order. For each query x, print how many cells hold a value ≤ x, in O(r + c) per query.</p><p>Walk from the bottom-left: when M[i][j] ≤ x, the whole column above it counts.</p>',
    '<p>The first line contains r, c and q (1 ≤ r, c ≤ 500, 1 ≤ q ≤ 500). The next r lines hold the matrix. The last line holds the q queries. All values satisfy |x| ≤ 10<sup>9</sup>.</p>',
    '<p>q lines: the count for each query.</p>', sol_matrix_count,
    [in_mq([[1, 5, 9, 10], [3, 7, 11, 13], [6, 12, 14, 15], [8, 13, 16, 20]], [8, 0, 20, 13])],
    [in_mq([[5]], [4, 5]), in_mq([[2, 2], [2, 2]], [2, 1])],
    lambda: (lambda M: in_mq(M, queries_for(M, 200)))(gen_young(60, 60, 5)),
    large=lambda: (lambda M: in_mq(M, queries_for(M, 500)))(gen_young(300, 300, 5)), viz='bs-kth-matrix')


def read_mk(s):
    v = ints(s)
    r, c, k = v[0], v[1], v[2]
    return [v[3 + i * c:3 + (i + 1) * c] for i in range(r)], k


def in_mk(M, k):
    return f"{len(M)} {len(M[0])} {k}\n" + '\n'.join(fmt(row) for row in M) + "\n"


def sol_kth_matrix(s):
    M, k = read_mk(s)
    return str(first_true(M[0][0], M[-1][-1], lambda v: count_le(M, v) >= k))


check(sol_kth_matrix, lambda s: str(sorted(x for row in read_mk(s)[0] for x in row)[read_mk(s)[1] - 1]),
      lambda: (lambda M: in_mk(M, random.randint(1, len(M) * len(M[0]))))(gen_young(4, 4, 3)))
add('bs-c-kth-matrix', 'k-th smallest in a sorted matrix', T, 'matrix', 1500, ['binary search', 'matrix'],
    '<p>Rows and columns of the matrix are sorted in non-decreasing order. Print the k-th smallest value (counting repeats).</p><p>Search the value: for a guess v, count the cells ≤ v with a staircase walk.</p>',
    '<p>The first line contains r, c and k (1 ≤ r, c ≤ 1000, 1 ≤ k ≤ r·c). The next r lines hold the matrix (|values| ≤ 10<sup>9</sup>).</p>',
    '<p>One integer: the k-th smallest value.</p>', sol_kth_matrix,
    [in_mk([[1, 5, 9], [10, 11, 13], [12, 13, 15]], 8), in_mk([[1, 5, 9, 10], [3, 7, 11, 13], [6, 12, 14, 15], [8, 13, 16, 20]], 7)],
    [in_mk([[-5]], 1), in_mk([[1, 2], [1, 3]], 2), in_mk([[1, 2], [1, 3]], 4)],
    lambda: (lambda M: in_mk(M, random.randint(1, len(M) * len(M[0]))))(gen_young(60, 60, 10**4)),
    large=lambda: (lambda M: in_mk(M, random.randint(1, len(M) * len(M[0]))))(gen_young(250, 250, 10**4)), viz='bs-kth-matrix')


def read_nmk(s):
    v = ints(s)
    return v[0], v[1], v[2]


def sol_mult_table(s):
    n, m, k = read_nmk(s)

    def cnt(x):
        return sum(min(m, x // i) for i in range(1, min(n, x) + 1))
    return str(first_true(1, n * m, lambda x: cnt(x) >= k))


check(sol_mult_table, lambda s: (lambda n, m, k: str(sorted(i * j for i in range(1, n + 1) for j in range(1, m + 1))[k - 1]))(*read_nmk(s)),
      lambda: (lambda n, m: f"{n} {m} {random.randint(1, n * m)}\n")(random.randint(1, 9), random.randint(1, 9)))
add('bs-c-mult-table', 'k-th number in a multiplication table', T, 'matrix', 1600, ['binary search', 'math'],
    '<p>An n × m multiplication table has i · j in row i, column j. Print the k-th smallest number in it (counting repeats).</p><p>Row i holds min(m, ⌊x / i⌋) numbers ≤ x, so counting takes O(n) per guess.</p>',
    '<p>One line with n, m and k (1 ≤ n, m ≤ 5·10<sup>5</sup>, 1 ≤ k ≤ n·m).</p>',
    '<p>One integer: the k-th smallest number.</p>', sol_mult_table,
    ["2 2 2\n", "2 3 4\n", "1 10 5\n"],
    ["1 1 1\n", "500000 500000 250000000000\n", "500000 500000 1\n", "3 3 5\n"],
    lambda: (lambda n, m: f"{n} {m} {random.randint(1, n * m)}\n")(random.randint(1, 10**5), random.randint(1, 10**5)), n_rand=6, viz='bs-kth-matrix')


def read_rows01(s):
    v = ints(s)
    r, c = v[0], v[1]
    return [v[2 + i * c:2 + (i + 1) * c] for i in range(r)]


def in_rows01(M):
    return f"{len(M)} {len(M[0])}\n" + '\n'.join(fmt(row) for row in M) + "\n"


def gen_rows01(rmax, cmax):
    r, c = random.randint(1, rmax), random.randint(1, cmax)
    return [[0] * z + [1] * (c - z) for z in (random.randint(0, c) for _ in range(r))]


def sol_rows01(s):
    M = read_rows01(s)
    c = len(M[0])
    best, row, j = 0, -1, c
    for i, r in enumerate(M):
        while j > 0 and r[j - 1] == 1:
            j -= 1
            best, row = c - j, i
    return f"{row} {best}"


def brute_rows01(s):
    M = read_rows01(s)
    best = max(sum(r) for r in M)
    return f"{[sum(r) for r in M].index(best) if best else -1} {best}"


check(sol_rows01, brute_rows01, lambda: in_rows01(gen_rows01(5, 6)))
add('bs-c-row-most-ones', 'Row with the most ones', T, 'matrix', 1200, ['matrix', 'two pointers'],
    '<p>Each row of a 0/1 matrix is sorted: all its 0s come before its 1s. Print the index of the row with the most 1s (the smallest index on a tie) and how many 1s it has. If there are no 1s at all, print −1 0.</p><p>Binary search per row is O(r log c). A staircase from the top-right is O(r + c).</p>',
    '<p>The first line contains r and c (1 ≤ r·c ≤ 10<sup>6</sup>). The next r lines hold the matrix, values separated by spaces.</p>',
    '<p>Two integers: the row index and its number of 1s.</p>', sol_rows01,
    [in_rows01([[0, 1, 1, 1], [0, 0, 1, 1], [1, 1, 1, 1], [0, 0, 0, 0]])],
    [in_rows01([[0]]), in_rows01([[1]]), in_rows01([[0, 0], [0, 0]]), in_rows01([[0, 1], [0, 1]])],
    lambda: in_rows01(gen_rows01(60, 60)), large=lambda: in_rows01(gen_rows01(300, 300)), viz='bs-staircase')


# ─────────────────────────── Two sorted arrays ───────────────────────────

def median_two(A, B):
    if len(A) > len(B):
        A, B = B, A
    m, n = len(A), len(B)
    half, lo, hi = (m + n + 1) // 2, 0, m
    INF = float('inf')
    while lo <= hi:
        i = (lo + hi) // 2
        j = half - i
        aL = A[i - 1] if i else -INF
        aR = A[i] if i < m else INF
        bL = B[j - 1] if j else -INF
        bR = B[j] if j < n else INF
        if aL > bR:
            hi = i - 1
        elif bL > aR:
            lo = i + 1
        elif (m + n) % 2:
            return 2 * max(aL, bL)
        else:
            return max(aL, bL) + min(aR, bR)


def show_half(t):
    """t is twice the median: print it as an integer or with .5."""
    q, r = divmod(t, 2)
    return str(q) if r == 0 else f"{q}.5" if q >= 0 else f"-{-(q + 1)}.5"


def sol_median_two(s):
    a, b = read_two(s)
    return show_half(int(median_two(a, b)))


def brute_median_two(s):
    a, b = read_two(s)
    c = sorted(a + b)
    n = len(c)
    return show_half(2 * c[n // 2] if n % 2 else c[n // 2 - 1] + c[n // 2])


assert show_half(-3) == '-1.5' and show_half(-4) == '-2' and show_half(5) == '2.5'
check(sol_median_two, brute_median_two, lambda: gen_two(6, -9, 9, sort=True))
add('bs-c-median-two', 'Median of two sorted arrays', T, 'two-arrays', 1700, ['binary search'],
    '<p>Two lists are sorted in non-decreasing order. Print the median of all their values together: the middle value if the total count is odd, or the average of the two middle values if it is even. Aim for O(log min(n, m)).</p><p>Print the median as an integer when it is whole, otherwise with <code>.5</code> (for example 2.5 or −1.5).</p>',
    '<p>The first line contains n (1 ≤ n ≤ 2·10<sup>5</sup>) and the second line n integers in non-decreasing order. The third line contains m (1 ≤ m ≤ 2·10<sup>5</sup>) and the fourth line m integers in non-decreasing order. All values satisfy |x| ≤ 10<sup>9</sup>.</p>',
    '<p>One number: the median.</p>', sol_median_two,
    [in_two([1, 3], [2]), in_two([1, 2], [3, 4]), in_two([3, 10, 20, 30, 34], [1, 9, 15, 22, 25, 35, 39])],
    [in_two([5], [5]), in_two([-3], [0]), in_two([1, 2, 3], [100, 200, 300]), in_two([10**9], [10**9 - 1]), in_two([-10**9, -10**9], [-10**9 + 1])],
    lambda: gen_two(SIZE, -10**9, 10**9, sort=True), large=lambda: gen_two(LARGE, -10**9, 10**9, sort=True), viz='bs-median-two')


def kth_two(A, B, k):
    if len(A) > len(B):
        A, B = B, A
    m, n = len(A), len(B)
    lo, hi = max(0, k - n), min(k, m)
    INF = float('inf')
    while True:
        i = (lo + hi) // 2
        j = k - i
        aL = A[i - 1] if i else -INF
        aR = A[i] if i < m else INF
        bL = B[j - 1] if j else -INF
        bR = B[j] if j < n else INF
        if aL > bR:
            hi = i - 1
        elif bL > aR:
            lo = i + 1
        else:
            return max(aL, bL)


def read_two_q(s):
    v = ints(s)
    n = v[0]
    a = v[1:1 + n]
    m = v[1 + n]
    b = v[2 + n:2 + n + m]
    q = v[2 + n + m]
    return a, b, v[3 + n + m:3 + n + m + q]


def in_two_q(a, b, ks):
    return f"{len(a)}\n{fmt(a)}\n{len(b)}\n{fmt(b)}\n{len(ks)}\n{fmt(ks)}\n"


def gen_two_q(nmax, qmax, lo, hi):
    a = sorted_arr(random.randint(1, nmax), lo, hi)
    b = sorted_arr(random.randint(1, nmax), lo, hi)
    return in_two_q(a, b, [random.randint(1, len(a) + len(b)) for _ in range(random.randint(1, qmax))])


def sol_kth_two(s):
    a, b, ks = read_two_q(s)
    return lines(int(kth_two(a, b, k)) for k in ks)


check(sol_kth_two, lambda s: (lambda a, b, ks: lines(sorted(a + b)[k - 1] for k in ks))(*read_two_q(s)), lambda: gen_two_q(6, 6, -9, 9))
add('bs-c-kth-two', 'k-th smallest of two sorted arrays', T, 'two-arrays', 1600, ['binary search'],
    '<p>Two lists are sorted in non-decreasing order. For each query k, print the k-th smallest value of both lists together, in O(log min(n, m)) per query.</p><p>Cut A after i values and B after k − i, with i in [max(0, k − m), min(k, n)]; the cut is right when both left edges are at most both right edges.</p>',
    '<p>The first line contains n and the second line n sorted integers. The third line contains m and the fourth line m sorted integers (1 ≤ n, m ≤ 2·10<sup>5</sup>). The fifth line contains q (1 ≤ q ≤ 2·10<sup>5</sup>) and the sixth line q values of k (1 ≤ k ≤ n + m). All values satisfy |x| ≤ 10<sup>9</sup>.</p>',
    '<p>q lines: the k-th smallest value for each query.</p>', sol_kth_two,
    [in_two_q([2, 3, 6, 7, 9], [1, 4, 8, 10], [5, 1, 9])],
    [in_two_q([5], [5], [1, 2]), in_two_q([1, 2, 3], [10], [3, 4]), in_two_q([10], [1, 2, 3], [1, 4])],
    lambda: gen_two_q(SIZE, SIZE, -10**9, 10**9), large=lambda: gen_two_q(LARGE, LARGE // 4, -10**9, 10**9), viz='bs-median-two')
