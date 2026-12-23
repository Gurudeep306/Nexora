"""Merge, quick and counting sort — judged problems."""
import math
import random
from collections import Counter
from functools import cmp_to_key
from lib import *  # noqa: F401,F403

T = 'sorting-advanced'


def read_arr(s):
    v = ints(s)
    return v[0], v[1:1 + v[0]]


def read_nk(s):
    v = ints(s)
    return v[0], v[1], v[2:2 + v[0]]


def read_two(s):
    v = ints(s)
    n = v[0]
    a = v[1:1 + n]
    m = v[1 + n]
    return a, v[2 + n:2 + n + m]


def in_arr(a):
    return f"{len(a)}\n{fmt(a)}\n"


def in_nk(a, k):
    return f"{len(a)} {k}\n{fmt(a)}\n"


def in_two(a, b):
    return f"{len(a)}\n{fmt(a)}\n{len(b)}\n{fmt(b)}\n"


def rand_arr(n, lo, hi):
    return [random.randint(lo, hi) for _ in range(n)]


def gen_arr(lo, hi, nmax=SIZE, nmin=1):
    return in_arr(rand_arr(random.randint(nmin, nmax), lo, hi))


def gen_perm(nmax=SIZE, nmin=1):
    n = random.randint(nmin, nmax)
    p = list(range(1, n + 1))
    random.shuffle(p)
    return p


def check(fast, brute, gen, rounds=300):
    for _ in range(rounds):
        s = gen()
        assert fast(s) == brute(s), (s, fast(s), brute(s))


def inversions_brute(a):
    return sum(1 for i in range(len(a)) for j in range(i + 1, len(a)) if a[i] > a[j])


def sort_count(a):
    """Merge sort that also counts inversions."""
    if len(a) <= 1:
        return a, 0
    mid = len(a) // 2
    L, x = sort_count(a[:mid])
    R, y = sort_count(a[mid:])
    out, i, j, inv = [], 0, 0, x + y
    while i < len(L) and j < len(R):
        if L[i] <= R[j]:
            out.append(L[i])
            i += 1
        else:
            inv += len(L) - i
            out.append(R[j])
            j += 1
    return out + L[i:] + R[j:], inv


class BIT:
    def __init__(self, n):
        self.n, self.t = n, [0] * (n + 1)

    def add(self, i, v=1):
        i += 1
        while i <= self.n:
            self.t[i] += v
            i += i & -i

    def sum(self, i):
        """Sum of positions 0..i − 1."""
        r = 0
        while i > 0:
            r += self.t[i]
            i -= i & -i
        return r


def ranks(a):
    keys = sorted(set(a))
    pos = {v: i for i, v in enumerate(keys)}
    return [pos[x] for x in a], len(keys)


ARR_SPEC = '<p>The first line contains n (1 ≤ n ≤ 2·10<sup>5</sup>). The second line contains n integers (|a<sub>i</sub>| ≤ 10<sup>9</sup>).</p>'
SMALL_SPEC = '<p>The first line contains n (1 ≤ n ≤ 2000). The second line contains n integers (|a<sub>i</sub>| ≤ 10<sup>9</sup>).</p>'
TWO_SPEC = '<p>The first line contains n (1 ≤ n ≤ 2·10<sup>5</sup>) and the second line n integers in non-decreasing order. The third line contains m (1 ≤ m ≤ 2·10<sup>5</sup>) and the fourth line m integers in non-decreasing order. All values satisfy |x| ≤ 10<sup>9</sup>.</p>'
PERM_SPEC = '<p>The first line contains n (1 ≤ n ≤ 2·10<sup>5</sup>). The second line contains a permutation of 1 … n.</p>'


def gen_sorted_two(lo, hi, nmax=SIZE):
    a = sorted(rand_arr(random.randint(1, nmax), lo, hi))
    b = sorted(rand_arr(random.randint(1, nmax), lo, hi))
    return in_two(a, b)


# ─────────────────────────── Merge sort ───────────────────────────

def sol_merge_two(s):
    a, b = read_two(s)
    out, i, j = [], 0, 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            out.append(a[i])
            i += 1
        else:
            out.append(b[j])
            j += 1
    return fmt(out + a[i:] + b[j:])


check(sol_merge_two, lambda s: fmt(sorted(sum(read_two(s), []))), lambda: gen_sorted_two(-9, 9, 8))
add('sa-c-merge-two', 'Merge two sorted lists', T, 'merge-sort', 800, ['sorting', 'two pointers'],
    '<p>Two lists are each sorted in non-decreasing order. Print all their values as one sorted list.</p><p>Compare the two fronts and take the smaller one: n + m steps, with no sorting at all.</p>',
    TWO_SPEC, '<p>The n + m values in non-decreasing order, separated by spaces.</p>', sol_merge_two,
    [in_two([2, 5, 7, 9], [1, 3, 6, 10, 12]), in_two([1, 1, 4], [1, 2])],
    [in_two([5], [5]), in_two([1, 2, 3], [4, 5, 6]), in_two([4, 5, 6], [1, 2, 3]), in_two([-10**9], [10**9])],
    lambda: gen_sorted_two(-10**9, 10**9), large=lambda: gen_sorted_two(-10**9, 10**9, LARGE),
    viz='sa-merge')


def bottom_up_rounds(a):
    a = a[:]
    n, rows, w = len(a), [], 1
    while w < n:
        out = []
        for lo in range(0, n, 2 * w):
            L, R = a[lo:lo + w], a[lo + w:lo + 2 * w]
            i = j = 0
            while i < len(L) and j < len(R):
                if L[i] <= R[j]:
                    out.append(L[i])
                    i += 1
                else:
                    out.append(R[j])
                    j += 1
            out += L[i:] + R[j:]
        a = out
        rows.append(fmt(a))
        w *= 2
    return rows


def sol_bottom_up(s):
    n, a = read_arr(s)
    return '\n'.join(bottom_up_rounds(a))


def brute_bottom_up(s):
    n, a = read_arr(s)
    rows, w = [], 1
    while w < n:
        w *= 2
        a = [x for lo in range(0, n, w) for x in sorted(a[lo:lo + w])]
        rows.append(fmt(a))
    return '\n'.join(rows)


check(sol_bottom_up, brute_bottom_up, lambda: gen_arr(-9, 9, 13, 2))
add('sa-c-bottom-up', 'Bottom-up merge sort, round by round', T, 'merge-sort', 1100, ['sorting', 'simulation'],
    '<p>Run bottom-up merge sort. Round 1 merges neighbouring runs of length 1 into runs of length 2: a[0..1], a[2..3], and so on. Round 2 merges runs of length 2 into runs of length 4, and so on, while the run length is less than n. A run at the end with no partner, or a shorter partner, is merged as it is.</p><p>Print the array after every round.</p>',
    '<p>The first line contains n (2 ≤ n ≤ 1000). The second line contains n integers (|a<sub>i</sub>| ≤ 10<sup>9</sup>).</p>',
    '<p>One line per round: the array after that round, values separated by spaces.</p>', sol_bottom_up,
    [in_arr([6, 3, 8, 1, 7, 2, 5, 4]), in_arr([5, 1, 4, 2, 3])],
    [in_arr([2, 1]), in_arr([1, 2, 3]), in_arr([3, 3, 3, 3]), in_arr(list(range(9, 0, -1)))],
    lambda: gen_arr(-10**9, 10**9, 300, 2), n_rand=6,
    viz='sa-bottom-up')


def merge_comparisons(a):
    cnt = 0

    def rec(lo, hi):
        nonlocal cnt
        if lo >= hi:
            return
        mid = (lo + hi) // 2
        rec(lo, mid)
        rec(mid + 1, hi)
        L, R = a[lo:mid + 1], a[mid + 1:hi + 1]
        i = j = 0
        k = lo
        while i < len(L) and j < len(R):
            cnt += 1
            if L[i] <= R[j]:
                a[k] = L[i]
                i += 1
            else:
                a[k] = R[j]
                j += 1
            k += 1
        for x in L[i:] + R[j:]:
            a[k] = x
            k += 1

    rec(0, len(a) - 1)
    return cnt


def sol_merge_cmp(s):
    n, a = read_arr(s)
    return str(merge_comparisons(a))


add('sa-c-merge-comparisons', 'Comparisons made by merge sort', T, 'merge-sort', 1300, ['sorting', 'divide and conquer'],
    '<p>Run this merge sort on the array and print how many comparisons it makes.</p><pre>sort(lo, hi):\n  if lo ≥ hi: return\n  mid = ⌊(lo + hi) / 2⌋\n  sort(lo, mid); sort(mid + 1, hi)\n  merge a[lo..mid] and a[mid+1..hi]:\n    while both parts have values left:\n      compare the two fronts (one comparison), take the smaller (the left one on a tie)\n    copy what is left, with no more comparisons</pre><p>The answer depends on the input: a merge stops comparing as soon as one part runs out.</p>',
    ARR_SPEC, '<p>One integer: the number of comparisons.</p>', sol_merge_cmp,
    [in_arr([38, 27, 43, 3, 9, 82, 10, 5]), in_arr([1, 2, 3, 4])],
    [in_arr([7]), in_arr([2, 1]), in_arr([5, 5, 5, 5, 5]), in_arr(list(range(16, 0, -1)))],
    lambda: gen_arr(-10**9, 10**9), large=lambda: gen_arr(-10**9, 10**9, LARGE),
    viz='sa-merge-sort')


def sol_squares(s):
    n, a = read_arr(s)
    out, i, j = [], 0, n - 1
    while i <= j:
        if abs(a[i]) > abs(a[j]):
            out.append(a[i] * a[i])
            i += 1
        else:
            out.append(a[j] * a[j])
            j -= 1
    return fmt(out[::-1])


def gen_sorted(lo, hi, nmax=SIZE):
    return in_arr(sorted(rand_arr(random.randint(1, nmax), lo, hi)))


check(sol_squares, lambda s: fmt(sorted(x * x for x in read_arr(s)[1])), lambda: gen_sorted(-9, 9, 9))
add('sa-c-sorted-squares', 'Squares of a sorted array', T, 'merge-sort', 900, ['sorting', 'two pointers'],
    '<p>The array is sorted in non-decreasing order and may contain negative values. Print the squares of all values, in non-decreasing order.</p><p>Squaring sorts the negatives backwards. Can you do it in O(n), merging from both ends, without sorting again?</p>',
    '<p>The first line contains n (1 ≤ n ≤ 2·10<sup>5</sup>). The second line contains n integers in non-decreasing order (|a<sub>i</sub>| ≤ 10<sup>4</sup>).</p>',
    '<p>The n squares in non-decreasing order, separated by spaces.</p>', sol_squares,
    [in_arr([-4, -1, 0, 3, 10]), in_arr([-7, -3, 2, 3, 11])],
    [in_arr([0]), in_arr([-5, -4, -3]), in_arr([1, 2, 3]), in_arr([-10**4, 10**4])],
    lambda: gen_sorted(-10**4, 10**4), large=lambda: gen_sorted(-10**4, 10**4, LARGE),
    viz='sa-merge')


def sol_common(s):
    a, b = read_two(s)
    out, i, j = [], 0, 0
    while i < len(a) and j < len(b):
        if a[i] < b[j]:
            i += 1
        elif a[i] > b[j]:
            j += 1
        else:
            out.append(a[i])
            i += 1
            j += 1
    return fmt(out) if out else 'NONE'


def brute_common(s):
    a, b = read_two(s)
    c = Counter(a) & Counter(b)
    out = sorted(c.elements())
    return fmt(out) if out else 'NONE'


check(sol_common, brute_common, lambda: gen_sorted_two(0, 6, 8))
add('sa-c-common-sorted', 'Common values of two sorted lists', T, 'merge-sort', 900, ['sorting', 'two pointers'],
    '<p>Two lists are each sorted in non-decreasing order. Print the values they have in common, each as many times as it appears in <b>both</b> lists (the smaller of its two counts), in non-decreasing order. If they share nothing, print <code>NONE</code>.</p>',
    TWO_SPEC, '<p>The common values separated by spaces, or <code>NONE</code>.</p>', sol_common,
    [in_two([1, 2, 2, 3, 5], [2, 2, 2, 5, 8]), in_two([1, 3], [2, 4])],
    [in_two([4], [4]), in_two([1, 1, 1], [1]), in_two([-5, 0, 5], [-5, 0, 5])],
    lambda: gen_sorted_two(-50, 50), large=lambda: gen_sorted_two(-3000, 3000, LARGE),
    viz='sa-merge')


def sol_median_two(s):
    a, b = read_two(s)
    target = (len(a) + len(b) - 1) // 2
    i = j = 0
    while True:
        if j >= len(b) or (i < len(a) and a[i] <= b[j]):
            x = a[i]
            i += 1
        else:
            x = b[j]
            j += 1
        if i + j - 1 == target:
            return str(x)


check(sol_median_two, lambda s: str(sorted(sum(read_two(s), []))[(len(sum(read_two(s), [])) - 1) // 2]), lambda: gen_sorted_two(-9, 9, 7))
add('sa-c-median-two', 'Median of two sorted lists', T, 'merge-sort', 1000, ['sorting', 'two pointers'],
    '<p>Two lists are each sorted in non-decreasing order, N = n + m values in total. Print the value at index ⌊(N − 1) / 2⌋ (0-based) of their merged order: the median when N is odd, the lower of the two middle values when N is even.</p><p>Merge only until you reach that index.</p>',
    TWO_SPEC, '<p>One integer.</p>', sol_median_two,
    [in_two([1, 3, 8], [2, 7]), in_two([1, 2], [3, 4])],
    [in_two([5], [5]), in_two([1], [2]), in_two([10, 20, 30], [1]), in_two([-10**9, 10**9], [0])],
    lambda: gen_sorted_two(-10**9, 10**9), large=lambda: gen_sorted_two(-10**9, 10**9, LARGE),
    viz='sa-merge')


# ─────────────────────────── Inversions ───────────────────────────

def sol_inversions(s):
    n, a = read_arr(s)
    return str(sort_count(a)[1])


check(sol_inversions, lambda s: str(inversions_brute(read_arr(s)[1])), lambda: gen_arr(0, 5, 10))
add('sa-c-inversions', 'Count the inversions', T, 'inversions', 1300, ['sorting', 'divide and conquer'],
    '<p>Print the number of pairs i &lt; j with a<sub>i</sub> &gt; a<sub>j</sub>.</p><p>With n up to 2·10<sup>5</sup>, checking every pair is too slow. Count the pairs while merge sorting.</p>',
    ARR_SPEC, '<p>One integer. It can exceed 2<sup>31</sup>.</p>', sol_inversions,
    [in_arr([8, 4, 2, 1, 9, 3, 7, 5]), in_arr([1, 2, 3])],
    [in_arr([5]), in_arr([2, 2, 2]), in_arr([2, 1]), in_arr(list(range(100, 0, -1)))],
    lambda: gen_arr(-10**9, 10**9), large=lambda: in_arr(list(range(LARGE, 0, -1))),
    viz='sa-inversions')


def sol_reverse_pairs(s):
    n, a = read_arr(s)
    cnt = 0

    def rec(v):
        nonlocal cnt
        if len(v) <= 1:
            return v
        mid = len(v) // 2
        L, R = rec(v[:mid]), rec(v[mid:])
        j = 0
        for x in L:
            while j < len(R) and x > 2 * R[j]:
                j += 1
            cnt += j
        return sorted(L + R)

    rec(a)
    return str(cnt)


def brute_reverse_pairs(s):
    n, a = read_arr(s)
    return str(sum(1 for i in range(n) for j in range(i + 1, n) if a[i] > 2 * a[j]))


check(sol_reverse_pairs, brute_reverse_pairs, lambda: gen_arr(-8, 8, 10))
add('sa-c-reverse-pairs', 'Pairs more than double', T, 'inversions', 1600, ['sorting', 'divide and conquer'],
    '<p>Print the number of pairs i &lt; j with a<sub>i</sub> &gt; 2·a<sub>j</sub>.</p><p>The merge-sort trick still works, but the count and the merge can no longer be the same loop: count with one pass over the two sorted halves, then merge.</p>',
    ARR_SPEC, '<p>One integer.</p>', sol_reverse_pairs,
    [in_arr([1, 3, 2, 3, 1]), in_arr([2, 4, 3, 5, 1])],
    [in_arr([7]), in_arr([-1, -1]), in_arr([3, 1]), in_arr([10**9, -10**9]), in_arr([-10**9, -10**9])],
    lambda: gen_arr(-10**9, 10**9), large=lambda: gen_arr(-10**9, 10**9, LARGE),
    viz='sa-inversions')


def sol_smaller_after(s):
    n, a = read_arr(s)
    r, m = ranks(a)
    bit, out = BIT(m), [0] * n
    for i in range(n - 1, -1, -1):
        out[i] = bit.sum(r[i])
        bit.add(r[i])
    return fmt(out)


def brute_smaller_after(s):
    n, a = read_arr(s)
    return fmt([sum(1 for j in range(i + 1, n) if a[j] < a[i]) for i in range(n)])


check(sol_smaller_after, brute_smaller_after, lambda: gen_arr(0, 6, 10))
add('sa-c-smaller-after', 'Smaller values to the right', T, 'inversions', 1700, ['sorting', 'divide and conquer'],
    '<p>For every index i, print how many indices j &gt; i have a<sub>j</sub> &lt; a<sub>i</sub>.</p><p>These counts add up to the number of inversions. Merge sort indices instead of values, so you know whose count to raise.</p>',
    ARR_SPEC, '<p>n integers separated by spaces.</p>', sol_smaller_after,
    [in_arr([5, 2, 6, 1]), in_arr([3, 3, 1])],
    [in_arr([4]), in_arr([1, 2, 3, 4]), in_arr([4, 3, 2, 1]), in_arr([-1, -1, -2])],
    lambda: gen_arr(-10**9, 10**9), large=lambda: gen_arr(-10**9, 10**9, LARGE),
    viz='sa-inversions')


def in_perms(p, q):
    return f"{len(p)}\n{fmt(p)}\n{fmt(q)}\n"


def read_perms(s):
    v = ints(s)
    n = v[0]
    return v[1:1 + n], v[1 + n:1 + 2 * n]


def sol_rank_distance(s):
    p, q = read_perms(s)
    pos = {x: i for i, x in enumerate(q)}
    return str(sort_count([pos[x] for x in p])[1])


def brute_rank_distance(s):
    p, q = read_perms(s)
    pp = {x: i for i, x in enumerate(p)}
    pq = {x: i for i, x in enumerate(q)}
    n = len(p)
    return str(sum(1 for x in range(1, n + 1) for y in range(x + 1, n + 1) if (pp[x] < pp[y]) != (pq[x] < pq[y])))


def gen_two_perms(nmax=SIZE):
    p = gen_perm(nmax)
    q = p[:]
    random.shuffle(q)
    return in_perms(p, q)


check(sol_rank_distance, brute_rank_distance, lambda: gen_two_perms(8))
add('sa-c-rank-distance', 'How different are two rankings?', T, 'inversions', 1500, ['sorting', 'divide and conquer'],
    '<p>Two judges each rank the same n films, numbered 1 … n, from best to worst. Print the number of pairs of films that the two judges order differently.</p><p>Rename each film by its position in the second ranking; the answer is then the number of inversions of the first ranking.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 2·10<sup>5</sup>). The second and third lines each contain a permutation of 1 … n: the two rankings, best first.</p>',
    '<p>One integer.</p>', sol_rank_distance,
    [in_perms([1, 2, 3, 4], [2, 1, 4, 3]), in_perms([3, 1, 2], [3, 1, 2])],
    [in_perms([1], [1]), in_perms([1, 2, 3, 4, 5], [5, 4, 3, 2, 1]), in_perms([2, 1], [1, 2])],
    lambda: gen_two_perms(), large=lambda: gen_two_perms(LARGE),
    viz='sa-inversions')


def sol_parity(s):
    n, p = read_arr(s)
    seen, cycles = [False] * (n + 1), 0
    for i in range(1, n + 1):
        if not seen[i]:
            cycles += 1
            j = i
            while not seen[j]:
                seen[j] = True
                j = p[j - 1]
    return 'EVEN' if (n - cycles) % 2 == 0 else 'ODD'


check(sol_parity, lambda s: 'EVEN' if inversions_brute(read_arr(s)[1]) % 2 == 0 else 'ODD', lambda: in_arr(gen_perm(9)))
add('sa-c-inversion-parity', 'Even or odd?', T, 'inversions', 1200, ['sorting', 'math'],
    '<p>Is the number of inversions of the permutation even or odd? (Puzzles like the 15-puzzle are solvable only for one of the two.)</p><p>Counting all inversions works. There is also an O(n) way: every swap of two values changes the parity, and a cycle of length L needs L − 1 swaps.</p>',
    PERM_SPEC, '<p><code>EVEN</code> or <code>ODD</code>.</p>', sol_parity,
    [in_arr([3, 1, 2]), in_arr([2, 1, 3])],
    [in_arr([1]), in_arr([1, 2, 3, 4]), in_arr([4, 3, 2, 1]), in_arr([2, 1])],
    lambda: in_arr(gen_perm()), large=lambda: in_arr(gen_perm(LARGE, LARGE)),
    viz='sa-inversions')


# ─────────────────────────── Quick sort ───────────────────────────

def lomuto(a, lo, hi, counter=None):
    p, i = a[hi], lo - 1
    for j in range(lo, hi):
        if counter is not None:
            counter[0] += 1
        if a[j] <= p:
            i += 1
            a[i], a[j] = a[j], a[i]
    a[i + 1], a[hi] = a[hi], a[i + 1]
    return i + 1


def sol_partition(s):
    n, a = read_arr(s)
    m = lomuto(a, 0, n - 1)
    return f"{m}\n{fmt(a)}"


add('sa-c-partition', 'One Lomuto partition', T, 'quick-sort', 900, ['sorting', 'simulation'],
    '<p>Run one Lomuto partition on the whole array, with the last value as the pivot:</p><pre>p = a[n−1]; i = −1\nfor j = 0 … n−2:\n  if a[j] ≤ p: i = i + 1; swap a[i] and a[j]\nswap a[i+1] and a[n−1]</pre><p>Print the pivot’s final index, then the array.</p>',
    ARR_SPEC, '<p>The first line: the pivot’s final index (0-based). The second line: the array after the partition.</p>', sol_partition,
    [in_arr([7, 2, 1, 8, 6, 3, 5, 4]), in_arr([3, 8, 2, 5, 1, 4])],
    [in_arr([9]), in_arr([1, 2, 3]), in_arr([3, 2, 1]), in_arr([4, 4, 4, 4])],
    lambda: gen_arr(-10**9, 10**9), large=lambda: gen_arr(-10**9, 10**9, LARGE),
    viz='sa-lomuto')


def quick_stats(a):
    counter, depth = [0], 0
    stack = [(0, len(a) - 1, 1)]
    while stack:
        lo, hi, d = stack.pop()
        if lo >= hi:
            continue
        depth = max(depth, d)
        m = lomuto(a, lo, hi, counter)
        stack.append((m + 1, hi, d + 1))
        stack.append((lo, m - 1, d + 1))
    return counter[0], depth


def sol_quick_cmp(s):
    n, a = read_arr(s)
    return str(quick_stats(a)[0])


def brute_quick_cmp(s):
    n, a = read_arr(s)
    cnt = [0]

    def qs(lo, hi):
        if lo < hi:
            m = lomuto(a, lo, hi, cnt)
            qs(lo, m - 1)
            qs(m + 1, hi)

    qs(0, n - 1)
    return str(cnt[0])


check(sol_quick_cmp, brute_quick_cmp, lambda: gen_arr(0, 9, 12))
add('sa-c-quick-comparisons', 'Comparisons made by quick sort', T, 'quick-sort', 1300, ['sorting', 'simulation'],
    '<p>Sort the array with quick sort, using the Lomuto partition from the lesson with the last value of each range as the pivot, and recursing on [lo, m − 1] and [m + 1, hi]. Each test <code>a[j] ≤ p</code> is one comparison; a range with fewer than two values makes none.</p><p>Print the total number of comparisons.</p>',
    SMALL_SPEC, '<p>One integer.</p>', sol_quick_cmp,
    [in_arr([7, 2, 1, 8, 6, 3, 5, 4]), in_arr([1, 2, 3, 4, 5, 6, 7, 8])],
    [in_arr([5]), in_arr([2, 1]), in_arr([3, 3, 3, 3, 3]), in_arr(list(range(2000, 0, -1)))],
    lambda: gen_arr(-10**9, 10**9, 2000), n_rand=6,
    viz='sa-quick-sort')


def hoare(a):
    lo, hi = 0, len(a) - 1
    p, i, j = a[lo], lo - 1, hi + 1
    while True:
        j -= 1
        while a[j] > p:
            j -= 1
        i += 1
        while a[i] < p:
            i += 1
        if i < j:
            a[i], a[j] = a[j], a[i]
        else:
            return j


def sol_hoare(s):
    n, a = read_arr(s)
    j = hoare(a)
    return f"{j}\n{fmt(a)}"


def check_hoare(s):
    n, a = read_arr(s)
    p = a[0]
    j = hoare(a)
    assert 0 <= j < n - 1 or n == 1
    assert all(x <= p for x in a[:j + 1]) and all(x >= p for x in a[j + 1:])


for _ in range(300):
    check_hoare(gen_arr(0, 5, 10, 2))
add('sa-c-hoare', 'One Hoare partition', T, 'quick-sort', 1200, ['sorting', 'simulation'],
    '<p>Run one Hoare partition on the whole array, with the <b>first</b> value as the pivot:</p><pre>p = a[0]; i = −1; j = n\nrepeat:\n  do j = j − 1 while a[j] &gt; p\n  do i = i + 1 while a[i] &lt; p\n  if i &lt; j: swap a[i] and a[j]\n  else: return j</pre><p>Print the returned j, then the array. Afterwards a[0..j] ≤ p ≤ a[j+1..n−1].</p>',
    '<p>The first line contains n (2 ≤ n ≤ 2·10<sup>5</sup>). The second line contains n integers (|a<sub>i</sub>| ≤ 10<sup>9</sup>).</p>',
    '<p>The first line: j. The second line: the array after the partition.</p>', sol_hoare,
    [in_arr([5, 3, 8, 4, 9, 1, 6, 2, 7]), in_arr([3, 3, 3, 3])],
    [in_arr([1, 2]), in_arr([2, 1]), in_arr([1, 2, 3, 4]), in_arr([4, 3, 2, 1])],
    lambda: gen_arr(-10**9, 10**9, SIZE, 2), large=lambda: gen_arr(-10**9, 10**9, LARGE, 2),
    viz='sa-hoare')


def sol_dutch(s):
    n, a = read_arr(s)
    c = Counter(a)
    return fmt([0] * c[0] + [1] * c[1] + [2] * c[2])


add('sa-c-dutch-flag', 'Sort the 0s, 1s and 2s', T, 'quick-sort', 800, ['sorting', 'two pointers'],
    '<p>Every value is 0, 1 or 2. Print them sorted.</p><p>Counting works; so does Dijkstra’s one-pass three-way partition around 1, which the next lesson uses inside quick sort.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 2·10<sup>5</sup>). The second line contains n values, each 0, 1 or 2.</p>',
    '<p>The n values in non-decreasing order.</p>', sol_dutch,
    [in_arr([2, 0, 2, 1, 1, 0]), in_arr([2, 1, 0])],
    [in_arr([1]), in_arr([2, 2, 2]), in_arr([0, 0, 1, 1])],
    lambda: gen_arr(0, 2), large=lambda: gen_arr(0, 2, LARGE),
    viz='sa-three-way')


def in_arr_p(a, p):
    return f"{len(a)} {p}\n{fmt(a)}\n"


def sol_final_pos(s):
    n, p, a = read_nk(s)
    x = a[p]
    return str(sum(1 for v in a if v < x) + sum(1 for v in a[:p] if v == x))


def brute_final_pos(s):
    n, p, a = read_nk(s)
    order = sorted(range(n), key=lambda i: (a[i], i))
    return str(order.index(p))


def gen_final_pos(nmax=SIZE, lo=-10**9, hi=10**9):
    a = rand_arr(random.randint(1, nmax), lo, hi)
    return in_arr_p(a, random.randrange(len(a)))


check(sol_final_pos, brute_final_pos, lambda: gen_final_pos(9, 0, 4))
add('sa-c-final-position', 'Where will it land?', T, 'quick-sort', 1000, ['sorting'],
    '<p>After a <b>stable</b> sort, at which index does the value that is now at index p end up?</p><p>No sort is needed: its final index is the number of values smaller than it, plus the number of equal values before it. That count is exactly what a partition works out for its pivot.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 2·10<sup>5</sup>) and p (0 ≤ p &lt; n). The second line contains n integers (|a<sub>i</sub>| ≤ 10<sup>9</sup>).</p>',
    '<p>One integer: the final index (0-based).</p>', sol_final_pos,
    [in_arr_p([7, 2, 1, 8, 6, 3, 5, 4], 7), in_arr_p([5, 3, 5, 1, 5], 2)],
    [in_arr_p([9], 0), in_arr_p([4, 4, 4], 2), in_arr_p([1, 2, 3], 0), in_arr_p([3, 2, 1], 0)],
    lambda: gen_final_pos(), large=lambda: gen_final_pos(LARGE, -5, 5),
    viz='sa-lomuto')


# ─────────────────────────── Pivots ───────────────────────────

def three_way(a):
    v, lt, i, gt = a[0], 0, 0, len(a) - 1
    while i <= gt:
        if a[i] < v:
            a[lt], a[i] = a[i], a[lt]
            lt += 1
            i += 1
        elif a[i] > v:
            a[i], a[gt] = a[gt], a[i]
            gt -= 1
        else:
            i += 1
    return lt, gt


def sol_three_way(s):
    n, a = read_arr(s)
    lt, gt = three_way(a)
    return f"{lt} {gt}\n{fmt(a)}"


for _ in range(300):
    n, a = read_arr(gen_arr(0, 4, 10))
    v = a[0]
    b = a[:]
    lt, gt = three_way(b)
    assert all(x < v for x in b[:lt]) and all(x == v for x in b[lt:gt + 1]) and all(x > v for x in b[gt + 1:])
add('sa-c-three-way', 'Three-way partition', T, 'pivots', 1200, ['sorting', 'two pointers'],
    '<p>Run Dijkstra’s three-way partition on the whole array, with v = a[0]:</p><pre>lt = 0; i = 0; gt = n − 1\nwhile i ≤ gt:\n  if a[i] &lt; v: swap a[lt], a[i]; lt++; i++\n  else if a[i] &gt; v: swap a[i], a[gt]; gt−−\n  else: i++</pre><p>Afterwards a[0..lt−1] &lt; v, a[lt..gt] = v and a[gt+1..n−1] &gt; v. Print lt and gt, then the array.</p>',
    ARR_SPEC, '<p>The first line: lt and gt. The second line: the array after the partition.</p>', sol_three_way,
    [in_arr([4, 9, 4, 4, 1, 9, 4, 4, 9, 1]), in_arr([3, 1, 2])],
    [in_arr([5]), in_arr([2, 2, 2, 2]), in_arr([1, 2, 3, 4]), in_arr([4, 3, 2, 1])],
    lambda: gen_arr(0, 10), large=lambda: gen_arr(0, 3, LARGE),
    viz='sa-three-way')


def sol_quick_depth(s):
    n, a = read_arr(s)
    return str(quick_stats(a)[1])


def brute_quick_depth(s):
    n, a = read_arr(s)

    def qs(lo, hi):
        if lo >= hi:
            return 0
        m = lomuto(a, lo, hi)
        return 1 + max(qs(lo, m - 1), qs(m + 1, hi))

    return str(qs(0, n - 1))


check(sol_quick_depth, brute_quick_depth, lambda: gen_arr(0, 9, 12))
add('sa-c-quick-depth', 'How deep does quick sort go?', T, 'pivots', 1300, ['sorting', 'simulation'],
    '<p>Sort the array with the same quick sort as in <i>Comparisons made by quick sort</i>: Lomuto partition, last value as the pivot, recursing on [lo, m − 1] and [m + 1, hi]. A call is <b>active</b> when its range has at least two values. The first call has depth 1, and a call made from a call of depth d has depth d + 1.</p><p>Print the largest depth of an active call (0 if n = 1). Sorted input shows the worst case.</p>',
    SMALL_SPEC, '<p>One integer.</p>', sol_quick_depth,
    [in_arr([7, 2, 1, 8, 6, 3, 5, 4]), in_arr([1, 2, 3, 4, 5, 6, 7, 8])],
    [in_arr([5]), in_arr([2, 1]), in_arr([1, 1, 1, 1]), in_arr(list(range(1, 2001)))],
    lambda: gen_arr(-10**9, 10**9, 2000), n_rand=6,
    viz='sa-quick-worst')


# ─────────────────────────── Quickselect ───────────────────────────

def sol_kth_largest(s):
    n, k, a = read_nk(s)
    return str(sorted(a)[n - k])


def gen_nk(nmax=SIZE, lo=-10**9, hi=10**9):
    a = rand_arr(random.randint(1, nmax), lo, hi)
    return in_nk(a, random.randint(1, len(a)))


add('sa-c-kth-largest', 'The k-th largest', T, 'quickselect', 900, ['sorting', 'quickselect'],
    '<p>Print the k-th largest value (k = 1 is the maximum; repeated values count separately).</p><p>Sorting works in O(n log n). Quickselect does it in O(n) on average, and a min-heap of size k in O(n log k).</p>',
    '<p>The first line contains n and k (1 ≤ k ≤ n ≤ 2·10<sup>5</sup>). The second line contains n integers (|a<sub>i</sub>| ≤ 10<sup>9</sup>).</p>',
    '<p>One integer.</p>', sol_kth_largest,
    [in_nk([3, 2, 1, 5, 6, 4], 2), in_nk([3, 2, 3, 1, 2, 4, 5, 5, 6], 4)],
    [in_nk([7], 1), in_nk([5, 5, 5], 3), in_nk([1, 2, 3, 4], 4), in_nk([-10**9, 10**9], 1)],
    lambda: gen_nk(), large=lambda: gen_nk(LARGE),
    viz='sa-quickselect')


def sol_k_closest(s):
    v = ints(s)
    n, k = v[0], v[1]
    pts = [(v[2 + 2 * i] ** 2 + v[3 + 2 * i] ** 2, i + 1) for i in range(n)]
    pts.sort()
    return fmt(i for _, i in pts[:k])


def in_pts(pts, k):
    return f"{len(pts)} {k}\n" + '\n'.join(f"{x} {y}" for x, y in pts) + '\n'


def gen_pts(nmax=SIZE, c=10**4):
    pts = [(random.randint(-c, c), random.randint(-c, c)) for _ in range(random.randint(1, nmax))]
    return in_pts(pts, random.randint(1, len(pts)))


add('sa-c-k-closest', 'The k closest points', T, 'quickselect', 1200, ['sorting', 'quickselect'],
    '<p>n points are given on a plane. Print the numbers (1-based, in input order) of the k points closest to the origin, from the closest outwards. Break ties in distance by the smaller number.</p><p>Compare squared distances x² + y²: they order the points the same way and stay whole numbers.</p>',
    '<p>The first line contains n and k (1 ≤ k ≤ n ≤ 2·10<sup>5</sup>). Each of the next n lines contains x and y (|x|, |y| ≤ 10<sup>4</sup>).</p>',
    '<p>k integers separated by spaces.</p>', sol_k_closest,
    [in_pts([(1, 3), (-2, 2), (5, -1)], 2), in_pts([(3, 4), (0, 5), (-4, 3), (1, 1)], 3)],
    [in_pts([(0, 0)], 1), in_pts([(1, 0), (0, 1), (-1, 0)], 3), in_pts([(10**4, 10**4), (-10**4, -10**4)], 1)],
    lambda: gen_pts(), large=lambda: gen_pts(LARGE, 50),
    viz='sa-quickselect')


def sol_equalize(s):
    n, a = read_arr(s)
    m = sorted(a)[(n - 1) // 2]
    return str(sum(abs(x - m) for x in a))


def brute_equalize(s):
    n, a = read_arr(s)
    return str(min(sum(abs(x - t) for x in a) for t in range(min(a), max(a) + 1)))


check(sol_equalize, brute_equalize, lambda: gen_arr(-6, 6, 8))
add('sa-c-equalize', 'Make all values equal', T, 'quickselect', 1100, ['sorting', 'quickselect', 'math'],
    '<p>One move adds 1 to a value or subtracts 1 from it. Print the fewest moves that make all values equal.</p><p>The best target is a median: moving the target towards the side with more values always lowers the total.</p>',
    ARR_SPEC, '<p>One integer. It can exceed 2<sup>31</sup>.</p>', sol_equalize,
    [in_arr([1, 2, 9]), in_arr([1, 10, 2, 9])],
    [in_arr([5]), in_arr([3, 3, 3]), in_arr([-10**9, 10**9]), in_arr([-10**9] * 3 + [10**9] * 3)],
    lambda: gen_arr(-10**9, 10**9), large=lambda: gen_arr(-10**9, 10**9, LARGE),
    viz='sa-quickselect')


def sol_kth_distinct(s):
    n, k, a = read_nk(s)
    d = sorted(set(a))
    return str(d[k - 1]) if k <= len(d) else 'NONE'


def gen_nk_small(nmax=SIZE, lo=-20, hi=20):
    a = rand_arr(random.randint(1, nmax), lo, hi)
    return in_nk(a, random.randint(1, min(len(a), hi - lo + 3)))


add('sa-c-kth-distinct', 'The k-th smallest distinct value', T, 'quickselect', 1000, ['sorting'],
    '<p>Print the k-th smallest of the <b>distinct</b> values (repeats count once). If there are fewer than k distinct values, print <code>NONE</code>.</p>',
    '<p>The first line contains n and k (1 ≤ k ≤ n ≤ 2·10<sup>5</sup>). The second line contains n integers (|a<sub>i</sub>| ≤ 10<sup>9</sup>).</p>',
    '<p>One integer or <code>NONE</code>.</p>', sol_kth_distinct,
    [in_nk([4, 1, 4, 2, 9, 1], 3), in_nk([5, 5, 5], 2)],
    [in_nk([7], 1), in_nk([3, 1, 2], 3), in_nk([-10**9, 10**9, -10**9], 2), in_nk([1, 1, 2], 3)],
    lambda: gen_nk_small(), large=lambda: gen_nk(LARGE),
    viz='sa-quickselect')


# ─────────────────────────── Counting sort ───────────────────────────

def sol_marks(s):
    n, a = read_arr(s)
    c = [0] * 101
    for x in a:
        c[x] += 1
    return '\n'.join(f"{m} {c[m]}" for m in range(101) if c[m])


add('sa-c-mark-counts', 'Marks and how many got them', T, 'counting-sort', 800, ['sorting', 'counting sort'],
    '<p>Each value is an exam mark from 0 to 100. For every mark that someone got, print the mark and how many students got it, from the lowest mark up.</p><p>101 counters are all you need: no comparisons.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 2·10<sup>5</sup>). The second line contains n marks (0 ≤ a<sub>i</sub> ≤ 100).</p>',
    '<p>One line per mark that appears: the mark and its count.</p>', sol_marks,
    [in_arr([67, 45, 67, 100, 45, 45, 0]), in_arr([50, 50])],
    [in_arr([0]), in_arr([100]), in_arr(list(range(101)))],
    lambda: gen_arr(0, 100), large=lambda: gen_arr(0, 100, LARGE),
    viz='sa-counting')


def sol_stable_key(s):
    n, a = read_arr(s)
    k = max(a)
    cnt = [0] * (k + 2)
    for x in a:
        cnt[x + 1] += 1
    for v in range(1, k + 2):
        cnt[v] += cnt[v - 1]
    out = [0] * n
    for i, x in enumerate(a):
        out[cnt[x]] = i + 1
        cnt[x] += 1
    return fmt(out)


check(sol_stable_key, lambda s: fmt(sorted(range(1, read_arr(s)[0] + 1), key=lambda i: read_arr(s)[1][i - 1])), lambda: gen_arr(0, 4, 10))
add('sa-c-stable-by-key', 'Sort records by a small key', T, 'counting-sort', 1000, ['sorting', 'counting sort'],
    '<p>Record i (numbered from 1) has a key a<sub>i</sub> from 0 to 10<sup>6</sup>. Print the record numbers sorted by key; records with equal keys keep their input order.</p><p>This is counting sort moving whole records: count, take running sums, place.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 2·10<sup>5</sup>). The second line contains the n keys (0 ≤ a<sub>i</sub> ≤ 10<sup>6</sup>).</p>',
    '<p>n record numbers separated by spaces.</p>', sol_stable_key,
    [in_arr([3, 1, 3, 0, 1]), in_arr([2, 2, 2])],
    [in_arr([0]), in_arr([10**6, 0]), in_arr([5, 4, 3, 2, 1])],
    lambda: gen_arr(0, 50), large=lambda: gen_arr(0, 10**6, LARGE),
    viz='sa-counting')


def sol_h_index(s):
    n, a = read_arr(s)
    c = [0] * (n + 1)
    for x in a:
        c[min(x, n)] += 1
    at_least = 0
    for h in range(n, -1, -1):
        at_least += c[h]
        if at_least >= h:
            return str(h)


def brute_h(s):
    n, a = read_arr(s)
    return str(max(h for h in range(n + 1) if sum(1 for x in a if x >= h) >= h))


check(sol_h_index, brute_h, lambda: gen_arr(0, 8, 9))
add('sa-c-h-index', 'The h-index', T, 'counting-sort', 1100, ['sorting', 'counting sort'],
    '<p>A researcher’s papers have a<sub>1</sub>, …, a<sub>n</sub> citations. Their h-index is the largest h such that at least h papers have at least h citations each. Print it.</p><p>Citations above n count the same as n, so n + 1 counters are enough for an O(n) answer.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 2·10<sup>5</sup>). The second line contains n integers (0 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>).</p>',
    '<p>One integer.</p>', sol_h_index,
    [in_arr([3, 0, 6, 1, 5]), in_arr([1, 3, 1])],
    [in_arr([0]), in_arr([100]), in_arr([0, 0, 0]), in_arr([10**9] * 5)],
    lambda: gen_arr(0, 30), large=lambda: gen_arr(0, 10**9, LARGE),
    viz='sa-counting')


def sol_freq_sort(s):
    w = s.split()[0]
    c = Counter(w)
    return ''.join(ch * c[ch] for ch in sorted(c, key=lambda ch: (-c[ch], ch)))


def gen_word(nmax=SIZE * 5, alpha='abcdefghijklmnopqrstuvwxyz'):
    k = random.randint(1, len(alpha))
    return ''.join(random.choice(alpha[:k]) for _ in range(random.randint(1, nmax))) + '\n'


add('sa-c-frequency-sort', 'Sort letters by how often they appear', T, 'counting-sort', 1000, ['sorting', 'counting sort'],
    '<p>Rearrange the word so the most frequent letter comes first (all its copies together), then the next most frequent, and so on. Letters with the same count go in alphabetical order.</p><p>Count the 26 letters, then sort just those 26 by count.</p>',
    '<p>One line: a word of lowercase letters, length 1 to 2·10<sup>5</sup>.</p>',
    '<p>The rearranged word.</p>', sol_freq_sort,
    ['tree\n', 'cccaaab\n'],
    ['z\n', 'abc\n', 'aaaa\n', 'abab\n'],
    lambda: gen_word(), large=lambda: gen_word(LARGE * 5),
    viz='sa-counting')


# ─────────────────────────── Radix sort ───────────────────────────

def sol_radix_passes(s):
    n, a = read_arr(s)
    mx, exp, rows = max(a), 1, []
    while True:
        b = [[] for _ in range(10)]
        for x in a:
            b[x // exp % 10].append(x)
        a = [x for bucket in b for x in bucket]
        rows.append(fmt(a))
        exp *= 10
        if exp > mx:
            break
    return '\n'.join(rows)


def brute_radix(s):
    n, a = read_arr(s)
    d = len(str(max(a)))
    rows = []
    for k in range(d):
        a = sorted(a, key=lambda x: x // 10 ** k % 10)
        rows.append(fmt(a))
    return '\n'.join(rows)


check(sol_radix_passes, brute_radix, lambda: gen_arr(0, 999, 8))
add('sa-c-radix-passes', 'Radix sort, pass by pass', T, 'radix-sort', 1100, ['sorting', 'radix sort'],
    '<p>Run LSD radix sort in base 10: pass 1 sorts by the ones digit, pass 2 by the tens digit, and so on, each pass stable. Make one pass per digit of the largest value (one pass if it is 0). Print the array after every pass.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 2000). The second line contains n integers (0 ≤ a<sub>i</sub> ≤ 99 999).</p>',
    '<p>One line per pass: the array after it.</p>', sol_radix_passes,
    [in_arr([170, 45, 75, 90, 802, 24, 2, 66]), in_arr([31, 12, 21, 22])],
    [in_arr([0]), in_arr([5, 3, 9]), in_arr([100, 10, 1]), in_arr([99999, 0, 50000])],
    lambda: gen_arr(0, 99999, 300), n_rand=6, large=lambda: gen_arr(0, 99999, 2000),
    viz='sa-radix')


def sol_codes(s):
    parts = s.split()
    n = int(parts[0])
    return '\n'.join(sorted(parts[2:2 + n]))


def in_codes(cs):
    return f"{len(cs)} {len(cs[0])}\n" + '\n'.join(cs) + '\n'


def gen_codes(nmax=SIZE, L=None, alpha='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'):
    L = L or random.randint(1, 8)
    return in_codes([''.join(random.choice(alpha) for _ in range(L)) for _ in range(random.randint(1, nmax))])


add('sa-c-sort-codes', 'Sort fixed-length codes', T, 'radix-sort', 900, ['sorting', 'radix sort', 'strings'],
    '<p>n codes all have the same length L and use digits and capital letters. Print them in dictionary order (digits before letters, as in ASCII).</p><p>A library sort works. So does LSD radix sort on characters: L stable passes from the last character to the first, each with 36 buckets.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 10<sup>5</sup>) and L (1 ≤ L ≤ 10). Each of the next n lines contains one code.</p>',
    '<p>The n codes, one per line, in order.</p>', sol_codes,
    [in_codes(['B2', 'A9', 'B1', '0Z']), in_codes(['DEL', 'BOM', 'MAA', 'BLR'])],
    [in_codes(['X']), in_codes(['AA', 'AA']), in_codes(['9', 'A', '0'])],
    lambda: gen_codes(), large=lambda: gen_codes(LARGE, 6),
    viz='sa-radix')


def sol_max_gap(s):
    n, a = read_arr(s)
    a.sort()
    return str(max(a[i] - a[i - 1] for i in range(1, n)))


add('sa-c-max-gap', 'Largest gap after sorting', T, 'radix-sort', 1200, ['sorting', 'radix sort', 'buckets'],
    '<p>Print the largest difference between two neighbours of the sorted array.</p><p>Sorting is O(n log n). It can be done in O(n): radix sort, or n − 1 buckets of equal width, where the answer is never inside one bucket.</p>',
    '<p>The first line contains n (2 ≤ n ≤ 2·10<sup>5</sup>). The second line contains n integers (0 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>).</p>',
    '<p>One integer.</p>', sol_max_gap,
    [in_arr([3, 6, 9, 1]), in_arr([10, 10])],
    [in_arr([0, 10**9]), in_arr([1, 2, 3, 4]), in_arr([5, 5, 5, 1])],
    lambda: gen_arr(0, 10**9, SIZE, 2), large=lambda: gen_arr(0, 10**9, LARGE, 2),
    viz='sa-radix')


# ─────────────────────────── Lower bound ───────────────────────────

def bound(n):
    f, h = math.factorial(n), 0
    while (1 << h) < f:
        h += 1
    return h


def sol_bound(s):
    v = ints(s)
    return '\n'.join(str(bound(n)) for n in v[1:1 + v[0]])


add('sa-c-comparison-bound', 'The fewest comparisons', T, 'lower-bound', 1200, ['sorting', 'math'],
    '<p>A comparison sort on n distinct values needs, in the worst case, at least the smallest h with 2<sup>h</sup> ≥ n! comparisons: its decision tree needs n! leaves. For each query n, print that h.</p>',
    '<p>The first line contains t (1 ≤ t ≤ 20). The second line contains t integers n (1 ≤ n ≤ 20).</p>',
    '<p>t lines, one answer each.</p>', sol_bound,
    [in_arr([3, 4, 5]), in_arr([1, 2])],
    [in_arr(list(range(1, 21))), in_arr([20])],
    lambda: in_arr(rand_arr(random.randint(1, 20), 1, 20)), n_rand=4,
    viz='sa-decision-tree')


# ─────────────────────────── Sorting as a tool ───────────────────────────

def sol_compress(s):
    n, a = read_arr(s)
    return fmt(ranks(a)[0])


add('sa-c-compress', 'Replace values by their ranks', T, 'sorting-tool', 900, ['sorting', 'coordinate compression'],
    '<p>Replace every value by its rank among the distinct values: the smallest distinct value becomes 0, the next 1, and so on. Equal values get the same rank.</p>',
    ARR_SPEC, '<p>n integers separated by spaces.</p>', sol_compress,
    [in_arr([1000, -5, 70, 1000, 3, 70]), in_arr([50, -3, 50, 7])],
    [in_arr([42]), in_arr([7, 7, 7]), in_arr([-10**9, 10**9, 0])],
    lambda: gen_arr(-10**9, 10**9), large=lambda: gen_arr(-10**9, 10**9, LARGE),
    viz='sa-compress')


def sol_min_max_pair(s):
    n, a = read_arr(s)
    a.sort()
    return str(max(a[i] + a[n - 1 - i] for i in range(n // 2)))


def brute_min_max_pair(s):
    n, a = read_arr(s)

    def best(v):
        if not v:
            return -10**19
        r = 10**19
        for j in range(1, len(v)):
            rest = v[1:j] + v[j + 1:]
            r = min(r, max(v[0] + v[j], best(rest)))
        return r

    return str(best(a))


def gen_even(nmax=SIZE, lo=-10**9, hi=10**9):
    return in_arr(rand_arr(2 * random.randint(1, nmax // 2), lo, hi))


check(sol_min_max_pair, brute_min_max_pair, lambda: gen_even(8, -9, 9), rounds=200)
add('sa-c-min-max-pair', 'Pairs with the smallest largest sum', T, 'sorting-tool', 1000, ['sorting', 'greedy', 'two pointers'],
    '<p>Split the n values (n is even) into n / 2 pairs. Print the smallest possible value of the largest pair sum.</p><p>Sort, then pair the smallest with the largest, the second smallest with the second largest, and so on.</p>',
    '<p>The first line contains n (2 ≤ n ≤ 2·10<sup>5</sup>, n even). The second line contains n integers (|a<sub>i</sub>| ≤ 10<sup>9</sup>).</p>',
    '<p>One integer.</p>', sol_min_max_pair,
    [in_arr([3, 5, 2, 3, 7, 1]), in_arr([3, 5, 4, 2, 4, 6])],
    [in_arr([1, 2]), in_arr([5, 5, 5, 5]), in_arr([-10**9, 10**9, 10**9, 10**9])],
    lambda: gen_even(), large=lambda: gen_even(LARGE),
    viz='sa-pairing')


def sol_boats(s):
    v = ints(s)
    n, L = v[0], v[1]
    a = sorted(v[2:2 + n])
    i, j, boats = 0, n - 1, 0
    while i <= j:
        if a[i] + a[j] <= L:
            i += 1
        j -= 1
        boats += 1
    return str(boats)


def brute_boats(s):
    v = ints(s)
    n, L = v[0], v[1]
    a = v[2:2 + n]
    from functools import lru_cache

    @lru_cache(None)
    def f(mask):
        if mask == 0:
            return 0
        i = (mask & -mask).bit_length() - 1
        r = 1 + f(mask & ~(1 << i))
        for j in range(i + 1, n):
            if mask >> j & 1 and a[i] + a[j] <= L:
                r = min(r, 1 + f(mask & ~(1 << i) & ~(1 << j)))
        return r

    return str(f((1 << n) - 1))


def in_boats(a, L):
    return f"{len(a)} {L}\n{fmt(a)}\n"


def gen_boats(nmax=SIZE, L=None):
    L = L or random.randint(1, 10**9)
    return in_boats(rand_arr(random.randint(1, nmax), 1, L), L)


check(sol_boats, brute_boats, lambda: gen_boats(9, random.randint(1, 10)), rounds=200)
add('sa-c-boats', 'Boats for everyone', T, 'sorting-tool', 1100, ['sorting', 'greedy', 'two pointers'],
    '<p>Person i weighs w<sub>i</sub>. A boat carries at most two people, and their total weight must be at most L. Every w<sub>i</sub> ≤ L. Print the fewest boats that carry everyone.</p><p>The heaviest person either shares with the lightest, or with nobody.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 2·10<sup>5</sup>) and L (1 ≤ L ≤ 10<sup>9</sup>). The second line contains n integers (1 ≤ w<sub>i</sub> ≤ L).</p>',
    '<p>One integer.</p>', sol_boats,
    [in_boats([3, 2, 2, 1], 3), in_boats([3, 5, 3, 4], 5)],
    [in_boats([1], 1), in_boats([1, 1], 2), in_boats([2, 2, 2], 3), in_boats([5, 1, 4, 2], 6)],
    lambda: gen_boats(), large=lambda: gen_boats(LARGE),
    viz='sa-pairing')


def sol_largest(s):
    n, a = read_arr(s)
    ws = [str(x) for x in a]
    ws.sort(key=cmp_to_key(lambda x, y: -1 if x + y > y + x else (1 if x + y < y + x else 0)))
    r = ''.join(ws)
    return '0' if r[0] == '0' else r


def brute_largest(s):
    from itertools import permutations
    n, a = read_arr(s)
    return str(max(int(''.join(map(str, p))) for p in permutations(a)))


check(sol_largest, brute_largest, lambda: gen_arr(0, 120, 6), rounds=200)
add('sa-c-largest-number', 'The largest number', T, 'sorting-tool', 1300, ['sorting', 'comparator', 'strings'],
    '<p>Write all the values next to each other, in some order, to form the largest possible number. Print it without leading zeros (print <code>0</code> if every value is 0).</p><p>Sort the values as strings with the rule “x goes before y when x + y &gt; y + x”.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 10<sup>5</sup>). The second line contains n integers (0 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>).</p>',
    '<p>The largest number, as digits.</p>', sol_largest,
    [in_arr([3, 30, 34, 5, 9]), in_arr([10, 2])],
    [in_arr([0]), in_arr([0, 0, 0]), in_arr([121, 12]), in_arr([1000000000, 9])],
    lambda: gen_arr(0, 10**9), large=lambda: gen_arr(0, 10**9, LARGE // 2),
    viz='sa-pairing')


def sol_pairs_le(s):
    n, k, a = read_nk(s)
    a.sort()
    i, j, cnt = 0, n - 1, 0
    while i < j:
        if a[i] + a[j] <= k:
            cnt += j - i
            i += 1
        else:
            j -= 1
    return str(cnt)


def brute_pairs_le(s):
    n, k, a = read_nk(s)
    return str(sum(1 for i in range(n) for j in range(i + 1, n) if a[i] + a[j] <= k))


def gen_pairs_le(nmax=SIZE, lo=-10**9, hi=10**9):
    a = rand_arr(random.randint(1, nmax), lo, hi)
    return in_nk(a, random.randint(2 * lo, 2 * hi))


check(sol_pairs_le, brute_pairs_le, lambda: gen_pairs_le(10, -9, 9))
add('sa-c-pairs-at-most', 'Pairs with sum at most K', T, 'sorting-tool', 1100, ['sorting', 'two pointers'],
    '<p>Print the number of pairs i &lt; j with a<sub>i</sub> + a<sub>j</sub> ≤ K.</p><p>The order of the values does not change which pairs qualify, so sort first. Then, if the smallest and the largest fit, every value between them fits with the smallest too.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 2·10<sup>5</sup>) and K (|K| ≤ 2·10<sup>9</sup>). The second line contains n integers (|a<sub>i</sub>| ≤ 10<sup>9</sup>).</p>',
    '<p>One integer. It can exceed 2<sup>31</sup>.</p>', sol_pairs_le,
    [in_nk([1, 5, 3, 2, 4], 6), in_nk([2, 2, 2], 4)],
    [in_nk([1], 5), in_nk([5, 5], 9), in_nk([-10**9, -10**9], -2 * 10**9), in_nk([10**9] * 4, 2 * 10**9)],
    lambda: gen_pairs_le(), large=lambda: gen_pairs_le(LARGE),
    viz='sa-pairing')


def sol_sort_indices(s):
    n, a = read_arr(s)
    return fmt(i + 1 for i in sorted(range(n), key=lambda i: (a[i], i)))


add('sa-c-sort-indices', 'Sort the positions', T, 'sorting-tool', 900, ['sorting'],
    '<p>Print the positions 1 … n ordered by their values, smallest value first. Equal values keep their positions in increasing order.</p><p>Sort the indices, comparing a[i]; the values themselves stay where they are.</p>',
    ARR_SPEC, '<p>n positions separated by spaces.</p>', sol_sort_indices,
    [in_arr([30, 10, 20, 10]), in_arr([5, 4, 3])],
    [in_arr([7]), in_arr([1, 1, 1]), in_arr([-10**9, 10**9])],
    lambda: gen_arr(-10**9, 10**9), large=lambda: gen_arr(-5, 5, LARGE),
    viz='sa-compress')
