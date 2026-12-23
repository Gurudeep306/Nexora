"""Hashing — judged problems."""
import math
import random
from collections import Counter, defaultdict
from lib import *  # noqa: F401,F403

T = 'hashing'


def lines(s):
    return s.split('\n')


def arr_spec(lo, hi, nmax='2·10<sup>5</sup>'):
    return f'<p>The first line contains n (1 ≤ n ≤ {nmax}). The second line contains n integers a<sub>i</sub> ({lo} ≤ a<sub>i</sub> ≤ {hi}).</p>'


def rand_arr(n, lo, hi):
    return [random.randint(lo, hi) for _ in range(n)]


def rword(lo, hi, alpha='abcdefghijklmnopqrstuvwxyz'):
    return ''.join(random.choice(alpha) for _ in range(random.randint(lo, hi)))


# ─────────────────────────── Hash functions ───────────────────────────

def sol_bucket_sizes(s):
    v = ints(s)
    n, m = v[0], v[1]
    cnt = [0] * m
    for k in v[2:2 + n]:
        cnt[k % m] += 1          # Python's % is the true remainder
    return fmt(cnt)


def in_buckets(keys, m):
    return f"{len(keys)} {m}\n{fmt(keys)}\n"


add('hash-c-bucket-sizes', 'Bucket sizes', T, 'hash-functions', 800, ['hashing', 'math'],
    '<p>A hash table has m buckets numbered 0 to m − 1 and uses h(k) = k mod m, where mod is the true remainder (always between 0 and m − 1, even for negative k). For example, h(−3) with m = 7 is 4.</p><p>Given n keys, print how many keys land in each bucket.</p>',
    '<p>The first line contains n and m (1 ≤ n ≤ 2·10<sup>5</sup>, 1 ≤ m ≤ 1000). The second line contains n integers k<sub>i</sub> (|k<sub>i</sub>| ≤ 10<sup>9</sup>).</p>',
    '<p>Print m integers: the number of keys in bucket 0, 1, …, m − 1.</p>', sol_bucket_sizes,
    [in_buckets([12, 7, 30, 19, 5, 26, 41, 14], 7), in_buckets([-3, 4, -10, 11], 7)],
    [in_buckets([5], 1), in_buckets([-1, -2, -3, -4], 3), in_buckets([10**9, -10**9, 0], 1000), in_buckets([7 * i for i in range(1, 50)], 7)],
    lambda: (lambda m: in_buckets(rand_arr(random.randint(1, SIZE), -10**9, 10**9), m))(random.randint(1, 1000)),
    viz='hash-buckets')


MOD = 10**9 + 7


def poly(w):
    h = 0
    for c in w:
        h = (h * 31 + ord(c) - 96) % MOD
    return h


def sol_poly_hash(s):
    ls = lines(s)
    q = int(ls[0])
    return '\n'.join(str(poly(ls[1 + i].strip())) for i in range(q))


def in_words(ws):
    return f"{len(ws)}\n" + '\n'.join(ws) + '\n'


add('hash-c-poly-hash', 'Polynomial hash of words', T, 'hash-functions', 900, ['hashing', 'strings', 'math'],
    '<p>Give each lowercase letter a value: a = 1, b = 2, …, z = 26. The hash of a word w<sub>0</sub>w<sub>1</sub>…w<sub>L−1</sub> is computed by starting with h = 0 and, for each letter from left to right, setting h = (h · 31 + value) mod 1 000 000 007.</p><p>Print the hash of each word.</p>',
    '<p>The first line contains q (1 ≤ q ≤ 10<sup>4</sup>). Each of the next q lines contains a word of lowercase letters. The total length of all words is at most 2·10<sup>5</sup>.</p>',
    '<p>Print q lines, the hash of each word.</p>', sol_poly_hash,
    [in_words(['cab', 'abc', 'z'])],
    [in_words(['a']), in_words(['zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz']), in_words(['ab', 'ba', 'aab', 'aba', 'baa'])],
    lambda: in_words([rword(1, 40) for _ in range(random.randint(1, 300))]),
    large=lambda: in_words([rword(100, 100) for _ in range(1000)]),
    viz='hash-string', viz_input={'word': 'cab', 'm': '101'})


def dsub_count(w, k):
    """Distinct substrings of length k, by double polynomial hashing."""
    n = len(w)
    if k > n:
        return 0
    M1, M2, B1, B2 = 1000000007, 998244353, 131, 137
    p1, p2 = pow(B1, k, M1), pow(B2, k, M2)
    h1 = h2 = 0
    seen = set()
    for i, c in enumerate(w):
        x = ord(c)
        h1 = (h1 * B1 + x) % M1
        h2 = (h2 * B2 + x) % M2
        if i >= k:
            y = ord(w[i - k])
            h1 = (h1 - y * p1) % M1
            h2 = (h2 - y * p2) % M2
        if i >= k - 1:
            seen.add((h1, h2))
    return len(seen)


for _ in range(300):
    _w = rword(1, 30, 'ab')
    _k = random.randint(1, 31)
    assert dsub_count(_w, _k) == len({_w[i:i + _k] for i in range(len(_w) - _k + 1)})


def sol_dsub(s):
    ls = lines(s)
    n, k = map(int, ls[0].split())
    return str(dsub_count(ls[1].strip(), k))


def in_dsub(w, k):
    return f"{len(w)} {k}\n{w}\n"


add('hash-c-distinct-substrings', 'Distinct substrings of length k', T, 'hash-functions', 1900, ['hashing', 'strings', 'rolling hash'],
    '<p>Given a string of lowercase letters, count how many <b>different</b> strings appear as a substring of length exactly k.</p><p>Storing every substring takes O(n · k) time and memory, too much when both are large. Hash each window instead, updating the hash in O(1) as the window slides.</p>',
    '<p>The first line contains n and k (1 ≤ k ≤ n ≤ 10<sup>5</sup>). The second line contains the string of length n.</p>',
    '<p>Print the number of distinct substrings of length k.</p>', sol_dsub,
    [in_dsub('abcabc', 3), in_dsub('aaaa', 2)],
    [in_dsub('a', 1), in_dsub('ab', 2), in_dsub('abababab', 4), in_dsub('abcdefghij', 1)],
    lambda: (lambda w: in_dsub(w, random.randint(1, len(w))))(rword(1, 3000, 'ab' if random.random() < 0.5 else 'abcd')),
    large=lambda: in_dsub(''.join(random.choice('ab') for _ in range(100000)), 40000))


# ─────────────────────────── Chaining ───────────────────────────

def sol_hashset(s):
    ls = lines(s)
    q = int(ls[0])
    st, out = set(), []
    for i in range(q):
        op, x = ls[1 + i].split()
        x = int(x)
        if op == 'add':
            st.add(x)
        elif op == 'remove':
            st.discard(x)
        else:
            out.append('true' if x in st else 'false')
    return '\n'.join(out)


def gen_set_ops(q, hi):
    ops = []
    for _ in range(q):
        r = random.random()
        x = random.randint(0, hi)
        ops.append(('add' if r < 0.45 else 'remove' if r < 0.65 else 'contains') + f' {x}')
    if not any(o.startswith('contains') for o in ops):
        ops.append(f'contains {random.randint(0, hi)}')
    return f"{len(ops)}\n" + '\n'.join(ops) + '\n'


add('hash-c-hashset', 'Design a hash set', T, 'chaining', 1000, ['hashing', 'design'],
    '<p>Process q operations on a set of integers that starts empty:</p><ul><li><code>add x</code>: put x in the set (nothing happens if it is already there);</li><li><code>remove x</code>: take x out (nothing happens if it is absent);</li><li><code>contains x</code>: print <code>true</code> or <code>false</code>.</li></ul><p>Library sets are allowed, but try writing the chained table from the lesson: it is the classic interview version of this problem.</p>',
    '<p>The first line contains q (1 ≤ q ≤ 2·10<sup>5</sup>). Each of the next q lines holds one operation, with 0 ≤ x ≤ 10<sup>9</sup>. At least one operation is <code>contains</code>.</p>',
    '<p>For each <code>contains</code>, print <code>true</code> or <code>false</code> on its own line.</p>', sol_hashset,
    ["7\nadd 1\nadd 2\ncontains 1\ncontains 3\nadd 2\nremove 2\ncontains 2\n"],
    ["1\ncontains 0\n", "4\nremove 5\nadd 5\nremove 5\ncontains 5\n", "3\nadd 1000000000\nadd 0\ncontains 1000000000\n"],
    lambda: gen_set_ops(random.randint(1, 1000), random.choice([20, 10**9])),
    large=lambda: gen_set_ops(12000, 5000),
    viz='hash-chaining')


def sol_hashmap(s):
    ls = lines(s)
    q = int(ls[0])
    mp, out = {}, []
    for i in range(q):
        p = ls[1 + i].split()
        if p[0] == 'put':
            mp[int(p[1])] = int(p[2])
        elif p[0] == 'remove':
            mp.pop(int(p[1]), None)
        else:
            out.append(str(mp.get(int(p[1]), -1)))
    return '\n'.join(out)


def gen_map_ops(q, hi):
    ops = []
    for _ in range(q):
        r = random.random()
        k = random.randint(0, hi)
        if r < 0.45:
            ops.append(f'put {k} {random.randint(0, 10**9)}')
        elif r < 0.6:
            ops.append(f'remove {k}')
        else:
            ops.append(f'get {k}')
    if not any(o.startswith('get') for o in ops):
        ops.append('get 0')
    return f"{len(ops)}\n" + '\n'.join(ops) + '\n'


add('hash-c-hashmap', 'Design a hash map', T, 'chaining', 1100, ['hashing', 'design'],
    '<p>Process q operations on a map from integer keys to integer values, starting empty:</p><ul><li><code>put k v</code>: set the value of k to v (overwriting any old value);</li><li><code>get k</code>: print the value of k, or <code>-1</code> if k is absent;</li><li><code>remove k</code>: delete k if present.</li></ul>',
    '<p>The first line contains q (1 ≤ q ≤ 2·10<sup>5</sup>). Then q lines, each an operation with 0 ≤ k, v ≤ 10<sup>9</sup>. At least one operation is <code>get</code>.</p>',
    '<p>For each <code>get</code>, print the answer on its own line.</p>', sol_hashmap,
    ["7\nput 1 10\nput 2 20\nget 1\nget 3\nput 2 25\nget 2\nremove 2\n", "3\nput 5 0\nget 5\nget 6\n"],
    ["2\nremove 1\nget 1\n", "4\nput 7 1\nremove 7\nput 7 2\nget 7\n"],
    lambda: gen_map_ops(random.randint(1, 1000), random.choice([30, 10**9])),
    large=lambda: gen_map_ops(10000, 4000))


def sol_chain_stats(s):
    v = ints(s)
    n, m = v[0], v[1]
    buckets = [set() for _ in range(m)]
    for k in v[2:2 + n]:
        buckets[k % m].add(k)
    return f"{max(len(b) for b in buckets)} {sum(1 for b in buckets if not b)}"


add('hash-c-chain-stats', 'Longest chain and empty buckets', T, 'chaining', 1100, ['hashing'],
    '<p>A hash <b>set</b> with separate chaining has m buckets and h(k) = k mod m. The n keys are inserted in order; inserting a key that is already in the set does nothing.</p><p>After all inserts, print the length of the longest chain and the number of empty buckets.</p>',
    '<p>The first line contains n and m (1 ≤ n ≤ 2·10<sup>5</sup>, 1 ≤ m ≤ 2·10<sup>5</sup>). The second line contains n integers 0 ≤ k<sub>i</sub> ≤ 10<sup>9</sup>.</p>',
    '<p>Print two integers: the longest chain length and the number of empty buckets.</p>', sol_chain_stats,
    [in_buckets([15, 8, 22, 10, 29, 8], 7), in_buckets([1, 2, 3], 10)],
    [in_buckets([0], 1), in_buckets([5, 5, 5, 5], 4), in_buckets([i * 1000 for i in range(200)], 1000)],
    lambda: in_buckets(rand_arr(random.randint(1, SIZE), 0, random.choice([50, 10**9])), random.randint(1, 2000)),
    large=lambda: in_buckets(rand_arr(15000, 0, 10**9), 30000))


# ─────────────────────────── Open addressing ───────────────────────────

def sol_linear_probe(s):
    v = ints(s)
    m, n = v[0], v[1]
    t = [-1] * m
    for k in v[2:2 + n]:
        p = k % m
        while t[p] != -1:
            p = (p + 1) % m
        t[p] = k
    return fmt(t)


def in_probe(m, keys):
    return f"{m} {len(keys)}\n{fmt(keys)}\n"


def distinct_keys(n, hi):
    return random.sample(range(hi + 1), n)


add('hash-c-linear-probe', 'Linear probing table', T, 'open-addressing', 1000, ['hashing', 'simulation'],
    '<p>A table has m slots, all empty. Insert n <b>distinct</b> keys in the given order using linear probing: try slot k mod m; if it is taken, try the next slot, wrapping from m − 1 to 0, until an empty slot is found.</p><p>Print the final table.</p>',
    '<p>The first line contains m and n (1 ≤ n ≤ m ≤ 2000). The second line contains n distinct integers 0 ≤ k<sub>i</sub> ≤ 10<sup>9</sup>.</p>',
    '<p>Print m integers: the key in each slot from 0 to m − 1, or <code>-1</code> for an empty slot.</p>', sol_linear_probe,
    [in_probe(11, [10, 21, 32, 5]), in_probe(7, [3, 10, 17, 4])],
    [in_probe(1, [42]), in_probe(5, [4, 9, 14, 19, 24]), in_probe(6, [5, 11, 17])],
    lambda: (lambda m: in_probe(m, distinct_keys(random.randint(1, m), 10**6)))(random.randint(1, 2000)),
    large=lambda: in_probe(2000, [2000 * i for i in range(2000)]),
    viz='hash-probing', viz_input={'ops': '+10 +21 +32 +5', 'm': '11', 'mode': 'linear'})


def sol_tombstones(s):
    ls = lines(s)
    m, q = map(int, ls[0].split())
    EMPTY, TOMB = None, 'T'
    t = [EMPTY] * m
    out = []

    def search(k):
        p, free = k % m, -1
        for i in range(m):
            if t[p] is EMPTY:
                return -1, (free if free >= 0 else p), i + 1
            if t[p] == k:
                return p, free, i + 1
            if t[p] == TOMB and free < 0:
                free = p
            p = (p + 1) % m
        return -1, free, m

    for i in range(q):
        op, x = ls[1 + i].split()
        k = int(x)
        at, free, probes = search(k)
        if op == 'I':
            if at < 0:
                t[free] = k
        elif op == 'D':
            if at >= 0:
                t[at] = TOMB
        else:
            out.append(f"{'FOUND' if at >= 0 else 'ABSENT'} {probes}")
    return '\n'.join(out)


def gen_tomb(m, q, hi):
    ops, live, inserts = [], [], 0
    for _ in range(q):
        r = random.random()
        if r < 0.45 and inserts < m - 1:
            k = random.randint(0, hi)
            ops.append(f'I {k}')
            inserts += 1
            live.append(k)
        elif r < 0.65 and live:
            ops.append(f'D {random.choice(live)}')
        else:
            ops.append(f'S {random.choice(live) if live and random.random() < 0.6 else random.randint(0, hi)}')
    ops.append(f'S {random.randint(0, hi)}')
    return f"{m} {len(ops)}\n" + '\n'.join(ops) + '\n'


add('hash-c-tombstones', 'Probing with tombstones', T, 'open-addressing', 1400, ['hashing', 'simulation'],
    '<p>Simulate an open-addressing hash set with m slots and linear probing (start at k mod m, then +1, wrapping around). A slot is empty, holds a key, or holds a tombstone.</p><p>The <b>search</b> for k visits slots along the probe path and stops at the first slot that is empty or holds k; a tombstone does not stop it. It visits at most m slots. Its <b>probe count</b> is the number of slots visited.</p><ul><li><code>I k</code>: search for k. If it is not found, store k in the first tombstone seen on the path, or else in the empty slot where the search stopped.</li><li><code>D k</code>: search for k; if found, replace it by a tombstone.</li><li><code>S k</code>: search for k and print <code>FOUND p</code> or <code>ABSENT p</code>, where p is the probe count.</li></ul><p>There are at most m − 1 <code>I</code> operations, so an insert always finds room.</p>',
    '<p>The first line contains m and q (2 ≤ m ≤ 1000, 1 ≤ q ≤ 2000). Each of the next q lines holds one operation with 0 ≤ k ≤ 10<sup>9</sup>. At least one operation is <code>S</code>.</p>',
    '<p>For each <code>S</code>, print one line.</p>', sol_tombstones,
    ["11 8\nI 10\nI 21\nI 32\nS 32\nD 21\nS 32\nI 43\nS 43\n"],
    ["2 1\nS 5\n", "5 6\nI 0\nI 5\nD 0\nS 5\nI 5\nS 10\n", "3 7\nI 1\nD 1\nI 4\nD 4\nI 7\nD 7\nS 10\n"],
    lambda: gen_tomb(random.randint(2, 60), random.randint(1, 400), random.choice([30, 10**9])),
    large=lambda: gen_tomb(1000, 2000, 10**6),
    viz='hash-probing')


# ─────────────────────────── Load factor ───────────────────────────

def rehash_stats(c, a, b, n):
    resizes = moves = 0
    while True:
        need = c * a // b + 1          # smallest size with size * b > c * a
        if need > n:
            break
        resizes += 1
        moves += need
        c *= 2
    return resizes, c, moves


def sol_rehash(s):
    c, a, b, n = ints(s)
    return fmt(rehash_stats(c, a, b, n))


def brute_rehash(c, a, b, n):
    resizes = moves = 0
    for size in range(1, n + 1):
        while size * b > c * a:
            resizes += 1
            moves += size
            c *= 2
    return resizes, c, moves


for _ in range(400):
    _b = random.randint(1, 10)
    _args = (random.randint(1, 20), random.randint(1, _b), _b, random.randint(1, 300))
    assert rehash_stats(*_args) == brute_rehash(*_args)

add('hash-c-rehash-count', 'How many rehashes?', T, 'load-factor', 1200, ['hashing', 'math', 'amortized'],
    '<p>A hash table starts with capacity c and size 0. Keys are inserted one at a time, n in total, all distinct. After each insert, <b>while</b> size / capacity &gt; a / b, the table doubles its capacity and moves every stored key (a move of size keys).</p><p>Print the number of doublings, the final capacity and the total number of keys moved.</p><p>n can be huge, so you cannot simulate every insert.</p>',
    '<p>One line with c, a, b, n (1 ≤ c ≤ 10<sup>9</sup>, 1 ≤ a ≤ b ≤ 100, 1 ≤ n ≤ 10<sup>12</sup>).</p>',
    '<p>Three integers: doublings, final capacity, total moves. They fit in a signed 64-bit integer.</p>', sol_rehash,
    ['2 3 4 9\n', '1 1 1 16\n'],
    ['5 1 1 5\n', '1 1 100 1\n', '1000000000 1 1 1000000000000\n', '1 1 100 1000000000000\n', '7 99 100 1\n'],
    lambda: (lambda b: f"{random.randint(1, 10**random.randint(1, 9))} {random.randint(1, b)} {b} {random.randint(1, 10**random.randint(1, 12))}\n")(random.randint(1, 100)),
    viz='hash-rehash')


# ─────────────────────────── Sets and maps ───────────────────────────

def sol_contains_dup(s):
    v = ints(s)
    a = v[1:1 + v[0]]
    return 'YES' if len(set(a)) < len(a) else 'NO'


add('hash-c-contains-dup', 'Any duplicate?', T, 'sets-maps', 800, ['hashing', 'sets'],
    '<p>Print <code>YES</code> if some value appears at least twice in the array, otherwise <code>NO</code>.</p>',
    arr_spec('−10<sup>9</sup>', '10<sup>9</sup>'), '<p>YES or NO.</p>', sol_contains_dup,
    [arr_input([1, 2, 3, 1]), arr_input([1, 2, 3, 4])],
    [arr_input([5]), arr_input([7, 7]), arr_input([-10**9, 10**9]), arr_input(list(range(1000)))],
    lambda: arr_input(rand_arr(random.randint(1, SIZE), -10**9, 10**9) if random.random() < 0.5 else rand_arr(random.randint(1, SIZE), 1, 3000)),
    large=lambda: arr_input(random.sample(range(-10**9, 10**9), 20000)),
    viz='hash-seen')


def sol_distinct(s):
    v = ints(s)
    return str(len(set(v[1:1 + v[0]])))


add('hash-c-distinct', 'Count distinct values', T, 'sets-maps', 800, ['hashing', 'sets'],
    '<p>Print how many different values the array contains. Values can be as large as 10<sup>18</sup>, so use 64-bit integers.</p>',
    arr_spec('0', '10<sup>18</sup>'), '<p>One integer.</p>', sol_distinct,
    [arr_input([4, 1, 4, 2, 1]), arr_input([10**18, 10**18])],
    [arr_input([0]), arr_input([3] * 100), arr_input([10**18 - i for i in range(50)])],
    lambda: arr_input(rand_arr(random.randint(1, SIZE), 0, random.choice([20, 10**18]))),
    large=lambda: arr_input(rand_arr(10000, 0, 10**18)))


def sol_first_repeat(s):
    v = ints(s)
    seen = set()
    for x in v[1:1 + v[0]]:
        if x in seen:
            return str(x)
        seen.add(x)
    return '-1'


add('hash-c-first-repeat', 'First value to repeat', T, 'sets-maps', 900, ['hashing', 'sets'],
    '<p>Walk the array from left to right. Print the first value you meet that you have already met before, or <code>-1</code> if every value is distinct.</p><p>For 4 9 2 7 9 4 the answer is 9: its second copy (index 4) comes before the second copy of 4 (index 5).</p>',
    arr_spec('0', '10<sup>9</sup>'), '<p>One integer.</p>', sol_first_repeat,
    [arr_input([4, 9, 2, 7, 9, 4]), arr_input([1, 2, 3])],
    [arr_input([8]), arr_input([5, 5]), arr_input([1, 2, 3, 4, 5, 1]), arr_input([3, 1, 1, 3])],
    lambda: arr_input(rand_arr(random.randint(1, SIZE), 0, random.choice([2000, 10**9]))),
    large=lambda: arr_input(random.sample(range(10**9), 20000) + [7]),
    viz='hash-seen')


def sol_intersection(s):
    v = ints(s)
    n = v[0]
    a = set(v[1:1 + n])
    m = v[1 + n]
    b = set(v[2 + n:2 + n + m])
    c = sorted(a & b)
    return fmt(c) if c else 'EMPTY'


def in_two(a, b):
    return f"{len(a)}\n{fmt(a)}\n{len(b)}\n{fmt(b)}\n"


add('hash-c-intersection', 'Common values', T, 'sets-maps', 900, ['hashing', 'sets'],
    '<p>Print every value that appears in both arrays, once each, in increasing order. If there is none, print <code>EMPTY</code>.</p>',
    '<p>The first line contains n, the second n integers (array A). The third line contains m, the fourth m integers (array B). 1 ≤ n, m ≤ 10<sup>5</sup>; |values| ≤ 10<sup>9</sup>.</p>',
    '<p>The common values in increasing order, separated by spaces, or EMPTY.</p>', sol_intersection,
    [in_two([1, 2, 2, 1], [2, 2]), in_two([4, 9, 5], [9, 4, 9, 8, 4])],
    [in_two([1], [2]), in_two([-5, -5], [-5]), in_two([3, 1, 2], [2, 3, 1])],
    lambda: in_two(rand_arr(random.randint(1, SIZE), -50, 50), rand_arr(random.randint(1, SIZE), -50, 50)) if random.random() < 0.5 else in_two(rand_arr(random.randint(1, SIZE), -10**9, 10**9), rand_arr(random.randint(1, SIZE), -10**9, 10**9)),
    large=lambda: in_two(rand_arr(15000, 0, 20000), rand_arr(15000, 0, 20000)))


def sol_dup_k(s):
    v = ints(s)
    n, k = v[0], v[1]
    last = {}
    for i, x in enumerate(v[2:2 + n]):
        if x in last and i - last[x] <= k:
            return 'YES'
        last[x] = i
    return 'NO'


def in_nk(a, k):
    return f"{len(a)} {k}\n{fmt(a)}\n"


add('hash-c-dup-within-k', 'Duplicate within distance k', T, 'sets-maps', 1100, ['hashing', 'sliding window'],
    '<p>Print <code>YES</code> if there are two indices i ≠ j with a<sub>i</sub> = a<sub>j</sub> and |i − j| ≤ k, otherwise <code>NO</code>.</p>',
    '<p>The first line contains n and k (1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ k ≤ n). The second line contains n integers (|a<sub>i</sub>| ≤ 10<sup>9</sup>).</p>',
    '<p>YES or NO.</p>', sol_dup_k,
    [in_nk([1, 2, 3, 1], 3), in_nk([1, 2, 3, 1, 2, 3], 2)],
    [in_nk([1], 0), in_nk([1, 1], 0), in_nk([1, 1], 1), in_nk([5, 6, 7, 5, 9, 5], 2)],
    lambda: (lambda a: in_nk(a, random.randint(0, len(a))))(rand_arr(random.randint(1, SIZE), 0, random.choice([300, 10**9]))),
    large=lambda: in_nk([i % 15000 for i in range(20000)], 14999),
    viz='hash-seen')


def sol_roll_call(s):
    ls = lines(s)
    q = int(ls[0])
    cnt, out = {}, []
    for i in range(q):
        name = ls[1 + i].strip()
        out.append(str(cnt.get(name, 0)))
        cnt[name] = cnt.get(name, 0) + 1
    return '\n'.join(out)


add('hash-c-roll-call', 'Roll call', T, 'sets-maps', 900, ['hashing', 'strings'],
    '<p>Names are read out one by one. For each name, print how many times that exact name was read out <b>before</b> it.</p>',
    '<p>The first line contains q (1 ≤ q ≤ 10<sup>5</sup>). Each of the next q lines contains a name of 1 to 20 lowercase letters.</p>',
    '<p>q lines, one integer each.</p>', sol_roll_call,
    [in_words(['asha', 'ravi', 'asha', 'meera', 'asha', 'ravi'])],
    [in_words(['a']), in_words(['ab', 'ba', 'ab', 'abab']), in_words(['x'] * 30)],
    lambda: in_words([rword(1, random.choice([2, 8])) for _ in range(random.randint(1, 2000))]),
    large=lambda: in_words([rword(1, 4, 'abcdefgh') for _ in range(40000)]))


def longest_run(a):
    S, best = set(a), 0
    for x in S:
        if x - 1 not in S:
            n = 1
            while x + n in S:
                n += 1
            best = max(best, n)
    return best


def sol_longest_run(s):
    v = ints(s)
    return str(longest_run(v[1:1 + v[0]]))


add('hash-c-longest-run', 'Longest consecutive run', T, 'sets-maps', 1300, ['hashing', 'sets'],
    '<p>Find the length of the longest run of consecutive integers x, x + 1, …, x + L − 1 that all appear in the array (in any order, duplicates allowed).</p><p>Sorting gives O(n log n); a set gives O(n).</p>',
    arr_spec('−10<sup>9</sup>', '10<sup>9</sup>'), '<p>One integer: the longest run length.</p>', sol_longest_run,
    [arr_input([100, 4, 200, 1, 3, 2]), arr_input([0, 3, 7, 2, 5, 8, 4, 6, 0, 1])],
    [arr_input([5]), arr_input([2, 2, 2]), arr_input([-1, 0, 1]), arr_input([10**9, -10**9]), arr_input(list(range(5000, 0, -1)))],
    lambda: arr_input(rand_arr(random.randint(1, SIZE), -random.choice([30, 2000]), random.choice([30, 2000]))),
    large=lambda: arr_input(random.sample(range(-100000, 100000), 20000)),
    viz='hash-consecutive')


def happy(x):
    seen = set()
    while x != 1 and x not in seen:
        seen.add(x)
        x = sum(int(d) ** 2 for d in str(x))
    return x == 1


def sol_happy(s):
    v = ints(s)
    return '\n'.join('HAPPY' if happy(x) else 'SAD' for x in v[1:1 + v[0]])


add('hash-c-happy', 'Happy numbers', T, 'sets-maps', 900, ['hashing', 'sets', 'math'],
    '<p>Start from a positive integer and repeatedly replace it by the sum of the squares of its digits. If you reach 1, the number is <b>happy</b>; otherwise the values repeat in a loop forever.</p><p>For example 19 → 1² + 9² = 82 → 68 → 100 → 1, so 19 is happy. Use a set to notice when a value repeats.</p>',
    '<p>The first line contains q (1 ≤ q ≤ 10<sup>4</sup>). The second line contains q integers 1 ≤ x ≤ 10<sup>9</sup>.</p>',
    '<p>q lines: HAPPY or SAD.</p>', sol_happy,
    [arr_input([19, 2, 7])],
    [arr_input([1]), arr_input([4]), arr_input([10**9, 999999999])],
    lambda: arr_input(rand_arr(random.randint(1, 1000), 1, 10**9)))


# ─────────────────────────── Frequency ───────────────────────────

def sol_most_frequent(s):
    v = ints(s)
    c = Counter(v[1:1 + v[0]])
    return str(min(c, key=lambda x: (-c[x], x)))


add('hash-c-most-frequent', 'Most frequent value', T, 'frequency', 900, ['hashing', 'counting'],
    '<p>Print the value that appears most often. If several values tie, print the smallest of them.</p>',
    arr_spec('−10<sup>9</sup>', '10<sup>9</sup>'), '<p>One integer.</p>', sol_most_frequent,
    [arr_input([4, 1, 4, 2, 1, 4]), arr_input([4, 1, 4, 2, 1, 1, 4])],
    [arr_input([9]), arr_input([3, 2, 1]), arr_input([-5, -5, 5, 5]), arr_input([10**9, -10**9])],
    lambda: arr_input(rand_arr(random.randint(1, SIZE), -random.choice([10, 10**9]), random.choice([10, 10**9]))),
    large=lambda: arr_input(rand_arr(20000, -3000, 3000)))


def sol_first_unique(s):
    w = s.strip()
    c = Counter(w)
    for i, ch in enumerate(w):
        if c[ch] == 1:
            return str(i)
    return '-1'


add('hash-c-first-unique', 'First unique letter', T, 'frequency', 900, ['hashing', 'counting', 'strings'],
    '<p>Print the index (0-based) of the first letter of the string that appears exactly once, or <code>-1</code> if there is none.</p>',
    '<p>One line: a string of 1 to 2·10<sup>5</sup> lowercase letters.</p>', '<p>One integer.</p>', sol_first_unique,
    ['loveleetcode\n', 'aabb\n'],
    ['z\n', 'abcabcd\n', 'dabcabc\n', 'zz\n'],
    lambda: rword(1, SIZE, random.choice(['abc', 'abcdefghijklmnopqrstuvwxyz'])) + '\n',
    large=lambda: ''.join(random.choice('abcdefghijklmnopqrstuvwxy') for _ in range(150000)) + 'z\n',
    viz='hash-freq', viz_input={'s': 'loveleetcode'})


def sol_anagram(s):
    a, b = lines(s)[0].strip(), lines(s)[1].strip()
    return 'YES' if Counter(a) == Counter(b) else 'NO'


add('hash-c-anagram', 'Valid anagram', T, 'frequency', 800, ['hashing', 'counting', 'strings'],
    '<p>Two words are anagrams if one is a rearrangement of the letters of the other. Print <code>YES</code> or <code>NO</code>.</p>',
    '<p>Two lines, each a string of 1 to 10<sup>5</sup> lowercase letters.</p>', '<p>YES or NO.</p>', sol_anagram,
    ['listen\nsilent\n', 'rat\ncar\n'],
    ['a\na\n', 'a\nb\n', 'ab\naab\n', 'aabbcc\nabcabc\n', 'aab\nabb\n'],
    lambda: (lambda w: w + '\n' + (''.join(random.sample(w, len(w))) if random.random() < 0.5 else ''.join(random.sample(w, len(w)))[:-1] + random.choice('abc')) + '\n')(rword(1, SIZE, 'abc')),
    viz='hash-anagram', viz_input={'s': 'listen', 't': 'silent'})


def sol_ransom(s):
    note, mag = lines(s)[0].strip(), lines(s)[1].strip()
    return 'YES' if not (Counter(note) - Counter(mag)) else 'NO'


add('hash-c-ransom', 'Letters from a magazine', T, 'frequency', 900, ['hashing', 'counting', 'strings'],
    '<p>You want to write the note by cutting letters out of the magazine. Each letter of the magazine can be used once. Print <code>YES</code> if it is possible, otherwise <code>NO</code>.</p>',
    '<p>The first line is the note, the second the magazine: each 1 to 10<sup>5</sup> lowercase letters.</p>', '<p>YES or NO.</p>', sol_ransom,
    ['aab\nbaa\n', 'aa\nab\n'],
    ['a\nb\n', 'z\nzzz\n', 'abc\ncba\n', 'abcd\nabc\n'],
    lambda: rword(1, 200, 'abcde') + '\n' + rword(1, SIZE, 'abcde') + '\n')


def sol_top_k(s):
    v = ints(s)
    n, k = v[0], v[1]
    c = Counter(v[2:2 + n])
    return fmt(sorted(c, key=lambda x: (-c[x], x))[:k])


def gen_topk():
    a = rand_arr(random.randint(1, SIZE), -random.choice([20, 1000]), random.choice([20, 1000]))
    return in_nk(a, random.randint(1, len(set(a))))


add('hash-c-top-k', 'Top k frequent values', T, 'frequency', 1200, ['hashing', 'counting', 'sorting'],
    '<p>Print the k values that appear most often, from most to least frequent. Values with equal frequency are ordered from smaller to larger.</p>',
    '<p>The first line contains n and k (1 ≤ n ≤ 2·10<sup>5</sup>, 1 ≤ k ≤ number of distinct values). The second line contains n integers (|a<sub>i</sub>| ≤ 10<sup>9</sup>).</p>',
    '<p>k integers separated by spaces.</p>', sol_top_k,
    [in_nk([1, 1, 1, 2, 2, 3], 2), in_nk([5, 7, 5, 7, 9], 3)],
    [in_nk([4], 1), in_nk([3, 2, 1], 3), in_nk([-1, -1, 2, 2, 0], 2)],
    gen_topk, large=lambda: in_nk(rand_arr(20000, -5000, 5000), 2000))


def sol_freq_sort(s):
    w = s.strip()
    c = Counter(w)
    return ''.join(ch * c[ch] for ch in sorted(c, key=lambda x: (-c[x], x)))


add('hash-c-freq-sort', 'Sort letters by frequency', T, 'frequency', 1200, ['hashing', 'counting', 'sorting'],
    '<p>Rearrange the string so that letters that appear more often come first, each letter written out as many times as it appears. Letters with equal counts are ordered alphabetically.</p><p>"tree" becomes "eert".</p>',
    '<p>One line: 1 to 2·10<sup>5</sup> lowercase letters.</p>', '<p>The rearranged string.</p>', sol_freq_sort,
    ['tree\n', 'cccaaa\n'],
    ['a\n', 'abc\n', 'zzzyyyx\n'],
    lambda: rword(1, SIZE, random.choice(['abc', 'abcdefghijklmnopqrstuvwxyz'])) + '\n')


def sol_maj3(s):
    v = ints(s)
    n = v[0]
    c = Counter(v[1:1 + n])
    r = sorted(x for x in c if c[x] * 3 > n)
    return fmt(r) if r else '-1'


add('hash-c-majority-third', 'Values above n/3', T, 'frequency', 1100, ['hashing', 'counting'],
    '<p>Print, in increasing order, every value that appears <b>more than</b> n/3 times. If there is none, print <code>-1</code>.</p>',
    arr_spec('−10<sup>9</sup>', '10<sup>9</sup>'), '<p>The values in increasing order, or -1.</p>', sol_maj3,
    [arr_input([3, 2, 3]), arr_input([1, 2, 3, 1, 2, 3])],
    [arr_input([7]), arr_input([1, 2]), arr_input([2, 2, 1, 1, 1, 2, 2]), arr_input([5, 5, 6, 6, 7, 7])],
    lambda: arr_input(rand_arr(random.randint(1, SIZE), 1, random.choice([2, 3, 4, 100]))))


def sol_brick(s):
    v = ints(s)
    r = v[0]
    p = 1
    edges = Counter()
    for _ in range(r):
        c = v[p]
        ws = v[p + 1:p + 1 + c]
        p += 1 + c
        x = 0
        for w in ws[:-1]:
            x += w
            edges[x] += 1
    return str(r - (max(edges.values()) if edges else 0))


def gen_wall(r, width, maxw):
    rows = []
    for _ in range(r):
        left, row = width, []
        while left:
            w = random.randint(1, min(left, maxw))
            row.append(w)
            left -= w
        rows.append(row)
    return f"{r}\n" + '\n'.join(f"{len(row)} {fmt(row)}" for row in rows) + '\n'


add('hash-c-brick-wall', 'Fewest bricks crossed', T, 'frequency', 1400, ['hashing', 'counting'],
    '<p>A wall has r rows of bricks; every row has the same total width. Draw one vertical line from top to bottom. It crosses a brick unless it passes exactly along that brick\'s edge. The line may not be drawn along the two outer sides of the wall.</p><p>Print the smallest number of bricks the line can cross.</p>',
    '<p>The first line contains r (1 ≤ r ≤ 10<sup>4</sup>). Each of the next r lines starts with c, the number of bricks in the row, followed by their c widths (each at least 1). The total number of bricks is at most 2·10<sup>5</sup>, and each row\'s width is at most 2<sup>31</sup> − 1.</p>',
    '<p>One integer.</p>', sol_brick,
    ['6\n4 1 2 2 1\n3 3 1 2\n3 1 3 2\n2 2 4\n3 3 1 2\n4 1 3 1 1\n', '3\n1 1\n1 1\n1 1\n'],
    ['1\n2 5 5\n', '2\n1 1000000000\n2 999999999 1\n', '2\n3 1 1 1\n1 3\n'],
    lambda: gen_wall(random.randint(1, 60), random.randint(1, 60), random.randint(1, 10)),
    large=lambda: gen_wall(1500, 2 * 10**9, 4 * 10**8))


def brute_max_eq_freq(a):
    best = 0
    for L in range(1, len(a) + 1):
        pre = a[:L]
        for j in range(L):
            c = Counter(pre[:j] + pre[j + 1:])
            if len(set(c.values())) <= 1:
                best = L
                break
    return best


def max_eq_freq(a):
    """Longest prefix from which removing one element leaves equal counts."""
    cnt, ff = Counter(), Counter()
    best = maxf = 0
    for i, x in enumerate(a):
        ff[cnt[x]] -= 1
        cnt[x] += 1
        ff[cnt[x]] += 1
        maxf = max(maxf, cnt[x])
        L = i + 1
        if (maxf == 1                                       # every value once: drop any one
                or ff[maxf] * maxf + 1 == L                 # all at maxf except one single copy
                or ff[maxf] == 1 and ff[maxf - 1] * (maxf - 1) + maxf == L):  # one value one above the rest
            best = L
    return best


for _ in range(400):
    _a = rand_arr(random.randint(1, 9), 1, random.randint(1, 4))
    assert max_eq_freq(_a) == brute_max_eq_freq(_a), (_a, max_eq_freq(_a), brute_max_eq_freq(_a))


def sol_meq(s):
    v = ints(s)
    return str(max_eq_freq(v[1:1 + v[0]]))


add('hash-c-equal-frequency', 'Longest prefix with equal frequencies', T, 'frequency', 2000, ['hashing', 'counting'],
    '<p>Find the length of the longest prefix of the array from which you can remove <b>exactly one</b> element so that every value that remains in the prefix appears the same number of times. (If nothing remains, that also counts as equal.)</p><p>For 2 2 1 1 5 3 3 5 the answer is 7: in 2 2 1 1 5 3 3, removing the 5 leaves 2, 1 and 3 twice each.</p>',
    arr_spec('1', '10<sup>9</sup>'), '<p>One integer: the length of the longest such prefix.</p>', sol_meq,
    [arr_input([2, 2, 1, 1, 5, 3, 3, 5]), arr_input([1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 5])],
    [arr_input([1]), arr_input([1, 1]), arr_input([1, 2]), arr_input([1, 1, 2, 2]), arr_input([10, 2, 8, 9, 3, 8, 1, 5, 2, 3, 7, 6])],
    lambda: arr_input(rand_arr(random.randint(1, SIZE), 1, random.choice([2, 3, 5, 50]))),
    large=lambda: arr_input(rand_arr(20000, 1, 30)))

# ─────────────────────────── Two-sum family ───────────────────────────


def sol_two_sum(s):
    v = ints(s)
    n, t = v[0], v[1]
    a = v[2:2 + n]
    pos = {}
    for j, x in enumerate(a):
        if t - x in pos:
            return f"{pos[t - x]} {j}"
        pos.setdefault(x, j)
    return '-1'


def gen_two_sum():
    a = rand_arr(random.randint(2, SIZE), -random.choice([50, 10**9]), random.choice([50, 10**9]))
    t = a[random.randrange(len(a))] + a[random.randrange(len(a))] if random.random() < 0.8 else random.randint(-2 * 10**9, 2 * 10**9)
    return in_nk(a, t)


add('hash-c-two-sum', 'Two sum', T, 'two-sum', 1000, ['hashing', 'two-sum'],
    '<p>Find indices i &lt; j with a<sub>i</sub> + a<sub>j</sub> = t. If there are several, choose the pair with the smallest j, and among those the smallest i. Print <code>i j</code> (0-based), or <code>-1</code> if no pair exists.</p>',
    '<p>The first line contains n and t (2 ≤ n ≤ 2·10<sup>5</sup>, |t| ≤ 2·10<sup>9</sup>). The second line contains n integers (|a<sub>i</sub>| ≤ 10<sup>9</sup>).</p>',
    '<p>Two integers i and j, or -1.</p>', sol_two_sum,
    [in_nk([8, 3, 11, 6, 2, 9, 4, 12, 5], 21), in_nk([2, 7, 11, 15], 9), in_nk([1, 2], 5)],
    [in_nk([5, 5], 10), in_nk([5, 1, 5], 10), in_nk([3, 3, 3], 6), in_nk([10**9, 10**9], 2 * 10**9), in_nk([-10**9, -10**9], -2 * 10**9)],
    gen_two_sum, large=lambda: in_nk(rand_arr(20000, 0, 10**9), 2 * 10**9 + 1 - 1),
    viz='hash-two-sum')


def sol_count_pairs(s):
    v = ints(s)
    n, k = v[0], v[1]
    seen, pairs = {}, 0
    for x in v[2:2 + n]:
        pairs += seen.get(k - x, 0)
        seen[x] = seen.get(x, 0) + 1
    return str(pairs)


add('hash-c-count-pairs-sum', 'Count pairs with sum k', T, 'two-sum', 1100, ['hashing', 'two-sum', 'counting'],
    '<p>Count the pairs of indices i &lt; j with a<sub>i</sub> + a<sub>j</sub> = k. The answer can exceed 2<sup>31</sup>.</p>',
    '<p>The first line contains n and k (1 ≤ n ≤ 2·10<sup>5</sup>, |k| ≤ 2·10<sup>9</sup>). The second line contains n integers (|a<sub>i</sub>| ≤ 10<sup>9</sup>).</p>',
    '<p>One integer.</p>', sol_count_pairs,
    [in_nk([1, 5, 3, 3, 5, 1, 3], 6), in_nk([1, 1, 1, 1], 2)],
    [in_nk([3], 6), in_nk([3, 3], 6), in_nk([-1, 1, 0, 0], 0), in_nk([5] * 2000, 10)],
    lambda: (lambda a: in_nk(a, random.choice(a) + random.choice(a)))(rand_arr(random.randint(1, SIZE), -random.choice([5, 10**9]), random.choice([5, 10**9]))),
    large=lambda: in_nk([random.choice([2, 4]) for _ in range(20000)], 6),
    viz='hash-pair-count')


def sol_good_pairs(s):
    v = ints(s)
    c = Counter(v[1:1 + v[0]])
    return str(sum(x * (x - 1) // 2 for x in c.values()))


add('hash-c-equal-pairs', 'Pairs of equal values', T, 'two-sum', 900, ['hashing', 'counting'],
    '<p>Count the pairs of indices i &lt; j with a<sub>i</sub> = a<sub>j</sub>. The answer can exceed 2<sup>31</sup>.</p>',
    arr_spec('−10<sup>9</sup>', '10<sup>9</sup>'), '<p>One integer.</p>', sol_good_pairs,
    [arr_input([1, 2, 3, 1, 1, 3]), arr_input([1, 2, 3])],
    [arr_input([4]), arr_input([7] * 1000)],
    lambda: arr_input(rand_arr(random.randint(1, SIZE), 0, random.choice([3, 100, 10**9]))),
    large=lambda: arr_input([1] * 100000),
    viz='hash-pair-count', viz_input={'arr': '3 1 3 3 1 2', 'k': '6'})


def sol_diff_k(s):
    v = ints(s)
    n, k = v[0], v[1]
    c = Counter(v[2:2 + n])
    if k == 0:
        return str(sum(1 for x in c if c[x] >= 2))
    return str(sum(1 for x in c if x + k in c))


add('hash-c-pairs-diff-k', 'Distinct pairs with difference k', T, 'two-sum', 1200, ['hashing', 'two-sum'],
    '<p>Count the <b>distinct value pairs</b> (x, y) with x ≤ y, y − x = k, where both x and y occur in the array (at different indices). Each pair of values is counted once, however many times it occurs.</p><p>For 3 1 4 1 5 and k = 2 the pairs are (1, 3) and (3, 5): the answer is 2. For k = 0, count the values that occur at least twice.</p>',
    '<p>The first line contains n and k (1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ k ≤ 10<sup>9</sup>). The second line contains n integers (|a<sub>i</sub>| ≤ 10<sup>9</sup>).</p>',
    '<p>One integer.</p>', sol_diff_k,
    [in_nk([3, 1, 4, 1, 5], 2), in_nk([1, 3, 1, 5, 4], 0)],
    [in_nk([1], 0), in_nk([1, 1], 0), in_nk([1, 2, 3, 4, 5], 1), in_nk([-10**9, 10**9], 10**9)],
    lambda: in_nk(rand_arr(random.randint(1, SIZE), -random.choice([20, 10**9]), random.choice([20, 10**9])), random.randint(0, random.choice([3, 30]))))


def sol_xor_pairs(s):
    v = ints(s)
    n, x = v[0], v[1]
    seen, pairs = {}, 0
    for a in v[2:2 + n]:
        pairs += seen.get(a ^ x, 0)
        seen[a] = seen.get(a, 0) + 1
    return str(pairs)


add('hash-c-xor-pairs', 'Pairs with XOR x', T, 'two-sum', 1200, ['hashing', 'two-sum', 'bits'],
    '<p>Count the pairs i &lt; j with a<sub>i</sub> XOR a<sub>j</sub> = x.</p><p>Since a XOR b = x exactly when b = a XOR x, each value has exactly one partner value.</p>',
    '<p>The first line contains n and x (1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ x &lt; 2<sup>30</sup>). The second line contains n integers 0 ≤ a<sub>i</sub> &lt; 2<sup>30</sup>.</p>',
    '<p>One integer.</p>', sol_xor_pairs,
    [in_nk([0, 1, 2, 3], 3), in_nk([5, 5, 5], 0)],
    [in_nk([7], 7), in_nk([1, 2], 3), in_nk([2**30 - 1, 0], 2**30 - 1)],
    lambda: (lambda a: in_nk(a, random.choice(a) ^ random.choice(a)))(rand_arr(random.randint(1, SIZE), 0, random.choice([15, 2**30 - 1]))),
    large=lambda: in_nk(rand_arr(20000, 0, 63), 21))


def sol_div_pairs(s):
    v = ints(s)
    n, k = v[0], v[1]
    seen, pairs = {}, 0
    for a in v[2:2 + n]:
        r = a % k
        pairs += seen.get((k - r) % k, 0)
        seen[r] = seen.get(r, 0) + 1
    return str(pairs)


add('hash-c-divisible-pairs', 'Pairs with sum divisible by k', T, 'two-sum', 1300, ['hashing', 'two-sum', 'math'],
    '<p>Count the pairs i &lt; j such that a<sub>i</sub> + a<sub>j</sub> is divisible by k.</p><p>Work with remainders: a value with remainder r needs a partner with remainder (k − r) mod k.</p>',
    '<p>The first line contains n and k (1 ≤ n ≤ 2·10<sup>5</sup>, 1 ≤ k ≤ 10<sup>9</sup>). The second line contains n integers 0 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>.</p>',
    '<p>One integer.</p>', sol_div_pairs,
    [in_nk([2, 3, 7, 8, 5, 10], 5), in_nk([1, 2, 3, 4, 5, 6], 3)],
    [in_nk([4], 2), in_nk([0, 0, 0], 1), in_nk([10**9, 10**9], 10**9), in_nk([1, 1, 1], 2)],
    lambda: in_nk(rand_arr(random.randint(1, SIZE), 0, 10**9), random.choice([1, 2, 7, 60, 10**9])),
    large=lambda: in_nk(rand_arr(20000, 0, 10**9), 100))


def sol_four(s):
    v = ints(s)
    n = v[0]
    A, B, C, D = (v[1 + i * n:1 + (i + 1) * n] for i in range(4))
    ab = Counter(x + y for x in A for y in B)
    return str(sum(ab.get(-(x + y), 0) for x in C for y in D))


def in_four(arrs):
    n = len(arrs[0])
    return f"{n}\n" + '\n'.join(fmt(a) for a in arrs) + '\n'


add('hash-c-four-sum-count', 'Four arrays sum to zero', T, 'two-sum', 1500, ['hashing', 'meet in the middle'],
    '<p>Given four arrays A, B, C, D of length n, count the tuples (i, j, k, l) with A<sub>i</sub> + B<sub>j</sub> + C<sub>k</sub> + D<sub>l</sub> = 0.</p><p>Trying all n<sup>4</sup> tuples is far too slow for n = 500.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 500). Each of the next four lines contains n integers (|value| ≤ 10<sup>8</sup>): A, B, C, D.</p>',
    '<p>One integer: the number of tuples (it can exceed 2<sup>31</sup>).</p>', sol_four,
    [in_four([[1, 2], [-2, -1], [-1, 2], [0, 2]]), in_four([[0], [0], [0], [0]])],
    [in_four([[1], [1], [1], [1]]), in_four([[0] * 30] * 4), in_four([[10**8, -10**8]] * 4)],
    lambda: (lambda n, r: in_four([rand_arr(n, -r, r) for _ in range(4)]))(random.randint(1, 120), random.choice([3, 50, 10**8])),
    n_rand=5, large=lambda: in_four([rand_arr(500, -40, 40) for _ in range(4)]))


def sol_same_product(s):
    v = ints(s)
    a = v[1:1 + v[0]]
    c = Counter(a[i] * a[j] for i in range(len(a)) for j in range(i + 1, len(a)))
    return str(sum(8 * x * (x - 1) // 2 for x in c.values()))


add('hash-c-same-product', 'Tuples with the same product', T, 'two-sum', 1600, ['hashing', 'counting', 'combinatorics'],
    '<p>The array holds n <b>distinct</b> positive integers. Count the ordered tuples (a, b, c, d) of four different elements of the array with a · b = c · d.</p><p>For 2 3 4 6 the answer is 8: 2·6 = 3·4, and each such match gives 8 orderings.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 1000). The second line contains n distinct integers 1 ≤ a<sub>i</sub> ≤ 10<sup>4</sup>.</p>',
    '<p>One integer (it can exceed 2<sup>31</sup>).</p>', sol_same_product,
    [arr_input([2, 3, 4, 6]), arr_input([1, 2, 4, 5, 10])],
    [arr_input([7]), arr_input([1, 2, 3]), arr_input(list(range(1, 61)))],
    lambda: arr_input(random.sample(range(1, random.choice([100, 10**4]) + 1), random.randint(1, 80))),
    n_rand=6, large=lambda: arr_input(random.sample(range(1, 2001), 1000)))


# ─────────────────────────── Grouping ───────────────────────────

def sol_group_anagrams(s):
    ls = lines(s)
    n = int(ls[0])
    g = defaultdict(list)
    for w in ls[1].split()[:n]:
        g[''.join(sorted(w))].append(w)
    groups = sorted(sorted(x) for x in g.values())
    return f"{len(groups)}\n" + '\n'.join(' '.join(x) for x in groups)


def in_wordline(ws):
    return f"{len(ws)}\n{' '.join(ws)}\n"


def gen_anagram_words(n, bases):
    base = [rword(1, 6, 'abcdef') for _ in range(bases)]
    return in_wordline([''.join(random.sample(b, len(b))) for b in (random.choice(base) for _ in range(n))])


add('hash-c-group-anagrams', 'Group anagrams', T, 'grouping', 1200, ['hashing', 'strings', 'grouping'],
    '<p>Split the words into groups of anagrams (words with the same letters in a different order; equal words are in the same group).</p><p>Print the number of groups. Then print each group on its own line with its words sorted alphabetically (repeated words kept), the groups ordered by comparing these lines word by word as sequences.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 10<sup>4</sup>). The second line contains n words of 1 to 10 lowercase letters.</p>',
    '<p>The number of groups, then one line per group.</p>', sol_group_anagrams,
    [in_wordline(['eat', 'tea', 'tan', 'ate', 'nat', 'bat'])],
    [in_wordline(['a']), in_wordline(['ab', 'ba', 'ab']), in_wordline(['abc', 'def', 'ghi']), in_wordline(['b', 'a', 'ab', 'ba', 'a'])],
    lambda: gen_anagram_words(random.randint(1, 2000), random.randint(1, 50)),
    large=lambda: gen_anagram_words(10000, 800),
    viz='hash-group')


def shape(w):
    first = {}
    return tuple(first.setdefault(c, len(first)) for c in w)


def sol_isomorphic(s):
    a, b = lines(s)[0].strip(), lines(s)[1].strip()
    return 'YES' if len(a) == len(b) and shape(a) == shape(b) else 'NO'


def gen_iso():
    a = rword(1, SIZE, 'abcd')
    perm = dict(zip('abcd', random.sample('wxyz', 4)))
    b = ''.join(perm[c] for c in a)
    if random.random() < 0.5:
        i = random.randrange(len(b))
        b = b[:i] + random.choice('wxyz') + b[i + 1:]
    return a + '\n' + b + '\n'


add('hash-c-isomorphic', 'Same shape', T, 'grouping', 1000, ['hashing', 'strings'],
    '<p>Two strings of equal length have the same shape if the letters of the first can be replaced, one-to-one, to give the second: every copy of a letter is replaced by the same letter, and two different letters never become the same letter.</p><p>"paper" and "title" have the same shape; "foo" and "bar" do not. Print <code>YES</code> or <code>NO</code>.</p>',
    '<p>Two lines, each 1 to 2·10<sup>5</sup> lowercase letters (the lengths may differ).</p>', '<p>YES or NO.</p>', sol_isomorphic,
    ['paper\ntitle\n', 'foo\nbar\n', 'badc\nbaba\n'],
    ['a\nb\n', 'ab\naa\n', 'aa\nab\n', 'abc\nab\n'],
    gen_iso,
    viz='hash-isomorphic', viz_input={'s': 'badc', 't': 'baba'})


def sol_word_pattern(s):
    ls = lines(s)
    p = ls[0].strip()
    ws = ls[1].split()
    return 'YES' if len(p) == len(ws) and shape(p) == shape(ws) else 'NO'


def gen_wp():
    p = rword(1, 300, 'abc')
    vocab = dict(zip('abc', random.sample(['dog', 'cat', 'fish', 'cow', 'ant'], 3)))
    ws = [vocab[c] for c in p]
    if random.random() < 0.5:
        ws[random.randrange(len(ws))] = random.choice(['dog', 'cat', 'fish', 'cow', 'ant'])
    if random.random() < 0.1:
        ws.append('cat')
    return p + '\n' + ' '.join(ws) + '\n'


add('hash-c-word-pattern', 'Word pattern', T, 'grouping', 1100, ['hashing', 'strings'],
    '<p>The first line is a pattern of letters, the second a sentence of words. The sentence follows the pattern if there is a one-to-one match between pattern letters and words: the i-th word belongs to the i-th letter, each letter always has the same word, and different letters have different words.</p><p>Print <code>YES</code> or <code>NO</code>.</p>',
    '<p>The first line: a pattern of 1 to 10<sup>4</sup> lowercase letters. The second line: 1 to 10<sup>4</sup> words of lowercase letters separated by single spaces.</p>',
    '<p>YES or NO.</p>', sol_word_pattern,
    ['abba\ndog cat cat dog\n', 'abba\ndog cat cat fish\n', 'aaaa\ndog cat cat dog\n'],
    ['a\nx\n', 'ab\nx x\n', 'aa\nx y\n', 'ab\nx\n'],
    gen_wp)


def shift_key(w):
    return tuple((ord(w[i + 1]) - ord(w[i])) % 26 for i in range(len(w) - 1))


def sol_shifted(s):
    ls = lines(s)
    n = int(ls[0])
    g = defaultdict(list)
    for w in ls[1].split()[:n]:
        g[shift_key(w)].append(w)
    groups = sorted(sorted(x) for x in g.values())
    return f"{len(groups)}\n" + '\n'.join(' '.join(x) for x in groups)


def gen_shifted(n, bases):
    base = [rword(1, 5) for _ in range(bases)]
    out = []
    for _ in range(n):
        b, d = random.choice(base), random.randint(0, 25)
        out.append(''.join(chr((ord(c) - 97 + d) % 26 + 97) for c in b))
    return in_wordline(out)


add('hash-c-shifted', 'Group shifted strings', T, 'grouping', 1400, ['hashing', 'strings', 'grouping'],
    '<p>Shifting a word moves every letter forward by the same amount, with z wrapping round to a: "abc" → "bcd" → … → "xyz" → "yza". Two words belong to the same group if one can be shifted into the other.</p><p>Print the number of groups, then each group on its own line with its words sorted alphabetically (repeats kept), the groups ordered by comparing these lines word by word.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 10<sup>4</sup>). The second line contains n words of 1 to 10 lowercase letters.</p>',
    '<p>The number of groups, then one line per group.</p>', sol_shifted,
    [in_wordline(['abc', 'bcd', 'acef', 'xyz', 'az', 'ba', 'a', 'z'])],
    [in_wordline(['a']), in_wordline(['az', 'za']), in_wordline(['ab', 'ab', 'bc'])],
    lambda: gen_shifted(random.randint(1, 2000), random.randint(1, 60)),
    large=lambda: gen_shifted(10000, 500))


def sol_equal_rows(s):
    v = ints(s)
    n = v[0]
    g = [tuple(v[1 + r * n:1 + (r + 1) * n]) for r in range(n)]
    rows = Counter(g)
    return str(sum(rows.get(tuple(g[r][c] for r in range(n)), 0) for c in range(n)))


def in_grid(g):
    return f"{len(g)}\n" + '\n'.join(fmt(r) for r in g) + '\n'


def gen_grid(n, hi):
    g = [rand_arr(n, 1, hi) for _ in range(n)]
    for _ in range(random.randint(0, n)):          # copy some columns into rows
        r, c = random.randrange(n), random.randrange(n)
        g[r] = [g[i][c] for i in range(n)]
    return in_grid(g)


add('hash-c-equal-rows-cols', 'Equal row and column pairs', T, 'grouping', 1300, ['hashing', 'matrix', 'grouping'],
    '<p>Count the pairs (r, c) such that row r and column c of an n × n grid contain the same values in the same order (row read left to right, column read top to bottom).</p>',
    '<p>The first line contains n (1 ≤ n ≤ 300). Each of the next n lines contains n integers 1 ≤ g ≤ 10<sup>5</sup>.</p>',
    '<p>One integer.</p>', sol_equal_rows,
    [in_grid([[3, 2, 1], [1, 7, 6], [2, 7, 7]]), in_grid([[3, 1, 2, 2], [1, 4, 4, 5], [2, 4, 2, 2], [2, 4, 2, 2]])],
    [in_grid([[5]]), in_grid([[1, 1], [1, 1]]), in_grid([[1, 2], [3, 4]])],
    lambda: gen_grid(random.randint(1, 60), random.choice([2, 3, 100])),
    n_rand=6, large=lambda: gen_grid(300, 2))


def sol_boomerangs(s):
    v = ints(s)
    n = v[0]
    pts = [(v[1 + 2 * i], v[2 + 2 * i]) for i in range(n)]
    total = 0
    for x, y in pts:
        d = Counter((x - a) ** 2 + (y - b) ** 2 for a, b in pts)
        total += sum(c * (c - 1) for c in d.values())
    return str(total)


def in_points(pts):
    return f"{len(pts)}\n" + '\n'.join(f"{x} {y}" for x, y in pts) + '\n'


def distinct_points(n, r):
    r = max(r, int(n ** 0.5) + 2)
    s = set()
    while len(s) < n:
        s.add((random.randint(-r, r), random.randint(-r, r)))
    return list(s)


add('hash-c-boomerangs', 'Boomerangs', T, 'grouping', 1500, ['hashing', 'geometry', 'counting'],
    '<p>Given n distinct points, count the ordered triples (i, j, k) of distinct points such that the distance from i to j equals the distance from i to k.</p><p>For each point i, group the other points by their squared distance from i: a group of c points gives c · (c − 1) ordered pairs (j, k).</p>',
    '<p>The first line contains n (1 ≤ n ≤ 500). Each of the next n lines contains a point x y (|x|, |y| ≤ 10<sup>4</sup>). All points are distinct.</p>',
    '<p>One integer.</p>', sol_boomerangs,
    [in_points([(0, 0), (1, 0), (2, 0)]), in_points([(1, 1), (2, 2), (3, 3)])],
    [in_points([(5, 5)]), in_points([(0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)]), in_points([(10**4, 10**4), (-10**4, -10**4), (10**4, -10**4)])],
    lambda: in_points(distinct_points(random.randint(1, 120), random.choice([3, 10, 10**4]))),
    n_rand=6, large=lambda: in_points(distinct_points(500, 20)))


def max_points(pts):
    n = len(pts)
    if n <= 2:
        return n
    best = 0
    for i in range(n):
        c = Counter()
        for j in range(n):
            if i == j:
                continue
            dx, dy = pts[j][0] - pts[i][0], pts[j][1] - pts[i][1]
            g = math.gcd(dx, dy)
            dx, dy = dx // g, dy // g
            if dx < 0 or (dx == 0 and dy < 0):
                dx, dy = -dx, -dy
            c[(dx, dy)] += 1
        best = max(best, 1 + max(c.values()))
    return best


def sol_max_points(s):
    v = ints(s)
    n = v[0]
    return str(max_points([(v[1 + 2 * i], v[2 + 2 * i]) for i in range(n)]))


def line_points(n, r):
    r = max(r, int(n ** 0.5) + 2)
    s = set()
    a, b = random.randint(-3, 3), random.randint(1, 3)
    for _ in range(n // 2):
        t = random.randint(-r // 4, r // 4)
        s.add((b * t, a * t))
    while len(s) < n:
        s.add((random.randint(-r, r), random.randint(-r, r)))
    return list(s)


add('hash-c-max-points', 'Most points on one line', T, 'grouping', 1800, ['hashing', 'geometry', 'math'],
    '<p>Given n distinct points with integer coordinates, find the largest number of them that lie on one straight line.</p><p>Fix a point and group the others by the direction towards them. Do not use floating-point slopes: reduce (dx, dy) by their gcd and fix the sign, so equal directions get equal keys.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 300). Each of the next n lines contains a point x y (|x|, |y| ≤ 10<sup>4</sup>). All points are distinct.</p>',
    '<p>One integer.</p>', sol_max_points,
    [in_points([(1, 1), (2, 2), (3, 3)]), in_points([(1, 1), (3, 2), (5, 3), (4, 1), (2, 3), (1, 4)])],
    [in_points([(0, 0)]), in_points([(0, 0), (5, 7)]), in_points([(0, 0), (0, 1), (0, 2), (1, 0)]), in_points([(0, 0), (10**4, 10**4 - 1), (-10**4, -(10**4 - 1))])],
    lambda: in_points(line_points(random.randint(1, 150), random.choice([5, 100, 10**4]))),
    n_rand=6, large=lambda: in_points(line_points(300, 10**4)))


# ─────────────────────────── Pitfalls ───────────────────────────

def sol_count_queries(s):
    v = ints(s)
    n = v[0]
    c = Counter(v[1:1 + n])
    q = v[1 + n]
    return '\n'.join(str(c.get(x, 0)) for x in v[2 + n:2 + n + q])


def in_queries(a, qs):
    return f"{len(a)}\n{fmt(a)}\n{len(qs)}\n{fmt(qs)}\n"


def anti_hash():
    # keys that share one bucket in common identity-hash tables (multiples of bucket-count primes)
    a = [107897 * i for i in range(1, 10001)] + [126271 * i for i in range(1, 3001)]
    random.shuffle(a)
    return in_queries(a, [107897 * random.randint(1, 20000) for _ in range(3000)])


add('hash-c-count-queries', 'Counting under attack', T, 'pitfalls', 1300, ['hashing', 'anti-hash'],
    '<p>Given n values, answer q questions "how many times does x appear?".</p><p>One hidden test is built like the anti-hash tests used in programming contests: every value is a multiple of the same large prime, so a hash table whose bucket count is that prime puts them all in one bucket. A plain <code>unordered_map</code> with the default integer hash may time out on such tests in other judges; use a seeded hash (or a sorted array with binary search) to be safe.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 10<sup>5</sup>), the second n integers 0 ≤ a<sub>i</sub> ≤ 10<sup>18</sup>. The third line contains q (1 ≤ q ≤ 10<sup>5</sup>), the fourth q integers x (0 ≤ x ≤ 10<sup>18</sup>).</p>',
    '<p>q lines: the count of each x.</p>', sol_count_queries,
    [in_queries([5, 1, 5, 9, 5], [5, 2, 9])],
    [in_queries([0], [0, 1]), in_queries([10**18] * 3, [10**18])],
    lambda: (lambda a: in_queries(a, [random.choice(a) if random.random() < 0.7 else random.randint(0, 10**18) for _ in range(random.randint(1, SIZE))]))(rand_arr(random.randint(1, SIZE), 0, random.choice([50, 10**18]))),
    n_rand=6, large=anti_hash,
    viz='hash-attack')


def sol_point_pairs(s):
    v = ints(s)
    n = v[0]
    c = Counter((v[1 + 2 * i], v[2 + 2 * i]) for i in range(n))
    return str(sum(x * (x - 1) // 2 for x in c.values()))


add('hash-c-same-points', 'Pairs of identical points', T, 'pitfalls', 1100, ['hashing', 'pitfalls'],
    '<p>Count the pairs of indices i &lt; j such that point i and point j are exactly the same point (same x and same y).</p><p>Build the key carefully: gluing the digits of x and y together, or packing them as x · 10<sup>9</sup> + y, makes different points collide when values can be negative or large.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 2·10<sup>5</sup>). Each of the next n lines contains x y (|x|, |y| ≤ 10<sup>9</sup>).</p>',
    '<p>One integer (it can exceed 2<sup>31</sup>).</p>', sol_point_pairs,
    [in_points([(1, 23), (12, 3), (1, 23), (12, 3), (12, 3)]), in_points([(0, -1), (-1, 0)])],
    [in_points([(5, 5)]), in_points([(10**9, -10**9)] * 4), in_points([(1, -1), (0, 999999999), (1, -1)])],
    lambda: in_points([(random.randint(-r, r), random.randint(-r, r)) for r in [random.choice([2, 10**9])] for _ in range(random.randint(1, SIZE))]),
    large=lambda: in_points([(random.randint(-3, 3) * 10**8, random.randint(-3, 3)) for _ in range(15000)]))
