"""Prefix sums — judged problems."""
import math
import random
from collections import Counter
from lib import *  # noqa: F401,F403

T = 'prefix-sums'
MOD = 10**9 + 7


def arr_spec(lo, hi, nmax='2·10<sup>5</sup>'):
    return f'<p>The first line contains n (1 ≤ n ≤ {nmax}). The second line contains n integers a<sub>i</sub> ({lo} ≤ a<sub>i</sub> ≤ {hi}).</p>'


def nk_spec(k, lo, hi, nmax='2·10<sup>5</sup>'):
    return f'<p>The first line contains n and {k} (1 ≤ n ≤ {nmax}). The second line contains n integers a<sub>i</sub> ({lo} ≤ a<sub>i</sub> ≤ {hi}).</p>'


def rand_arr(n, lo, hi):
    return [random.randint(lo, hi) for _ in range(n)]


def read_arr(s):
    v = ints(s)
    return v[0], v[1:1 + v[0]]


def read_nk(s):
    v = ints(s)
    return v[0], v[1], v[2:2 + v[0]]


def in_nk(a, k):
    return f"{len(a)} {k}\n{fmt(a)}\n"


def check(fast, brute, gen, rounds=300):
    for _ in range(rounds):
        s = gen()
        assert fast(s) == brute(s), (s, fast(s), brute(s))


def prefix(a):
    P = [0]
    for x in a:
        P.append(P[-1] + x)
    return P


def queries(n, q):
    out = []
    for _ in range(q):
        l = random.randint(0, n - 1)
        out.append((l, random.randint(l, n - 1)))
    return out


# ─────────────────────────── Running totals ───────────────────────────

def sol_running(s):
    n, a = read_arr(s)
    return fmt(prefix(a)[1:])


add('pre-c-running-sum', 'Running totals', T, 'running-totals', 800, ['prefix sums'],
    '<p>Print the running totals of the array: the i-th number printed is a<sub>0</sub> + a<sub>1</sub> + … + a<sub>i</sub>.</p>',
    arr_spec('−10<sup>9</sup>', '10<sup>9</sup>'), '<p>n integers.</p>', sol_running,
    [arr_input([3, 1, 4, 1, 5, 9, 2, 6]), arr_input([5, -2, 7, 1])],
    [arr_input([7]), arr_input([10**9] * 5), arr_input([-10**9, 10**9, -10**9])],
    lambda: arr_input(rand_arr(random.randint(1, SIZE), -10**9, 10**9)),
    large=lambda: arr_input(rand_arr(12000, -10**9, 10**9)),
    viz='pre-running')


def sol_min_start(s):
    n, a = read_arr(s)
    return str(max(1, 1 - min(prefix(a)[1:])))


def brute_min_start(s):
    n, a = read_arr(s)
    x = 1
    while True:
        run, ok = x, True
        for v in a:
            run += v
            if run < 1:
                ok = False
                break
        if ok:
            return str(x)
        x += 1


check(sol_min_start, brute_min_start, lambda: arr_input(rand_arr(random.randint(1, 8), -6, 6)))
add('pre-c-min-start', 'Smallest starting value', T, 'running-totals', 1000, ['prefix sums'],
    '<p>You start with a positive integer x and add the values of the array one by one, left to right. The running total must stay <b>at least 1</b> after every addition. Print the smallest positive x that works.</p><p>For −3 2 −3 4 2 the answer is 5: the totals are 2, 4, 1, 5, 7.</p>',
    arr_spec('−10<sup>9</sup>', '10<sup>9</sup>'), '<p>One integer (it can exceed 2<sup>31</sup>).</p>', sol_min_start,
    [arr_input([-3, 2, -3, 4, 2]), arr_input([1, 2])],
    [arr_input([-1]), arr_input([5]), arr_input([-10**9] * 4), arr_input([1, -2, -3])],
    lambda: arr_input(rand_arr(random.randint(1, SIZE), -random.choice([10, 10**9]), random.choice([10, 10**9]))),
    large=lambda: arr_input(rand_arr(12000, -10**9, 10**8)))


def sol_recover(s):
    n, P = read_arr(s)
    return fmt([P[0]] + [P[i] - P[i - 1] for i in range(1, n)])


add('pre-c-recover', 'Undo the running totals', T, 'running-totals', 800, ['prefix sums'],
    '<p>You are given the running totals S<sub>0</sub>, S<sub>1</sub>, …, S<sub>n−1</sub> of a hidden array, where S<sub>i</sub> = a<sub>0</sub> + … + a<sub>i</sub>. Print the hidden array.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 2·10<sup>5</sup>). The second line contains S<sub>0</sub> … S<sub>n−1</sub> (|S<sub>i</sub>| ≤ 10<sup>18</sup>).</p>', '<p>n integers.</p>', sol_recover,
    [arr_input([3, 4, 8, 9, 14]), arr_input([5, 3, 10, 11])],
    [arr_input([42]), arr_input([10**18, -10**18]), arr_input([0, 0, 0])],
    lambda: arr_input(prefix(rand_arr(random.randint(1, SIZE), -10**9, 10**9))[1:]),
    large=lambda: arr_input(prefix(rand_arr(12000, -10**9, 10**9))[1:]))


def sol_highest(s):
    n, a = read_arr(s)
    return str(max(prefix(a)))


add('pre-c-highest', 'Highest point of a hike', T, 'running-totals', 900, ['prefix sums'],
    '<p>A hiker starts at altitude 0. The i-th value is the change in altitude during the i-th stretch (negative means going down). Print the highest altitude reached, including the start.</p>',
    arr_spec('−10<sup>9</sup>', '10<sup>9</sup>'), '<p>One integer.</p>', sol_highest,
    [arr_input([-5, 1, 5, 0, -7]), arr_input([-4, -3, -2, -1, 4, 3, 2])],
    [arr_input([-1]), arr_input([10**9] * 3), arr_input([0])],
    lambda: arr_input(rand_arr(random.randint(1, SIZE), -random.choice([10, 10**9]), random.choice([10, 10**9]))),
    large=lambda: arr_input(rand_arr(12000, -10**9, 10**9)))


# ─────────────────────────── Range sums ───────────────────────────

def sol_range(s):
    L = s.strip().split('\n')
    n, q = ints(L[0])
    P = prefix(ints(L[1]))
    out = []
    for i in range(q):
        l, r = ints(L[2 + i])
        out.append(str(P[r + 1] - P[l]))
    return '\n'.join(out)


def in_range(a, qs):
    return f"{len(a)} {len(qs)}\n{fmt(a)}\n" + '\n'.join(f"{l} {r}" for l, r in qs) + '\n'


add('pre-c-range-sum', 'Range sum queries', T, 'range-sum', 1100, ['prefix sums'],
    '<p>Answer q queries: each gives l and r (0-based, inclusive) and asks for a<sub>l</sub> + … + a<sub>r</sub>.</p><p>With n and q up to 2·10<sup>5</sup> you need O(1) per query.</p>',
    '<p>Line 1: n q. Line 2: n integers (|a<sub>i</sub>| ≤ 10<sup>9</sup>). Next q lines: l r (0 ≤ l ≤ r &lt; n).</p>',
    '<p>q lines, one sum each.</p>', sol_range,
    ["8 3\n3 1 4 1 5 9 2 6\n2 5\n0 7\n4 4\n"], ["1 1\n-5\n0 0\n", "3 2\n1000000000 1000000000 1000000000\n0 2\n1 2\n"],
    lambda: (lambda n: in_range(rand_arr(n, -10**9, 10**9), queries(n, random.randint(1, SIZE))))(random.randint(1, SIZE)),
    large=lambda: in_range(rand_arr(8000, -10**9, 10**9), queries(8000, 8000)),
    viz='pre-range')


def sol_eq(s):
    n, a = read_arr(s)
    total = sum(a)
    left = 0
    for i, x in enumerate(a):
        if left == total - left - x:
            return str(i)
        left += x
    return '-1'


def gen_eq():
    n = random.randint(1, 3000)
    a = rand_arr(n, -20, 20)
    if random.random() < 0.6 and n >= 3:
        i = random.randint(1, n - 2)
        a[-1] += sum(a[:i]) - sum(a[i + 1:])
    return arr_input(a)


add('pre-c-equilibrium', 'Equilibrium index', T, 'range-sum', 1100, ['prefix sums'],
    '<p>An index i is an <b>equilibrium index</b> if the sum of the elements strictly left of i equals the sum strictly right of i (an empty side sums to 0). Print the smallest such index, or <code>-1</code>.</p>',
    N_SPEC + '<p>|a<sub>i</sub>| ≤ 10<sup>4</sup>.</p>', '<p>One integer.</p>', sol_eq,
    [arr_input([-7, 1, 5, 2, -4, 3, 0]), arr_input([1, 2, 3])],
    [arr_input([5]), arr_input([0, 0]), arr_input([1, -1, 1])], gen_eq,
    viz='pre-balance')


def sol_lr_diff(s):
    n, a = read_arr(s)
    total = sum(a)
    left, out = 0, []
    for x in a:
        out.append(abs(left - (total - left - x)))
        left += x
    return fmt(out)


add('pre-c-left-right-diff', 'Left and right sums', T, 'range-sum', 1000, ['prefix sums'],
    '<p>For every index i print |L<sub>i</sub> − R<sub>i</sub>|, where L<sub>i</sub> is the sum of the elements strictly left of i and R<sub>i</sub> the sum strictly right of i (an empty side sums to 0).</p>',
    arr_spec('−10<sup>9</sup>', '10<sup>9</sup>'), '<p>n integers.</p>', sol_lr_diff,
    [arr_input([10, 4, 8, 3]), arr_input([1])],
    [arr_input([5, 5]), arr_input([-10**9, 10**9, -10**9, 10**9]), arr_input([0, 0, 0])],
    lambda: arr_input(rand_arr(random.randint(1, SIZE), -10**9, 10**9)),
    large=lambda: arr_input(rand_arr(10000, -10**9, 10**9)))


def sol_best_k(s):
    n, k, a = read_nk(s)
    P = prefix(a)
    return str(max(P[i + k] - P[i] for i in range(n - k + 1)))


def gen_best_k():
    n = random.randint(1, SIZE)
    return in_nk(rand_arr(n, -10**9, 10**9), random.randint(1, n))


add('pre-c-best-k-block', 'Best block of k days', T, 'range-sum', 900, ['prefix sums'],
    '<p>Print the largest sum of k consecutive values.</p>',
    '<p>The first line contains n and k (1 ≤ k ≤ n ≤ 2·10<sup>5</sup>). The second line contains n integers (|a<sub>i</sub>| ≤ 10<sup>9</sup>).</p>',
    '<p>One integer.</p>', sol_best_k,
    [in_nk([1, 12, -5, -6, 50, 3], 4), in_nk([5], 1)],
    [in_nk([-1, -2, -3], 1), in_nk([-10**9] * 4, 4), in_nk([3, 3, 3], 2)],
    gen_best_k, large=lambda: in_nk(rand_arr(15000, -10**9, 10**9), 777))


def sol_split3(s):
    n, a = read_arr(s)
    total = sum(a)
    if total % 3:
        return '0'
    t = total // 3
    P = prefix(a)
    ways = firsts = 0
    for j in range(2, n):          # second cut before index j: parts [0,i) [i,j) [j,n)
        if P[j - 1] == t:
            firsts += 1
        if P[j] == 2 * t:
            ways += firsts
    return str(ways)


def brute_split3(s):
    n, a = read_arr(s)
    return str(sum(1 for i in range(1, n) for j in range(i + 1, n) if sum(a[:i]) == sum(a[i:j]) == sum(a[j:])))


check(sol_split3, brute_split3, lambda: arr_input(rand_arr(random.randint(1, 9), -2, 2)))
add('pre-c-split-three', 'Three equal parts', T, 'range-sum', 1500, ['prefix sums', 'counting'],
    '<p>Count the ways to cut the array into three non-empty contiguous parts with equal sums. Two ways differ if a cut is in a different place.</p><p>For 1 2 3 0 3 the answer is 2: [1 2 | 3 | 0 3] and [1 2 | 3 0 | 3].</p>',
    arr_spec('−10<sup>9</sup>', '10<sup>9</sup>'), '<p>One integer (it can exceed 2<sup>31</sup>).</p>', sol_split3,
    [arr_input([1, 2, 3, 0, 3]), arr_input([0, 1, -1, 0])],
    [arr_input([4]), arr_input([1, 1]), arr_input([0, 0, 0]), arr_input([0] * 3000), arr_input([3, 3, 3, 1])],
    lambda: arr_input(rand_arr(random.randint(1, SIZE), -1, 1)),
    large=lambda: arr_input([random.choice([0, 0, 0, 1, -1]) for _ in range(15000)]))


def sol_circ(s):
    L = s.strip().split('\n')
    n, q = ints(L[0])
    P = prefix(ints(L[1]))
    out = []
    for i in range(q):
        l, r = ints(L[2 + i])
        out.append(str(P[r + 1] - P[l] if l <= r else P[n] - P[l] + P[r + 1]))
    return '\n'.join(out)


def gen_circ(n, q):
    a = rand_arr(n, -10**9, 10**9)
    return f"{n} {q}\n{fmt(a)}\n" + '\n'.join(f"{random.randint(0, n - 1)} {random.randint(0, n - 1)}" for _ in range(q)) + '\n'


add('pre-c-circular-range', 'Sums on a ring', T, 'range-sum', 1200, ['prefix sums'],
    '<p>The n values stand in a circle: after index n − 1 comes index 0 again. Each query gives l and r and asks for the sum walking clockwise from l to r, both included. If l ≤ r that is a<sub>l</sub> + … + a<sub>r</sub>; if l &gt; r the walk wraps: a<sub>l</sub> + … + a<sub>n−1</sub> + a<sub>0</sub> + … + a<sub>r</sub>.</p>',
    '<p>Line 1: n q (1 ≤ n, q ≤ 2·10<sup>5</sup>). Line 2: n integers (|a<sub>i</sub>| ≤ 10<sup>9</sup>). Next q lines: l r (0 ≤ l, r &lt; n).</p>',
    '<p>q lines, one sum each.</p>', sol_circ,
    ["5 3\n1 2 3 4 5\n1 3\n3 1\n4 0\n"], ["1 1\n7\n0 0\n", "3 2\n-1 -2 -3\n2 1\n0 2\n"],
    lambda: gen_circ(random.randint(1, SIZE), random.randint(1, SIZE)),
    large=lambda: gen_circ(8000, 8000))


# ─────────────────────────── Prefix + map ───────────────────────────

def sol_sub_k(s):
    n, k, a = read_nk(s)
    seen = Counter({0: 1})
    p = cnt = 0
    for x in a:
        p += x
        cnt += seen[p - k]
        seen[p] += 1
    return str(cnt)


def brute_sub_k(s):
    n, k, a = read_nk(s)
    return str(sum(1 for i in range(n) for j in range(i, n) if sum(a[i:j + 1]) == k))


def gen_sub_k(n=None, lo=-3, hi=3):
    n = n or random.randint(1, 1000)
    return in_nk(rand_arr(n, lo, hi), random.randint(-4, 4))


check(sol_sub_k, brute_sub_k, lambda: gen_sub_k(random.randint(1, 12)))
add('pre-c-subarray-sum-k', 'Count subarrays with sum k', T, 'prefix-map', 1400, ['prefix sums', 'hashing'],
    '<p>Count the contiguous subarrays whose sum is exactly k. Values may be negative, so a sliding window does not work.</p><p>Hint: a subarray (i, j] has sum P[j] − P[i]. For each prefix P[j], how many earlier prefixes equal P[j] − k?</p>',
    '<p>First line n and k (1 ≤ n ≤ 2·10<sup>5</sup>, |k| ≤ 10<sup>9</sup>). Second line n integers (|a<sub>i</sub>| ≤ 10<sup>4</sup>).</p>', '<p>One integer: the number of subarrays (it can exceed 2<sup>31</sup>).</p>', sol_sub_k,
    [in_nk([1, 1, 1], 2), in_nk([1, 2, 3], 3), in_nk([3, 4, 7, 2, -3, 1, 4, 2], 7)],
    [in_nk([0] * 50, 0), in_nk([5], 5), in_nk([5], 4), in_nk([1, -1] * 30, 0)],
    gen_sub_k, large=lambda: in_nk(rand_arr(20000, -1, 1), 0),
    viz='pre-subarray-k')


def sol_longest_k(s):
    n, k, a = read_nk(s)
    first = {0: 0}
    p = best = 0
    for j, x in enumerate(a, 1):
        p += x
        if p - k in first:
            best = max(best, j - first[p - k])
        first.setdefault(p, j)
    return str(best)


def brute_longest_k(s):
    n, k, a = read_nk(s)
    return str(max([j - i + 1 for i in range(n) for j in range(i, n) if sum(a[i:j + 1]) == k] or [0]))


check(sol_longest_k, brute_longest_k, lambda: gen_sub_k(random.randint(1, 12)))
add('pre-c-longest-sum-k', 'Longest subarray with sum k', T, 'prefix-map', 1400, ['prefix sums', 'hashing'],
    '<p>Print the length of the longest contiguous subarray whose sum is exactly k, or 0 if there is none. Values may be negative.</p><p>Hint: store the <b>first</b> index at which each prefix sum appears.</p>',
    '<p>First line n and k (1 ≤ n ≤ 2·10<sup>5</sup>, |k| ≤ 10<sup>9</sup>). Second line n integers (|a<sub>i</sub>| ≤ 10<sup>4</sup>).</p>', '<p>One integer.</p>', sol_longest_k,
    [in_nk([1, -1, 5, -2, 3], 3), in_nk([-2, -1, 2, 1], 1)],
    [in_nk([7], 3), in_nk([3], 3), in_nk([0, 0, 0], 0), in_nk([1, 2, 3], 100)],
    gen_sub_k, large=lambda: in_nk(rand_arr(20000, -2, 2), 1),
    viz='pre-longest-k')


def sol_zero_exists(s):
    n, a = read_arr(s)
    seen, p = {0}, 0
    for x in a:
        p += x
        if p in seen:
            return 'YES'
        seen.add(p)
    return 'NO'


def brute_zero_exists(s):
    n, a = read_arr(s)
    return 'YES' if any(sum(a[i:j + 1]) == 0 for i in range(n) for j in range(i, n)) else 'NO'


check(sol_zero_exists, brute_zero_exists, lambda: arr_input(rand_arr(random.randint(1, 8), -5, 5)))
add('pre-c-zero-sum-exists', 'Is there a zero-sum stretch?', T, 'prefix-map', 1000, ['prefix sums', 'hashing'],
    '<p>Print <code>YES</code> if some non-empty contiguous subarray has sum 0, otherwise <code>NO</code>.</p>',
    arr_spec('−10<sup>9</sup>', '10<sup>9</sup>'), '<p>YES or NO.</p>', sol_zero_exists,
    [arr_input([4, 2, -3, 1, 6]), arr_input([4, 2, 0, 1, 6]), arr_input([-3, 2, 3, 1, 6])],
    [arr_input([0]), arr_input([5]), arr_input([10**9, -10**9]), arr_input([1, 2, 4, 8])],
    lambda: arr_input(rand_arr(random.randint(1, SIZE), 1, 10**9) if random.random() < 0.4 else rand_arr(random.randint(1, SIZE), -50, 50)),
    large=lambda: arr_input(list(range(1, 15001))))


def sol_zero_count(s):
    n, a = read_arr(s)
    seen, p, cnt = Counter({0: 1}), 0, 0
    for x in a:
        p += x
        cnt += seen[p]
        seen[p] += 1
    return str(cnt)


add('pre-c-count-zero-sum', 'Count zero-sum stretches', T, 'prefix-map', 1200, ['prefix sums', 'hashing'],
    '<p>Count the non-empty contiguous subarrays with sum 0. The answer can exceed 2<sup>31</sup>.</p>',
    arr_spec('−10<sup>9</sup>', '10<sup>9</sup>'), '<p>One integer.</p>', sol_zero_count,
    [arr_input([6, -1, -3, 4, -2, 2, 4, 6, -12, -7]), arr_input([1, 2, 3])],
    [arr_input([0]), arr_input([0] * 3000), arr_input([1, -1] * 1000), arr_input([10**9, -10**9, 10**9])],
    lambda: arr_input(rand_arr(random.randint(1, SIZE), -3, 3)),
    large=lambda: arr_input(rand_arr(20000, -1, 1)))


def sol_k_ones(s):
    n, k, a = read_nk(s)
    seen, p, cnt = Counter({0: 1}), 0, 0
    for x in a:
        p += x
        cnt += seen[p - k]
        seen[p] += 1
    return str(cnt)


def gen_bits(n, k=None):
    a = [random.randint(0, 1) for _ in range(n)]
    return in_nk(a, k if k is not None else random.randint(0, min(n, 6)))


add('pre-c-exactly-k-ones', 'Exactly k ones', T, 'prefix-map', 1300, ['prefix sums', 'counting'],
    '<p>The array holds only 0s and 1s. Count the non-empty contiguous subarrays that contain exactly k ones (k may be 0).</p><p>Since the values are 0 and 1, the prefix sums are at most n: an array of counts can replace the hash map.</p>',
    '<p>The first line contains n and k (1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ k ≤ n). The second line contains n values, each 0 or 1.</p>',
    '<p>One integer (it can exceed 2<sup>31</sup>).</p>', sol_k_ones,
    [in_nk([1, 0, 1, 0, 1], 2), in_nk([0, 0, 0, 0, 0], 0)],
    [in_nk([1], 1), in_nk([1], 0), in_nk([0], 1), in_nk([1] * 100, 100), in_nk([0] * 3000, 0)],
    lambda: gen_bits(random.randint(1, SIZE)),
    large=lambda: gen_bits(20000, 5))


def sol_k_odd(s):
    n, k, a = read_nk(s)
    seen, p, cnt = Counter({0: 1}), 0, 0
    for x in a:
        p += x & 1
        cnt += seen[p - k]
        seen[p] += 1
    return str(cnt)


def brute_k_odd(s):
    n, k, a = read_nk(s)
    return str(sum(1 for i in range(n) for j in range(i, n) if sum(x & 1 for x in a[i:j + 1]) == k))


check(sol_k_odd, brute_k_odd, lambda: (lambda a: in_nk(a, random.randint(1, 4)))(rand_arr(random.randint(1, 9), 1, 9)))
add('pre-c-exactly-k-odd', 'Exactly k odd numbers', T, 'prefix-map', 1400, ['prefix sums', 'counting'],
    '<p>Count the contiguous subarrays that contain exactly k odd numbers.</p><p>Replace every value by 1 if it is odd and 0 if it is even: the question becomes "subarrays with sum k".</p>',
    '<p>The first line contains n and k (1 ≤ n ≤ 2·10<sup>5</sup>, 1 ≤ k ≤ n). The second line contains n integers (1 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>).</p>',
    '<p>One integer (it can exceed 2<sup>31</sup>).</p>', sol_k_odd,
    [in_nk([1, 1, 2, 1, 1], 3), in_nk([2, 4, 6], 1), in_nk([2, 2, 2, 1, 2, 2, 1, 2, 2, 2], 2)],
    [in_nk([1], 1), in_nk([3] * 2000, 1), in_nk([10**9 - 1, 10**9], 1)],
    lambda: (lambda n: in_nk(rand_arr(n, 1, 10**9), random.randint(1, min(n, 5))))(random.randint(1, SIZE)),
    large=lambda: in_nk(rand_arr(20000, 1, 10**9), 3))


# ─────────────────────────── Balances and remainders ───────────────────────────

def sol_equal01(s):
    n, a = read_arr(s)
    first = {0: 0}
    p = best = 0
    for j, x in enumerate(a, 1):
        p += 1 if x == 1 else -1
        if p in first:
            best = max(best, j - first[p])
        else:
            first[p] = j
    return str(best)


def gen01(n=None):
    n = n or random.randint(1, SIZE)
    return arr_input([random.randint(0, 1) for _ in range(n)])


add('pre-c-equal-zero-one', 'Equal zeros and ones', T, 'balance-remainder', 1300, ['prefix sums', 'hashing'],
    '<p>The array contains only 0s and 1s. Print the length of the longest contiguous subarray with as many 0s as 1s (0 if there is none).</p><p>Hint: count a 0 as −1, and the question becomes "longest subarray with sum 0".</p>',
    '<p>First line n (1 ≤ n ≤ 2·10<sup>5</sup>). Second line n values, each 0 or 1.</p>', '<p>One integer.</p>', sol_equal01,
    [arr_input([0, 1, 0]), arr_input([0, 1, 1, 1, 0, 0, 1])],
    [arr_input([1]), arr_input([0, 0, 0]), arr_input([1, 0]), arr_input([1, 1, 0, 0, 1, 0])],
    gen01, large=lambda: gen01(20000),
    viz='pre-zero-one')


def sol_div_k(s):
    n, k, a = read_nk(s)
    cnt = Counter({0: 1})
    p = total = 0
    for x in a:
        p += x
        total += cnt[p % k]
        cnt[p % k] += 1
    return str(total)


def brute_div_k(s):
    n, k, a = read_nk(s)
    return str(sum(1 for i in range(n) for j in range(i, n) if sum(a[i:j + 1]) % k == 0))


check(sol_div_k, brute_div_k, lambda: in_nk(rand_arr(random.randint(1, 9), -9, 9), random.randint(1, 6)))
add('pre-c-divisible-k', 'Sums divisible by k', T, 'balance-remainder', 1400, ['prefix sums', 'math'],
    '<p>Count the non-empty contiguous subarrays whose sum is divisible by k. Values may be negative.</p><p>Two prefix sums with the same remainder mod k enclose such a subarray. Take care: in most languages a negative number mod k is negative.</p>',
    '<p>The first line contains n and k (1 ≤ n ≤ 2·10<sup>5</sup>, 1 ≤ k ≤ 10<sup>9</sup>). The second line contains n integers (|a<sub>i</sub>| ≤ 10<sup>9</sup>).</p>',
    '<p>One integer (it can exceed 2<sup>31</sup>).</p>', sol_div_k,
    [in_nk([4, 5, 0, -2, -3, 1], 5), in_nk([5], 9)],
    [in_nk([-1, -1, -1], 3), in_nk([7], 1), in_nk([10**9] * 5, 10**9), in_nk([-10**9, 1], 7)],
    lambda: in_nk(rand_arr(random.randint(1, SIZE), -10**9, 10**9), random.choice([1, 2, 7, 100, 10**9])),
    large=lambda: in_nk(rand_arr(15000, -10**9, 10**9), 97),
    viz='pre-mod-k')


def sol_mult_k(s):
    n, k, a = read_nk(s)
    first = {0: -1}
    p = 0
    for j, x in enumerate(a):
        p = (p + x) % k
        if p in first:
            if j - first[p] >= 2:
                return 'YES'
        else:
            first[p] = j
    return 'NO'


def brute_mult_k(s):
    n, k, a = read_nk(s)
    return 'YES' if any(sum(a[i:j + 1]) % k == 0 for i in range(n) for j in range(i + 1, n)) else 'NO'


check(sol_mult_k, brute_mult_k, lambda: in_nk(rand_arr(random.randint(1, 8), 0, 9), random.randint(1, 9)))
add('pre-c-multiple-k-exists', 'A multiple of k, length two or more', T, 'balance-remainder', 1500, ['prefix sums', 'hashing', 'math'],
    '<p>Is there a contiguous subarray of length <b>at least 2</b> whose sum is a multiple of k (0 counts as a multiple)? Print <code>YES</code> or <code>NO</code>.</p>',
    '<p>The first line contains n and k (1 ≤ n ≤ 2·10<sup>5</sup>, 1 ≤ k ≤ 10<sup>9</sup>). The second line contains n integers (0 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>).</p>',
    '<p>YES or NO.</p>', sol_mult_k,
    [in_nk([23, 2, 4, 6, 7], 6), in_nk([23, 2, 6, 4, 7], 13), in_nk([5, 0, 0, 0], 3)],
    [in_nk([6], 6), in_nk([0, 0], 1), in_nk([1, 0], 2), in_nk([10**9, 10**9], 10**9)],
    lambda: in_nk(rand_arr(random.randint(1, SIZE), 0, 10**9), random.choice([2, 7, 10**5, 10**9])),
    large=lambda: in_nk([1] + [0] * 0 + rand_arr(12000, 1, 10**9), 10**9 - 7))


def sol_more_above(s):
    n, t, a = read_nk(s)
    first = {}
    bal = best = 0
    for j, x in enumerate(a):
        bal += 1 if x > t else -1
        if bal > 0:
            best = j + 1
        elif bal - 1 in first:
            best = max(best, j - first[bal - 1])
        first.setdefault(bal, j)
    return str(best)


def brute_more_above(s):
    n, t, a = read_nk(s)
    best = 0
    for i in range(n):
        b = 0
        for j in range(i, n):
            b += 1 if a[j] > t else -1
            if b > 0:
                best = max(best, j - i + 1)
    return str(best)


check(sol_more_above, brute_more_above, lambda: in_nk(rand_arr(random.randint(1, 12), 0, 12), random.randint(3, 9)))
add('pre-c-more-above', 'More heavy days than light ones', T, 'balance-remainder', 1700, ['prefix sums', 'hashing'],
    '<p>A day is <b>heavy</b> if its value is greater than t, otherwise light. Find the longest stretch of consecutive days with strictly more heavy days than light days. Print its length, or 0.</p><p>Count heavy as +1 and light as −1: you need the longest stretch with a positive sum. Because the balance changes by exactly 1 each day, the first time the balance was <i>one lower</i> tells you where the best stretch starts.</p>',
    '<p>The first line contains n and t (1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ t ≤ 10<sup>9</sup>). The second line contains n integers (0 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>).</p>',
    '<p>One integer.</p>', sol_more_above,
    [in_nk([9, 9, 6, 0, 6, 6, 9], 8), in_nk([6, 6, 6], 8)],
    [in_nk([9], 8), in_nk([8], 8), in_nk([0, 9, 0], 8), in_nk([1, 0, 1, 0, 0, 1, 1], 0)],
    lambda: in_nk(rand_arr(random.randint(1, SIZE), 0, 20), random.randint(5, 15)),
    large=lambda: in_nk(rand_arr(15000, 0, 20), 10))


def sol_abc(s):
    w = s.strip()
    first = {(0, 0): -1}
    ca = cb = cc = 0
    best = 0
    for j, ch in enumerate(w):
        ca += ch == 'a'
        cb += ch == 'b'
        cc += ch == 'c'
        key = (ca - cb, cb - cc)
        if key in first:
            best = max(best, j - first[key])
        else:
            first[key] = j
    return str(best)


def brute_abc(s):
    w = s.strip()
    n = len(w)
    return str(max([j - i for i in range(n) for j in range(i + 1, n + 1) if w[i:j].count('a') == w[i:j].count('b') == w[i:j].count('c')] or [0]))


check(sol_abc, brute_abc, lambda: ''.join(random.choice('abc') for _ in range(random.randint(1, 12))) + '\n')
add('pre-c-equal-abc', 'Equal a, b and c', T, 'balance-remainder', 1600, ['prefix sums', 'hashing', 'strings'],
    '<p>The string contains only the letters a, b and c. Print the length of the longest substring with as many a as b as c (0 if there is none).</p><p>Two positions with the same pair (count<sub>a</sub> − count<sub>b</sub>, count<sub>b</sub> − count<sub>c</sub>) enclose such a substring.</p>',
    '<p>One line: a string of 1 to 2·10<sup>5</sup> letters, each a, b or c.</p>', '<p>One integer.</p>', sol_abc,
    ['abacabcbc\n', 'aaabbb\n'],
    ['a\n', 'abc\n', 'cba\n', 'aabbcc\n'],
    lambda: ''.join(random.choice('abc') for _ in range(random.randint(1, SIZE))) + '\n',
    large=lambda: ''.join(random.choice('abc') for _ in range(60000)) + '\n')


VOW = 'aeiou'


def sol_even_vowels(s):
    w = s.strip()
    first = {0: -1}
    mask = best = 0
    for j, ch in enumerate(w):
        i = VOW.find(ch)
        if i >= 0:
            mask ^= 1 << i
        if mask in first:
            best = max(best, j - first[mask])
        else:
            first[mask] = j
    return str(best)


def brute_even_vowels(s):
    w = s.strip()
    n = len(w)
    return str(max([j - i for i in range(n) for j in range(i + 1, n + 1) if all(w[i:j].count(v) % 2 == 0 for v in VOW)] or [0]))


check(sol_even_vowels, brute_even_vowels, lambda: ''.join(random.choice('aebxc') for _ in range(random.randint(1, 12))) + '\n')
add('pre-c-even-vowels', 'Every vowel an even number of times', T, 'balance-remainder', 1700, ['prefix sums', 'bitmask', 'strings'],
    '<p>Find the longest substring in which each of the vowels a, e, i, o, u appears an even number of times (zero is even). Print its length.</p><p>Keep a 5-bit mask of which vowels have appeared an odd number of times so far. Two positions with equal masks enclose a good substring.</p>',
    '<p>One line: 1 to 2·10<sup>5</sup> lowercase letters.</p>', '<p>One integer.</p>', sol_even_vowels,
    ['eleetminicoworoep\n', 'bcbcbc\n'],
    ['a\n', 'aa\n', 'ae\n', 'aeiouaeiou\n'],
    lambda: ''.join(random.choice('aeioubcd') for _ in range(random.randint(1, SIZE))) + '\n',
    large=lambda: ''.join(random.choice('abcdefghijklmnopqrstuvwxyz') for _ in range(60000)) + '\n')


def sol_remove_div(s):
    n, p, a = read_nk(s)
    need = sum(a) % p
    if need == 0:
        return '0'
    last = {0: -1}
    cur = 0
    best = n
    for j, x in enumerate(a):
        cur = (cur + x) % p
        want = (cur - need) % p
        if want in last:
            best = min(best, j - last[want])
        last[cur] = j
    return str(best if best < n else -1)


def brute_remove_div(s):
    n, p, a = read_nk(s)
    if sum(a) % p == 0:
        return '0'
    total = sum(a)
    best = min([j - i for i in range(n) for j in range(i + 1, n + 1) if j - i < n and (total - sum(a[i:j])) % p == 0] or [-1])
    return str(best)


check(sol_remove_div, brute_remove_div, lambda: in_nk(rand_arr(random.randint(1, 8), 1, 9), random.randint(1, 8)))
add('pre-c-remove-divisible', 'Remove the shortest stretch', T, 'balance-remainder', 1800, ['prefix sums', 'hashing', 'math'],
    '<p>Remove the shortest contiguous subarray (possibly empty, but not the whole array) so that the sum of the remaining values is divisible by p. Print its length, or <code>-1</code> if it is impossible.</p><p>If the total leaves remainder r, you need a subarray whose sum leaves remainder r: for each prefix, look up the <b>latest</b> earlier prefix with remainder (current − r) mod p.</p>',
    '<p>The first line contains n and p (1 ≤ n ≤ 2·10<sup>5</sup>, 1 ≤ p ≤ 10<sup>9</sup>). The second line contains n integers (1 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>).</p>',
    '<p>One integer.</p>', sol_remove_div,
    [in_nk([3, 1, 4, 2], 6), in_nk([6, 3, 5, 2], 9), in_nk([1, 2, 3], 7)],
    [in_nk([5], 5), in_nk([4], 5), in_nk([1, 2, 3], 3), in_nk([10**9, 10**9, 10**9], 3)],
    lambda: in_nk(rand_arr(random.randint(1, SIZE), 1, 10**9), random.choice([2, 7, 1000, 10**9])),
    large=lambda: in_nk(rand_arr(15000, 1, 10**9), 999983))


# ─────────────────────────── Difference arrays ───────────────────────────

def sol_range_add(s):
    L = s.strip().split('\n')
    n, m = ints(L[0])
    a = ints(L[1])
    D = [0] * (n + 1)
    for i in range(m):
        l, r, v = ints(L[2 + i])
        D[l] += v
        D[r + 1] -= v
    run, out = 0, []
    for i in range(n):
        run += D[i]
        out.append(a[i] + run)
    return fmt(out)


def gen_range_add(n, m):
    a = rand_arr(n, -10**6, 10**6)
    ups = []
    for _ in range(m):
        l = random.randint(0, n - 1)
        ups.append(f"{l} {random.randint(l, n - 1)} {random.randint(-10**6, 10**6)}")
    return f"{n} {m}\n{fmt(a)}\n" + '\n'.join(ups) + '\n'


add('pre-c-range-add', 'Many range additions', T, 'difference-arrays', 1200, ['prefix sums', 'difference array'],
    '<p>Apply m updates to the array; each adds v to every element with index in [l, r]. Print the final array.</p><p>Doing each update element by element is O(n · m): use a difference array.</p>',
    '<p>Line 1: n m (≤ 2·10<sup>5</sup>). Line 2: n integers. Next m lines: l r v (0 ≤ l ≤ r &lt; n, |v| ≤ 10<sup>6</sup>).</p>',
    '<p>The final array.</p>', sol_range_add,
    ["6 2\n0 0 0 0 0 0\n1 3 3\n2 5 2\n"], ["1 1\n5\n0 0 -5\n"],
    lambda: gen_range_add(random.randint(1, SIZE), random.randint(1, SIZE)),
    large=lambda: gen_range_add(6000, 6000),
    viz='pre-diff')


def sol_car_pool(s):
    v = ints(s)
    n, c = v[0], v[1]
    D = [0] * 1002
    for i in range(n):
        p, f, t = v[2 + 3 * i:5 + 3 * i]
        D[f] += p
        D[t] -= p
    run = 0
    for x in D:
        run += x
        if run > c:
            return 'NO'
    return 'YES'


def brute_car_pool(s):
    v = ints(s)
    n, c = v[0], v[1]
    trips = [v[2 + 3 * i:5 + 3 * i] for i in range(n)]
    for stop in range(1001):
        if sum(p for p, f, t in trips if f <= stop < t) > c:
            return 'NO'
    return 'YES'


def in_trips(c, trips):
    return f"{len(trips)} {c}\n" + '\n'.join(f"{p} {f} {t}" for p, f, t in trips) + '\n'


def gen_trips(n, maxstop=1000, maxp=100):
    trips = []
    for _ in range(n):
        f = random.randint(0, maxstop - 1)
        trips.append((random.randint(1, maxp), f, random.randint(f + 1, maxstop)))
    return trips


check(sol_car_pool, brute_car_pool, lambda: in_trips(random.randint(1, 15), gen_trips(random.randint(1, 5), 10, 6)), 120)
add('pre-c-car-pool', 'Car pool', T, 'difference-arrays', 1300, ['prefix sums', 'difference array'],
    '<p>A car drives along a road through stops 0, 1, …, 1000 and has c seats. Trip i picks up p<sub>i</sub> passengers at stop from<sub>i</sub> and drops them at stop to<sub>i</sub> (they free their seats at that stop). Can the car carry every trip? Print <code>YES</code> or <code>NO</code>.</p>',
    '<p>The first line contains n and c (1 ≤ n ≤ 10<sup>5</sup>, 1 ≤ c ≤ 10<sup>9</sup>). Each of the next n lines contains p from to (1 ≤ p ≤ 100, 0 ≤ from &lt; to ≤ 1000).</p>',
    '<p>YES or NO.</p>', sol_car_pool,
    [in_trips(4, [(2, 1,5), (3, 3, 7)]), in_trips(5, [(2, 1, 5), (3, 3, 7)]), in_trips(3, [(2, 1, 5), (3, 5, 7)])],
    [in_trips(1, [(1, 0, 1000)]), in_trips(99, [(100, 0, 1)]), in_trips(100, [(50, 0, 10), (50, 5, 10)])],
    lambda: (lambda tr: in_trips(random.randint(1, sum(p for p, _, _ in tr)), tr))(gen_trips(random.randint(1, 2000))),
    large=lambda: (lambda tr: in_trips(random.randint(1, 5000), tr))(gen_trips(15000)))


def sol_rooms(s):
    v = ints(s)
    n = v[0]
    D = Counter()
    for i in range(n):
        D[v[1 + 2 * i]] += 1
        D[v[2 + 2 * i]] -= 1
    run = best = 0
    for t in sorted(D):
        run += D[t]
        best = max(best, run)
    return str(best)


def in_meetings(ms):
    return f"{len(ms)}\n" + '\n'.join(f"{s} {e}" for s, e in ms) + '\n'


def gen_meetings(n, T=10**6, maxlen=None):
    out = []
    for _ in range(n):
        s = random.randint(0, T - 1)
        out.append((s, random.randint(s + 1, min(T, s + (maxlen or T)))))
    return out


add('pre-c-max-rooms', 'Meeting rooms', T, 'difference-arrays', 1200, ['prefix sums', 'difference array', 'sweep line'],
    '<p>n meetings are given as half-open time intervals [s, e): a meeting ending at time e frees its room for a meeting starting at e. What is the smallest number of rooms that can hold all meetings?</p><p>That is the largest number of meetings running at the same moment: +1 at every start, −1 at every end, and the biggest running total.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 2·10<sup>5</sup>). Each of the next n lines contains s and e (0 ≤ s &lt; e ≤ 10<sup>6</sup>).</p>',
    '<p>One integer.</p>', sol_rooms,
    [in_meetings([(0, 30), (5, 10), (15, 20)]), in_meetings([(1, 4), (4, 6), (6, 9)])],
    [in_meetings([(0, 1)]), in_meetings([(0, 10**6)] * 5), in_meetings([(1, 5), (2, 5), (5, 8)])],
    lambda: in_meetings(gen_meetings(random.randint(1, SIZE), random.choice([20, 1000, 10**6]))),
    large=lambda: in_meetings(gen_meetings(15000, 10**6, 5000)))


def sol_covered(s):
    v = ints(s)
    n, k = v[0], v[1]
    D = [0] * (10**6 + 2)
    for i in range(n):
        D[v[2 + 2 * i]] += 1
        D[v[3 + 2 * i] + 1] -= 1
    run = cnt = 0
    for x in D:
        run += x
        if run >= k:
            cnt += 1
    return str(cnt)


def in_segs(k, segs):
    return f"{len(segs)} {k}\n" + '\n'.join(f"{l} {r}" for l, r in segs) + '\n'


def gen_segs(n, T=10**6, maxlen=None):
    out = []
    for _ in range(n):
        l = random.randint(0, T)
        out.append((l, random.randint(l, min(T, l + (maxlen or T)))))
    return out


add('pre-c-covered-k', 'Points covered k times', T, 'difference-arrays', 1400, ['prefix sums', 'difference array'],
    '<p>n segments [l, r] are drawn on the number line (both ends included). Count the integer points that lie in <b>at least k</b> segments.</p>',
    '<p>The first line contains n and k (1 ≤ n ≤ 2·10<sup>5</sup>, 1 ≤ k ≤ n). Each of the next n lines contains l and r (0 ≤ l ≤ r ≤ 10<sup>6</sup>).</p>',
    '<p>One integer.</p>', sol_covered,
    [in_segs(2, [(1, 5), (3, 8), (6, 9)]), in_segs(1, [(0, 0), (0, 0)])],
    [in_segs(1, [(0, 10**6)]), in_segs(3, [(1, 2), (2, 3)]), in_segs(2, [(5, 5), (5, 5), (6, 6)])],
    lambda: (lambda n: in_segs(random.randint(1, n), gen_segs(n, random.choice([30, 10**6]))))(random.randint(1, 1500)),
    n_rand=6, large=lambda: in_segs(4, gen_segs(15000, 10**6, 3000)))


# ─────────────────────────── 2D prefix sums ───────────────────────────

def sol_sum2d(s):
    L = lines_of(s)
    R, C, q = map(int, L[0].split())
    M = [list(map(int, L[1 + i].split())) for i in range(R)]
    P = [[0] * (C + 1) for _ in range(R + 1)]
    for i in range(R):
        for j in range(C):
            P[i + 1][j + 1] = M[i][j] + P[i][j + 1] + P[i + 1][j] - P[i][j]
    out = []
    for line in L[1 + R:1 + R + q]:
        r1, c1, r2, c2 = map(int, line.split())
        out.append(P[r2 + 1][c2 + 1] - P[r1][c2 + 1] - P[r2 + 1][c1] + P[r1][c1])
    return '\n'.join(map(str, out))


def gen_sum2d(R=None, C=None, q=None, big=10**9):
    R = R or random.randint(1, 30)
    C = C or random.randint(1, 30)
    q = q or random.randint(1, 200)
    rows = [' '.join(str(random.randint(-big, big)) for _ in range(C)) for _ in range(R)]
    qs = []
    for _ in range(q):
        r1, r2 = sorted(random.randint(0, R - 1) for _ in range(2))
        c1, c2 = sorted(random.randint(0, C - 1) for _ in range(2))
        qs.append(f"{r1} {c1} {r2} {c2}")
    return f"{R} {C} {q}\n" + '\n'.join(rows) + '\n' + '\n'.join(qs) + '\n'


add('pre-c-range-sum-2d', 'Rectangle sum queries', T, 'prefix-2d', 1300, ['prefix sums', '2d'],
    '<p>Answer q queries on an R × C matrix: each gives a rectangle by its top-left (r1, c1) and bottom-right (r2, c2) corners (0-based, inclusive) and asks for the sum of the values inside.</p><p>Build a 2D prefix sum once; each query is then four lookups (inclusion–exclusion).</p>',
    '<p>First line R C q (1 ≤ R, C ≤ 500, 1 ≤ q ≤ 2·10<sup>5</sup>). Next R lines: C integers each (|v| ≤ 10<sup>9</sup>). Next q lines: r1 c1 r2 c2 with r1 ≤ r2, c1 ≤ c2.</p>', '<p>q lines, one sum each.</p>', sol_sum2d,
    ["3 4 3\n3 0 1 4\n5 6 3 2\n1 2 0 1\n0 0 1 1\n1 1 2 3\n0 0 2 3\n"],
    ["1 1 1\n-7\n0 0 0 0\n", "2 2 2\n1000000000 1000000000\n1000000000 1000000000\n0 0 1 1\n1 0 1 1\n"],
    gen_sum2d, n_rand=6, large=lambda: gen_sum2d(60, 60, 2000),
    viz='pre-2d-query')


def sol_add2d(s):
    L = lines_of(s)
    R, C, m = map(int, L[0].split())
    M = [list(map(int, L[1 + i].split())) for i in range(R)]
    D = [[0] * (C + 1) for _ in range(R + 1)]
    for line in L[1 + R:1 + R + m]:
        r1, c1, r2, c2, v = map(int, line.split())
        D[r1][c1] += v
        D[r1][c2 + 1] -= v
        D[r2 + 1][c1] -= v
        D[r2 + 1][c2 + 1] += v
    for i in range(R + 1):
        for j in range(C + 1):
            D[i][j] += (D[i - 1][j] if i else 0) + (D[i][j - 1] if j else 0) - (D[i - 1][j - 1] if i and j else 0)
    return '\n'.join(fmt(M[i][j] + D[i][j] for j in range(C)) for i in range(R))


def gen_add2d(R=None, C=None, m=None):
    R = R or random.randint(1, 30)
    C = C or random.randint(1, 30)
    m = m or random.randint(1, 300)
    rows = [' '.join(str(random.randint(-10**6, 10**6)) for _ in range(C)) for _ in range(R)]
    ups = []
    for _ in range(m):
        r1, r2 = sorted(random.randint(0, R - 1) for _ in range(2))
        c1, c2 = sorted(random.randint(0, C - 1) for _ in range(2))
        ups.append(f"{r1} {c1} {r2} {c2} {random.randint(-10**6, 10**6)}")
    return f"{R} {C} {m}\n" + '\n'.join(rows) + '\n' + '\n'.join(ups) + '\n'


add('pre-c-range-add-2d', 'Rectangle updates', T, 'prefix-2d', 1400, ['prefix sums', 'difference array', '2d'],
    '<p>Apply m updates to an R × C matrix; each adds v to every cell of the rectangle (r1, c1)–(r2, c2) (0-based, inclusive). Print the final matrix.</p><p>Each update should cost O(1): write four corners of a 2D difference array, then take its 2D prefix sum once.</p>',
    '<p>First line R C m (1 ≤ R, C ≤ 500, 1 ≤ m ≤ 2·10<sup>5</sup>). Next R lines: C integers (|v| ≤ 10<sup>6</sup>). Next m lines: r1 c1 r2 c2 v (r1 ≤ r2, c1 ≤ c2, |v| ≤ 10<sup>6</sup>).</p>', '<p>R lines with C integers each.</p>', sol_add2d,
    ["3 3 2\n0 0 0\n0 0 0\n0 0 0\n0 0 1 1 5\n1 1 2 2 -2\n"],
    ["1 1 1\n4\n0 0 0 0 -4\n", "2 3 1\n1 2 3\n4 5 6\n0 0 1 2 1000000\n"],
    gen_add2d, n_rand=6, large=lambda: gen_add2d(50, 50, 3000),
    viz='pre-2d-diff')


def sol_best_square(s):
    L = lines_of(s)
    R, C, k = map(int, L[0].split())
    M = [list(map(int, L[1 + i].split())) for i in range(R)]
    P = [[0] * (C + 1) for _ in range(R + 1)]
    for i in range(R):
        for j in range(C):
            P[i + 1][j + 1] = M[i][j] + P[i][j + 1] + P[i + 1][j] - P[i][j]
    return str(max(P[i + k][j + k] - P[i][j + k] - P[i + k][j] + P[i][j] for i in range(R - k + 1) for j in range(C - k + 1)))


def gen_square(R, C, big=10**6):
    rows = [' '.join(str(random.randint(-big, big)) for _ in range(C)) for _ in range(R)]
    return f"{R} {C} {random.randint(1, min(R, C))}\n" + '\n'.join(rows) + '\n'


add('pre-c-best-square', 'Best k × k square', T, 'prefix-2d', 1400, ['prefix sums', '2d'],
    '<p>Print the largest sum of a k × k square of cells in the R × C matrix.</p>',
    '<p>The first line contains R, C and k (1 ≤ R, C ≤ 500, 1 ≤ k ≤ min(R, C)). Each of the next R lines contains C integers (|v| ≤ 10<sup>6</sup>).</p>',
    '<p>One integer.</p>', sol_best_square,
    ["3 4 2\n3 0 1 4\n5 6 3 2\n1 2 0 1\n", "2 2 2\n-1 -2\n-3 -4\n"],
    ["1 1 1\n-5\n", "2 3 1\n1 9 2\n3 4 5\n"],
    lambda: gen_square(random.randint(1, 40), random.randint(1, 40)),
    n_rand=6, large=lambda: gen_square(150, 150))


def sol_max_sub(s):
    L = lines_of(s)
    R, C = map(int, L[0].split())
    M = [list(map(int, L[1 + i].split())) for i in range(R)]
    best = -10**18
    for top in range(R):
        col = [0] * C
        for bot in range(top, R):
            run = 0
            for j in range(C):
                col[j] += M[bot][j]
                run = max(col[j], run + col[j])
                best = max(best, run)
    return str(best)


def brute_max_sub(s):
    L = lines_of(s)
    R, C = map(int, L[0].split())
    M = [list(map(int, L[1 + i].split())) for i in range(R)]
    return str(max(sum(M[i][j] for i in range(r1, r2 + 1) for j in range(c1, c2 + 1)) for r1 in range(R) for r2 in range(r1, R) for c1 in range(C) for c2 in range(c1, C)))


def gen_mat(R, C, lo=-9, hi=9):
    return f"{R} {C}\n" + '\n'.join(' '.join(str(random.randint(lo, hi)) for _ in range(C)) for _ in range(R)) + '\n'


check(sol_max_sub, brute_max_sub, lambda: gen_mat(random.randint(1, 4), random.randint(1, 4)), 150)
add('pre-c-max-submatrix', 'Maximum sum rectangle', T, 'prefix-2d', 1800, ['prefix sums', '2d', 'kadane'],
    '<p>Print the largest sum of a non-empty rectangle of cells in the R × C matrix.</p><p>Fix the top and bottom rows; the column sums between them form a 1D array, and the best stretch of it is Kadane\'s maximum subarray. With running column sums this is O(R² · C).</p>',
    '<p>The first line contains R and C (1 ≤ R, C ≤ 100). Each of the next R lines contains C integers (|v| ≤ 10<sup>6</sup>).</p>',
    '<p>One integer.</p>', sol_max_sub,
    ["4 5\n1 2 -1 -4 -20\n-8 -3 4 2 1\n3 8 10 1 3\n-4 -1 1 7 -6\n", "2 2\n-3 -1\n-4 -2\n"],
    ["1 1\n5\n", "1 3\n-1 5 -1\n", "3 1\n2\n-1\n2\n"],
    lambda: gen_mat(random.randint(1, 40), random.randint(1, 40), -10**6, 10**6),
    n_rand=6, large=lambda: gen_mat(100, 100, -10**6, 10**6))


# ─────────────────────────── Beyond sums ───────────────────────────

def sol_rxor(s):
    L = s.strip().split('\n')
    n, q = ints(L[0])
    X = [0]
    for x in ints(L[1]):
        X.append(X[-1] ^ x)
    out = []
    for i in range(q):
        l, r = ints(L[2 + i])
        out.append(str(X[r + 1] ^ X[l]))
    return '\n'.join(out)


add('pre-c-range-xor', 'Range XOR queries', T, 'beyond-sums', 1100, ['prefix sums', 'bits'],
    '<p>Answer q queries: each gives l and r (0-based, inclusive) and asks for a<sub>l</sub> XOR a<sub>l+1</sub> XOR … XOR a<sub>r</sub>.</p>',
    '<p>Line 1: n q (1 ≤ n, q ≤ 2·10<sup>5</sup>). Line 2: n integers (0 ≤ a<sub>i</sub> &lt; 2<sup>30</sup>). Next q lines: l r (0 ≤ l ≤ r &lt; n).</p>',
    '<p>q lines, one value each.</p>', sol_rxor,
    ["6 3\n5 3 8 6 1 4\n1 3\n0 5\n2 2\n"], ["1 1\n0\n0 0\n", "2 1\n1073741823 1073741823\n0 1\n"],
    lambda: (lambda n: in_range(rand_arr(n, 0, 2**30 - 1), queries(n, random.randint(1, SIZE))))(random.randint(1, SIZE)),
    large=lambda: in_range(rand_arr(8000, 0, 2**30 - 1), queries(8000, 8000)),
    viz='pre-xor')


def sol_prod_except(s):
    n, a = read_arr(s)
    pre = [1] * (n + 1)
    for i in range(n):
        pre[i + 1] = pre[i] * a[i] % MOD
    out, suf = [0] * n, 1
    for i in range(n - 1, -1, -1):
        out[i] = pre[i] * suf % MOD
        suf = suf * a[i] % MOD
    return fmt(out)


def gen_prod(n=None):
    n = n or random.randint(1, SIZE)
    return arr_input([random.choice([0, 1, 2, random.randint(0, 10**9)]) if random.random() < 0.2 else random.randint(1, 10**9) for _ in range(n)])


add('pre-c-product-except', 'Product of array except self', T, 'beyond-sums', 1300, ['prefix sums', 'prefix products'],
    '<p>For every index i print the product of all elements <b>except</b> a<sub>i</sub>, modulo 10<sup>9</sup> + 7.</p><p>Division is not allowed (and does not work with zeros or under a modulus): combine a prefix product and a suffix product.</p>',
    '<p>First line n (1 ≤ n ≤ 2·10<sup>5</sup>). Second line n integers (0 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>).</p>', '<p>n integers. For n = 1 the empty product is 1.</p>', sol_prod_except,
    [arr_input([1, 2, 3, 4]), arr_input([0, 5, 2, 0, 3])],
    [arr_input([7]), arr_input([0]), arr_input([0, 0]), arr_input([10**9, 10**9, 10**9])],
    gen_prod, large=lambda: gen_prod(12000),
    viz='pre-product')


def sol_char_q(s):
    L = s.strip().split('\n')
    w = L[0].strip()
    q = int(L[1])
    C = [[0] * (len(w) + 1) for _ in range(26)]
    for i, ch in enumerate(w):
        for c in range(26):
            C[c][i + 1] = C[c][i]
        C[ord(ch) - 97][i + 1] += 1
    out = []
    for i in range(q):
        l, r, ch = L[2 + i].split()
        c = ord(ch) - 97
        out.append(str(C[c][int(r) + 1] - C[c][int(l)]))
    return '\n'.join(out)


def gen_char_q(n, q, alpha='abcdefghijklmnopqrstuvwxyz'):
    w = ''.join(random.choice(alpha) for _ in range(n))
    qs = []
    for _ in range(q):
        l = random.randint(0, n - 1)
        qs.append(f"{l} {random.randint(l, n - 1)} {random.choice(alpha)}")
    return f"{w}\n{q}\n" + '\n'.join(qs) + '\n'


add('pre-c-char-queries', 'Letter count queries', T, 'beyond-sums', 1100, ['prefix sums', 'strings'],
    '<p>Given a string, answer q queries "l r c": how many times does the letter c occur in s[l..r] (0-based, inclusive)?</p><p>Keep one prefix-count array per letter: 26 arrays of length n + 1.</p>',
    '<p>Line 1: a string of 1 to 10<sup>5</sup> lowercase letters. Line 2: q (1 ≤ q ≤ 10<sup>5</sup>). Next q lines: l r c (0 ≤ l ≤ r &lt; n, c a lowercase letter).</p>',
    '<p>q lines, one count each.</p>', sol_char_q,
    ["education\n3\n0 3 e\n2 6 a\n0 8 z\n"], ["a\n1\n0 0 a\n", "zzzz\n2\n1 2 z\n0 3 y\n"],
    lambda: gen_char_q(random.randint(1, SIZE), random.randint(1, SIZE), random.choice(['abc', 'abcdefghijklmnopqrstuvwxyz'])),
    large=lambda: gen_char_q(30000, 8000),
    viz='pre-count')


def sol_xor_k(s):
    n, k, a = read_nk(s)
    seen, x, cnt = Counter({0: 1}), 0, 0
    for v in a:
        x ^= v
        cnt += seen[x ^ k]
        seen[x] += 1
    return str(cnt)


def brute_xor_k(s):
    n, k, a = read_nk(s)
    cnt = 0
    for i in range(n):
        x = 0
        for j in range(i, n):
            x ^= a[j]
            cnt += x == k
    return str(cnt)


check(sol_xor_k, brute_xor_k, lambda: in_nk(rand_arr(random.randint(1, 10), 0, 7), random.randint(0, 7)))
add('pre-c-xor-k-count', 'Subarrays with XOR k', T, 'beyond-sums', 1500, ['prefix sums', 'bits', 'hashing'],
    '<p>Count the contiguous subarrays whose XOR is exactly k.</p><p>The XOR of a[i..j] is X[j + 1] XOR X[i]; it equals k exactly when X[i] = X[j + 1] XOR k.</p>',
    '<p>The first line contains n and k (1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ k &lt; 2<sup>30</sup>). The second line contains n integers (0 ≤ a<sub>i</sub> &lt; 2<sup>30</sup>).</p>',
    '<p>One integer (it can exceed 2<sup>31</sup>).</p>', sol_xor_k,
    [in_nk([4, 2, 2, 6, 4], 6), in_nk([5, 6, 7, 8, 9], 5)],
    [in_nk([0], 0), in_nk([0] * 3000, 0), in_nk([2**30 - 1, 2**30 - 1], 0), in_nk([1, 2, 3], 7)],
    lambda: in_nk(rand_arr(random.randint(1, SIZE), 0, random.choice([7, 2**30 - 1])), random.randint(0, 7)),
    large=lambda: in_nk(rand_arr(20000, 0, 15), 5))


def sol_gcd_except(s):
    n, a = read_arr(s)
    pre = [0] * (n + 1)
    for i in range(n):
        pre[i + 1] = math.gcd(pre[i], a[i])
    out, suf = [0] * n, 0
    for i in range(n - 1, -1, -1):
        out[i] = math.gcd(pre[i], suf)
        suf = math.gcd(suf, a[i])
    return fmt(out)


def brute_gcd_except(s):
    n, a = read_arr(s)
    out = []
    for i in range(n):
        g = 0
        for j in range(n):
            if j != i:
                g = math.gcd(g, a[j])
        out.append(g)
    return fmt(out)


def gen_gcd(n):
    g = random.choice([1, 2, 6, 12, 1000])
    return arr_input([g * random.randint(1, 10**9 // g) for _ in range(n)])


check(sol_gcd_except, brute_gcd_except, lambda: gen_gcd(random.randint(1, 7)))
add('pre-c-gcd-except', 'GCD of all the others', T, 'beyond-sums', 1300, ['prefix sums', 'math'],
    '<p>For every index i, print the greatest common divisor of all the values <b>except</b> a<sub>i</sub>. For n = 1, print 0 (the gcd of nothing).</p><p>GCD cannot be "undone" like a sum, but a prefix gcd and a suffix gcd still give "everything except i".</p>',
    arr_spec('1', '10<sup>9</sup>'), '<p>n integers.</p>', sol_gcd_except,
    [arr_input([12, 18, 8, 30]), arr_input([7, 14, 21])],
    [arr_input([5]), arr_input([4, 6]), arr_input([10**9, 10**9, 10**9])],
    lambda: gen_gcd(random.randint(1, SIZE)),
    large=lambda: gen_gcd(12000))
