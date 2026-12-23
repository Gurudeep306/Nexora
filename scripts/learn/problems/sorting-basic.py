"""Elementary sorts — judged problems."""
import bisect
import random
from collections import Counter
from functools import cmp_to_key
from lib import *  # noqa: F401,F403

T = 'sorting-basic'


def read_arr(s):
    v = ints(s)
    return v[0], v[1:1 + v[0]]


def read_nk(s):
    v = ints(s)
    return v[0], v[1], v[2:2 + v[0]]


def in_arr(a):
    return f"{len(a)}\n{fmt(a)}\n"


def in_nk(a, k):
    return f"{len(a)} {k}\n{fmt(a)}\n"


def rand_arr(n, lo, hi):
    return [random.randint(lo, hi) for _ in range(n)]


def check(fast, brute, gen, rounds=300):
    for _ in range(rounds):
        s = gen()
        assert fast(s) == brute(s), (s, fast(s), brute(s))


def yn(b):
    return 'YES' if b else 'NO'


def inversions(a):
    return sum(1 for i in range(len(a)) for j in range(i + 1, len(a)) if a[i] > a[j])


def word(lo, hi, alpha='abcdefghijklmnopqrstuvwxyz'):
    return ''.join(random.choice(alpha) for _ in range(random.randint(lo, hi)))


def gen_arr(lo, hi, nmax=SIZE, nmin=1):
    return in_arr(rand_arr(random.randint(nmin, nmax), lo, hi))


ARR_SPEC = '<p>The first line contains n (1 ≤ n ≤ 2·10<sup>5</sup>). The second line contains n integers (|a<sub>i</sub>| ≤ 10<sup>9</sup>).</p>'
ARR2_SPEC = '<p>The first line contains n (2 ≤ n ≤ 2·10<sup>5</sup>). The second line contains n integers (|a<sub>i</sub>| ≤ 10<sup>9</sup>).</p>'
SMALL_SPEC = '<p>The first line contains n (1 ≤ n ≤ 2000). The second line contains n integers (|a<sub>i</sub>| ≤ 10<sup>9</sup>).</p>'
WORDS_SPEC = '<p>The first line contains n (1 ≤ n ≤ 10<sup>5</sup>). The second line contains n words of lowercase letters, separated by spaces; their total length is at most 10<sup>6</sup>.</p>'


def in_words(ws):
    return f"{len(ws)}\n{' '.join(ws)}\n"


def read_words(s):
    parts = s.split()
    n = int(parts[0])
    return parts[1:1 + n]


def gen_words(nmax=SIZE, lo=1, hi=6, alpha='abcdefghijklmnopqrstuvwxyz'):
    return in_words([word(lo, hi, alpha) for _ in range(random.randint(1, nmax))])


# ─────────────────────────── Why sort ───────────────────────────

def sol_sort_ints(s):
    n, a = read_arr(s)
    return fmt(sorted(a))


add('sb-c-sort-ints', 'Sort the numbers', T, 'why-sort', 800, ['sorting'],
    '<p>Print the n integers in non-decreasing order.</p><p>Use your language’s library sort, which is O(n log n). In JavaScript, pass a numeric comparator.</p>',
    ARR_SPEC, '<p>The n integers in non-decreasing order, separated by spaces.</p>', sol_sort_ints,
    [in_arr([5, 2, 9, 1, 5, 6]), in_arr([10, 9, 1])],
    [in_arr([7]), in_arr([-3, -3, -3]), in_arr([10**9, -10**9, 0]), in_arr([100, 20, 3])],
    lambda: gen_arr(-10**9, 10**9), large=lambda: gen_arr(-10**9, 10**9, LARGE),
    viz='sb-dupes')


def sol_distinct(s):
    n, a = read_arr(s)
    a.sort()
    return str(1 + sum(1 for i in range(1, n) if a[i] != a[i - 1]))


check(sol_distinct, lambda s: str(len(set(read_arr(s)[1]))), lambda: gen_arr(1, 6, 12))
add('sb-c-distinct', 'Count the distinct values', T, 'why-sort', 800, ['sorting'],
    '<p>Print how many different values the array holds.</p><p>After sorting, equal values sit side by side: count the positions where a value differs from its left neighbour.</p>',
    ARR_SPEC, '<p>One integer.</p>', sol_distinct,
    [in_arr([7, 3, 9, 3, 1, 7, 4, 9, 7]), in_arr([5, 5, 5])],
    [in_arr([1]), in_arr([-1, 1]), in_arr([10**9, -10**9, 10**9])],
    lambda: gen_arr(-50, 50), large=lambda: gen_arr(-10**9, 10**9, LARGE),
    viz='sb-dupes')


def sol_min_gap(s):
    n, a = read_arr(s)
    a.sort()
    return str(min(a[i] - a[i - 1] for i in range(1, n)))


def brute_min_gap(s):
    n, a = read_arr(s)
    return str(min(abs(a[i] - a[j]) for i in range(n) for j in range(i + 1, n)))


check(sol_min_gap, brute_min_gap, lambda: gen_arr(-30, 30, 10, 2))
add('sb-c-min-gap', 'Smallest gap', T, 'why-sort', 900, ['sorting'],
    '<p>Print the smallest absolute difference between two values at different positions.</p><p>After sorting, the closest pair is always a pair of neighbours.</p>',
    ARR2_SPEC, '<p>One integer.</p>', sol_min_gap,
    [in_arr([15, 3, 9, 22, 11]), in_arr([4, 4, 1])],
    [in_arr([1, 2]), in_arr([-10**9, 10**9]), in_arr([5, 1, 9, 13])],
    lambda: gen_arr(-10**9, 10**9, SIZE, 2), large=lambda: gen_arr(-10**9, 10**9, LARGE, 2),
    viz='sb-dupes')


def sol_is_sorted(s):
    n, a = read_arr(s)
    return yn(all(a[i - 1] <= a[i] for i in range(1, n)))


def gen_sorted_ish(nmax=SIZE):
    n = random.randint(1, nmax)
    a = sorted(rand_arr(n, -10**9, 10**9))
    if n > 1 and random.random() < 0.5:
        i = random.randrange(n - 1)
        if a[i] != a[i + 1]:
            a[i], a[i + 1] = a[i + 1], a[i]
    return in_arr(a)


add('sb-c-is-sorted', 'Is it sorted?', T, 'why-sort', 800, ['sorting'],
    '<p>Print YES if the array is in non-decreasing order, otherwise NO.</p><p>Check each neighbour pair once; equal neighbours are allowed.</p>',
    ARR_SPEC, '<p>YES or NO.</p>', sol_is_sorted,
    [in_arr([2, 4, 4, 7, 9, 8, 11]), in_arr([1, 2, 2, 3])],
    [in_arr([5]), in_arr([2, 1]), in_arr([3, 3, 3]), in_arr([-1, 0, 10**9])],
    gen_sorted_ish, large=lambda: gen_sorted_ish(LARGE),
    viz='sb-is-sorted')


def sol_median(s):
    n, a = read_arr(s)
    return str(sorted(a)[(n - 1) // 2])


def gen_odd(nmax=SIZE):
    n = random.randint(0, (nmax - 1) // 2) * 2 + 1
    return in_arr(rand_arr(n, -10**9, 10**9))


add('sb-c-median', 'The median', T, 'why-sort', 800, ['sorting'],
    '<p>n is odd. Print the median: the value in the middle once the array is sorted.</p>',
    '<p>The first line contains an odd n (1 ≤ n < 2·10<sup>5</sup>). The second line contains n integers (|a<sub>i</sub>| ≤ 10<sup>9</sup>).</p>', '<p>One integer.</p>', sol_median,
    [in_arr([7, 3, 9, 1, 5]), in_arr([2, 2, 1])],
    [in_arr([4]), in_arr([-1, -2, -3]), in_arr([10**9, 10**9, -10**9])],
    gen_odd, large=lambda: gen_odd(LARGE))


def sol_same(s):
    v = ints(s)
    n = v[0]
    return yn(sorted(v[1:1 + n]) == sorted(v[1 + n:1 + 2 * n]))


def gen_same(nmax=SIZE):
    n = random.randint(1, nmax)
    a = rand_arr(n, 1, 20)
    b = a[:]
    random.shuffle(b)
    if random.random() < 0.5:
        b[random.randrange(n)] = random.randint(1, 20)
    return f"{n}\n{fmt(a)}\n{fmt(b)}\n"


check(sol_same, lambda s: (lambda v: yn(Counter(v[1:1 + v[0]]) == Counter(v[1 + v[0]:])))(ints(s)), lambda: gen_same(8))
add('sb-c-same-multiset', 'Same values, any order?', T, 'why-sort', 900, ['sorting'],
    '<p>Two arrays of length n are given. Print YES if one is a rearrangement of the other (the same values with the same counts), otherwise NO.</p><p>Sort both and compare them position by position.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 2·10<sup>5</sup>). The next two lines contain n integers each (|a<sub>i</sub>|, |b<sub>i</sub>| ≤ 10<sup>9</sup>).</p>', '<p>YES or NO.</p>', sol_same,
    ["5\n3 1 2 3 5\n5 3 3 2 1\n", "3\n1 1 2\n1 2 2\n"],
    ["1\n7\n7\n", "1\n7\n8\n", "2\n-1000000000 1000000000\n1000000000 -1000000000\n"],
    gen_same, large=lambda: gen_same(LARGE))


def sol_kth(s):
    n, k, a = read_nk(s)
    return str(sorted(a)[k - 1])


def gen_nk(lo, hi, nmax=SIZE):
    n = random.randint(1, nmax)
    return in_nk(rand_arr(n, lo, hi), random.randint(1, n))


add('sb-c-kth', 'The k-th smallest', T, 'why-sort', 800, ['sorting'],
    '<p>Print the k-th smallest value (counting from 1, with repeats counted separately).</p>',
    '<p>The first line contains n and k (1 ≤ k ≤ n ≤ 2·10<sup>5</sup>). The second line contains n integers (|a<sub>i</sub>| ≤ 10<sup>9</sup>).</p>', '<p>One integer.</p>', sol_kth,
    [in_nk([7, 10, 4, 3, 20, 15], 3), in_nk([5, 5, 1], 2)],
    [in_nk([9], 1), in_nk([3, 1, 2], 3), in_nk([-10**9, 10**9], 1)],
    lambda: gen_nk(-10**9, 10**9), large=lambda: gen_nk(-10**9, 10**9, LARGE),
    viz='sb-select-k')


def sol_max3(s):
    n, a = read_arr(s)
    a.sort()
    return str(max(a[-1] * a[-2] * a[-3], a[0] * a[1] * a[-1]))


def brute_max3(s):
    n, a = read_arr(s)
    return str(max(a[i] * a[j] * a[k] for i in range(n) for j in range(i + 1, n) for k in range(j + 1, n)))


check(sol_max3, brute_max3, lambda: gen_arr(-9, 9, 8, 3))
add('sb-c-max-product3', 'Largest product of three', T, 'why-sort', 1200, ['sorting', 'math'],
    '<p>Choose three values at different positions so that their product is as large as possible. Print that product.</p><p>After sorting, the best three are either the three largest, or the two smallest (two negatives) with the largest.</p>',
    '<p>The first line contains n (3 ≤ n ≤ 2·10<sup>5</sup>). The second line contains n integers (|a<sub>i</sub>| ≤ 10<sup>6</sup>).</p>', '<p>One integer (it may need 64 bits).</p>', sol_max3,
    [in_arr([1, 2, 3, 4]), in_arr([-10, -10, 1, 3, 2])],
    [in_arr([-1, -2, -3]), in_arr([-5, -4, 0, 0]), in_arr([10**6, 10**6, 10**6]), in_arr([-10**6, -10**6, 10**6, 1])],
    lambda: gen_arr(-10**6, 10**6, SIZE, 3), large=lambda: gen_arr(-10**6, 10**6, LARGE, 3))


# ─────────────────────────── Bubble sort ───────────────────────────

def sol_bubble_swaps(s):
    n, a = read_arr(s)
    return str(inversions(a))


def brute_bubble_swaps(s):
    n, a = read_arr(s)
    sw = 0
    for i in range(n - 1):
        for j in range(n - 1 - i):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
                sw += 1
    return str(sw)


check(sol_bubble_swaps, brute_bubble_swaps, lambda: gen_arr(1, 6, 9))
add('sb-c-bubble-swaps', 'How many swaps does bubble sort make?', T, 'bubble-sort', 1100, ['sorting', 'inversions'],
    '<p>Bubble sort swaps two neighbours whenever the left one is bigger. Print how many swaps it makes in total to sort the array.</p><p>Each swap fixes exactly one pair (i, j) with i < j and a<sub>i</sub> > a<sub>j</sub>, so the answer is the number of such pairs. n is small enough for O(n²).</p>',
    SMALL_SPEC, '<p>One integer.</p>', sol_bubble_swaps,
    [in_arr([3, 5, 1, 4, 2]), in_arr([1, 2, 3])],
    [in_arr([1]), in_arr([2, 2, 1]), in_arr([5, 4, 3, 2, 1]), in_arr([1, 1, 1])],
    lambda: gen_arr(1, 50, 300), large=lambda: in_arr(rand_arr(2000, -10**9, 10**9)),
    viz='sb-inversions')


def sol_bubble_passes(s):
    n, a = read_arr(s)
    if n == 1:
        return '0'
    order = sorted(range(n), key=lambda i: (a[i], i))
    d = max(i - p for p, i in enumerate(order))
    return str(min(d + 1, n - 1))


def brute_bubble_passes(s):
    n, a = read_arr(s)
    p = 0
    for i in range(n - 1):
        p += 1
        sw = False
        for j in range(n - 1 - i):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
                sw = True
        if not sw:
            break
    return str(p)


check(sol_bubble_passes, brute_bubble_passes, lambda: gen_arr(1, 5, 9))
add('sb-c-bubble-passes', 'Passes of bubble sort', T, 'bubble-sort', 1500, ['sorting'],
    '<p>Bubble sort runs passes i = 0, 1, …, n − 2. Pass i compares neighbours a<sub>j</sub>, a<sub>j+1</sub> for j = 0 … n − 2 − i and swaps them if a<sub>j</sub> > a<sub>j+1</sub>. If a pass makes no swap, the sort stops (that pass still counts). Print how many passes run.</p><p>n is too large to simulate. A value moves left by exactly one cell in every pass while some bigger value is still in front of it.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 2·10<sup>5</sup>). The second line contains n integers (|a<sub>i</sub>| ≤ 10<sup>9</sup>).</p>', '<p>One integer.</p>', sol_bubble_passes,
    [in_arr([2, 3, 4, 5, 1]), in_arr([5, 1, 2, 3, 4])],
    [in_arr([1]), in_arr([1, 2]), in_arr([2, 1]), in_arr([3, 3, 3]), in_arr([2, 2, 1, 1]), in_arr([5, 4, 3, 2, 1])],
    lambda: gen_arr(1, 30, SIZE), large=lambda: gen_arr(-10**9, 10**9, LARGE),
    viz='sb-bubble')


def sol_bubble_k(s):
    n, k, a = read_nk(s)
    for i in range(min(k, n - 1)):
        for j in range(n - 1 - i):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
    return fmt(a)


def gen_bk(nmax=300):
    n = random.randint(1, nmax)
    return in_nk(rand_arr(n, -10**9, 10**9), random.randint(1, n))


add('sb-c-bubble-k', 'Bubble sort, k passes', T, 'bubble-sort', 1000, ['sorting', 'simulation'],
    '<p>Run k passes of bubble sort (pass i compares j = 0 … n − 2 − i and swaps out-of-order neighbours; there is no early exit, and passes beyond n − 1 do nothing). Print the array.</p><p>After k passes the last k cells hold the k largest values in order.</p>',
    '<p>The first line contains n and k (1 ≤ k ≤ n ≤ 1000). The second line contains n integers (|a<sub>i</sub>| ≤ 10<sup>9</sup>).</p>', '<p>n integers.</p>', sol_bubble_k,
    [in_nk([5, 1, 4, 2, 8, 3], 1), in_nk([5, 1, 4, 2, 8, 3], 2)],
    [in_nk([7], 1), in_nk([2, 1], 2), in_nk([4, 3, 2, 1], 4), in_nk([1, 1, 1], 2)],
    gen_bk, large=lambda: in_nk(rand_arr(1000, -10**9, 10**9), random.randint(500, 1000)),
    viz='sb-bubble-pass')


def sol_adj_target(s):
    a, b = s.split()
    pos = {}
    for i, c in enumerate(b):
        pos.setdefault(c, []).append(i)
    used = Counter()
    p = []
    for c in a:
        p.append(pos[c][used[c]])
        used[c] += 1
    return str(inversions(p))


def brute_adj_target(s):
    a, b = s.split()
    a = list(a)
    sw = 0
    for i in range(len(b)):
        j = a.index(b[i], i)
        while j > i:
            a[j], a[j - 1] = a[j - 1], a[j]
            j -= 1
            sw += 1
    return str(sw)


def gen_adj(nmax=300, alpha='abc'):
    n = random.randint(1, nmax)
    a = ''.join(random.choice(alpha) for _ in range(n))
    b = list(a)
    random.shuffle(b)
    return f"{a}\n{''.join(b)}\n"


check(sol_adj_target, brute_adj_target, lambda: gen_adj(8))
add('sb-c-adjacent-target', 'Neighbour swaps to reach a word', T, 'bubble-sort', 1500, ['sorting', 'inversions', 'strings'],
    '<p>String b is a rearrangement of string a. One move swaps two neighbouring letters of a. Print the fewest moves that turn a into b.</p><p>Match the k-th copy of each letter in a with the k-th copy of the same letter in b. Then a is a list of target positions to be sorted with neighbour swaps, and bubble sort’s swap count, the number of inversions, is the minimum.</p>',
    '<p>Two lines: a and b, each 1 to 2000 lowercase letters, b a rearrangement of a.</p>', '<p>One integer.</p>', sol_adj_target,
    ["abc\ncab\n", "aabb\nbbaa\n"],
    ["a\na\n", "ab\nba\n", "aaa\naaa\n", "abcd\ndcba\n"],
    lambda: gen_adj(300, 'abcde'), large=lambda: gen_adj(2000, 'ab'),
    viz='sb-inversions')


# ─────────────────────────── Selection sort ───────────────────────────

def sol_sel_swaps(s):
    n, a = read_arr(s)
    sw = 0
    for i in range(n - 1):
        m = i
        for j in range(i + 1, n):
            if a[j] < a[m]:
                m = j
        if m != i:
            a[i], a[m] = a[m], a[i]
            sw += 1
    return str(sw)


add('sb-c-selection-swaps', 'Swaps made by selection sort', T, 'selection-sort', 1100, ['sorting', 'simulation'],
    '<p>Selection sort: for i = 0 … n − 2, find the index m of the smallest value in a<sub>i</sub> … a<sub>n−1</sub> (the leftmost one if there are ties) and swap a<sub>i</sub> with a<sub>m</sub>, unless m = i. Print the number of swaps it makes.</p>',
    SMALL_SPEC, '<p>One integer.</p>', sol_sel_swaps,
    [in_arr([29, 10, 14, 37, 13]), in_arr([5, 4, 3, 2, 1])],
    [in_arr([1]), in_arr([1, 2, 3]), in_arr([2, 2, 1]), in_arr([3, 1, 3, 1])],
    lambda: gen_arr(1, 30, 300), large=lambda: in_arr(rand_arr(2000, -10**9, 10**9)),
    viz='sb-selection')


def sol_min_swaps(s):
    n, a = read_arr(s)
    target = {v: i for i, v in enumerate(sorted(a))}
    seen = [False] * n
    cycles = 0
    for i in range(n):
        if not seen[i]:
            cycles += 1
            j = i
            while not seen[j]:
                seen[j] = True
                j = target[a[j]]
    return str(n - cycles)


def brute_min_swaps(s):
    n, a = read_arr(s)
    goal = tuple(sorted(a))
    from collections import deque
    start = tuple(a)
    dist = {start: 0}
    q = deque([start])
    while q:
        x = q.popleft()
        if x == goal:
            return str(dist[x])
        for i in range(n):
            for j in range(i + 1, n):
                y = list(x)
                y[i], y[j] = y[j], y[i]
                y = tuple(y)
                if y not in dist:
                    dist[y] = dist[x] + 1
                    q.append(y)


def gen_distinct(nmax=SIZE, hi=10**9):
    n = random.randint(1, nmax)
    return in_arr(random.sample(range(-hi, hi + 1), n))


check(sol_min_swaps, brute_min_swaps, lambda: gen_distinct(6, 20), 200)
add('sb-c-min-swaps', 'Fewest swaps to sort', T, 'selection-sort', 1400, ['sorting', 'cycles'],
    '<p>The values are all different. One move swaps any two values. Print the fewest moves that sort the array.</p><p>Draw an arrow from each position to the position its value belongs in. The arrows form cycles, and a cycle of length L needs L − 1 swaps. Selection sort makes exactly this many swaps on distinct values.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 2·10<sup>5</sup>). The second line contains n different integers (|a<sub>i</sub>| ≤ 10<sup>9</sup>).</p>', '<p>One integer.</p>', sol_min_swaps,
    [in_arr([4, 3, 1, 2]), in_arr([1, 5, 4, 3, 2])],
    [in_arr([1]), in_arr([2, 1]), in_arr([1, 2, 3]), in_arr([2, 3, 1])],
    gen_distinct, large=lambda: gen_distinct(LARGE),
    viz='sb-selection')


def sol_k_smallest(s):
    n, k, a = read_nk(s)
    return fmt(sorted(a)[:k])


add('sb-c-k-smallest', 'The k smallest, in order', T, 'selection-sort', 900, ['sorting'],
    '<p>Print the k smallest values in non-decreasing order.</p><p>For a small k, k rounds of selection sort are O(n · k); a full sort is O(n log n) for any k.</p>',
    '<p>The first line contains n and k (1 ≤ k ≤ n ≤ 2·10<sup>5</sup>). The second line contains n integers (|a<sub>i</sub>| ≤ 10<sup>9</sup>).</p>', '<p>k integers.</p>', sol_k_smallest,
    [in_nk([8, 3, 9, 1, 7, 4, 6, 2], 3), in_nk([5, 5, 5], 2)],
    [in_nk([1], 1), in_nk([3, 2, 1], 3), in_nk([-10**9, 10**9, 0], 1)],
    lambda: gen_nk(-10**9, 10**9), large=lambda: gen_nk(-10**9, 10**9, LARGE),
    viz='sb-select-k')


def sol_one_swap(s):
    n, a = read_arr(s)
    b = sorted(a)
    diff = [i for i in range(n) if a[i] != b[i]]
    return yn(len(diff) == 0 or len(diff) == 2)


def brute_one_swap(s):
    n, a = read_arr(s)
    b = sorted(a)
    if a == b:
        return 'YES'
    for i in range(n):
        for j in range(i + 1, n):
            c = a[:]
            c[i], c[j] = c[j], c[i]
            if c == b:
                return 'YES'
    return 'NO'


def gen_one(nmax=SIZE, hi=10**9):
    n = random.randint(1, nmax)
    a = sorted(rand_arr(n, -hi, hi))
    for _ in range(random.randint(0, 2)):
        i, j = random.randrange(n), random.randrange(n)
        a[i], a[j] = a[j], a[i]
    return in_arr(a)


check(sol_one_swap, brute_one_swap, lambda: gen_one(7, 4))
add('sb-c-one-swap', 'Sorted with one swap?', T, 'selection-sort', 1200, ['sorting'],
    '<p>Print YES if the array is sorted already or can be sorted by swapping exactly two of its values (any two positions), otherwise NO.</p><p>Compare the array with its sorted copy: the positions where they differ tell you everything.</p>',
    ARR_SPEC, '<p>YES or NO.</p>', sol_one_swap,
    [in_arr([1, 5, 3, 4, 2]), in_arr([3, 1, 2])],
    [in_arr([1]), in_arr([2, 1]), in_arr([1, 1, 1]), in_arr([2, 1, 1]), in_arr([1, 3, 2, 2])],
    gen_one, large=lambda: gen_one(LARGE))


def sol_third_max(s):
    n, a = read_arr(s)
    d = sorted(set(a), reverse=True)
    return str(d[2] if len(d) >= 3 else d[0])


add('sb-c-third-max', 'The third largest distinct value', T, 'selection-sort', 1000, ['sorting'],
    '<p>Print the third largest distinct value. If there are fewer than three distinct values, print the largest.</p>',
    ARR_SPEC, '<p>One integer.</p>', sol_third_max,
    [in_arr([3, 2, 1]), in_arr([2, 2, 3, 1])],
    [in_arr([1, 2]), in_arr([5]), in_arr([7, 7, 7]), in_arr([1, 2, 2, 5, 3, 5])],
    lambda: gen_arr(-20, 20, SIZE), large=lambda: gen_arr(-10**9, 10**9, LARGE))


# ─────────────────────────── Insertion sort ───────────────────────────

def sol_ins_steps(s):
    n, a = read_arr(s)
    out = []
    for i in range(1, n):
        key, j = a[i], i - 1
        while j >= 0 and a[j] > key:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = key
        out.append(fmt(a))
    return '\n'.join(out) if out else fmt(a)


add('sb-c-insertion-steps', 'Insertion sort, step by step', T, 'insertion-sort', 900, ['sorting', 'simulation'],
    '<p>Run insertion sort. After inserting each of a<sub>1</sub>, a<sub>2</sub>, …, a<sub>n−1</sub>, print the whole array on its own line. If n = 1, print the array once.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 300). The second line contains n integers (|a<sub>i</sub>| ≤ 10<sup>9</sup>).</p>', '<p>max(1, n − 1) lines.</p>', sol_ins_steps,
    [in_arr([5, 2, 4, 6, 1, 3]), in_arr([1, 2, 3])],
    [in_arr([9]), in_arr([2, 1]), in_arr([3, 3, 1])],
    lambda: gen_arr(-100, 100, 60), large=lambda: in_arr(rand_arr(300, -999, 999)),
    viz='sb-insertion')


def sol_online_rank(s):
    n, a = read_arr(s)
    seen = []
    out = []
    for x in a:
        p = bisect.bisect_right(seen, x)
        seen.insert(p, x)
        out.append(p + 1)
    return fmt(out)


def brute_online_rank(s):
    n, a = read_arr(s)
    return fmt([1 + sum(1 for y in a[:i] if y <= a[i]) for i in range(n)])


check(sol_online_rank, brute_online_rank, lambda: gen_arr(1, 6, 10))
add('sb-c-online-rank', 'Rank on arrival', T, 'insertion-sort', 1100, ['sorting', 'insertion'],
    '<p>Scores arrive one at a time. After each arrival, print the position (from 1) where it lands in the sorted list of all scores so far. A score goes after any equal scores already there.</p><p>This is one step of insertion sort per arrival.</p>',
    SMALL_SPEC, '<p>n integers.</p>', sol_online_rank,
    [in_arr([50, 20, 70, 20, 60]), in_arr([1, 2, 3])],
    [in_arr([5]), in_arr([3, 2, 1]), in_arr([4, 4, 4])],
    lambda: gen_arr(1, 100, 300), large=lambda: in_arr(rand_arr(2000, -10**9, 10**9)),
    viz='sb-insertion')


def sol_nearly(s):
    n, k, a = read_nk(s)
    return fmt(sorted(a))


def gen_nearly(nmax=SIZE, kmax=10):
    n = random.randint(1, nmax)
    b = sorted(rand_arr(n, -10**9, 10**9))
    k = random.randint(1, min(kmax, n))
    idx = list(range(n))
    for start in range(0, n, k + 1):
        block = idx[start:start + k + 1]
        random.shuffle(block)
        idx[start:start + k + 1] = block
    a = [b[i] for i in idx]
    return in_nk(a, k)


add('sb-c-nearly-sorted', 'Sort a nearly sorted array', T, 'insertion-sort', 1000, ['sorting', 'insertion'],
    '<p>Every value is at most k positions away from where it belongs in sorted order. Sort the array.</p><p>Insertion sort shifts each value at most k times here, so it runs in O(n · k).</p>',
    '<p>The first line contains n and k (1 ≤ k ≤ min(n, 10), n ≤ 2·10<sup>5</sup>). The second line contains n integers (|a<sub>i</sub>| ≤ 10<sup>9</sup>).</p>', '<p>n integers.</p>', sol_nearly,
    [in_nk([2, 1, 3, 5, 4, 6], 1), in_nk([3, 1, 2, 6, 4, 5], 2)],
    [in_nk([1], 1), in_nk([2, 1], 1), in_nk([1, 2, 3], 1)],
    gen_nearly, large=lambda: gen_nearly(LARGE),
    viz='sb-adaptive')


def sol_running_median(s):
    n, a = read_arr(s)
    seen = []
    out = []
    for x in a:
        bisect.insort(seen, x)
        out.append(seen[(len(seen) - 1) // 2])
    return fmt(out)


def brute_running_median(s):
    n, a = read_arr(s)
    return fmt([sorted(a[:i + 1])[i // 2] for i in range(n)])


check(sol_running_median, brute_running_median, lambda: gen_arr(1, 9, 10))
add('sb-c-running-median', 'Median after every arrival', T, 'insertion-sort', 1300, ['sorting', 'insertion'],
    '<p>Values arrive one at a time. After each arrival print the median of the values so far; for an even count print the smaller of the two middle values.</p><p>Keep the values sorted with one insertion per arrival, then read the middle.</p>',
    SMALL_SPEC, '<p>n integers.</p>', sol_running_median,
    [in_arr([5, 15, 1, 3]), in_arr([2, 2, 2])],
    [in_arr([7]), in_arr([3, 1]), in_arr([-1, -2, -3, -4])],
    lambda: gen_arr(-100, 100, 300), large=lambda: in_arr(rand_arr(2000, -10**9, 10**9)),
    viz='sb-insertion')


def sol_ins_cmp(s):
    n, a = read_arr(s)
    new_min = 0
    m = a[0]
    for i in range(1, n):
        if a[i] < m:
            new_min += 1
            m = a[i]
    return str(inversions(a) + (n - 1) - new_min)


def brute_ins_cmp(s):
    n, a = read_arr(s)
    c = 0
    for i in range(1, n):
        key, j = a[i], i - 1
        while j >= 0:
            c += 1
            if a[j] <= key:
                break
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = key
    return str(c)


check(sol_ins_cmp, brute_ins_cmp, lambda: gen_arr(1, 6, 9))
add('sb-c-insertion-comparisons', 'Comparisons made by insertion sort', T, 'insertion-sort', 1400, ['sorting', 'inversions'],
    '<p>Insertion sort, as in the lesson: for i = 1 … n − 1, compare key = a<sub>i</sub> with a<sub>i−1</sub>, a<sub>i−2</sub>, … shifting each value bigger than key, and stop at the first value ≤ key or at the front. Count every comparison of key with an array value. Print the total.</p><p>Each shift costs one comparison, and so does the comparison that stops the key, unless the key went all the way to the front.</p>',
    SMALL_SPEC, '<p>One integer.</p>', sol_ins_cmp,
    [in_arr([5, 2, 4, 6, 1, 3]), in_arr([1, 2, 3, 4])],
    [in_arr([1]), in_arr([2, 1]), in_arr([4, 3, 2, 1]), in_arr([2, 2, 2])],
    lambda: gen_arr(1, 40, 300), large=lambda: in_arr(rand_arr(2000, -10**9, 10**9)),
    viz='sb-insertion')


# ─────────────────────────── Stability ───────────────────────────

def read_records(s):
    lines = lines_of(s)
    n = int(lines[0])
    recs = []
    for i in range(n):
        name, m = lines[1 + i].split()
        recs.append((name, int(m)))
    return recs


def in_records(recs):
    return f"{len(recs)}\n" + ''.join(f"{a} {b}\n" for a, b in recs)


def gen_records(nmax=SIZE, names=None, marks=(0, 100)):
    n = random.randint(1, nmax)
    return in_records([(word(2, 6), random.randint(*marks)) for _ in range(n)])


REC_SPEC = '<p>The first line contains n (1 ≤ n ≤ 10<sup>5</sup>). Each of the next n lines contains a name (1 to 10 lowercase letters) and marks (0 ≤ marks ≤ 100).</p>'


def sol_stable_marks(s):
    recs = read_records(s)
    recs.sort(key=lambda r: -r[1])
    return '\n'.join(f"{a} {b}" for a, b in recs)


add('sb-c-stable-marks', 'Sort by marks, keep the input order', T, 'stability', 900, ['sorting', 'stable sort'],
    '<p>Sort the students by marks, highest first. Students with equal marks stay in the order they were given.</p><p>That is a stable sort. Use it directly, or break ties by the original index.</p>',
    REC_SPEC, '<p>n lines, name and marks, in the new order.</p>', sol_stable_marks,
    ["5\nriya 80\naman 90\nzoya 80\nbo 70\nkai 90\n", "2\nb 5\na 5\n"],
    ["1\nx 0\n", "3\nc 1\nb 1\na 1\n", "3\na 0\nb 50\nc 100\n"],
    lambda: gen_records(SIZE, marks=(0, 10)), large=lambda: gen_records(20000, marks=(0, 100)),
    viz='sb-stable')


def sol_rank(s):
    recs = read_records(s)
    recs.sort(key=lambda r: (-r[1], r[0]))
    return '\n'.join(f"{a} {b}" for a, b in recs)


add('sb-c-rank-students', 'Rank by marks, ties by name', T, 'stability', 900, ['sorting', 'comparator'],
    '<p>Sort the students by marks, highest first; students with equal marks in alphabetical order of name (names may repeat).</p><p>Either sort by name and then stable-sort by marks, or sort once with a two-key comparator.</p>',
    REC_SPEC, '<p>n lines, name and marks, in the new order.</p>', sol_rank,
    ["6\ndev 70\nanu 90\nfay 70\nbo 80\neli 90\ncyd 80\n", "2\nb 5\na 5\n"],
    ["1\nx 0\n", "3\nab 1\naa 1\nb 1\n", "3\na 2\na 1\na 3\n"],
    lambda: gen_records(SIZE, marks=(0, 10)), large=lambda: gen_records(20000),
    viz='sb-two-keys')


def sol_by_freq(s):
    n, a = read_arr(s)
    c = Counter(a)
    return fmt(sorted(a, key=lambda x: (-c[x], x)))


add('sb-c-sort-by-frequency', 'Sort by frequency', T, 'stability', 1100, ['sorting', 'hashing', 'comparator'],
    '<p>Sort the values so that values appearing more often come first; values with the same count go in increasing order. Equal values stay together.</p><p>Count with a hash map, then sort by the key (−count, value).</p>',
    ARR_SPEC, '<p>n integers.</p>', sol_by_freq,
    [in_arr([4, 6, 2, 6, 4, 4, 2]), in_arr([3, 1, 2])],
    [in_arr([5]), in_arr([2, 1, 2, 1]), in_arr([-1, -1, 10**9])],
    lambda: gen_arr(-10, 10, SIZE), large=lambda: gen_arr(-1000, 1000, LARGE))


def sol_letters_freq(s):
    t = s.split()[0]
    c = Counter(t)
    first = {}
    for i, ch in enumerate(t):
        first.setdefault(ch, i)
    order = sorted(c, key=lambda ch: (-c[ch], first[ch]))
    return ''.join(ch * c[ch] for ch in order)


add('sb-c-letters-by-frequency', 'Letters by frequency, ties by first appearance', T, 'stability', 1100, ['sorting', 'stable sort', 'strings'],
    '<p>Rearrange the letters of s so that more frequent letters come first, each letter’s copies together. Letters with the same count go in the order they first appear in s.</p><p>A stable sort of the letters by count does this without any extra tie rule.</p>',
    '<p>One line: s, 1 to 2·10<sup>5</sup> lowercase letters.</p>', '<p>One line: the rearranged string.</p>', sol_letters_freq,
    ["tree\n", "banana\n"],
    ["a\n", "abc\n", "cba\n", "zzzyyx\n"],
    lambda: word(1, SIZE, 'abcdef') + '\n', large=lambda: word(LARGE, LARGE) + '\n')


def sol_relative(s):
    v = ints(s)
    n = v[0]
    a = v[1:1 + n]
    m = v[1 + n]
    b = v[2 + n:2 + n + m]
    rank = {x: i for i, x in enumerate(b)}
    return fmt(sorted(a, key=lambda x: (rank.get(x, m), x)))


def gen_relative(nmax=SIZE):
    n = random.randint(1, nmax)
    a = rand_arr(n, 1, 30)
    m = random.randint(1, 15)
    b = random.sample(range(1, 31), m)
    return f"{n}\n{fmt(a)}\n{m}\n{fmt(b)}\n"


add('sb-c-relative-sort', 'Sort by another list’s order', T, 'stability', 1100, ['sorting', 'comparator', 'hashing'],
    '<p>List b has distinct values. Sort a so that values in b come first, in b’s order; values not in b follow in increasing order.</p><p>Give every value a rank: its index in b, or len(b) if it is not there. Sort by (rank, value).</p>',
    '<p>The first line contains n (1 ≤ n ≤ 2·10<sup>5</sup>), the second n integers a<sub>i</sub>. The third line contains m (1 ≤ m ≤ 2·10<sup>5</sup>), the fourth m distinct integers b<sub>j</sub>. All |values| ≤ 10<sup>9</sup>.</p>', '<p>n integers.</p>', sol_relative,
    ["11\n2 3 1 3 2 4 6 7 9 2 19\n6\n2 1 4 3 9 6\n", "4\n5 4 3 2\n1\n3\n"],
    ["1\n7\n1\n7\n", "1\n7\n1\n8\n", "3\n3 2 1\n3\n1 2 3\n"],
    gen_relative, large=lambda: gen_relative(LARGE))


# ─────────────────────────── Comparators ───────────────────────────

def join_cmp(x, y):
    return -1 if x + y > y + x else (1 if x + y < y + x else 0)


def sol_largest(s):
    n, a = read_arr(s)
    parts = sorted(map(str, a), key=cmp_to_key(join_cmp))
    r = ''.join(parts)
    return '0' if r[0] == '0' else r


def brute_largest(s):
    n, a = read_arr(s)
    from itertools import permutations
    return str(max(int(''.join(p)) for p in permutations(map(str, a))))


def gen_largest(nmax=SIZE, hi=10**9):
    n = random.randint(1, nmax)
    pool = [random.randint(0, hi) for _ in range(5)] + [random.randint(0, 99) for _ in range(5)]
    return in_arr([random.choice(pool) if random.random() < 0.5 else random.randint(0, hi) for _ in range(n)])


check(sol_largest, brute_largest, lambda: gen_largest(6, 120), 200)
add('sb-c-largest-number', 'The largest number', T, 'comparators', 1400, ['sorting', 'comparator', 'greedy'],
    '<p>Arrange the non-negative integers in a row and read them as one number. Print the largest number you can make, without leading zeros.</p><p>x goes before y when the string x + y is bigger than y + x. If the biggest piece is 0, the answer is 0.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 10<sup>5</sup>). The second line contains n integers (0 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>).</p>', '<p>One line: the number.</p>', sol_largest,
    [in_arr([3, 30, 34, 5, 9]), in_arr([10, 2])],
    [in_arr([0]), in_arr([0, 0, 0]), in_arr([12, 121]), in_arr([8, 89, 898]), in_arr([1000000000, 1])],
    gen_largest, large=lambda: gen_largest(LARGE),
    viz='sb-largest')


def sol_smallest(s):
    n, a = read_arr(s)
    return ''.join(sorted(map(str, a), key=cmp_to_key(lambda x, y: -join_cmp(x, y))))


def brute_smallest(s):
    n, a = read_arr(s)
    from itertools import permutations
    return min(''.join(p) for p in permutations(map(str, a)))


check(sol_smallest, brute_smallest, lambda: gen_largest(6, 120), 200)
add('sb-c-smallest-join', 'The smallest join', T, 'comparators', 1300, ['sorting', 'comparator', 'strings'],
    '<p>Arrange the non-negative integers in a row and join their digits into one string. Print the smallest string you can make (in dictionary order, which here is the same as numeric order); keep any leading zeros.</p><p>x goes before y when x + y is smaller than y + x.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 10<sup>5</sup>). The second line contains n integers (0 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>).</p>', '<p>One line: the string.</p>', sol_smallest,
    [in_arr([3, 30, 34, 5, 9]), in_arr([10, 2])],
    [in_arr([0]), in_arr([0, 1, 0]), in_arr([12, 121]), in_arr([32, 321])],
    gen_largest, large=lambda: gen_largest(LARGE),
    viz='sb-largest')


def sol_len_alpha(s):
    return '\n'.join(sorted(read_words(s), key=lambda w: (len(w), w)))


add('sb-c-length-then-alpha', 'Shorter words first', T, 'comparators', 900, ['sorting', 'comparator', 'strings'],
    '<p>Sort the words by length, shortest first; words of equal length in dictionary order. Print one word per line.</p>',
    WORDS_SPEC, '<p>n lines.</p>', sol_len_alpha,
    [in_words(['pear', 'fig', 'apple', 'kiwi', 'date']), in_words(['bb', 'a', 'ab'])],
    [in_words(['z']), in_words(['b', 'a', 'b']), in_words(['abc', 'ab', 'a'])],
    lambda: gen_words(SIZE), large=lambda: gen_words(20000, 1, 8),
    viz='sb-comparator')


def sol_parity(s):
    n, a = read_arr(s)
    return fmt(sorted(x for x in a if x % 2 == 0) + sorted((x for x in a if x % 2), reverse=True))


add('sb-c-evens-then-odds', 'Evens up, odds down', T, 'comparators', 900, ['sorting', 'comparator'],
    '<p>Rearrange the array: all even values first in increasing order, then all odd values in decreasing order.</p><p>Write one comparator, or split into two lists and sort each. Careful: in C, C++ and Java, −3 % 2 is −1, not 1.</p>',
    ARR_SPEC, '<p>n integers.</p>', sol_parity,
    [in_arr([5, 2, 8, 1, 4, 7]), in_arr([3, 1])],
    [in_arr([0]), in_arr([-3, -2, -1, 0]), in_arr([10**9, -10**9 + 1])],
    lambda: gen_arr(-50, 50, SIZE), large=lambda: gen_arr(-10**9, 10**9, LARGE))


def sol_bits(s):
    n, a = read_arr(s)
    return fmt(sorted(a, key=lambda x: (bin(x).count('1'), x)))


add('sb-c-sort-by-bits', 'Sort by the number of 1 bits', T, 'comparators', 1000, ['sorting', 'comparator', 'bits'],
    '<p>Sort non-negative integers by how many 1s their binary form has, fewest first; ties in increasing order.</p><p>C++ has __builtin_popcount, Java Integer.bitCount; elsewhere count with x &amp; (x − 1).</p>',
    '<p>The first line contains n (1 ≤ n ≤ 2·10<sup>5</sup>). The second line contains n integers (0 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>).</p>', '<p>n integers.</p>', sol_bits,
    [in_arr([0, 1, 2, 3, 4, 5, 6, 7, 8]), in_arr([1024, 512, 256, 3])],
    [in_arr([0]), in_arr([7, 7, 1]), in_arr([10**9, 2**29])],
    lambda: gen_arr(0, 1000, SIZE), large=lambda: gen_arr(0, 10**9, LARGE))


def sol_abs(s):
    n, a = read_arr(s)
    return fmt(sorted(a, key=lambda x: (abs(x), x)))


add('sb-c-sort-by-abs', 'Closest to zero first', T, 'comparators', 900, ['sorting', 'comparator'],
    '<p>Sort by absolute value, smallest first; when a value and its negative both appear, the negative goes first.</p>',
    ARR_SPEC, '<p>n integers.</p>', sol_abs,
    [in_arr([3, -1, -3, 2, 0]), in_arr([-5, 5, 5, -5])],
    [in_arr([0]), in_arr([10**9, -10**9]), in_arr([1, -2, 3])],
    lambda: gen_arr(-20, 20, SIZE), large=lambda: gen_arr(-10**9, 10**9, LARGE))


def sol_points(s):
    v = ints(s)
    n = v[0]
    pts = [(v[1 + 2 * i], v[2 + 2 * i]) for i in range(n)]
    pts.sort(key=lambda p: (p[0] * p[0] + p[1] * p[1], p[0], p[1]))
    return '\n'.join(f"{x} {y}" for x, y in pts)


def gen_points(nmax=SIZE, hi=10**9):
    n = random.randint(1, nmax)
    return f"{n}\n" + ''.join(f"{random.randint(-hi, hi)} {random.randint(-hi, hi)}\n" for _ in range(n))


add('sb-c-points-by-distance', 'Points by distance from the origin', T, 'comparators', 1100, ['sorting', 'comparator', 'geometry'],
    '<p>Sort the points by distance from (0, 0), nearest first; ties by x, then by y.</p><p>Compare x² + y² instead of square roots: it is exact. It needs 64 bits.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 10<sup>5</sup>). Each of the next n lines contains x and y (|x|, |y| ≤ 10<sup>9</sup>).</p>', '<p>n lines, x and y.</p>', sol_points,
    ["4\n3 4\n1 1\n-3 -4\n0 5\n", "2\n1 0\n0 1\n"],
    ["1\n0 0\n", "2\n1000000000 1000000000\n-1000000000 -1000000000\n", "3\n2 0\n0 -2\n-2 0\n"],
    lambda: gen_points(SIZE, 5), large=lambda: gen_points(20000))


def sol_versions(s):
    lines = lines_of(s)
    n = int(lines[0])
    vs = lines[1:1 + n]
    return '\n'.join(sorted(vs, key=lambda v: tuple(int(p) for p in v.split('.'))))


def gen_versions(nmax=SIZE):
    n = random.randint(1, nmax)
    seen = set()
    out = []
    while len(out) < n:
        v = '.'.join(str(random.randint(0, 12)) for _ in range(random.randint(1, 4)))
        key = tuple(int(p) for p in v.split('.'))
        if key in seen:
            continue
        seen.add(key)
        out.append(v)
    return f"{n}\n" + '\n'.join(out) + '\n'


add('sb-c-version-sort', 'Sort version numbers', T, 'comparators', 1300, ['sorting', 'comparator', 'strings'],
    '<p>Sort version numbers like 1.10.2. Compare part by part as numbers (so 1.10 comes after 1.9); if one version runs out of parts first and all its parts matched, it is smaller (1.2 before 1.2.0). No two versions are equal part by part.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 2·10<sup>4</sup>). Each of the next n lines contains a version: 1 to 4 numbers from 0 to 10<sup>6</sup> joined by dots, with no leading zeros.</p>', '<p>n lines.</p>', sol_versions,
    ["5\n1.10\n1.9\n1.2.0\n1.2\n2\n", "3\n0.1\n0.0.9\n0.1.1\n"],
    ["1\n7\n", "2\n3.0.0.1\n3\n"],
    gen_versions, large=lambda: gen_versions(1500))
