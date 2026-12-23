"""Sliding window — judged problems."""
import random
from collections import Counter, deque
from lib import *  # noqa: F401,F403

T = 'sliding-window'


def read_arr(s):
    v = ints(s)
    return v[0], v[1:1 + v[0]]


def read_nk(s):
    v = ints(s)
    return v[0], v[1], v[2:2 + v[0]]


def read_nkt(s):
    v = ints(s)
    return v[0], v[1], v[2], v[3:3 + v[0]]


def in_nk(a, k):
    return f"{len(a)} {k}\n{fmt(a)}\n"


def rand_arr(n, lo, hi):
    return [random.randint(lo, hi) for _ in range(n)]


def check(fast, brute, gen, rounds=300):
    for _ in range(rounds):
        s = gen()
        assert fast(s) == brute(s), (s, fast(s), brute(s))


def text(n, alpha):
    return ''.join(random.choice(alpha) for _ in range(n))


def yn(b):
    return 'YES' if b else 'NO'


def subarrays(a):
    n = len(a)
    for i in range(n):
        for j in range(i + 1, n + 1):
            yield i, j, a[i:j]


NK_SPEC = '<p>The first line contains n and k (1 ≤ k ≤ n ≤ 2·10<sup>5</sup>). The second line contains n integers (|a<sub>i</sub>| ≤ 10<sup>9</sup>).</p>'
POS_SPEC = '<p>The first line contains n and S (1 ≤ n ≤ 2·10<sup>5</sup>, 1 ≤ S ≤ 10<sup>15</sup>). The second line contains n integers (1 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>).</p>'
STR_K_SPEC = '<p>The first line contains k (1 ≤ k ≤ |s|). The second line contains s: 1 to 2·10<sup>5</sup> lowercase letters.</p>'


# ─────────────────────────── Fixed window ───────────────────────────

def sol_best_block(s):
    n, k, a = read_nk(s)
    cur = sum(a[:k])
    best = cur
    for r in range(k, n):
        cur += a[r] - a[r - k]
        best = max(best, cur)
    return str(best)


def brute_best_block(s):
    n, k, a = read_nk(s)
    return str(max(sum(a[i:i + k]) for i in range(n - k + 1)))


def gen_nk(lo, hi, nmax=SIZE):
    n = random.randint(1, nmax)
    return in_nk(rand_arr(n, lo, hi), random.randint(1, n))


check(sol_best_block, brute_best_block, lambda: gen_nk(-9, 9, 10))
add('sw-c-best-block', 'Best block of k', T, 'fixed-window', 800, ['sliding window'],
    '<p>Print the largest sum of k consecutive values.</p><p>Build the first window, then slide it: add the value entering, drop the value leaving.</p>',
    NK_SPEC, '<p>One integer.</p>', sol_best_block,
    [in_nk([2, -1, 3, 4, -2, 6, -5, 1, 4], 3), in_nk([5, 1, 3], 1)],
    [in_nk([-3, -1, -4, -2], 2), in_nk([7], 1), in_nk([10**9] * 5, 5), in_nk([-10**9] * 4, 3)],
    lambda: gen_nk(-10**9, 10**9), large=lambda: gen_nk(-10**9, 10**9, LARGE),
    viz='sw-fixed-sum')


def sol_window_sums(s):
    n, k, a = read_nk(s)
    cur = sum(a[:k])
    out = [cur]
    for r in range(k, n):
        cur += a[r] - a[r - k]
        out.append(cur)
    return fmt(out)


check(sol_window_sums, lambda s: (lambda n, k, a: fmt([sum(a[i:i + k]) for i in range(n - k + 1)]))(*read_nk(s)), lambda: gen_nk(-9, 9, 10))
add('sw-c-window-sums', 'Every window sum', T, 'fixed-window', 800, ['sliding window'],
    '<p>Print the sum of every window of k consecutive values, from left to right.</p><p>There are n − k + 1 windows; re-adding each one is O(n · k), sliding is O(n).</p>',
    NK_SPEC, '<p>n − k + 1 integers.</p>', sol_window_sums,
    [in_nk([4, 2, 7, 1, 8, 3], 3), in_nk([1, 2, 3], 3)],
    [in_nk([5], 1), in_nk([1, -1, 1, -1], 2)],
    lambda: gen_nk(-10**9, 10**9), large=lambda: gen_nk(-10**6, 10**6, LARGE),
    viz='sw-brute-vs-slide')


def sol_avg_count(s):
    n, k, t, a = read_nkt(s)
    need = k * t
    cur = sum(a[:k])
    cnt = 1 if cur >= need else 0
    for r in range(k, n):
        cur += a[r] - a[r - k]
        cnt += cur >= need
    return str(cnt)


def brute_avg_count(s):
    n, k, t, a = read_nkt(s)
    return str(sum(1 for i in range(n - k + 1) if sum(a[i:i + k]) >= k * t))


def gen_avg(nmax=SIZE, hi=10**4):
    n = random.randint(1, nmax)
    k = random.randint(1, n)
    a = rand_arr(n, 0, hi)
    return f"{n} {k} {random.randint(0, hi)}\n{fmt(a)}\n"


check(sol_avg_count, brute_avg_count, lambda: gen_avg(10, 9))
add('sw-c-avg-count', 'Windows with a high average', T, 'fixed-window', 1000, ['sliding window'],
    '<p>Count the windows of k consecutive values whose average is at least t.</p><p>Average ≥ t is the same as sum ≥ k · t, which stays in whole numbers.</p>',
    '<p>The first line contains n, k and t (1 ≤ k ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ t ≤ 10<sup>4</sup>). The second line contains n integers (0 ≤ a<sub>i</sub> ≤ 10<sup>4</sup>).</p>', '<p>One integer.</p>', sol_avg_count,
    ["8 3 4\n2 2 2 2 5 5 5 8\n", "5 1 3\n1 5 3 2 4\n"],
    ["1 1 0\n0\n", "3 3 5\n5 5 4\n", "4 2 10000\n10000 10000 10000 10000\n"],
    gen_avg, large=lambda: gen_avg(LARGE))


VOWELS = set('aeiou')


def sol_vowels(s):
    L = lines_of(s)
    k, w = int(L[0]), L[1].strip()
    c = sum(ch in VOWELS for ch in w[:k])
    best = c
    for r in range(k, len(w)):
        c += (w[r] in VOWELS) - (w[r - k] in VOWELS)
        best = max(best, c)
    return str(best)


def gen_str_k(nmax, alpha):
    n = random.randint(1, nmax)
    return f"{random.randint(1, n)}\n{text(n, alpha)}\n"


check(sol_vowels, lambda s: (lambda k, w: str(max(sum(c in VOWELS for c in w[i:i + k]) for i in range(len(w) - k + 1))))(int(lines_of(s)[0]), lines_of(s)[1]), lambda: gen_str_k(10, 'aeixyz'))
add('sw-c-vowels', 'Most vowels in k letters', T, 'fixed-window', 900, ['sliding window', 'strings'],
    '<p>Print the largest number of vowels (a, e, i, o, u) in any k consecutive letters of s.</p>',
    STR_K_SPEC, '<p>One integer.</p>', sol_vowels,
    ["3\nabciiidef\n", "2\nleetcode\n"],
    ["1\nb\n", "1\na\n", "4\nrhythm\n", "3\naaaaa\n"],
    lambda: gen_str_k(SIZE, 'abcdeiou'), large=lambda: gen_str_k(LARGE * 5, 'abcdefghijklmnopqrstuvwxyz'),
    viz='sw-vowels')


def sol_ring(s):
    n, a = read_arr(s)
    m = sum(a)
    if m == 0:
        return '0'
    z = a[:m].count(0)
    best = z
    for st in range(1, n):
        z += (a[(st + m - 1) % n] == 0) - (a[st - 1] == 0)
        best = min(best, z)
    return str(best)


def brute_ring(s):
    n, a = read_arr(s)
    m = sum(a)
    if m == 0:
        return '0'
    return str(min(sum(1 for d in range(m) if a[(i + d) % n] == 0) for i in range(n)))


def gen_bits(nmax=SIZE, p=None):
    n = random.randint(1, nmax)
    p = random.random() if p is None else p
    return arr_input([1 if random.random() < p else 0 for _ in range(n)])


check(sol_ring, brute_ring, lambda: gen_bits(10))
add('sw-c-ring-swaps', 'Group the ones on a ring', T, 'fixed-window', 1300, ['sliding window', 'circular'],
    '<p>Seats stand in a ring: seat n − 1 is next to seat 0. Each seat holds 0 or 1. One swap exchanges the values of any two seats. Print the fewest swaps that put all the 1s next to each other (in one unbroken block, possibly wrapping past seat n − 1).</p><p>If there are m ones, the block is some m seats in a row; it needs as many swaps as it holds zeros.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 2·10<sup>5</sup>). The second line contains n values, each 0 or 1.</p>', '<p>One integer.</p>', sol_ring,
    [arr_input([1, 0, 1, 0, 0, 1, 1, 0, 1]), arr_input([0, 1, 1, 1, 0, 0, 1, 1, 0])],
    [arr_input([0]), arr_input([1]), arr_input([0, 0, 0]), arr_input([1, 1, 1]), arr_input([1, 0, 0, 1])],
    gen_bits, large=lambda: gen_bits(LARGE * 5),
    viz='sw-circular')


def sol_distinct_windows(s):
    n, k, a = read_nk(s)
    cnt = Counter(a[:k])
    out = [len(cnt)]
    for r in range(k, n):
        cnt[a[r]] += 1
        d = a[r - k]
        cnt[d] -= 1
        if cnt[d] == 0:
            del cnt[d]
        out.append(len(cnt))
    return fmt(out)


check(sol_distinct_windows, lambda s: (lambda n, k, a: fmt([len(set(a[i:i + k])) for i in range(n - k + 1)]))(*read_nk(s)), lambda: gen_nk(1, 4, 10))
add('sw-c-distinct-windows', 'Distinct values in every window', T, 'fixed-window', 1200, ['sliding window', 'hashing'],
    '<p>For every window of k consecutive values, print how many different values it contains.</p><p>Keep a count per value in the window; delete a value when its count reaches 0, so the map’s size is the answer.</p>',
    NK_SPEC, '<p>n − k + 1 integers.</p>', sol_distinct_windows,
    [in_nk([1, 2, 1, 3, 4, 2, 3], 4), in_nk([5, 5, 5], 2)],
    [in_nk([9], 1), in_nk([1, 2, 3, 4], 4), in_nk([-10**9, 10**9], 1)],
    lambda: gen_nk(1, random.choice([5, 50, 10**9])), large=lambda: gen_nk(1, 1000, LARGE))


def sol_cards(s):
    n, k, a = read_nk(s)
    total = sum(a)
    w = n - k
    if w == 0:
        return str(total)
    cur = sum(a[:w])
    low = cur
    for r in range(w, n):
        cur += a[r] - a[r - w]
        low = min(low, cur)
    return str(total - low)


def brute_cards(s):
    n, k, a = read_nk(s)
    return str(max(sum(a[:i]) + sum(a[n - (k - i):]) for i in range(k + 1)))


check(sol_cards, brute_cards, lambda: gen_nk(1, 9, 10))
add('sw-c-cards', 'Best cards from both ends', T, 'fixed-window', 1200, ['sliding window'],
    '<p>Cards lie in a row with points a<sub>0</sub> … a<sub>n−1</sub>. You take exactly k cards, each time from the left end or the right end. Print the most points you can collect.</p><p>The cards you leave are n − k consecutive cards in the middle: make their sum as small as possible.</p>',
    '<p>The first line contains n and k (1 ≤ k ≤ n ≤ 2·10<sup>5</sup>). The second line contains n integers (1 ≤ a<sub>i</sub> ≤ 10<sup>4</sup>).</p>', '<p>One integer.</p>', sol_cards,
    [in_nk([1, 2, 3, 4, 5, 6, 1], 3), in_nk([9, 7, 7, 9, 7, 7, 9], 7)],
    [in_nk([5], 1), in_nk([1, 1000, 1], 1), in_nk([2, 2, 2], 2)],
    lambda: gen_nk(1, 10**4), large=lambda: gen_nk(1, 10**4, LARGE))


def sol_good_windows(s):
    L = lines_of(s)
    k, w = int(L[0]), L[1].strip()
    cnt = Counter(w[:k])
    good = 1 if len(cnt) == k else 0
    for r in range(k, len(w)):
        cnt[w[r]] += 1
        d = w[r - k]
        cnt[d] -= 1
        if cnt[d] == 0:
            del cnt[d]
        good += len(cnt) == k
    return str(good)


check(sol_good_windows, lambda s: (lambda k, w: str(sum(1 for i in range(len(w) - k + 1) if len(set(w[i:i + k])) == k)))(int(lines_of(s)[0]), lines_of(s)[1]), lambda: gen_str_k(10, 'abcd'))
add('sw-c-good-windows', 'Windows without a repeat', T, 'fixed-window', 1100, ['sliding window', 'hashing', 'strings'],
    '<p>Count the windows of k consecutive letters of s in which no letter appears twice.</p><p>A window of k letters has no repeat exactly when it holds k distinct letters.</p>',
    STR_K_SPEC, '<p>One integer.</p>', sol_good_windows,
    ["3\nxyzzaz\n", "3\naababcabc\n"],
    ["1\na\n", "2\naaaa\n", "27\nabcdefghijklmnopqrstuvwxyzab\n"],
    lambda: gen_str_k(SIZE, 'abcdefg'), large=lambda: f"5\n{text(LARGE * 5, 'abcdefghijklmnopqrstuvwxyz')}\n")


# ─────────────────────────── Variable window ───────────────────────────

def sol_min_len(s):
    n, S, a = read_nk(s)
    l = cur = 0
    best = n + 1
    for r in range(n):
        cur += a[r]
        while cur >= S:
            best = min(best, r - l + 1)
            cur -= a[l]
            l += 1
    return str(0 if best == n + 1 else best)


def brute_min_len(s):
    n, S, a = read_nk(s)
    c = [j - i for i, j, w in subarrays(a) if sum(w) >= S]
    return str(min(c) if c else 0)


def gen_pos(nmax=SIZE, hi=None):
    n = random.randint(1, nmax)
    hi = hi or random.choice([9, 100, 10**9])
    a = rand_arr(n, 1, hi)
    S = random.randint(1, max(1, sum(a) * random.choice([1, 2]) // random.randint(1, 4)))
    return in_nk(a, S)


check(sol_min_len, brute_min_len, lambda: gen_pos(10, 9))
add('sw-c-min-len', 'Shortest subarray with sum ≥ S', T, 'variable-window', 1100, ['sliding window', 'two pointers'],
    '<p>All values are positive. Print the length of the shortest contiguous subarray whose sum is at least S, or 0 if there is none.</p>',
    POS_SPEC, '<p>One integer.</p>', sol_min_len,
    [in_nk([2, 3, 1, 2, 4, 3], 7), in_nk([1, 4, 4], 4)],
    [in_nk([1, 1, 1], 10), in_nk([5], 5), in_nk([10**9] * 3, 3 * 10**9), in_nk([1] * 6, 6)],
    gen_pos, large=lambda: gen_pos(LARGE),
    viz='sw-min-len')


def sol_longest_at_most(s):
    n, S, a = read_nk(s)
    l = cur = best = 0
    for r in range(n):
        cur += a[r]
        while cur > S:
            cur -= a[l]
            l += 1
        best = max(best, r - l + 1)
    return str(best)


def brute_longest_at_most(s):
    n, S, a = read_nk(s)
    return str(max([j - i for i, j, w in subarrays(a) if sum(w) <= S] or [0]))


def gen_nonneg(nmax=SIZE):
    n = random.randint(1, nmax)
    hi = random.choice([9, 1000, 10**9])
    a = rand_arr(n, 0, hi)
    S = random.randint(0, max(0, sum(a) // random.randint(1, 5)))
    return in_nk(a, S)


check(sol_longest_at_most, brute_longest_at_most, lambda: gen_nonneg(10))
add('sw-c-longest-at-most', 'Longest subarray with sum ≤ S', T, 'variable-window', 1100, ['sliding window', 'two pointers'],
    '<p>All values are non-negative. Print the length of the longest contiguous subarray whose sum is at most S (0 if even single values are too big).</p>',
    '<p>The first line contains n and S (1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ S ≤ 10<sup>15</sup>). The second line contains n integers (0 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>).</p>', '<p>One integer.</p>', sol_longest_at_most,
    [in_nk([3, 1, 2, 1, 4, 1, 1], 5), in_nk([9, 9], 3)],
    [in_nk([0, 0, 0], 0), in_nk([5], 5), in_nk([5], 4), in_nk([1, 2, 3], 10)],
    gen_nonneg, large=lambda: gen_nonneg(LARGE))


def sol_flips(s):
    n, k, a = read_nk(s)
    l = zeros = best = 0
    for r in range(n):
        zeros += a[r] == 0
        while zeros > k:
            zeros -= a[l] == 0
            l += 1
        best = max(best, r - l + 1)
    return str(best)


def brute_flips(s):
    n, k, a = read_nk(s)
    return str(max([j - i for i, j, w in subarrays(a) if w.count(0) <= k] or [0]))


def gen_bits_k(nmax=SIZE):
    n = random.randint(1, nmax)
    p = random.random()
    a = [1 if random.random() < p else 0 for _ in range(n)]
    return in_nk(a, random.randint(0, n))


check(sol_flips, brute_flips, lambda: gen_bits_k(10))
add('sw-c-flips', 'Longest run of 1s with k flips', T, 'variable-window', 1200, ['sliding window'],
    '<p>The array holds only 0s and 1s. You may change at most k of the 0s into 1s. Print the length of the longest run of consecutive 1s you can get.</p><p>That is the longest window with at most k zeros.</p>',
    '<p>The first line contains n and k (1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ k ≤ n). The second line contains n values, each 0 or 1.</p>', '<p>One integer.</p>', sol_flips,
    [in_nk([1, 1, 0, 0, 1, 1, 1, 0, 1, 1], 2), in_nk([0, 0, 1, 1, 0, 1, 1, 0, 1], 1)],
    [in_nk([0], 0), in_nk([0], 1), in_nk([1, 1, 1], 0), in_nk([0, 0, 0], 3)],
    gen_bits_k, large=lambda: gen_bits_k(LARGE * 5),
    viz='sw-flips')


def sol_delete_one(s):
    n, a = read_arr(s)
    l = zeros = best = 0
    for r in range(n):
        zeros += a[r] == 0
        while zeros > 1:
            zeros -= a[l] == 0
            l += 1
        best = max(best, r - l)
    return str(best)


def brute_delete_one(s):
    n, a = read_arr(s)
    best = 0
    for d in range(n):
        b = a[:d] + a[d + 1:]
        run = 0
        for x in b:
            run = run + 1 if x == 1 else 0
            best = max(best, run)
    return str(best)


check(sol_delete_one, brute_delete_one, lambda: gen_bits(10))
add('sw-c-delete-one', 'Longest run of 1s after deleting one', T, 'variable-window', 1200, ['sliding window'],
    '<p>The array holds only 0s and 1s. You <b>must</b> delete exactly one element. Print the length of the longest run of consecutive 1s in what is left.</p><p>Take the longest window with at most one zero, then remove one element from it.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 2·10<sup>5</sup>). The second line contains n values, each 0 or 1.</p>', '<p>One integer.</p>', sol_delete_one,
    [arr_input([1, 1, 0, 1]), arr_input([0, 1, 1, 1, 0, 1, 1, 0, 1])],
    [arr_input([1]), arr_input([0]), arr_input([1, 1, 1]), arr_input([0, 0, 0])],
    gen_bits, large=lambda: gen_bits(LARGE * 5))


def sol_max_freq(s):
    n, k, a = read_nk(s)
    a = sorted(a)
    l = cur = best = 0
    for r in range(n):
        cur += a[r]
        while a[r] * (r - l + 1) - cur > k:
            cur -= a[l]
            l += 1
        best = max(best, r - l + 1)
    return str(best)


def brute_max_freq(s):
    n, k, a = read_nk(s)
    best = 0
    for target in set(a):
        costs = sorted(target - x for x in a if x <= target)
        used = c = 0
        for x in costs:
            if used + x > k:
                break
            used += x
            c += 1
        best = max(best, c)
    return str(best)


def gen_freq(nmax=SIZE):
    n = random.randint(1, nmax)
    hi = random.choice([10, 1000, 10**5])
    return in_nk(rand_arr(n, 1, hi), random.randint(0, hi * random.randint(1, 5)))


check(sol_max_freq, brute_max_freq, lambda: gen_freq(8))
add('sw-c-max-freq', 'Most frequent value after k increments', T, 'variable-window', 1600, ['sliding window', 'sorting', 'greedy'],
    '<p>In one operation you add 1 to any element. You may do at most k operations in total. Print the largest number of equal elements you can end up with.</p><p>Sort. Raising a sorted window a[l..r] to a[r] costs a[r] · (r − l + 1) − sum(a[l..r]); keep the window whose cost is at most k.</p>',
    '<p>The first line contains n and k (1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ k ≤ 10<sup>9</sup>). The second line contains n integers (1 ≤ a<sub>i</sub> ≤ 10<sup>5</sup>).</p>', '<p>One integer.</p>', sol_max_freq,
    [in_nk([1, 2, 4], 5), in_nk([1, 4, 8, 13], 5)],
    [in_nk([7], 0), in_nk([3, 9, 6], 2), in_nk([5, 5, 5], 0), in_nk([1, 100000], 10**9)],
    gen_freq, large=lambda: gen_freq(LARGE))


def sol_budget(s):
    L = lines_of(s)
    budget = int(L[0])
    x, y = L[1].strip(), L[2].strip()
    l = cost = best = 0
    for r in range(len(x)):
        cost += abs(ord(x[r]) - ord(y[r]))
        while cost > budget:
            cost -= abs(ord(x[l]) - ord(y[l]))
            l += 1
        best = max(best, r - l + 1)
    return str(best)


def brute_budget(s):
    L = lines_of(s)
    budget = int(L[0])
    x, y = L[1].strip(), L[2].strip()
    c = [abs(ord(p) - ord(q)) for p, q in zip(x, y)]
    return str(max([j - i for i, j, w in subarrays(c) if sum(w) <= budget] or [0]))


def gen_budget(nmax=SIZE, alpha='abcdefghijklmnopqrstuvwxyz'):
    n = random.randint(1, nmax)
    return f"{random.randint(0, 3 * n)}\n{text(n, alpha)}\n{text(n, alpha)}\n"


check(sol_budget, brute_budget, lambda: gen_budget(10, 'abcde'))
add('sw-c-budget', 'Make strings equal on a budget', T, 'variable-window', 1300, ['sliding window', 'strings'],
    '<p>Strings x and y have the same length. Changing x[i] into y[i] costs |x[i] − y[i]|, the distance between the letters in the alphabet. With a total budget B, print the length of the longest stretch of positions you can make equal.</p>',
    '<p>Line 1: B (0 ≤ B ≤ 10<sup>6</sup>). Line 2: x. Line 3: y. Both have the same length, 1 to 2·10<sup>5</sup> lowercase letters.</p>', '<p>One integer.</p>', sol_budget,
    ["3\nabcd\nbcdf\n", "3\nabcd\ncdef\n"],
    ["0\nabcd\nacde\n", "0\nz\na\n", "25\nz\na\n", "0\nsame\nsame\n"],
    gen_budget, large=lambda: gen_budget(LARGE * 5))


def sol_reduce_x(s):
    n, x, a = read_nk(s)
    target = sum(a) - x
    if target < 0:
        return '-1'
    l = cur = 0
    best = -1
    for r in range(n):
        cur += a[r]
        while cur > target and l <= r:
            cur -= a[l]
            l += 1
        if cur == target:
            best = max(best, r - l + 1)
    if target == 0:
        best = max(best, 0)
    return str(-1 if best < 0 else n - best)


def brute_reduce_x(s):
    n, x, a = read_nk(s)
    best = None
    for i in range(n + 1):
        for j in range(n - i + 1):
            if sum(a[:i]) + sum(a[n - j:]) == x:
                if best is None or i + j < best:
                    best = i + j
    return str(-1 if best is None else best)


def gen_reduce(nmax=SIZE):
    n = random.randint(1, nmax)
    a = rand_arr(n, 1, random.choice([5, 1000, 10**4]))
    if random.random() < 0.7:
        i = random.randint(0, n)
        j = random.randint(0, n - i)
        x = sum(a[:i]) + sum(a[n - j:])
        x = max(x, 1)
    else:
        x = random.randint(1, sum(a) + 5)
    return in_nk(a, x)


check(sol_reduce_x, brute_reduce_x, lambda: gen_reduce(8))
add('sw-c-reduce-x', 'Reduce x to zero from both ends', T, 'variable-window', 1500, ['sliding window', 'prefix sums'],
    '<p>Each operation removes the leftmost or the rightmost element of the array and subtracts it from x. Print the fewest operations that make x exactly 0, or −1 if it is impossible.</p><p>The elements you keep form one middle block with sum total − x: find the longest such block.</p>',
    '<p>The first line contains n and x (1 ≤ n ≤ 2·10<sup>5</sup>, 1 ≤ x ≤ 10<sup>15</sup>). The second line contains n integers (1 ≤ a<sub>i</sub> ≤ 10<sup>4</sup>).</p>', '<p>One integer.</p>', sol_reduce_x,
    [in_nk([1, 1, 4, 2, 3], 5), in_nk([3, 2, 20, 1, 1, 3], 10)],
    [in_nk([5, 6, 7, 8, 9], 4), in_nk([5], 5), in_nk([1, 1], 3), in_nk([2, 3], 5)],
    gen_reduce, large=lambda: gen_reduce(LARGE))


# ─────────────────────────── Window with a hash map ───────────────────────────

def sol_no_repeat(s):
    w = s.strip()
    cnt = Counter()
    l = best = 0
    for r, ch in enumerate(w):
        cnt[ch] += 1
        while cnt[ch] > 1:
            cnt[w[l]] -= 1
            l += 1
        best = max(best, r - l + 1)
    return str(best)


def brute_no_repeat(s):
    w = s.strip()
    return str(max(j - i for i in range(len(w)) for j in range(i + 1, len(w) + 1) if len(set(w[i:j])) == j - i))


check(sol_no_repeat, brute_no_repeat, lambda: text(random.randint(1, 12), 'abcd') + '\n')
add('sw-c-no-repeat', 'Longest substring without a repeat', T, 'window-map', 1000, ['sliding window', 'hashing', 'strings'],
    '<p>Print the length of the longest substring (contiguous) of s in which no letter appears twice.</p>',
    '<p>One line: s, 1 to 2·10<sup>5</sup> lowercase letters.</p>', '<p>One integer.</p>', sol_no_repeat,
    ["abcabcbb\n", "pwwkew\n"],
    ["a\n", "bbbbb\n", "dvdf\n", "abba\n", "abcdefghijklmnopqrstuvwxyz\n"],
    lambda: text(random.randint(1, SIZE), random.choice(['abc', 'abcdefghij', 'abcdefghijklmnopqrstuvwxyz'])) + '\n',
    large=lambda: text(LARGE * 5, 'abcdefghijklmnopqrstuvwxyz') + '\n',
    viz='sw-no-repeat')


def sol_k_distinct(s):
    n, k, a = read_nk(s)
    cnt = Counter()
    l = best = 0
    for r in range(n):
        cnt[a[r]] += 1
        while len(cnt) > k:
            cnt[a[l]] -= 1
            if cnt[a[l]] == 0:
                del cnt[a[l]]
            l += 1
        best = max(best, r - l + 1)
    return str(best)


check(sol_k_distinct, lambda s: (lambda n, k, a: str(max(j - i for i, j, w in subarrays(a) if len(set(w)) <= k)))(*read_nk(s)), lambda: gen_nk(1, 4, 10))
add('sw-c-k-distinct', 'Longest subarray with at most k distinct values', T, 'window-map', 1300, ['sliding window', 'hashing'],
    '<p>Print the length of the longest contiguous subarray that contains at most k different values.</p>',
    NK_SPEC, '<p>One integer.</p>', sol_k_distinct,
    [in_nk([1, 2, 1, 3, 4, 3, 5, 3], 2), in_nk([1, 2, 1, 2, 3, 3, 4], 2)],
    [in_nk([7], 1), in_nk([1, 2, 3], 3), in_nk([5, 5, 5, 5], 1), in_nk([-10**9, 10**9, -10**9], 1)],
    lambda: gen_nk(1, random.choice([3, 10, 10**9])), large=lambda: gen_nk(1, 50, LARGE),
    viz='sw-k-distinct')


def sol_replace(s):
    L = lines_of(s)
    k, w = int(L[0]), L[1].strip()
    cnt = [0] * 26
    l = best = 0
    for r, ch in enumerate(w):
        cnt[ord(ch) - 65] += 1
        while r - l + 1 - max(cnt) > k:
            cnt[ord(w[l]) - 65] -= 1
            l += 1
        best = max(best, r - l + 1)
    return str(best)


def brute_replace(s):
    L = lines_of(s)
    k, w = int(L[0]), L[1].strip()
    return str(max(j - i for i in range(len(w)) for j in range(i + 1, len(w) + 1) if (j - i) - max(Counter(w[i:j]).values()) <= k))


def gen_replace(nmax=SIZE, alpha='ABC'):
    n = random.randint(1, nmax)
    return f"{random.randint(0, n)}\n{text(n, alpha)}\n"


check(sol_replace, brute_replace, lambda: gen_replace(10))
add('sw-c-replace', 'Longest run after k replacements', T, 'window-map', 1500, ['sliding window', 'hashing', 'strings'],
    '<p>s has capital letters. You may replace at most k letters with any capital letters. Print the length of the longest run of one repeated letter you can make.</p><p>A window can become one letter at a cost of its length minus the count of its most common letter.</p>',
    '<p>Line 1: k (0 ≤ k ≤ |s|). Line 2: s, 1 to 2·10<sup>5</sup> capital letters.</p>', '<p>One integer.</p>', sol_replace,
    ["1\nAABABBA\n", "2\nABAB\n"],
    ["0\nA\n", "0\nABCD\n", "4\nABCD\n", "1\nBAAAB\n"],
    lambda: gen_replace(SIZE, random.choice(['AB', 'ABCDE', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'])), large=lambda: gen_replace(LARGE * 5, 'ABCD'),
    viz='sw-replace')


def sol_distinct_k_sum(s):
    n, k, a = read_nk(s)
    cnt = Counter(a[:k])
    cur = sum(a[:k])
    best = cur if len(cnt) == k else None
    for r in range(k, n):
        cnt[a[r]] += 1
        d = a[r - k]
        cnt[d] -= 1
        if cnt[d] == 0:
            del cnt[d]
        cur += a[r] - d
        if len(cnt) == k and (best is None or cur > best):
            best = cur
    return str(-1 if best is None else best)


def brute_distinct_k_sum(s):
    n, k, a = read_nk(s)
    c = [sum(a[i:i + k]) for i in range(n - k + 1) if len(set(a[i:i + k])) == k]
    return str(max(c) if c else -1)


def gen_pos_k(nmax=SIZE, hi=None):
    n = random.randint(1, nmax)
    hi = hi or random.choice([5, 30, 10**5])
    return in_nk(rand_arr(n, 1, hi), random.randint(1, min(n, 8) if random.random() < 0.7 else n))


check(sol_distinct_k_sum, brute_distinct_k_sum, lambda: gen_pos_k(10, 6))
add('sw-c-distinct-k-sum', 'Best block of k distinct values', T, 'window-map', 1400, ['sliding window', 'hashing'],
    '<p>Among all windows of k consecutive values in which every value is different, print the largest sum. Print −1 if no window qualifies.</p>',
    '<p>The first line contains n and k (1 ≤ k ≤ n ≤ 2·10<sup>5</sup>). The second line contains n integers (1 ≤ a<sub>i</sub> ≤ 10<sup>5</sup>).</p>', '<p>One integer.</p>', sol_distinct_k_sum,
    [in_nk([1, 5, 4, 2, 9, 9, 9], 3), in_nk([4, 4, 4], 3)],
    [in_nk([3], 1), in_nk([1, 1], 1), in_nk([2, 2], 2), in_nk([1, 2, 3, 4], 4)],
    gen_pos_k, large=lambda: gen_pos_k(LARGE, 10**5))


def sol_unique_sum(s):
    n, a = read_arr(s)
    seen = set()
    l = cur = best = 0
    for r in range(n):
        while a[r] in seen:
            seen.discard(a[l])
            cur -= a[l]
            l += 1
        seen.add(a[r])
        cur += a[r]
        best = max(best, cur)
    return str(best)


def brute_unique_sum(s):
    n, a = read_arr(s)
    return str(max(sum(w) for i, j, w in subarrays(a) if len(set(w)) == len(w)))


def gen_pos_arr(nmax=SIZE, hi=None):
    n = random.randint(1, nmax)
    hi = hi or random.choice([5, 50, 10**4])
    return arr_input(rand_arr(n, 1, hi))


check(sol_unique_sum, brute_unique_sum, lambda: gen_pos_arr(10, 5))
add('sw-c-unique-sum', 'Largest sum of distinct values', T, 'window-map', 1400, ['sliding window', 'hashing'],
    '<p>All values are positive. Choose a contiguous subarray in which no value repeats. Print the largest possible sum.</p><p>Keep a set of the window’s values and a running sum; when a[r] is already in the set, shrink until it leaves.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 2·10<sup>5</sup>). The second line contains n integers (1 ≤ a<sub>i</sub> ≤ 10<sup>4</sup>).</p>', '<p>One integer.</p>', sol_unique_sum,
    [arr_input([4, 2, 4, 5, 6]), arr_input([5, 2, 1, 2, 5, 2, 1, 2, 5])],
    [arr_input([7]), arr_input([3, 3, 3]), arr_input([1, 2, 3, 4])],
    gen_pos_arr, large=lambda: gen_pos_arr(LARGE, 10**4))


def sol_at_most_twice(s):
    n, k, a = read_nk(s)
    cnt = Counter()
    l = best = 0
    for r in range(n):
        cnt[a[r]] += 1
        while cnt[a[r]] > k:
            cnt[a[l]] -= 1
            l += 1
        best = max(best, r - l + 1)
    return str(best)


check(sol_at_most_twice, lambda s: (lambda n, k, a: str(max(j - i for i, j, w in subarrays(a) if max(Counter(w).values()) <= k)))(*read_nk(s)), lambda: gen_nk(1, 3, 10))
add('sw-c-freq-limit', 'Longest subarray with every value at most k times', T, 'window-map', 1300, ['sliding window', 'hashing'],
    '<p>Print the length of the longest contiguous subarray in which no value appears more than k times.</p><p>Only the value that just entered can break the rule, so shrink while its count is above k.</p>',
    NK_SPEC, '<p>One integer.</p>', sol_at_most_twice,
    [in_nk([1, 2, 3, 1, 2, 3, 1, 2], 2), in_nk([5, 5, 5, 5, 5], 1)],
    [in_nk([4], 1), in_nk([1, 1, 2, 2], 2), in_nk([1, 2, 1, 2, 1], 5)],
    lambda: gen_nk(1, random.choice([3, 20, 10**9])), large=lambda: gen_nk(1, 100, LARGE))


def sol_exactly_k_longest(s):
    L = lines_of(s)
    k, w = int(L[0]), L[1].strip()
    cnt = Counter()
    l = 0
    best = -1
    for r, ch in enumerate(w):
        cnt[ch] += 1
        while len(cnt) > k:
            cnt[w[l]] -= 1
            if cnt[w[l]] == 0:
                del cnt[w[l]]
            l += 1
        if len(cnt) == k:
            best = max(best, r - l + 1)
    return str(best)


def brute_exactly_k_longest(s):
    L = lines_of(s)
    k, w = int(L[0]), L[1].strip()
    c = [j - i for i in range(len(w)) for j in range(i + 1, len(w) + 1) if len(set(w[i:j])) == k]
    return str(max(c) if c else -1)


check(sol_exactly_k_longest, brute_exactly_k_longest, lambda: f"{random.randint(1, 4)}\n{text(random.randint(1, 10), 'abcd')}\n")
add('sw-c-exactly-k-longest', 'Longest substring with exactly k distinct letters', T, 'window-map', 1400, ['sliding window', 'hashing', 'strings'],
    '<p>Print the length of the longest substring of s that contains exactly k different letters, or −1 if there is none.</p><p>Run the "at most k" window and record only when the map has exactly k keys.</p>',
    '<p>Line 1: k (1 ≤ k ≤ 26). Line 2: s, 1 to 2·10<sup>5</sup> lowercase letters.</p>', '<p>One integer.</p>', sol_exactly_k_longest,
    ["2\neceba\n", "3\naabacbebebe\n"],
    ["1\na\n", "2\naaaa\n", "26\nabc\n", "3\nabc\n"],
    lambda: f"{random.randint(1, 6)}\n{text(random.randint(1, SIZE), 'abcdefgh')}\n", large=lambda: f"5\n{text(LARGE * 5, 'abcdefghij')}\n")


# ─────────────────────────── Matching windows ───────────────────────────

def two_lines(s):
    L = lines_of(s)
    return L[0].strip(), L[1].strip()


def sol_anagrams(s):
    w, p = two_lines(s)
    m = len(p)
    need = Counter(p)
    have = Counter()
    out = []
    for r, ch in enumerate(w):
        have[ch] += 1
        if r >= m:
            d = w[r - m]
            have[d] -= 1
            if have[d] == 0:
                del have[d]
        if r >= m - 1 and have == need:
            out.append(r - m + 1)
    return f"{len(out)}\n{fmt(out)}" if out else '0'


def brute_anagrams(s):
    w, p = two_lines(s)
    sp = sorted(p)
    out = [i for i in range(len(w) - len(p) + 1) if sorted(w[i:i + len(p)]) == sp]
    return f"{len(out)}\n{fmt(out)}" if out else '0'


def gen_ana(nmax=SIZE, alpha='abc', pmax=4):
    n = random.randint(1, nmax)
    w = text(n, alpha)
    m = random.randint(1, min(pmax, n))
    if random.random() < 0.6:
        i = random.randint(0, n - m)
        p = ''.join(random.sample(w[i:i + m], m))
    else:
        p = text(m, alpha)
    return f"{w}\n{p}\n"


check(sol_anagrams, brute_anagrams, lambda: gen_ana(10))
add('sw-c-anagrams', 'Every anagram in a text', T, 'match-window', 1300, ['sliding window', 'hashing', 'strings'],
    '<p>Print every index of s where a substring that is an anagram of p starts (the same letters, each the same number of times).</p>',
    '<p>Line 1: s. Line 2: p. Both are lowercase, 1 ≤ |p| ≤ |s| ≤ 2·10<sup>5</sup>.</p>', '<p>Line 1: the number of indices. Line 2 (only if there are any): the indices in increasing order.</p>', sol_anagrams,
    ["cbaebabacd\nabc\n", "abab\nab\n"],
    ["a\na\n", "a\nb\n", "aaaa\naa\n", "abc\ncba\n"],
    lambda: gen_ana(SIZE, random.choice(['ab', 'abc', 'abcdef']), 30), large=lambda: gen_ana(LARGE * 5, 'abcde', 1000),
    viz='sw-anagram')


def sol_perm_in(s):
    w, p = two_lines(s)
    if len(p) > len(w):
        return 'NO'
    return yn(sol_anagrams(f"{w}\n{p}\n") != '0')


def gen_perm(nmax=SIZE, alpha='abc'):
    n = random.randint(1, nmax)
    w = text(n, alpha)
    m = random.randint(1, min(6, n + 2))
    if random.random() < 0.5 and m <= n:
        i = random.randint(0, n - m)
        p = ''.join(random.sample(w[i:i + m], m))
    else:
        p = text(m, alpha)
    return f"{w}\n{p}\n"


check(sol_perm_in, lambda s: (lambda w, p: yn(any(sorted(w[i:i + len(p)]) == sorted(p) for i in range(len(w) - len(p) + 1))))(*two_lines(s)), lambda: gen_perm(10))
add('sw-c-perm-in', 'Does s contain a permutation of p?', T, 'match-window', 1200, ['sliding window', 'hashing', 'strings'],
    '<p>Print YES if some substring of s is a rearrangement of p, otherwise NO. p may be longer than s.</p>',
    '<p>Line 1: s. Line 2: p. Both lowercase, 1 to 2·10<sup>5</sup> letters.</p>', '<p>YES or NO.</p>', sol_perm_in,
    ["eidbaooo\nab\n", "eidboaoo\nab\n"],
    ["a\nab\n", "ab\nba\n", "z\nz\n"],
    lambda: gen_perm(SIZE, random.choice(['ab', 'abcd', 'abcdefghij'])), large=lambda: gen_perm(LARGE * 5, 'abcdefghijklmnopqrstuvwxyz'))


def sol_min_window(s):
    w, t = two_lines(s)
    need = Counter(t)
    missing = len(t)
    l = 0
    best_len, bl = len(w) + 1, 0
    for r, ch in enumerate(w):
        if need[ch] > 0:
            missing -= 1
        need[ch] -= 1
        while missing == 0:
            if r - l + 1 < best_len:
                best_len, bl = r - l + 1, l
            need[w[l]] += 1
            if need[w[l]] > 0:
                missing += 1
            l += 1
    return 'NONE' if best_len > len(w) else w[bl:bl + best_len]


def brute_min_window(s):
    w, t = two_lines(s)
    nt = Counter(t)
    for size in range(1, len(w) + 1):
        for i in range(len(w) - size + 1):
            if not (nt - Counter(w[i:i + size])):
                return w[i:i + size]
    return 'NONE'


def gen_mw(nmax=SIZE, alpha='ABC', tmax=3):
    n = random.randint(1, nmax)
    return f"{text(n, alpha)}\n{text(random.randint(1, tmax), alpha)}\n"


check(sol_min_window, brute_min_window, lambda: gen_mw(10))
add('sw-c-min-window', 'Minimum window substring', T, 'match-window', 1700, ['sliding window', 'hashing', 'strings'],
    '<p>Print the shortest substring of s that contains every letter of t, counting repeats (if t has two As, the window needs two As). If several are equally short, print the leftmost. If none exists, print NONE.</p>',
    '<p>Line 1: s. Line 2: t. Both are 1 to 2·10<sup>5</sup> letters (upper or lower case).</p>', '<p>The window, or NONE.</p>', sol_min_window,
    ["ADOBECODEBANC\nABC\n", "aa\naa\n"],
    ["a\na\n", "a\naa\n", "ab\nb\n", "bba\nab\n", "AAB\nAAB\n"],
    lambda: gen_mw(SIZE, random.choice(['AB', 'ABCD', 'ABCDEFGHabcdefgh']), random.choice([2, 5, 20])),
    large=lambda: gen_mw(LARGE * 5, 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz', 60),
    viz='sw-min-window')


def sol_all_distinct_window(s):
    w = s.strip()
    kinds = len(set(w))
    cnt = Counter()
    l = 0
    best = len(w)
    for r, ch in enumerate(w):
        cnt[ch] += 1
        while len(cnt) == kinds:
            best = min(best, r - l + 1)
            cnt[w[l]] -= 1
            if cnt[w[l]] == 0:
                del cnt[w[l]]
            l += 1
    return str(best)


def brute_all_distinct_window(s):
    w = s.strip()
    k = len(set(w))
    return str(min(j - i for i in range(len(w)) for j in range(i + 1, len(w) + 1) if len(set(w[i:j])) == k))


check(sol_all_distinct_window, brute_all_distinct_window, lambda: text(random.randint(1, 12), 'abcd') + '\n')
add('sw-c-all-letters', 'Shortest window with every letter of s', T, 'match-window', 1500, ['sliding window', 'hashing', 'strings'],
    '<p>Print the length of the shortest substring of s that contains every letter that appears anywhere in s.</p><p>The target is "all distinct letters of s": grow until the window has them all, then shrink while it still does.</p>',
    '<p>One line: s, 1 to 2·10<sup>5</sup> lowercase letters.</p>', '<p>One integer.</p>', sol_all_distinct_window,
    ["aabcbcdbca\n", "aaab\n"],
    ["a\n", "aaaa\n", "abcdefghijklmnopqrstuvwxyz\n", "abba\n"],
    lambda: text(random.randint(1, SIZE), random.choice(['abc', 'abcdefg', 'abcdefghijklmnop'])) + '\n',
    large=lambda: text(LARGE * 5, 'abcdefghijklmnopqrstuvwxyz') + '\n')


def sol_balance(s):
    w = s.strip()
    n = len(w)
    q = n // 4
    out = Counter(w)
    if all(out[c] <= q for c in 'QWER'):
        return '0'
    l = 0
    best = n
    for r, ch in enumerate(w):
        out[ch] -= 1
        while l < n and all(out[c] <= q for c in 'QWER'):
            best = min(best, r - l + 1)
            out[w[l]] += 1
            l += 1
    return str(best)


def brute_balance(s):
    w = s.strip()
    n = len(w)
    q = n // 4
    best = n
    for i in range(n + 1):
        for j in range(i, n + 1):
            rest = Counter(w[:i] + w[j:])
            if all(rest[c] <= q for c in 'QWER'):
                best = min(best, j - i)
    return str(best)


def gen_balance(nmax=SIZE):
    n = 4 * random.randint(1, max(1, nmax // 4))
    skew = random.choice(['QWER', 'QQWER', 'QQQQWER', 'QWWWWWW'])
    return text(n, skew) + '\n'


check(sol_balance, brute_balance, lambda: gen_balance(12))
add('sw-c-balance', 'Balance the string', T, 'match-window', 1600, ['sliding window', 'hashing', 'strings'],
    '<p>s uses only the letters Q, W, E and R, and its length n is a multiple of 4. It is <b>balanced</b> when each letter appears exactly n / 4 times. Print the length of the shortest substring you can replace (with any letters of the same length) to make s balanced. Print 0 if it already is.</p><p>A window works when every letter outside it appears at most n / 4 times.</p>',
    '<p>One line: s (4 ≤ n ≤ 2·10<sup>5</sup>, n divisible by 4).</p>', '<p>One integer.</p>', sol_balance,
    ["QWER\n", "QQWE\n", "QQQW\n"],
    ["QQQQ\n", "WQWRQQQW\n", "QWERQWER\n"],
    gen_balance, large=lambda: gen_balance(LARGE * 5))


def sol_cover_values(s):
    n, k, a = read_nk(s)
    cnt = [0] * (k + 1)
    have = 0
    l = 0
    best = n + 1
    for r in range(n):
        x = a[r]
        if x <= k:
            if cnt[x] == 0:
                have += 1
            cnt[x] += 1
        while have == k:
            best = min(best, r - l + 1)
            y = a[l]
            if y <= k:
                cnt[y] -= 1
                if cnt[y] == 0:
                    have -= 1
            l += 1
    return str(-1 if best > n else best)


def brute_cover_values(s):
    n, k, a = read_nk(s)
    need = set(range(1, k + 1))
    c = [j - i for i, j, w in subarrays(a) if need <= set(w)]
    return str(min(c) if c else -1)


def gen_cover(nmax=SIZE):
    n = random.randint(1, nmax)
    k = random.randint(1, min(n, random.choice([3, 10, 50])))
    return in_nk(rand_arr(n, 1, k + random.randint(0, 3)), k)


check(sol_cover_values, brute_cover_values, lambda: gen_cover(10))
add('sw-c-cover-values', 'Shortest block containing 1 to k', T, 'match-window', 1500, ['sliding window', 'hashing'],
    '<p>Print the length of the shortest contiguous subarray that contains every value 1, 2, …, k at least once, or −1 if there is none. Other values may appear too.</p>',
    '<p>The first line contains n and k (1 ≤ k ≤ n ≤ 2·10<sup>5</sup>). The second line contains n integers (1 ≤ a<sub>i</sub> ≤ 10<sup>6</sup>).</p>', '<p>One integer.</p>', sol_cover_values,
    [in_nk([2, 7, 1, 3, 2, 1, 4, 3], 3), in_nk([1, 1, 1], 2)],
    [in_nk([1], 1), in_nk([2], 1), in_nk([3, 2, 1], 3), in_nk([1, 5, 5, 5, 2], 2)],
    gen_cover, large=lambda: gen_cover(LARGE))


# ─────────────────────────── Counting windows ───────────────────────────

def sol_count_at_most(s):
    n, S, a = read_nk(s)
    l = cur = count = 0
    for r in range(n):
        cur += a[r]
        while cur > S:
            cur -= a[l]
            l += 1
        count += r - l + 1
    return str(count)


check(sol_count_at_most, lambda s: (lambda n, S, a: str(sum(1 for i, j, w in subarrays(a) if sum(w) <= S)))(*read_nk(s)), lambda: gen_pos(10, 9))
add('sw-c-count-at-most', 'Count subarrays with sum ≤ S', T, 'counting-windows', 1200, ['sliding window', 'counting'],
    '<p>All values are positive. Count the contiguous subarrays whose sum is at most S.</p><p>For each right end r, every window starting from l to r is valid: add r − l + 1.</p>',
    POS_SPEC, '<p>One integer.</p>', sol_count_at_most,
    [in_nk([3, 1, 2, 4, 1, 1], 5), in_nk([1, 1, 1], 2)],
    [in_nk([5], 4), in_nk([5], 5), in_nk([1] * 6, 10**15)],
    gen_pos, large=lambda: in_nk(rand_arr(LARGE, 1, 3), 10**6))


def sol_product_less(s):
    n, k, a = read_nk(s)
    if k <= 1:
        return '0'
    l = 0
    prod = 1
    count = 0
    for r in range(n):
        prod *= a[r]
        while prod >= k:
            prod //= a[l]
            l += 1
        count += r - l + 1
    return str(count)


def brute_product_less(s):
    n, k, a = read_nk(s)
    c = 0
    for i in range(n):
        p = 1
        for j in range(i, n):
            p *= a[j]
            if p >= k:
                break
            c += 1
    return str(c)


def gen_prod(nmax=SIZE):
    n = random.randint(1, nmax)
    return in_nk(rand_arr(n, 1, random.choice([3, 10, 1000])), random.randint(0, random.choice([10, 1000, 10**6])))


check(sol_product_less, brute_product_less, lambda: gen_prod(10))
add('sw-c-product-less', 'Count subarrays with product < k', T, 'counting-windows', 1300, ['sliding window', 'counting'],
    '<p>All values are at least 1. Count the contiguous subarrays whose product is strictly less than k.</p><p>The product only grows as the window grows: multiply on the right, divide on the left while it is ≥ k.</p>',
    '<p>The first line contains n and k (1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ k ≤ 10<sup>6</sup>). The second line contains n integers (1 ≤ a<sub>i</sub> ≤ 1000).</p>', '<p>One integer.</p>', sol_product_less,
    [in_nk([10, 5, 2, 6], 100), in_nk([1, 2, 3], 0)],
    [in_nk([1], 1), in_nk([1], 2), in_nk([1, 1, 1], 2), in_nk([1000], 1000)],
    gen_prod, large=lambda: in_nk(rand_arr(LARGE, 1, 3), 10**6))


def at_most_distinct(a, k):
    if k < 0:
        return 0
    cnt = Counter()
    l = count = 0
    for r, x in enumerate(a):
        cnt[x] += 1
        while len(cnt) > k:
            cnt[a[l]] -= 1
            if cnt[a[l]] == 0:
                del cnt[a[l]]
            l += 1
        count += r - l + 1
    return count


def sol_exactly_k(s):
    n, k, a = read_nk(s)
    return str(at_most_distinct(a, k) - at_most_distinct(a, k - 1))


check(sol_exactly_k, lambda s: (lambda n, k, a: str(sum(1 for i, j, w in subarrays(a) if len(set(w)) == k)))(*read_nk(s)), lambda: gen_nk(1, 4, 10))
add('sw-c-exactly-k', 'Subarrays with exactly k distinct values', T, 'counting-windows', 1600, ['sliding window', 'hashing', 'counting'],
    '<p>Count the contiguous subarrays that contain exactly k different values.</p><p>exactly(k) = atMost(k) − atMost(k − 1), and each "at most" is one counting window.</p>',
    NK_SPEC, '<p>One integer.</p>', sol_exactly_k,
    [in_nk([1, 2, 1, 2, 3], 2), in_nk([1, 2, 1, 3, 4], 3)],
    [in_nk([5], 1), in_nk([1, 2, 3], 3), in_nk([7, 7, 7, 7], 1), in_nk([1, 2], 2)],
    lambda: gen_nk(1, random.choice([3, 10, 10**9])), large=lambda: in_nk(rand_arr(LARGE, 1, 30), 10),
    viz='sw-exactly-k')


def at_most_sum(a, g):
    if g < 0:
        return 0
    l = cur = count = 0
    for r, x in enumerate(a):
        cur += x
        while cur > g:
            cur -= a[l]
            l += 1
        count += r - l + 1
    return count


def sol_binary_goal(s):
    n, g, a = read_nk(s)
    return str(at_most_sum(a, g) - at_most_sum(a, g - 1))


def gen_bin_goal(nmax=SIZE):
    n = random.randint(1, nmax)
    p = random.random()
    a = [1 if random.random() < p else 0 for _ in range(n)]
    return in_nk(a, random.randint(0, min(n, sum(a) + 2)))


check(sol_binary_goal, lambda s: (lambda n, g, a: str(sum(1 for i, j, w in subarrays(a) if sum(w) == g)))(*read_nk(s)), lambda: gen_bin_goal(10))
add('sw-c-binary-goal', 'Binary subarrays with sum g', T, 'counting-windows', 1400, ['sliding window', 'counting'],
    '<p>The array holds only 0s and 1s. Count the contiguous subarrays whose sum is exactly g. g may be 0.</p><p>A sum of 0s and 1s is monotone in the window, so count at most g minus at most g − 1.</p>',
    '<p>The first line contains n and g (1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ g ≤ n). The second line contains n values, each 0 or 1.</p>', '<p>One integer.</p>', sol_binary_goal,
    [in_nk([1, 0, 1, 0, 1], 2), in_nk([0, 0, 0, 0, 0], 0)],
    [in_nk([1], 0), in_nk([1], 1), in_nk([0], 1), in_nk([1, 1, 1], 3)],
    gen_bin_goal, large=lambda: gen_bin_goal(LARGE * 5))


def sol_odd_k(s):
    n, k, a = read_nk(s)
    b = [x & 1 for x in a]
    return str(at_most_sum(b, k) - at_most_sum(b, k - 1))


check(sol_odd_k, lambda s: (lambda n, k, a: str(sum(1 for i, j, w in subarrays(a) if sum(x & 1 for x in w) == k)))(*read_nk(s)), lambda: (lambda n: in_nk(rand_arr(n, 1, 9), random.randint(1, n)))(random.randint(1, 10)))
add('sw-c-odd-k', 'Subarrays with exactly k odd numbers', T, 'counting-windows', 1400, ['sliding window', 'counting'],
    '<p>Count the contiguous subarrays that contain exactly k odd numbers.</p><p>Exactly k = at most k − at most k − 1, each counted by a window over "is odd".</p>',
    '<p>The first line contains n and k (1 ≤ k ≤ n ≤ 2·10<sup>5</sup>). The second line contains n integers (1 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>).</p>', '<p>One integer.</p>', sol_odd_k,
    [in_nk([1, 1, 2, 1, 1], 3), in_nk([2, 4, 6], 1)],
    [in_nk([1], 1), in_nk([2], 1), in_nk([1, 3, 5, 7], 2), in_nk([2, 2, 1, 2, 2], 1)],
    lambda: (lambda n: in_nk(rand_arr(n, 1, 10**9), random.randint(1, min(n, 30))))(random.randint(1, SIZE)),
    large=lambda: in_nk(rand_arr(LARGE, 1, 10**9), 50))


def sol_all_three(s):
    w = s.strip()
    cnt = Counter()
    l = count = 0
    n = len(w)
    for r, ch in enumerate(w):
        cnt[ch] += 1
        while cnt['a'] and cnt['b'] and cnt['c']:
            cnt[w[l]] -= 1
            l += 1
        count += l
    return str(count)


def brute_all_three(s):
    w = s.strip()
    return str(sum(1 for i in range(len(w)) for j in range(i + 1, len(w) + 1) if set('abc') <= set(w[i:j])))


check(sol_all_three, brute_all_three, lambda: text(random.randint(1, 12), 'abc') + '\n')
add('sw-c-all-three', 'Substrings with a, b and c', T, 'counting-windows', 1400, ['sliding window', 'counting', 'strings'],
    '<p>s has only the letters a, b and c. Count the substrings that contain at least one a, one b and one c.</p><p>For each r, shrink while the window still has all three; then every start before l works, so add l.</p>',
    '<p>One line: s, 1 to 2·10<sup>5</sup> letters from a, b, c.</p>', '<p>One integer.</p>', sol_all_three,
    ["abcabc\n", "aaacb\n"],
    ["a\n", "abc\n", "aaaa\n", "cba\n"],
    lambda: text(random.randint(1, SIZE), random.choice(['abc', 'aabc', 'abbbbc'])) + '\n',
    large=lambda: text(LARGE * 5, 'abc') + '\n')


def sol_at_least_k(s):
    n, k, a = read_nk(s)
    return str(n * (n + 1) // 2 - at_most_distinct(a, k - 1))


check(sol_at_least_k, lambda s: (lambda n, k, a: str(sum(1 for i, j, w in subarrays(a) if len(set(w)) >= k)))(*read_nk(s)), lambda: gen_nk(1, 4, 10))
add('sw-c-at-least-k', 'Subarrays with at least k distinct values', T, 'counting-windows', 1400, ['sliding window', 'hashing', 'counting'],
    '<p>Count the contiguous subarrays that contain at least k different values.</p><p>Count the opposite: at least k = all n(n + 1) / 2 subarrays − those with at most k − 1.</p>',
    NK_SPEC, '<p>One integer.</p>', sol_at_least_k,
    [in_nk([1, 2, 1, 3], 2), in_nk([4, 4, 4], 2)],
    [in_nk([9], 1), in_nk([1, 2, 3], 3), in_nk([1, 2, 3], 1)],
    lambda: gen_nk(1, random.choice([3, 10, 10**9])), large=lambda: in_nk(rand_arr(LARGE, 1, 30), 8))


# ─────────────────────────── Window maximum ───────────────────────────

def window_extreme(a, k, sign):
    dq = deque()
    out = []
    for r, x in enumerate(a):
        while dq and sign * a[dq[-1]] <= sign * x:
            dq.pop()
        dq.append(r)
        if dq[0] == r - k:
            dq.popleft()
        if r >= k - 1:
            out.append(a[dq[0]])
    return out


def sol_window_max(s):
    n, k, a = read_nk(s)
    return fmt(window_extreme(a, k, 1))


check(sol_window_max, lambda s: (lambda n, k, a: fmt([max(a[i:i + k]) for i in range(n - k + 1)]))(*read_nk(s)), lambda: gen_nk(-9, 9, 10))
add('sw-c-window-max', 'Sliding window maximum', T, 'window-maximum', 1500, ['sliding window', 'monotonic deque'],
    '<p>Print the maximum of every window of k consecutive values, from left to right, in O(n).</p>',
    NK_SPEC, '<p>n − k + 1 integers.</p>', sol_window_max,
    [in_nk([1, 3, -1, -3, 5, 3, 6, 7], 3), in_nk([9, 4, 6, 2, 1, 8, 3, 5], 3)],
    [in_nk([1], 1), in_nk([5, 4, 3, 2, 1], 2), in_nk([1, 2, 3, 4, 5], 5), in_nk([2, 2, 2], 2)],
    lambda: gen_nk(-10**9, 10**9), large=lambda: gen_nk(-10**6, 10**6, LARGE),
    viz='sw-deque-max')


def sol_window_min(s):
    n, k, a = read_nk(s)
    return fmt(window_extreme(a, k, -1))


check(sol_window_min, lambda s: (lambda n, k, a: fmt([min(a[i:i + k]) for i in range(n - k + 1)]))(*read_nk(s)), lambda: gen_nk(-9, 9, 10))
add('sw-c-window-min', 'Sliding window minimum', T, 'window-maximum', 1400, ['sliding window', 'monotonic deque'],
    '<p>Print the minimum of every window of k consecutive values, from left to right, in O(n).</p><p>The same deque with the comparison flipped: its values increase from front to back.</p>',
    NK_SPEC, '<p>n − k + 1 integers.</p>', sol_window_min,
    [in_nk([4, 2, 12, 3, 8, 1, 7], 3), in_nk([3, 1], 1)],
    [in_nk([1], 1), in_nk([1, 2, 3, 4], 2), in_nk([4, 3, 2, 1], 4)],
    lambda: gen_nk(-10**9, 10**9), large=lambda: gen_nk(-10**6, 10**6, LARGE))


def sol_diff_limit(s):
    n, lim, a = read_nk(s)
    mx, mn = deque(), deque()
    l = best = 0
    for r, x in enumerate(a):
        while mx and a[mx[-1]] <= x:
            mx.pop()
        mx.append(r)
        while mn and a[mn[-1]] >= x:
            mn.pop()
        mn.append(r)
        while a[mx[0]] - a[mn[0]] > lim:
            l += 1
            if mx[0] < l:
                mx.popleft()
            if mn[0] < l:
                mn.popleft()
        best = max(best, r - l + 1)
    return str(best)


def brute_diff_limit(s):
    n, lim, a = read_nk(s)
    return str(max(j - i for i, j, w in subarrays(a) if max(w) - min(w) <= lim))


def gen_lim(nmax=SIZE):
    n = random.randint(1, nmax)
    hi = random.choice([9, 1000, 10**9])
    return in_nk(rand_arr(n, 0, hi), random.randint(0, hi // random.randint(1, 4)))


check(sol_diff_limit, brute_diff_limit, lambda: gen_lim(10))
add('sw-c-diff-limit', 'Longest subarray with max − min ≤ limit', T, 'window-maximum', 1700, ['sliding window', 'monotonic deque'],
    '<p>Print the length of the longest contiguous subarray whose largest and smallest values differ by at most limit.</p><p>A variable window with two deques: one keeps the window’s maximum, the other its minimum.</p>',
    '<p>The first line contains n and limit (1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ limit ≤ 10<sup>9</sup>). The second line contains n integers (0 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>).</p>', '<p>One integer.</p>', sol_diff_limit,
    [in_nk([8, 2, 4, 7], 4), in_nk([10, 1, 2, 4, 7, 2], 5)],
    [in_nk([5], 0), in_nk([4, 2, 2, 2, 4, 4, 2, 2], 0), in_nk([1, 10**9], 10**9)],
    gen_lim, large=lambda: gen_lim(LARGE))


def sol_count_limit(s):
    n, lim, a = read_nk(s)
    mx, mn = deque(), deque()
    l = count = 0
    for r, x in enumerate(a):
        while mx and a[mx[-1]] <= x:
            mx.pop()
        mx.append(r)
        while mn and a[mn[-1]] >= x:
            mn.pop()
        mn.append(r)
        while a[mx[0]] - a[mn[0]] > lim:
            l += 1
            if mx[0] < l:
                mx.popleft()
            if mn[0] < l:
                mn.popleft()
        count += r - l + 1
    return str(count)


check(sol_count_limit, lambda s: (lambda n, lim, a: str(sum(1 for i, j, w in subarrays(a) if max(w) - min(w) <= lim)))(*read_nk(s)), lambda: gen_lim(10))
add('sw-c-count-limit', 'Count subarrays with max − min ≤ limit', T, 'window-maximum', 1800, ['sliding window', 'monotonic deque', 'counting'],
    '<p>Count the contiguous subarrays whose largest and smallest values differ by at most limit.</p><p>The rule is monotone, so the two-deque window counts r − l + 1 subarrays for each right end.</p>',
    '<p>The first line contains n and limit (1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ limit ≤ 10<sup>9</sup>). The second line contains n integers (0 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>).</p>', '<p>One integer.</p>', sol_count_limit,
    [in_nk([5, 4, 2, 4], 2), in_nk([1, 2, 3], 5)],
    [in_nk([7], 0), in_nk([3, 3, 3], 0), in_nk([1, 5, 1], 3)],
    gen_lim, large=lambda: gen_lim(LARGE))


def sol_shortest_neg(s):
    n, S, a = read_nk(s)
    P = [0] * (n + 1)
    for i in range(n):
        P[i + 1] = P[i] + a[i]
    dq = deque()
    best = n + 1
    for j in range(n + 1):
        while dq and P[j] - P[dq[0]] >= S:
            best = min(best, j - dq.popleft())
        while dq and P[dq[-1]] >= P[j]:
            dq.pop()
        dq.append(j)
    return str(-1 if best > n else best)


def brute_shortest_neg(s):
    n, S, a = read_nk(s)
    c = [j - i for i, j, w in subarrays(a) if sum(w) >= S]
    return str(min(c) if c else -1)


def gen_neg(nmax=SIZE):
    n = random.randint(1, nmax)
    hi = random.choice([9, 1000, 10**5])
    a = rand_arr(n, -hi, hi)
    return in_nk(a, random.randint(1, hi * random.randint(1, 4)))


check(sol_shortest_neg, brute_shortest_neg, lambda: gen_neg(10))
add('sw-c-shortest-neg', 'Shortest subarray with sum ≥ S, negatives allowed', T, 'window-maximum', 1900, ['monotonic deque', 'prefix sums'],
    '<p>Values may be negative. Print the length of the shortest contiguous subarray with sum at least S, or −1 if there is none.</p><p>The plain window fails here. Use prefix sums P and a deque of indices with increasing P: pop the front while P[j] − P[front] ≥ S (recording lengths), pop the back while P[back] ≥ P[j].</p>',
    '<p>The first line contains n and S (1 ≤ n ≤ 2·10<sup>5</sup>, 1 ≤ S ≤ 10<sup>9</sup>). The second line contains n integers (|a<sub>i</sub>| ≤ 10<sup>5</sup>).</p>', '<p>One integer.</p>', sol_shortest_neg,
    [in_nk([2, -1, 2], 3), in_nk([1, 2], 4)],
    [in_nk([5], 5), in_nk([-5], 1), in_nk([84, -37, 32, 40, 95], 167), in_nk([1, -10, 1, 1, 1], 3)],
    gen_neg, large=lambda: gen_neg(LARGE))
