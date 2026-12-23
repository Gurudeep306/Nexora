"""Dynamic programming III — judged problems (docs/dsa/PLAN.md, chapter 6.5)."""
import random
from collections import deque
from functools import lru_cache
from itertools import combinations, permutations, product
from lib import add, fmt, ints

T = 'dp-3'
MOD = 10 ** 9 + 7
chk = random.Random(20261224)  # self-checks only; never touches the test generator

MOD_NOTE = '<p>The answer can be huge, so print it modulo 10<sup>9</sup> + 7.</p>'


def matrix_input(m):
    return f'{len(m)}\n' + ''.join(fmt(r) + '\n' for r in m)


def read_matrix(s):
    v = ints(s)
    n = v[0]
    return n, [v[1 + i * n:1 + (i + 1) * n] for i in range(n)]


def sym_matrix(n, lo, hi, rng=random):
    d = [[0] * n for _ in range(n)]
    for i in range(n):
        for j in range(i + 1, n):
            d[i][j] = d[j][i] = rng.randint(lo, hi)
    return d


def any_matrix(n, lo, hi, rng=random):
    return [[rng.randint(lo, hi) for _ in range(n)] for _ in range(n)]


def popcount(x):
    return bin(x).count('1')


# ═════════════════════════════ Lesson 1: bitmask DP ═════════════════════════════


def sol_tsp(s):
    n, d = read_matrix(s)
    if n == 1:
        return '0'
    INF = float('inf')
    FULL = 1 << n
    best = [[INF] * n for _ in range(FULL)]
    best[1][0] = 0
    for S in range(1, FULL, 2):
        row = best[S]
        for j in range(n):
            bj = row[j]
            if bj == INF:
                continue
            dj = d[j]
            for k in range(1, n):
                if not S >> k & 1:
                    T2 = S | 1 << k
                    c = bj + dj[k]
                    if c < best[T2][k]:
                        best[T2][k] = c
    return str(min(best[FULL - 1][j] + d[j][0] for j in range(1, n)))


def brute_tsp(n, d):
    if n == 1:
        return 0
    return min(sum(d[a][b] for a, b in zip((0,) + p, p + (0,))) for p in permutations(range(1, n)))


for _ in range(150):
    _n = chk.randint(1, 7)
    _d = any_matrix(_n, 0, 20, chk)
    for _i in range(_n):
        _d[_i][_i] = 0
    assert sol_tsp(matrix_input(_d)) == str(brute_tsp(_n, _d)), _d


def rand_dist(n, sym=True, hi=1000):
    d = sym_matrix(n, 1, hi) if sym else any_matrix(n, 1, hi)
    for i in range(n):
        d[i][i] = 0
    return matrix_input(d)


add('dp3-c-tsp', 'Shortest round trip', T, 'bitmask-dp', 1800, ['dp', 'bitmasks', 'graphs'],
    '<p>There are n cities, numbered 0 to n − 1. Going from city i to city j costs d[i][j] (not always the same as d[j][i]). Start at city 0, visit every other city exactly once, and come back to city 0. Print the smallest total cost.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 14). Each of the next n lines holds n integers: row i is d[i][0], …, d[i][n − 1] (0 ≤ d[i][j] ≤ 10<sup>6</sup>, d[i][i] = 0).</p>',
    '<p>One integer: the cost of the cheapest round trip. For n = 1 it is 0.</p>', sol_tsp,
    samples=[matrix_input([[0, 10, 15, 20], [10, 0, 35, 25], [15, 35, 0, 30], [20, 25, 30, 0]]), matrix_input([[0, 1], [5, 0]])],
    edge=[matrix_input([[0]]), matrix_input([[0, 3, 1], [1, 0, 3], [3, 1, 0]]), matrix_input([[0] * 5 for _ in range(5)])],
    rand=lambda: rand_dist(random.randint(3, 10), random.random() < 0.5), n_rand=7,
    large=lambda: rand_dist(14, False, 10 ** 6), viz='dp3-tsp')


def sol_assign(s):
    n, c = read_matrix(s)
    FULL = 1 << n
    INF = float('inf')
    best = [INF] * FULL
    best[0] = 0
    for S in range(1, FULL):
        p = popcount(S) - 1
        cp = c[p]
        b = INF
        x = S
        while x:
            low = x & -x
            j = low.bit_length() - 1
            v = best[S ^ low] + cp[j]
            if v < b:
                b = v
            x ^= low
        best[S] = b
    return str(best[FULL - 1])


for _ in range(150):
    _n = chk.randint(1, 6)
    _c = any_matrix(_n, 0, 30, chk)
    assert sol_assign(matrix_input(_c)) == str(min(sum(_c[i][p[i]] for i in range(_n)) for p in permutations(range(_n))))

add('dp3-c-assign', 'One job each', T, 'bitmask-dp', 1500, ['dp', 'bitmasks'],
    '<p>n people and n jobs. Person i doing job j costs c[i][j]. Every person gets exactly one job and every job goes to exactly one person. Print the smallest total cost.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 15). Each of the next n lines holds n integers: row i is c[i][0], …, c[i][n − 1] (0 ≤ c[i][j] ≤ 10<sup>6</sup>).</p>',
    '<p>One integer: the cheapest total cost.</p>', sol_assign,
    samples=[matrix_input([[9, 2, 7], [6, 4, 3], [5, 8, 1]]), matrix_input([[1, 4], [2, 3]])],
    edge=[matrix_input([[7]]), matrix_input([[5, 5], [5, 5]]), matrix_input([[0, 9, 9], [9, 0, 9], [9, 9, 0]])],
    rand=lambda: matrix_input(any_matrix(random.randint(2, 10), 0, 100)), n_rand=7,
    large=lambda: matrix_input(any_matrix(15, 0, 10 ** 6)), viz='dp3-assign')


def sol_pairs(s):
    n, c = read_matrix(s)
    FULL = 1 << n
    INF = float('inf')
    best = [INF] * FULL
    best[0] = 0
    for S in range(1, FULL):
        if popcount(S) & 1:
            continue
        low = S & -S
        i = low.bit_length() - 1
        rest = S ^ low
        ci = c[i]
        b = INF
        x = rest
        while x:
            lj = x & -x
            v = best[rest ^ lj] + ci[lj.bit_length() - 1]
            if v < b:
                b = v
            x ^= lj
        best[S] = b
    return str(best[FULL - 1])


def brute_pairs(n, c):
    @lru_cache(None)
    def go(S):
        if S == 0:
            return 0
        i = (S & -S).bit_length() - 1
        return min(go(S ^ (1 << i) ^ (1 << j)) + c[i][j] for j in range(i + 1, n) if S >> j & 1)
    return go((1 << n) - 1)


for _ in range(150):
    _n = chk.choice([2, 4, 6])
    _c = sym_matrix(_n, 0, 30, chk)
    # brute force over all perfect matchings, listed directly
    def _all(people):
        if not people:
            yield 0
            return
        a = people[0]
        for k in range(1, len(people)):
            b = people[k]
            for r in _all(people[1:k] + people[k + 1:]):
                yield r + _c[a][b]
    assert sol_pairs(matrix_input(_c)) == str(min(_all(list(range(_n))))) == str(brute_pairs(_n, _c))

add('dp3-c-pairs', 'Study partners', T, 'bitmask-dp', 1700, ['dp', 'bitmasks'],
    '<p>n students (n is even) must be split into n / 2 pairs. Pairing students i and j costs c[i][j] (and c[i][j] = c[j][i]). Print the smallest total cost of a pairing.</p>',
    '<p>The first line holds n (2 ≤ n ≤ 18, n even). Each of the next n lines holds n integers: row i is c[i][0], …, c[i][n − 1] (0 ≤ c[i][j] ≤ 10<sup>6</sup>, c[i][i] = 0, c[i][j] = c[j][i]).</p>',
    '<p>One integer: the cheapest total cost.</p>', sol_pairs,
    samples=[matrix_input([[0, 3, 8, 4], [3, 0, 2, 7], [8, 2, 0, 5], [4, 7, 5, 0]]), matrix_input([[0, 6], [6, 0]])],
    edge=[matrix_input([[0, 0], [0, 0]]), matrix_input(sym_matrix(6, 5, 5, random.Random(1)))],
    rand=lambda: matrix_input(sym_matrix(random.choice([4, 6, 8, 10, 12]), 0, 100)), n_rand=7,
    large=lambda: matrix_input(sym_matrix(18, 0, 10 ** 6)), viz='dp3-pairs')


def sol_hamilton(s):
    v = ints(s)
    n, m = v[0], v[1]
    into = [0] * n  # into[k] = mask of cities with a flight to k (multi-flights counted)
    cnt = [[0] * n for _ in range(n)]
    for e in range(m):
        a, b = v[2 + 2 * e] - 1, v[3 + 2 * e] - 1
        cnt[a][b] += 1
    if n == 1:
        return '1'
    FULL = 1 << n
    ways = [[0] * n for _ in range(FULL)]
    ways[1][0] = 1
    last = n - 1
    for S in range(1, FULL, 2):
        if S >> last & 1 and S != FULL - 1:
            continue  # the last city must be the very last one visited
        row = ways[S]
        for j in range(n):
            w = row[j]
            if not w:
                continue
            cj = cnt[j]
            for k in range(1, n):
                if cj[k] and not S >> k & 1:
                    T2 = S | 1 << k
                    ways[T2][k] = (ways[T2][k] + w * cj[k]) % MOD
    return str(ways[FULL - 1][last])


def brute_hamilton(n, edges):
    if n == 1:
        return 1
    c = [[0] * n for _ in range(n)]
    for a, b in edges:
        c[a][b] += 1
    tot = 0
    for p in permutations(range(1, n - 1)):
        path = (0,) + p + (n - 1,)
        w = 1
        for a, b in zip(path, path[1:]):
            w *= c[a][b]
        tot += w
    return tot % MOD


def flights_input(n, edges):
    return f'{n} {len(edges)}\n' + ''.join(f'{a + 1} {b + 1}\n' for a, b in edges)


for _ in range(150):
    _n = chk.randint(1, 6)
    _e = [(chk.randrange(_n), chk.randrange(_n)) for _ in range(chk.randint(0, 14))]
    _e = [(a, b) for a, b in _e if a != b]
    assert sol_hamilton(flights_input(_n, _e)) == str(brute_hamilton(_n, _e)), (_n, _e)


def rand_flights(n, m):
    e = [(random.randrange(n), random.randrange(n)) for _ in range(m)]
    return flights_input(n, [(a, b) for a, b in e if a != b])


add('dp3-c-hamilton', 'Visit every city once', T, 'bitmask-dp', 1900, ['dp', 'bitmasks', 'graphs', 'combinatorics'],
    '<p>There are n cities and m one-way flights; there may be several flights between the same two cities. Count the routes that start in city 1, end in city n, and visit every city exactly once. Two routes differ if they use a different flight at some step.</p>' + MOD_NOTE,
    '<p>The first line holds n and m (1 ≤ n ≤ 14, 0 ≤ m ≤ 500). Each of the next m lines holds a and b (1 ≤ a, b ≤ n, a ≠ b): a flight from a to b.</p>',
    '<p>One integer: the number of routes modulo 10<sup>9</sup> + 7. For n = 1 the route that stays in city 1 counts, so print 1.</p>', sol_hamilton,
    samples=['4 6\n1 2\n1 3\n2 3\n3 2\n2 4\n3 4\n', '3 2\n1 3\n3 2\n'],
    edge=['1 0\n', '2 3\n1 2\n1 2\n2 1\n', '3 0\n', '5 4\n1 2\n2 3\n3 4\n4 5\n'],
    rand=lambda: rand_flights(random.randint(4, 10), random.randint(10, 60)), n_rand=7,
    large=lambda: flights_input(14, [(a, b) for a in range(14) for b in range(14) if a != b] + [(random.randrange(13), 13) for _ in range(318)]))


def sol_lift(s):
    v = ints(s)
    n, X = v[0], v[1]
    w = v[2:2 + n]
    FULL = 1 << n
    # best[S] = (rides, weight in the last ride), smallest first
    best = [(n + 1, 0)] * FULL
    best[0] = (1, 0)
    for S in range(1, FULL):
        b = (n + 1, 0)
        x = S
        while x:
            low = x & -x
            i = low.bit_length() - 1
            r, load = best[S ^ low]
            cand = (r, load + w[i]) if load + w[i] <= X else (r + 1, w[i])
            if cand < b:
                b = cand
            x ^= low
        best[S] = b
    return str(best[FULL - 1][0])


def brute_lift(n, X, w):
    best = n
    for p in permutations(range(n)):
        rides, load = 1, 0
        for i in p:
            if load + w[i] <= X:
                load += w[i]
            else:
                rides, load = rides + 1, w[i]
        best = min(best, rides)
    return best


for _ in range(200):
    _n = chk.randint(1, 6)
    _X = chk.randint(5, 20)
    _w = [chk.randint(1, _X) for _ in range(_n)]
    assert sol_lift(f'{_n} {_X}\n{fmt(_w)}\n') == str(brute_lift(_n, _X, _w)), (_n, _X, _w)


def rand_lift(n, X):
    return f'{n} {X}\n{fmt([random.randint(1, X) for _ in range(n)])}\n'


add('dp3-c-lift', 'Fewest lift trips', T, 'bitmask-dp', 2000, ['dp', 'bitmasks'],
    '<p>n people with weights w<sub>1</sub>, …, w<sub>n</sub> want to go up in a lift that carries at most X kilograms at a time. Every person rides exactly once. What is the smallest number of trips?</p>',
    '<p>The first line holds n and X (1 ≤ n ≤ 16, 1 ≤ X ≤ 10<sup>9</sup>). The second line holds the n weights (1 ≤ w<sub>i</sub> ≤ X).</p>',
    '<p>One integer: the fewest trips.</p>', sol_lift,
    samples=['4 10\n4 8 6 1\n', '3 9\n3 3 3\n'],
    edge=['1 5\n5\n', '3 5\n5 5 5\n', '5 100\n1 1 1 1 1\n', '6 10\n6 6 6 4 4 4\n'],
    rand=lambda: rand_lift(random.randint(5, 12), random.randint(10, 100)), n_rand=7,
    large=lambda: rand_lift(16, 10 ** 9))


def sol_tiling(s):
    n, m = ints(s)
    # dp over cells in column-major order. The profile holds n bits; bit r is about the cell in row r
    # that is next to be visited in that row: 1 means it is already covered.
    cur = [0] * (1 << n)
    cur[0] = 1
    for c in range(m):
        for r in range(n):
            nxt = [0] * (1 << n)
            bit = 1 << r
            for prof in range(1 << n):
                w = cur[prof]
                if not w:
                    continue
                if prof & bit:
                    nxt[prof ^ bit] = (nxt[prof ^ bit] + w) % MOD   # already covered
                    continue
                nxt[prof | bit] = (nxt[prof | bit] + w) % MOD       # horizontal: covers (r, c + 1)
                if r + 1 < n and not prof & (bit << 1):
                    nxt[prof | (bit << 1)] = (nxt[prof | (bit << 1)] + w) % MOD   # vertical: covers (r + 1, c)
            cur = nxt
    return str(cur[0] % MOD)


def brute_tiling(n, m):
    grid = [[False] * m for _ in range(n)]

    def go(k):
        if k == n * m:
            return 1
        r, c = k % n, k // n
        if grid[r][c]:
            return go(k + 1)
        t = 0
        if c + 1 < m and not grid[r][c + 1]:
            grid[r][c] = grid[r][c + 1] = True
            t += go(k + 1)
            grid[r][c] = grid[r][c + 1] = False
        if r + 1 < n and not grid[r + 1][c]:
            grid[r][c] = grid[r + 1][c] = True
            t += go(k + 1)
            grid[r][c] = grid[r + 1][c] = False
        return t
    return go(0) % MOD


for _n in range(1, 5):
    for _m in range(1, 7):
        assert sol_tiling(f'{_n} {_m}\n') == str(brute_tiling(_n, _m)), (_n, _m)
assert sol_tiling('8 8\n') == '12988816'

add('dp3-c-tiling', 'Domino tilings', T, 'bitmask-dp', 2100, ['dp', 'bitmasks'],
    '<p>In how many ways can an n × m board be covered by 1 × 2 dominoes, each lying flat or standing, with no overlaps and no gaps?</p>' + MOD_NOTE,
    '<p>One line with n and m (1 ≤ n ≤ 8, 1 ≤ m ≤ 200).</p>',
    '<p>One integer: the number of tilings modulo 10<sup>9</sup> + 7.</p>', sol_tiling,
    samples=['2 3\n', '4 7\n'],
    edge=['1 1\n', '1 2\n', '3 3\n', '8 8\n', '1 200\n'],
    rand=lambda: f'{random.randint(2, 6)} {random.randint(2, 60)}\n', n_rand=6,
    large=lambda: '8 200\n')


# ═════════════════════════════ Lesson 2: subsets of subsets ═════════════════════════════


def sol_submasks(s):
    mask = int(s.split()[0])
    out = []
    sub = mask
    while True:
        out.append(sub)
        if sub == 0:
            break
        sub = (sub - 1) & mask
    return f'{len(out)}\n{fmt(out)}'


for _ in range(100):
    _m = chk.randrange(1 << 10)
    _want = sorted((x for x in range(_m + 1) if x & _m == x), reverse=True)
    assert sol_submasks(f'{_m}\n') == f'{len(_want)}\n{fmt(_want)}'

add('dp3-c-submasks', 'All subsets of a mask', T, 'subset-dp', 1100, ['bitmasks'],
    '<p>A set is given as a number: bit i is 1 when item i is in it. Print every subset of the set (including the set itself and the empty set) as numbers, from largest to smallest.</p>',
    '<p>One integer mask (0 ≤ mask &lt; 2<sup>20</sup>) with at most 14 one-bits.</p>',
    '<p>The first line holds the number of subsets k. The second line holds the k subsets in decreasing order.</p>', sol_submasks,
    samples=['11\n', '0\n'],
    edge=['1\n', '8\n', f'{(1 << 10) - 1}\n', f'{0b10101010101010101010}\n'],
    rand=lambda: f'{random.randrange(1 << 12)}\n', n_rand=5,
    large=lambda: f'{(1 << 20) - 1 - (1 << 1) - (1 << 4) - (1 << 8) - (1 << 12) - (1 << 15) - (1 << 18)}\n', viz='dp3-submasks')


def sol_fewest_groups(s):
    v = ints(s)
    n, m = v[0], v[1]
    adj = [0] * n
    for e in range(m):
        a, b = v[2 + 2 * e] - 1, v[3 + 2 * e] - 1
        adj[a] |= 1 << b
        adj[b] |= 1 << a
    FULL = 1 << n
    ok = [False] * FULL   # ok[S]: everyone in S knows everyone else in S
    ok[0] = True
    for S in range(1, FULL):
        low = S & -S
        i = low.bit_length() - 1
        rest = S ^ low
        ok[S] = ok[rest] and (adj[i] & rest) == rest
    INF = n + 1
    best = [INF] * FULL
    best[0] = 0
    for S in range(1, FULL):
        low = S & -S
        rest = S ^ low
        b = INF
        sub = rest
        while True:          # the group of the lowest person: low plus a subset of the rest
            g = sub | low
            if ok[g]:
                v2 = best[S ^ g] + 1
                if v2 < b:
                    b = v2
            if sub == 0:
                break
            sub = (sub - 1) & rest
        best[S] = b
    return str(best[FULL - 1])


def brute_groups(n, edges):
    know = [[False] * n for _ in range(n)]
    for a, b in edges:
        know[a][b] = know[b][a] = True
    best = n
    for col in product(range(n), repeat=n):
        if max(col) + 1 >= best:
            continue
        if all(know[a][b] for a in range(n) for b in range(a + 1, n) if col[a] == col[b]):
            best = max(col) + 1
    return best


def friends_input(n, edges):
    return f'{n} {len(edges)}\n' + ''.join(f'{a + 1} {b + 1}\n' for a, b in edges)


for _ in range(80):
    _n = chk.randint(1, 5)
    _all = [(a, b) for a in range(_n) for b in range(a + 1, _n)]
    _e = [p for p in _all if chk.random() < 0.6]
    assert sol_fewest_groups(friends_input(_n, _e)) == str(brute_groups(_n, _e)), (_n, _e)


def rand_friends(n, p):
    return friends_input(n, [(a, b) for a in range(n) for b in range(a + 1, n) if random.random() < p])


add('dp3-c-groups', 'Groups of friends', T, 'subset-dp', 2000, ['dp', 'bitmasks'],
    '<p>n students must be split into groups so that everyone in a group is a friend of everyone else in that group. A group of one is always fine. What is the smallest number of groups?</p>',
    '<p>The first line holds n and m (1 ≤ n ≤ 13, 0 ≤ m ≤ n(n − 1)/2). Each of the next m lines holds a and b (a ≠ b): students a and b are friends. No pair is listed twice.</p>',
    '<p>One integer: the fewest groups.</p>', sol_fewest_groups,
    samples=['4 4\n1 2\n2 3\n1 3\n3 4\n', '3 0\n'],
    edge=['1 0\n', '4 6\n1 2\n1 3\n1 4\n2 3\n2 4\n3 4\n', '5 4\n1 2\n2 3\n3 4\n4 5\n'],
    rand=lambda: rand_friends(random.randint(5, 11), random.choice([0.3, 0.5, 0.8])), n_rand=7,
    large=lambda: rand_friends(13, 0.7))


def sol_count_inside(s):
    v = ints(s)
    n = v[0]
    a = v[1:1 + n]
    B = 16
    F = [0] * (1 << B)
    for x in a:
        F[x] += 1
    for b in range(B):
        bit = 1 << b
        for S in range(1 << B):
            if S & bit:
                F[S] += F[S ^ bit]
    return fmt(F[x] for x in a)


for _ in range(100):
    _a = [chk.randrange(1 << 5) for _ in range(chk.randint(1, 12))]
    assert sol_count_inside(f'{len(_a)}\n{fmt(_a)}\n') == fmt(sum(1 for y in _a if y & x == y) for x in _a)


def rand_vals(n, B=16):
    return f'{n}\n{fmt(random.randrange(1 << B) for _ in range(n))}\n'


add('dp3-c-inside', 'Numbers inside numbers', T, 'subset-dp', 1900, ['dp', 'bitmasks'],
    '<p>For a list of numbers, say y fits inside x when every one-bit of y is also a one-bit of x (that is, x AND y = y). For each number x of the list, count how many numbers of the list (x itself included) fit inside x.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 10<sup>5</sup>). The second line holds n integers a<sub>i</sub> (0 ≤ a<sub>i</sub> &lt; 2<sup>16</sup>).</p>',
    '<p>n integers: the answer for each a<sub>i</sub>, in order.</p>', sol_count_inside,
    samples=['5\n1 3 2 7 0\n', '3\n5 5 5\n'],
    edge=['1\n0\n', '1\n65535\n', '4\n65535 0 32768 1\n'],
    rand=lambda: rand_vals(random.randint(10, 500), random.choice([4, 8, 16])), n_rand=6,
    large=lambda: rand_vals(60000), viz='dp3-sos')


def sol_compatible(s):
    # W[S] = the largest list value that fits inside S (−1 if none); answer for x is W[complement of x]
    v = ints(s)
    n = v[0]
    a = v[1:1 + n]
    B = 16
    FULL = (1 << B) - 1
    W = [-1] * (1 << B)
    for x in a:
        W[x] = x
    for b in range(B):
        bit = 1 << b
        for S in range(1 << B):
            if S & bit:
                y = W[S ^ bit]
                if y > W[S]:
                    W[S] = y
    return fmt(W[FULL ^ x] for x in a)


for _ in range(200):
    _a = [chk.randrange(1 << 4) for _ in range(chk.randint(1, 8))]
    assert sol_compatible(f'{len(_a)}\n{fmt(_a)}\n') == fmt(max((y for y in _a if x & y == 0), default=-1) for x in _a)

add('dp3-c-compatible', 'No bit in common', T, 'subset-dp', 2100, ['dp', 'bitmasks'],
    '<p>For each number x of the list, find the largest number y of the list with x AND y = 0 (no one-bit in common). y may be x itself only when x = 0. Print −1 if there is none.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 10<sup>5</sup>). The second line holds n integers a<sub>i</sub> (0 ≤ a<sub>i</sub> &lt; 2<sup>16</sup>).</p>',
    '<p>n integers: the answer for each a<sub>i</sub>, in order.</p>', sol_compatible,
    samples=['4\n90 36 6 1\n', '3\n7 7 7\n'],
    edge=['1\n0\n', '1\n5\n', '2\n65535 0\n', '3\n1 2 4\n'],
    rand=lambda: rand_vals(random.randint(10, 500), random.choice([4, 8, 16])), n_rand=6,
    large=lambda: rand_vals(60000), viz='dp3-sos')


# ═════════════════════════════ Lesson 3: digit DP ═════════════════════════════


def free_sum_table(L, S):
    W = [[0] * (S + 1) for _ in range(L + 1)]
    W[0][0] = 1
    for k in range(1, L + 1):
        for s in range(S + 1):
            W[k][s] = sum(W[k - 1][s - d] for d in range(10) if d <= s)
    return W


SUM_W = free_sum_table(19, 171)


def count_sum_upto(N, S):
    """Numbers in [0, N] with digit sum S (N ≥ 0)."""
    if N < 0:
        return 0
    D = list(map(int, str(N)))
    L = len(D)
    tot, used = 0, 0
    for i, dig in enumerate(D):
        tail = L - 1 - i
        for d in range(dig):
            need = S - used - d
            if 0 <= need <= 9 * tail:
                tot += SUM_W[tail][need]
        used += dig
        if used > S:
            break
    if used == S:
        tot += 1
    return tot


def sol_digit_sum(s):
    v = ints(s)
    q = v[0]
    out = []
    for i in range(q):
        a, b, S = v[1 + 3 * i:4 + 3 * i]
        out.append(count_sum_upto(b, S) - count_sum_upto(a - 1, S))
    return '\n'.join(map(str, out))


def dsum(x):
    return sum(map(int, str(x)))


for _ in range(300):
    _a = chk.randint(1, 3000)
    _b = chk.randint(_a, 3000)
    _S = chk.randint(1, 30)
    assert sol_digit_sum(f'1\n{_a} {_b} {_S}\n') == str(sum(1 for x in range(_a, _b + 1) if dsum(x) == _S))


def rand_sum_queries(q, hi):
    lines = []
    for _ in range(q):
        a = random.randint(1, hi)
        b = random.randint(a, hi)
        lines.append(f'{a} {b} {random.randint(1, min(162, 9 * len(str(b))))}')
    return f'{q}\n' + '\n'.join(lines) + '\n'


add('dp3-c-digit-sum', 'Numbers with a digit sum', T, 'digit-dp', 1700, ['dp', 'digit dp'],
    '<p>Answer q questions. Each gives A, B and S: how many integers x with A ≤ x ≤ B have digit sum exactly S?</p>',
    '<p>The first line holds q (1 ≤ q ≤ 1000). Each of the next q lines holds A, B and S (1 ≤ A ≤ B ≤ 10<sup>18</sup>, 1 ≤ S ≤ 162).</p>',
    '<p>q lines: the answer to each question.</p>', sol_digit_sum,
    samples=['2\n1 253 7\n10 99 9\n', '1\n1 1000000000000000000 1\n'],
    edge=['1\n1 1 1\n', '1\n1 9 10\n', '1\n999999999999999999 1000000000000000000 162\n', '1\n1 1000000000000000000 162\n'],
    rand=lambda: rand_sum_queries(random.randint(5, 50), random.choice([10 ** 4, 10 ** 9, 10 ** 18])), n_rand=6,
    large=lambda: rand_sum_queries(1000, 10 ** 18), viz='dp3-digit-walk')


def count_norep_upto(N):
    """Numbers in [0, N] with no two equal neighbouring digits (0 counts)."""
    if N < 0:
        return 0
    D = list(map(int, str(N)))
    L = len(D)
    tot = 1  # the number 0
    for ln in range(1, L):
        tot += 9 ** ln
    ok = True
    for i in range(L):
        tail = L - 1 - i
        for d in range(1 if i == 0 else 0, D[i]):
            if i == 0 or d != D[i - 1]:
                tot += 9 ** tail
        if i > 0 and D[i] == D[i - 1]:
            ok = False
            break
    if ok and N > 0:
        tot += 1
    return tot


def norep(x):
    t = str(x)
    return all(a != b for a, b in zip(t, t[1:]))


_acc = 0
for _N in range(0, 3000):
    _acc += norep(_N)
    assert count_norep_upto(_N) == _acc, _N


def sol_norepeat(s):
    v = ints(s)
    q = v[0]
    return '\n'.join(str(count_norep_upto(v[2 + 2 * i]) - count_norep_upto(v[1 + 2 * i] - 1)) for i in range(q))


def rand_ab_queries(q, hi, lo=0):
    lines = []
    for _ in range(q):
        a = random.randint(lo, hi)
        b = random.randint(a, hi)
        lines.append(f'{a} {b}')
    return f'{q}\n' + '\n'.join(lines) + '\n'


add('dp3-c-norepeat', 'No twin digits', T, 'digit-dp', 1800, ['dp', 'digit dp'],
    '<p>A number has twin digits if two neighbouring digits are equal, like 1223. Answer q questions: how many integers x with A ≤ x ≤ B have no twin digits?</p>',
    '<p>The first line holds q (1 ≤ q ≤ 1000). Each of the next q lines holds A and B (0 ≤ A ≤ B ≤ 10<sup>18</sup>).</p>',
    '<p>q lines: the answer to each question.</p>', sol_norepeat,
    samples=['2\n1 1213\n123 321\n', '1\n0 0\n'],
    edge=['1\n0 9\n', '1\n11 11\n', '1\n10 12\n', '1\n0 1000000000000000000\n', '1\n999999999999999999 1000000000000000000\n'],
    rand=lambda: rand_ab_queries(random.randint(5, 50), random.choice([10 ** 4, 10 ** 9, 10 ** 18])), n_rand=6,
    large=lambda: rand_ab_queries(1000, 10 ** 18), viz='dp3-digit-norepeat')


def count_summod_upto(N, k):
    """Numbers in [0, N] whose digit sum is divisible by k."""
    if N < 0:
        return 0
    D = list(map(int, str(N)))
    L = len(D)
    # free[t][r] = strings of t free digits with digit sum ≡ r (mod k)
    free = [[0] * k for _ in range(L + 1)]
    free[0][0] = 1
    for t in range(1, L + 1):
        prev, cur = free[t - 1], free[t]
        for r in range(k):
            if prev[r]:
                for d in range(10):
                    cur[(r + d) % k] += prev[r]
    tot, used = 0, 0
    for i, dig in enumerate(D):
        tail = L - 1 - i
        for d in range(dig):
            tot += free[tail][(-(used + d)) % k]
        used += dig
    if used % k == 0:
        tot += 1
    return tot


def sol_summod(s):
    v = ints(s)
    q = v[0]
    out = []
    for i in range(q):
        a, b, k = v[1 + 3 * i:4 + 3 * i]
        out.append(count_summod_upto(b, k) - count_summod_upto(a - 1, k))
    return '\n'.join(map(str, out))


for _ in range(300):
    _a = chk.randint(1, 2000)
    _b = chk.randint(_a, 2000)
    _k = chk.randint(1, 30)
    assert sol_summod(f'1\n{_a} {_b} {_k}\n') == str(sum(1 for x in range(_a, _b + 1) if dsum(x) % _k == 0))


def rand_mod_queries(q, hi, kmax):
    lines = []
    for _ in range(q):
        a = random.randint(1, hi)
        b = random.randint(a, hi)
        lines.append(f'{a} {b} {random.randint(1, kmax)}')
    return f'{q}\n' + '\n'.join(lines) + '\n'


add('dp3-c-summod', 'Digit sum divisible by k', T, 'digit-dp', 1600, ['dp', 'digit dp'],
    '<p>Answer q questions. Each gives A, B and k: how many integers x with A ≤ x ≤ B have a digit sum divisible by k?</p>',
    '<p>The first line holds q (1 ≤ q ≤ 100). Each of the next q lines holds A, B and k (1 ≤ A ≤ B ≤ 10<sup>18</sup>, 1 ≤ k ≤ 100).</p>',
    '<p>q lines: the answer to each question.</p>', sol_summod,
    samples=['2\n1 100 10\n1 20 3\n', '1\n5 5 5\n'],
    edge=['1\n1 1 1\n', '1\n1 1000000000000000000 1\n', '1\n1 1000000000000000000 100\n', '1\n9 9 10\n'],
    rand=lambda: rand_mod_queries(random.randint(5, 30), random.choice([10 ** 5, 10 ** 18]), 100), n_rand=6,
    large=lambda: rand_mod_queries(100, 10 ** 18, 100), viz='dp3-digit-walk')


def count_digit_upto(N, d):
    """How many times digit d is written in 1, 2, …, N (no leading zeros)."""
    if N <= 0:
        return 0
    tot = 0
    p = 1
    while p <= N:
        high, cur, low = N // (p * 10), (N // p) % 10, N % p
        if d == 0:
            if high == 0:
                break
            high -= 1  # a 0 here needs a non-zero digit somewhere above
            tot += high * p + (p if cur > 0 else low + 1)
        else:
            tot += high * p + (p if cur > d else (low + 1 if cur == d else 0))
        p *= 10
    return tot


for _d in range(10):
    _acc = 0
    for _N in range(1, 3000):
        _acc += str(_N).count(str(_d))
        assert count_digit_upto(_N, _d) == _acc, (_N, _d)


def sol_count_digit(s):
    v = ints(s)
    q = v[0]
    out = []
    for i in range(q):
        N, d = v[1 + 2 * i], v[2 + 2 * i]
        out.append(count_digit_upto(N, d))
    return '\n'.join(map(str, out))


def rand_digit_queries(q, hi):
    return f'{q}\n' + ''.join(f'{random.randint(1, hi)} {random.randint(0, 9)}\n' for _ in range(q))


add('dp3-c-count-digit', 'How many times a digit is written', T, 'digit-dp', 1600, ['math', 'digit dp'],
    '<p>Someone writes all the numbers 1, 2, 3, …, N in a row. Answer q questions: how many times is the digit d written?</p>',
    '<p>The first line holds q (1 ≤ q ≤ 1000). Each of the next q lines holds N and d (1 ≤ N ≤ 10<sup>18</sup>, 0 ≤ d ≤ 9).</p>',
    '<p>q lines: the answer to each question.</p>', sol_count_digit,
    samples=['3\n13 1\n100 0\n99 9\n', '1\n1 0\n'],
    edge=['1\n9 9\n', '1\n10 0\n', '1\n1000000000000000000 0\n', '1\n1000000000000000000 1\n', '1\n999999999999999999 9\n'],
    rand=lambda: rand_digit_queries(random.randint(5, 50), random.choice([10 ** 4, 10 ** 18])), n_rand=6,
    large=lambda: rand_digit_queries(1000, 10 ** 18))


def sol_nonzero(s):
    t = s.split()
    N, K = t[0], int(t[1])
    # ways[k] for the tight path: walk N; free tails of length t with exactly k non-zero digits = C(t, k) · 9^k
    from math import comb
    L = len(N)
    tot, used = 0, 0
    for i, ch in enumerate(N):
        dig = int(ch)
        tail = L - 1 - i
        for d in range(dig):
            k = K - used - (1 if d else 0)
            if 0 <= k <= tail:
                tot += comb(tail, k) * 9 ** k
        used += 1 if dig else 0
        if used > K:
            break
    if used == K:
        tot += 1
    return str(tot)


for _ in range(300):
    _N = chk.randint(1, 5000)
    _K = chk.randint(1, 3)
    assert sol_nonzero(f'{_N}\n{_K}\n') == str(sum(1 for x in range(1, _N + 1) if sum(c != '0' for c in str(x)) == _K)), (_N, _K)


def rand_big(L):
    return str(random.randint(1, 9)) + ''.join(random.choice('0123456789') for _ in range(L - 1))


add('dp3-c-nonzero', 'Exactly K non-zero digits', T, 'digit-dp', 1700, ['dp', 'digit dp', 'combinatorics'],
    '<p>How many integers from 1 to N have exactly K digits that are not 0? N can have up to 100 digits, so read it as text.</p>',
    '<p>The first line holds N (1 ≤ N &lt; 10<sup>100</sup>, no leading zeros). The second line holds K (1 ≤ K ≤ 3).</p>',
    '<p>One integer: the count (it fits in a 64-bit integer).</p>', sol_nonzero,
    samples=['100\n1\n', '25\n2\n'],
    edge=['1\n1\n', '9\n2\n', '1000\n3\n', '9' * 99 + '\n3\n'],
    rand=lambda: f'{rand_big(random.randint(2, 30))}\n{random.randint(1, 3)}\n', n_rand=6,
    large=lambda: f'{rand_big(99)}\n3\n')


# ═════════════════════════════ Lessons 4 and 5: trees and rerooting ═════════════════════════════


def tree_shape(n, shape, rng=random):
    """Parent of each node 1 … n − 1 (0-based, unlabelled shape; node 0 is the root)."""
    par = [-1] * n
    for i in range(1, n):
        if shape == 'path':
            par[i] = i - 1
        elif shape == 'star':
            par[i] = 0
        elif shape == 'deep':
            par[i] = max(0, i - rng.randint(1, 3))
        elif shape == 'broom':
            par[i] = i - 1 if i < n // 2 else rng.randint(0, i - 1)
        else:
            par[i] = rng.randint(0, i - 1)
    return par


def tree_labelled(n, shape, rng=random):
    """Edges of a tree on labels 1 … n, node 1 is the root, labels shuffled."""
    par = tree_shape(n, shape, rng)
    lab = list(range(2, n + 1))
    rng.shuffle(lab)
    lab = [1] + lab
    p = [0] * (n + 1)
    for i in range(1, n):
        p[lab[i]] = lab[par[i]]
    return p  # p[v] for v = 2 … n


def parents_line(p, n):
    return fmt(p[2:n + 1])


def read_parents(v, n, at):
    """Children lists (0-based) from p_2 … p_n starting at v[at]; root 0. Returns (kids, par, order)."""
    kids = [[] for _ in range(n)]
    par = [-1] * n
    for i in range(2, n + 1):
        q = v[at + i - 2] - 1
        par[i - 1] = q
        kids[q].append(i - 1)
    order = [0]
    for u in order:
        order.extend(kids[u])
    return kids, par, order


def tree_case(n, shape, vals=None):
    p = tree_labelled(n, shape)
    s = f'{n}\n{parents_line(p, n)}\n'
    if vals is not None:
        s += fmt(vals) + '\n'
    return s


PARENTS_IN = 'The second line holds n − 1 integers p<sub>2</sub>, …, p<sub>n</sub>: p<sub>i</sub> is the parent of node i in a tree rooted at node 1 (1 ≤ p<sub>i</sub> ≤ n). The input is always a tree.'


def all_adj(n, par):
    adj = [[] for _ in range(n)]
    for v in range(1, n):
        adj[v].append(par[v])
        adj[par[v]].append(v)
    return adj


def sol_party(s):
    v = ints(s)
    n = v[0]
    kids, par, order = read_parents(v, n, 1)
    val = v[n:2 * n] if n > 1 else v[1:2]
    take = [0] * n
    skip = [0] * n
    for u in reversed(order):
        take[u] += val[u]
        if u:
            take[par[u]] += skip[u]
            skip[par[u]] += max(take[u], skip[u])
    return str(max(take[0], skip[0]))


def brute_party(n, par, val):
    best = 0
    for m in range(1 << n):
        if all(not (m >> u & 1 and m >> par[u] & 1) for u in range(1, n)):
            best = max(best, sum(val[u] for u in range(n) if m >> u & 1))
    return best


for _ in range(200):
    _n = chk.randint(1, 9)
    _par = tree_shape(_n, chk.choice(['random', 'path', 'star']), chk)
    _val = [chk.randint(0, 20) for _ in range(_n)]
    _s = f'{_n}\n{fmt(u + 1 for u in _par[1:])}\n{fmt(_val)}\n'
    assert sol_party(_s) == str(brute_party(_n, _par, _val)), _s

TREE_N = 'The first line holds n (1 ≤ n ≤ 2·10<sup>5</sup>).'

add('dp3-c-party', 'The office party', T, 'tree-dp', 1500, ['dp', 'trees'],
    '<p>A company has n employees; employee 1 is the boss of everyone and every other employee i has a direct boss p<sub>i</sub>. Employee i adds f<sub>i</sub> fun to the party, but nobody comes together with their direct boss. Choose the guests to make the total fun as large as possible.</p>',
    f'<p>{TREE_N} {PARENTS_IN} The third line holds f<sub>1</sub>, …, f<sub>n</sub> (0 ≤ f<sub>i</sub> ≤ 10<sup>9</sup>). (For n = 1 the second line is empty.)</p>',
    '<p>One integer: the largest total fun.</p>', sol_party,
    samples=['7\n1 1 2 2 3 3\n3 2 1 10 1 5 4\n', '3\n1 2\n5 1 5\n'],
    edge=['1\n\n7\n', '2\n1\n4 9\n', tree_case(6, 'star', [10, 1, 1, 1, 1, 1]), tree_case(8, 'path', [1] * 8)],
    rand=lambda: (lambda n: tree_case(n, random.choice(['random', 'deep', 'broom']), [random.randint(0, 100) for _ in range(n)]))(random.randint(10, 500)), n_rand=6,
    large=lambda: tree_case(40000, 'deep', [random.randint(0, 10 ** 9) for _ in range(40000)]), viz='dp3-tree-mis')


def sol_diameter(s):
    v = ints(s)
    n = v[0]
    kids, par, order = read_parents(v, n, 1)
    h = [0] * n
    best = 0
    top2 = [[0, 0] for _ in range(n)]
    for u in reversed(order):
        a, b = top2[u]
        best = max(best, a + b)
        h[u] = a
        if u:
            t = top2[par[u]]
            x = a + 1
            if x > t[0]:
                t[1], t[0] = t[0], x
            elif x > t[1]:
                t[1] = x
    return str(best)


def bfs_far(adj, src):
    dist = [-1] * len(adj)
    dist[src] = 0
    q = [src]
    for u in q:
        for w in adj[u]:
            if dist[w] < 0:
                dist[w] = dist[u] + 1
                q.append(w)
    return dist


for _ in range(200):
    _n = chk.randint(1, 12)
    _par = tree_shape(_n, chk.choice(['random', 'path', 'star', 'broom']), chk)
    _adj = all_adj(_n, _par)
    _s = f'{_n}\n{fmt(u + 1 for u in _par[1:])}\n'
    assert sol_diameter(_s) == str(max(max(bfs_far(_adj, x)) for x in range(_n))), _s

add('dp3-c-diameter', 'Longest path in a tree', T, 'tree-dp', 1300, ['dp', 'trees'],
    '<p>Print the number of edges on the longest path between two nodes of the tree.</p>',
    f'<p>{TREE_N} {PARENTS_IN} (For n = 1 the second line is empty.)</p>',
    '<p>One integer: the diameter in edges.</p>', sol_diameter,
    samples=['8\n1 1 2 2 4 3 7\n', '3\n1 1\n'],
    edge=['1\n\n', '2\n1\n', tree_case(10, 'path'), tree_case(10, 'star')],
    rand=lambda: tree_case(random.randint(10, 800), random.choice(['random', 'deep', 'broom'])), n_rand=6,
    large=lambda: tree_case(60000, 'broom'), viz='dp3-tree-diameter')


def sol_cover(s):
    v = ints(s)
    n = v[0]
    kids, par, order = read_parents(v, n, 1)
    inn = [1] * n   # u in the cover
    out = [0] * n   # u not in the cover: every child must be in
    for u in reversed(order):
        if u:
            p = par[u]
            inn[p] += min(inn[u], out[u])
            out[p] += inn[u]
    return str(min(inn[0], out[0]))


def brute_cover(n, par):
    return min(popcount(m) for m in range(1 << n) if all(m >> u & 1 or m >> par[u] & 1 for u in range(1, n)))


for _ in range(200):
    _n = chk.randint(1, 10)
    _par = tree_shape(_n, chk.choice(['random', 'path', 'star']), chk)
    assert sol_cover(f'{_n}\n{fmt(u + 1 for u in _par[1:])}\n') == str(brute_cover(_n, _par))

add('dp3-c-cover', 'Guards on every road', T, 'tree-dp', 1400, ['dp', 'trees'],
    '<p>A park\'s paths form a tree of n crossings. A guard at a crossing watches every path that touches it. Place as few guards as possible so that every path is watched.</p>',
    f'<p>{TREE_N} {PARENTS_IN} (For n = 1 the second line is empty.)</p>',
    '<p>One integer: the fewest guards.</p>', sol_cover,
    samples=['6\n1 1 2 2 3\n', '4\n1 1 1\n'],
    edge=['1\n\n', '2\n1\n', tree_case(9, 'path'), tree_case(12, 'star')],
    rand=lambda: tree_case(random.randint(10, 800), random.choice(['random', 'deep', 'broom'])), n_rand=6,
    large=lambda: tree_case(60000, 'random'))


def sol_matching(s):
    v = ints(s)
    n = v[0]
    kids, par, order = read_parents(v, n, 1)
    used = [False] * n
    cnt = 0
    for u in reversed(order):  # greedy from the leaves up = the DP's choice
        if u and not used[u] and not used[par[u]]:
            used[u] = used[par[u]] = True
            cnt += 1
    return str(cnt)


def sol_matching_dp(s):
    v = ints(s)
    n = v[0]
    kids, par, order = read_parents(v, n, 1)
    free = [0] * n   # best in u's subtree with u left unmatched
    any_ = [0] * n   # best in u's subtree, u may be matched
    for u in reversed(order):
        base = sum(any_[c] for c in kids[u])
        free[u] = base
        best = base
        for c in kids[u]:
            best = max(best, base - any_[c] + free[c] + 1)
        any_[u] = best
    return str(any_[0])


def brute_matching(n, par):
    edges = [(u, par[u]) for u in range(1, n)]
    best = 0
    for m in range(1 << len(edges)):
        seen = set()
        ok = True
        for k, (a, b) in enumerate(edges):
            if m >> k & 1:
                if a in seen or b in seen:
                    ok = False
                    break
                seen.add(a)
                seen.add(b)
        if ok:
            best = max(best, popcount(m))
    return best


for _ in range(200):
    _n = chk.randint(1, 10)
    _par = tree_shape(_n, chk.choice(['random', 'path', 'star', 'broom']), chk)
    _s = f'{_n}\n{fmt(u + 1 for u in _par[1:])}\n'
    assert sol_matching(_s) == sol_matching_dp(_s) == str(brute_matching(_n, _par)), _s

add('dp3-c-matching', 'Pairs of neighbours', T, 'tree-dp', 1700, ['dp', 'trees', 'greedy'],
    '<p>Choose as many edges of the tree as possible so that no node is an end of two chosen edges. Print how many edges you choose.</p>',
    f'<p>{TREE_N} {PARENTS_IN} (For n = 1 the second line is empty.)</p>',
    '<p>One integer: the largest number of edges.</p>', sol_matching_dp,
    samples=['5\n1 1 3 3\n', '4\n1 1 1\n'],
    edge=['1\n\n', '2\n1\n', tree_case(9, 'path'), tree_case(10, 'star')],
    rand=lambda: tree_case(random.randint(10, 800), random.choice(['random', 'deep', 'broom'])), n_rand=6,
    large=lambda: tree_case(60000, 'deep'))


def sol_colourings(s):
    v = ints(s)
    n = v[0]
    kids, par, order = read_parents(v, n, 1)
    white = [1] * n
    black = [1] * n
    for u in reversed(order):
        if u:
            p = par[u]
            white[p] = white[p] * (white[u] + black[u]) % MOD
            black[p] = black[p] * white[u] % MOD
    return str((white[0] + black[0]) % MOD)


for _ in range(200):
    _n = chk.randint(1, 10)
    _par = tree_shape(_n, chk.choice(['random', 'path', 'star']), chk)
    _want = sum(1 for m in range(1 << _n) if all(not (m >> u & 1 and m >> _par[u] & 1) for u in range(1, _n)))
    assert sol_colourings(f'{_n}\n{fmt(u + 1 for u in _par[1:])}\n') == str(_want)

add('dp3-c-colourings', 'Black and white nodes', T, 'tree-dp', 1600, ['dp', 'trees', 'combinatorics'],
    '<p>Paint every node of the tree black or white so that no two black nodes are joined by an edge. How many ways are there?</p>' + MOD_NOTE,
    f'<p>{TREE_N} {PARENTS_IN} (For n = 1 the second line is empty.)</p>',
    '<p>One integer: the number of paintings modulo 10<sup>9</sup> + 7.</p>', sol_colourings,
    samples=['3\n1 2\n', '4\n1 1 1\n'],
    edge=['1\n\n', '2\n1\n', tree_case(60, 'path'), tree_case(100, 'star')],
    rand=lambda: tree_case(random.randint(10, 800), random.choice(['random', 'deep', 'broom'])), n_rand=6,
    large=lambda: tree_case(60000, 'random'))


def sol_chosen_k(s):
    v = ints(s)
    n, K = v[0], v[1]
    kids, par, order = read_parents(v, n, 2)
    val = v[n + 1:2 * n + 1] if n > 1 else v[2:3]
    NEG = float('-inf')
    dp = [None] * n
    for u in reversed(order):
        cur = [NEG, val[u]]  # cur[k]: best with exactly k nodes in u's subtree, u chosen
        for c in kids[u]:
            dc = dp[c]
            lim = min(len(cur) - 1 + len(dc) - 1, K)
            new = [NEG] * (lim + 1)
            new[:len(cur)] = cur[:lim + 1]
            for a in range(1, len(cur)):
                if cur[a] == NEG:
                    continue
                ca = cur[a]
                for b in range(1, min(len(dc) - 1, lim - a) + 1):
                    x = ca + dc[b]
                    if x > new[a + b]:
                        new[a + b] = x
            cur = new
            dp[c] = None
        dp[u] = cur
    return str(dp[0][K])


def brute_chosen(n, K, par, val):
    best = None
    for m in range(1 << n):
        if popcount(m) != K or not m & 1:
            continue
        if all(not m >> u & 1 or m >> par[u] & 1 for u in range(1, n)):
            t = sum(val[u] for u in range(n) if m >> u & 1)
            best = t if best is None else max(best, t)
    return best


for _ in range(200):
    _n = chk.randint(1, 9)
    _K = chk.randint(1, _n)
    _par = tree_shape(_n, chk.choice(['random', 'path', 'star']), chk)
    _val = [chk.randint(-10, 10) for _ in range(_n)]
    assert sol_chosen_k(f'{_n} {_K}\n{fmt(u + 1 for u in _par[1:])}\n{fmt(_val)}\n') == str(brute_chosen(_n, _K, _par, _val))


def chosen_case(n, K, shape):
    p = tree_labelled(n, shape)
    return f'{n} {K}\n{parents_line(p, n)}\n{fmt(random.randint(-1000, 1000) for _ in range(n))}\n'


add('dp3-c-chosen-k', 'Pick k connected rooms', T, 'tree-dp', 2100, ['dp', 'trees', 'knapsack'],
    '<p>A museum\'s rooms form a tree with the entrance at room 1. Room i has a value v<sub>i</sub> (it may be negative). Open exactly k rooms so that the entrance is open and every open room\'s parent room is open too. What is the largest total value?</p>',
    f'<p>The first line holds n and k (1 ≤ k ≤ n ≤ 1000). {PARENTS_IN} The third line holds v<sub>1</sub>, …, v<sub>n</sub> (−10<sup>9</sup> ≤ v<sub>i</sub> ≤ 10<sup>9</sup>). (For n = 1 the second line is empty.)</p>',
    '<p>One integer: the largest total value.</p>', sol_chosen_k,
    samples=['5 3\n1 1 2 2\n1 -5 4 10 3\n', '3 3\n1 2\n-1 -2 -3\n'],
    edge=['1 1\n\n-7\n', '4 1\n1 1 1\n5 9 9 9\n', chosen_case(10, 10, 'path'), chosen_case(10, 5, 'star')],
    rand=lambda: (lambda n: chosen_case(n, random.randint(1, n), random.choice(['random', 'deep', 'broom'])))(random.randint(10, 200)), n_rand=6,
    large=lambda: chosen_case(1000, 500, 'random'))


def sol_distances(s):
    v = ints(s)
    n = v[0]
    kids, par, order = read_parents(v, n, 1)
    sz = [1] * n
    down = [0] * n
    for u in reversed(order):
        if u:
            sz[par[u]] += sz[u]
            down[par[u]] += down[u] + sz[u]
    ans = [0] * n
    ans[0] = down[0]
    for c in order[1:]:
        ans[c] = ans[par[c]] - sz[c] + (n - sz[c])
    return fmt(ans)


for _ in range(200):
    _n = chk.randint(1, 12)
    _par = tree_shape(_n, chk.choice(['random', 'path', 'star', 'broom']), chk)
    _adj = all_adj(_n, _par)
    assert sol_distances(f'{_n}\n{fmt(u + 1 for u in _par[1:])}\n') == fmt(sum(bfs_far(_adj, x)) for x in range(_n))

add('dp3-c-distances', 'Total distance from every node', T, 'rerooting', 1800, ['dp', 'trees', 'rerooting'],
    '<p>For every node of the tree, print the sum of its distances (in edges) to all other nodes.</p>',
    f'<p>{TREE_N} {PARENTS_IN} (For n = 1 the second line is empty.)</p>',
    '<p>n integers: the answer for nodes 1, 2, …, n.</p>', sol_distances,
    samples=['6\n1 1 3 3 2\n', '3\n1 2\n'],
    edge=['1\n\n', '2\n1\n', tree_case(10, 'path'), tree_case(10, 'star')],
    rand=lambda: tree_case(random.randint(10, 800), random.choice(['random', 'deep', 'broom'])), n_rand=6,
    large=lambda: tree_case(30000, 'broom'), viz='dp3-reroot')


def sol_farthest(s):
    v = ints(s)
    n = v[0]
    kids, par, order = read_parents(v, n, 1)
    d1 = [0] * n
    d2 = [0] * n
    via = [-1] * n
    for u in reversed(order):
        if u:
            p = par[u]
            h = d1[u] + 1
            if h > d1[p]:
                d2[p], d1[p], via[p] = d1[p], h, u
            elif h > d2[p]:
                d2[p] = h
    up = [0] * n
    for c in order[1:]:
        p = par[c]
        other = d2[p] if via[p] == c else d1[p]
        up[c] = 1 + max(up[p], other)
    return fmt(max(d1[u], up[u]) for u in range(n))


for _ in range(200):
    _n = chk.randint(1, 12)
    _par = tree_shape(_n, chk.choice(['random', 'path', 'star', 'broom']), chk)
    _adj = all_adj(_n, _par)
    assert sol_farthest(f'{_n}\n{fmt(u + 1 for u in _par[1:])}\n') == fmt(max(bfs_far(_adj, x)) for x in range(_n))

add('dp3-c-farthest', 'Farthest node from every node', T, 'rerooting', 1700, ['dp', 'trees', 'rerooting'],
    '<p>For every node of the tree, print the largest distance (in edges) from it to any other node.</p>',
    f'<p>{TREE_N} {PARENTS_IN} (For n = 1 the second line is empty.)</p>',
    '<p>n integers: the answer for nodes 1, 2, …, n.</p>', sol_farthest,
    samples=['7\n1 1 2 2 3 6\n', '3\n1 1\n'],
    edge=['1\n\n', '2\n1\n', tree_case(10, 'path'), tree_case(10, 'star')],
    rand=lambda: tree_case(random.randint(10, 800), random.choice(['random', 'deep', 'broom'])), n_rand=6,
    large=lambda: tree_case(40000, 'broom'), viz='dp3-reroot-far')


def roads_input(n, edges):
    return f'{n}\n' + ''.join(f'{a} {b}\n' for a, b in edges)


def sol_capital(s):
    v = ints(s)
    n = v[0]
    adj = [[] for _ in range(n)]
    for e in range(n - 1):
        a, b = v[1 + 2 * e] - 1, v[2 + 2 * e] - 1
        adj[a].append((b, 0))  # along the road: no reversal
        adj[b].append((a, 1))  # against it: one reversal
    par = [-1] * n
    pc = [0] * n
    order = [0]
    seen = [False] * n
    seen[0] = True
    for u in order:
        for w, c in adj[u]:
            if not seen[w]:
                seen[w] = True
                par[w], pc[w] = u, c
                order.append(w)
    rev0 = sum(pc[1:])
    ans = [0] * n
    ans[0] = rev0
    for u in order[1:]:
        ans[u] = ans[par[u]] + (1 if pc[u] == 0 else -1)
    best = min(ans)
    return f'{best}\n{fmt(i + 1 for i in range(n) if ans[i] == best)}'


def brute_capital(n, edges):
    res = []
    for r in range(n):
        adj = [[] for _ in range(n)]
        for a, b in edges:
            adj[a - 1].append((b - 1, 0))
            adj[b - 1].append((a - 1, 1))
        cnt, st, seen = 0, [r], {r}
        while st:
            u = st.pop()
            for w, c in adj[u]:
                if w not in seen:
                    seen.add(w)
                    cnt += c
                    st.append(w)
        res.append(cnt)
    b = min(res)
    return f'{b}\n{fmt(i + 1 for i in range(n) if res[i] == b)}'


def rand_roads(n, shape, rng=random):
    p = tree_labelled(n, shape, rng)
    return [(p[v], v) if rng.random() < 0.5 else (v, p[v]) for v in range(2, n + 1)]


for _ in range(200):
    _n = chk.randint(2, 10)
    _e = rand_roads(_n, chk.choice(['random', 'path', 'star']), chk)
    assert sol_capital(roads_input(_n, _e)) == brute_capital(_n, _e), _e

add('dp3-c-capital', 'Choose the capital', T, 'rerooting', 1900, ['dp', 'trees', 'rerooting'],
    '<p>A country has n cities and n − 1 one-way roads; ignoring directions, they form a tree. When a city becomes the capital, some roads are turned around so that every city can be reached from the capital. For each city, the cost is the number of roads that must be turned. Print the smallest cost and every city that achieves it.</p>',
    '<p>The first line holds n (2 ≤ n ≤ 2·10<sup>5</sup>). Each of the next n − 1 lines holds a and b: a road from a to b.</p>',
    '<p>The first line holds the smallest cost. The second line holds, in increasing order, every city whose cost is that small.</p>', sol_capital,
    samples=['3\n2 1\n2 3\n', '4\n1 4\n2 4\n3 4\n'],
    edge=['2\n1 2\n', '2\n2 1\n', roads_input(6, [(1, 2), (2, 3), (3, 4), (4, 5), (5, 6)]), roads_input(5, [(2, 1), (3, 1), (4, 1), (5, 1)])],
    rand=lambda: (lambda n: roads_input(n, rand_roads(n, random.choice(['random', 'deep', 'broom']))))(random.randint(10, 600)), n_rand=6,
    large=lambda: roads_input(25000, rand_roads(25000, 'random')))


# ═════════════════════════════ Lesson 6: DP on DAGs ═════════════════════════════


def rand_dag_edges(n, m, weighted=False, wlo=1, whi=10 ** 6, rng=random):
    """Edges respect a hidden random order, so the graph has no cycle; labels are shuffled."""
    lab = list(range(1, n + 1))
    rng.shuffle(lab)
    es = []
    for _ in range(m):
        i, j = sorted(rng.sample(range(n), 2))
        es.append((lab[i], lab[j], rng.randint(wlo, whi)) if weighted else (lab[i], lab[j]))
    return es


def dag_input(n, es):
    return f'{n} {len(es)}\n' + ''.join(' '.join(map(str, e)) + '\n' for e in es)


def kahn(n, adj):
    indeg = [0] * n
    for u in range(n):
        for e in adj[u]:
            indeg[e[0]] += 1
    order = [u for u in range(n) if indeg[u] == 0]
    for u in order:
        for e in adj[u]:
            indeg[e[0]] -= 1
            if indeg[e[0]] == 0:
                order.append(e[0])
    return order


def sol_dag_longest(s):
    v = ints(s)
    n, m = v[0], v[1]
    adj = [[] for _ in range(n)]
    for e in range(m):
        a, b, w = v[2 + 3 * e:5 + 3 * e]
        adj[a - 1].append((b - 1, w))
    best = [0] * n
    for u in kahn(n, adj):
        bu = best[u]
        for b, w in adj[u]:
            if bu + w > best[b]:
                best[b] = bu + w
    return str(max(best))


def brute_dag_longest(n, es):
    adj = [[] for _ in range(n)]
    for a, b, w in es:
        adj[a - 1].append((b - 1, w))

    @lru_cache(None)
    def go(u):
        return max([0] + [w + go(b) for b, w in adj[u]])
    return max(go(u) for u in range(n))


for _ in range(200):
    _n = chk.randint(2, 8)
    _es = rand_dag_edges(_n, chk.randint(0, 12), True, 1, 20, chk)
    assert sol_dag_longest(dag_input(_n, _es)) == str(brute_dag_longest(_n, _es))

add('dp3-c-dag-longest', 'Longest chain of tasks', T, 'dag-dp', 1400, ['dp', 'graphs', 'dag'],
    '<p>A project has n tasks and m rules. A rule "a b w" says task b can start only w days after task a starts. The rules never form a cycle. What is the largest total of days along any chain of rules?</p>',
    '<p>The first line holds n and m (2 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>). Each of the next m lines holds a, b and w (a ≠ b, 1 ≤ w ≤ 10<sup>6</sup>).</p>',
    '<p>One integer: the largest sum of w along a chain (0 if there are no rules).</p>', sol_dag_longest,
    samples=['6 7\n1 2 3\n1 3 2\n2 4 4\n3 4 6\n3 5 1\n4 6 2\n5 6 5\n', '3 0\n'],
    edge=['2 1\n2 1 7\n', '4 3\n1 2 1\n2 3 1\n3 4 1\n', dag_input(5, [(1, 5, 100), (1, 2, 30), (2, 3, 30), (3, 4, 30), (4, 5, 30)])],
    rand=lambda: (lambda n: dag_input(n, rand_dag_edges(n, random.randint(n, 3 * n), True, 1, 1000)))(random.randint(5, 500)), n_rand=6,
    large=lambda: dag_input(20000, rand_dag_edges(20000, 30000, True)), viz='dp3-dag-longest')


def sol_dag_count(s):
    v = ints(s)
    n, m = v[0], v[1]
    adj = [[] for _ in range(n)]
    for e in range(m):
        a, b = v[2 + 2 * e] - 1, v[3 + 2 * e] - 1
        adj[a].append((b,))
    ways = [0] * n
    ways[0] = 1
    for u in kahn(n, adj):
        w = ways[u]
        if w:
            for (b,) in adj[u]:
                ways[b] = (ways[b] + w) % MOD
    return str(ways[n - 1])


def brute_dag_count(n, es):
    adj = [[] for _ in range(n)]
    for a, b in es:
        adj[a - 1].append(b - 1)

    @lru_cache(None)
    def go(u):
        return 1 if u == n - 1 else sum(go(b) for b in adj[u])
    return go(0) % MOD


for _ in range(200):
    _n = chk.randint(2, 8)
    _es = rand_dag_edges(_n, chk.randint(0, 14), False, rng=chk)
    assert sol_dag_count(dag_input(_n, _es)) == str(brute_dag_count(_n, _es))


def ladder(k):
    es = []
    for i in range(k):
        a, b, c = 2 * i + 1, 2 * i + 2, 2 * i + 3
        es += [(a, b), (a, c), (b, c)]
    return dag_input(2 * k + 1, es)


add('dp3-c-dag-count', 'Count the routes', T, 'dag-dp', 1400, ['dp', 'graphs', 'dag', 'combinatorics'],
    '<p>A game has n levels and m one-way teleports between them; the teleports never form a cycle. Count the different ways to go from level 1 to level n.</p>' + MOD_NOTE,
    '<p>The first line holds n and m (2 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>). Each of the next m lines holds a and b (a ≠ b): a teleport from a to b. A pair may appear more than once; each copy is a different teleport.</p>',
    '<p>One integer: the number of routes modulo 10<sup>9</sup> + 7.</p>', sol_dag_count,
    samples=['6 8\n1 2\n1 3\n2 4\n3 4\n2 5\n4 5\n4 6\n5 6\n', '3 1\n2 3\n'],
    edge=['2 1\n1 2\n', '2 2\n1 2\n1 2\n', '2 1\n2 1\n', ladder(80)],
    rand=lambda: (lambda n: dag_input(n, rand_dag_edges(n, random.randint(n, 3 * n))))(random.randint(5, 500)), n_rand=6,
    large=lambda: dag_input(20000, rand_dag_edges(20000, 40000)), viz='dp3-dag-count')


def sol_dag_route(s):
    v = ints(s)
    n, m = v[0], v[1]
    adj = [[] for _ in range(n)]
    for e in range(m):
        a, b = v[2 + 2 * e] - 1, v[3 + 2 * e] - 1
        adj[a].append((b,))
    order = kahn(n, adj)
    NEG = -1
    best = [NEG] * n
    prev = [-1] * n
    best[0] = 1
    for u in order:
        if best[u] < 0:
            continue
        for (b,) in adj[u]:
            # ties: keep the smaller previous city, so the route is unique
            if best[u] + 1 > best[b] or (best[u] + 1 == best[b] and u < prev[b]):
                best[b] = best[u] + 1
                prev[b] = u
    if best[n - 1] < 0:
        return 'IMPOSSIBLE'
    path = []
    x = n - 1
    while x != -1:
        path.append(x + 1)
        x = prev[x]
    path.reverse()
    return f'{len(path)}\n{fmt(path)}'


def brute_dag_route(n, es):
    adj = [[] for _ in range(n)]
    for a, b in es:
        adj[a - 1].append(b - 1)
    best = None

    def go(u, path):
        nonlocal best
        if u == n - 1:
            key = (len(path), [-x for x in reversed(path)])
            # longest; among those, compare from the end backwards by the smallest previous city
            if best is None or key > best[0]:
                best = (key, path[:])
            return
        for b in adj[u]:
            path.append(b)
            go(b, path)
            path.pop()
    go(0, [0])
    if best is None:
        return 'IMPOSSIBLE'
    p = best[1]
    return f'{len(p)}\n{fmt(x + 1 for x in p)}'


for _ in range(300):
    _n = chk.randint(2, 7)
    _es = rand_dag_edges(_n, chk.randint(0, 12), False, rng=chk)
    assert sol_dag_route(dag_input(_n, _es)) == brute_dag_route(_n, _es), _es

add('dp3-c-dag-route', 'Longest flight route', T, 'dag-dp', 1700, ['dp', 'graphs', 'dag'],
    '<p>n cities and m one-way flights that never form a cycle. Find a route from city 1 to city n that visits as many cities as possible, and print it. If several routes are equally long, choose the one whose city before n is the smallest; if those tie too, apply the same rule to the city before that one, and so on back to city 1.</p>',
    '<p>The first line holds n and m (2 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>). Each of the next m lines holds a and b (a ≠ b): a flight from a to b.</p>',
    '<p>If there is no route, print IMPOSSIBLE. Otherwise print the number of cities on the route, then the cities in order.</p>', sol_dag_route,
    samples=['5 5\n1 2\n2 5\n1 3\n3 4\n4 5\n', '3 1\n1 2\n'],
    edge=['2 1\n1 2\n', '2 0\n', '4 4\n1 2\n1 3\n2 4\n3 4\n', '4 1\n2 3\n'],
    rand=lambda: (lambda n: dag_input(n, rand_dag_edges(n, random.randint(n, 3 * n))))(random.randint(5, 400)), n_rand=6,
    large=lambda: dag_input(20000, rand_dag_edges(20000, 40000)))


# ═════════════════════════════ Lesson 7: monotonic queue ═════════════════════════════


def sol_jump(s):
    v = ints(s)
    n, k = v[0], v[1]
    a = v[2:2 + n]
    dp = [0] * n
    dp[0] = a[0]
    dq = deque([0])
    for i in range(1, n):
        while dq[0] < i - k:
            dq.popleft()
        dp[i] = a[i] + dp[dq[0]]
        while dq and dp[dq[-1]] <= dp[i]:
            dq.pop()
        dq.append(i)
    return str(dp[n - 1])


def brute_jump(n, k, a):
    dp = [0] * n
    dp[0] = a[0]
    for i in range(1, n):
        dp[i] = a[i] + max(dp[max(0, i - k):i])
    return dp[n - 1]


for _ in range(300):
    _n = chk.randint(1, 12)
    _k = chk.randint(1, 5)
    _a = [chk.randint(-9, 9) for _ in range(_n)]
    assert sol_jump(f'{_n} {_k}\n{fmt(_a)}\n') == str(brute_jump(_n, _k, _a))


def jump_case(n, k, lo=-10 ** 4, hi=10 ** 4):
    return f'{n} {k}\n{fmt(random.randint(lo, hi) for _ in range(n))}\n'


add('dp3-c-jump', 'Jumps of at most k', T, 'monotonic-queue-dp', 1600, ['dp', 'monotonic queue'],
    '<p>A row of n squares has a number on each, possibly negative. You stand on square 1 and want to reach square n. From square i you may jump to any of the squares i + 1, …, i + k. Your score is the sum of the numbers on every square you stand on, the first and the last included. Print the largest score.</p>',
    '<p>The first line holds n and k (1 ≤ n, k ≤ 10<sup>5</sup>). The second line holds n integers a<sub>i</sub> (−10<sup>4</sup> ≤ a<sub>i</sub> ≤ 10<sup>4</sup>).</p>',
    '<p>One integer: the largest score.</p>', sol_jump,
    samples=['6 2\n1 -1 -2 4 -7 3\n', '6 3\n10 -5 -2 4 0 3\n'],
    edge=['1 5\n-7\n', '3 1\n-1 -2 -3\n', '4 10\n5 -1 -1 5\n', '5 2\n-5 -5 -5 -5 -5\n'],
    rand=lambda: jump_case(random.randint(5, 2000), random.randint(1, 50)), n_rand=6,
    large=lambda: jump_case(60000, 300), viz='dp3-mono-queue')


def sol_subseq(s):
    v = ints(s)
    n, k = v[0], v[1]
    a = v[2:2 + n]
    dp = [0] * n
    dq = deque()
    best = None
    for i in range(n):
        while dq and dq[0] < i - k:
            dq.popleft()
        dp[i] = a[i] + max(0, dp[dq[0]] if dq else 0)
        while dq and dp[dq[-1]] <= dp[i]:
            dq.pop()
        dq.append(i)
        best = dp[i] if best is None or dp[i] > best else best
    return str(best)


def brute_subseq(n, k, a):
    best = None
    for m in range(1, 1 << n):
        idx = [i for i in range(n) if m >> i & 1]
        if all(b - a2 <= k for a2, b in zip(idx, idx[1:])):
            t = sum(a[i] for i in idx)
            best = t if best is None or t > best else best
    return best


for _ in range(300):
    _n = chk.randint(1, 10)
    _k = chk.randint(1, 4)
    _a = [chk.randint(-9, 9) for _ in range(_n)]
    assert sol_subseq(f'{_n} {_k}\n{fmt(_a)}\n') == str(brute_subseq(_n, _k, _a))

add('dp3-c-subseq', 'Close-together picks', T, 'monotonic-queue-dp', 1800, ['dp', 'monotonic queue'],
    '<p>Pick at least one number from the list so that any two picks that are next to each other in your selection are at most k positions apart in the list. Print the largest possible sum of the picks.</p>',
    '<p>The first line holds n and k (1 ≤ k ≤ n ≤ 10<sup>5</sup>). The second line holds n integers a<sub>i</sub> (−10<sup>4</sup> ≤ a<sub>i</sub> ≤ 10<sup>4</sup>).</p>',
    '<p>One integer: the largest sum.</p>', sol_subseq,
    samples=['5 2\n10 2 -10 5 20\n', '3 1\n-1 -2 -3\n'],
    edge=['1 1\n-5\n', '4 1\n3 -1 -1 3\n', '4 3\n3 -1 -1 3\n', '6 2\n-1 -1 -1 -1 -1 -1\n'],
    rand=lambda: (lambda n: jump_case(n, random.randint(1, n)))(random.randint(5, 2000)), n_rand=6,
    large=lambda: jump_case(60000, 500))


def sol_towers(s):
    v = ints(s)
    n, k = v[0], v[1]
    c = v[2:2 + n]
    # dp[i] = cheapest with a tower at i and every window ending by i covered
    dp = [0] * n
    dq = deque()
    for i in range(n):
        while dq and dq[0] < i - k:
            dq.popleft()
        prev = 0 if i < k else dp[dq[0]]
        dp[i] = c[i] + prev
        while dq and dp[dq[-1]] >= dp[i]:
            dq.pop()
        dq.append(i)
    return str(min(dp[n - k:]))


def brute_towers(n, k, c):
    best = None
    for m in range(1, 1 << n):
        if all(any(m >> j & 1 for j in range(i, i + k)) for i in range(n - k + 1)):
            t = sum(c[i] for i in range(n) if m >> i & 1)
            best = t if best is None or t < best else best
    return best


for _ in range(300):
    _n = chk.randint(1, 10)
    _k = chk.randint(1, _n)
    _c = [chk.randint(1, 20) for _ in range(_n)]
    assert sol_towers(f'{_n} {_k}\n{fmt(_c)}\n') == str(brute_towers(_n, _k, _c))

add('dp3-c-towers', 'Watchtowers on a wall', T, 'monotonic-queue-dp', 1700, ['dp', 'monotonic queue'],
    '<p>A wall has n sections; building a tower on section i costs c<sub>i</sub>. Every k consecutive sections must contain at least one tower. Print the smallest total cost.</p>',
    '<p>The first line holds n and k (1 ≤ k ≤ n ≤ 10<sup>5</sup>). The second line holds n integers c<sub>i</sub> (1 ≤ c<sub>i</sub> ≤ 10<sup>9</sup>).</p>',
    '<p>One integer: the smallest total cost.</p>', sol_towers,
    samples=['7 3\n5 1 4 2 8 3 6\n', '3 3\n4 2 9\n'],
    edge=['1 1\n7\n', '5 1\n1 2 3 4 5\n', '5 5\n9 9 1 9 9\n', '6 2\n1 100 100 1 100 100\n'],
    rand=lambda: (lambda n: jump_case(n, random.randint(1, min(n, 60)), 1, 10 ** 6))(random.randint(5, 2000)), n_rand=6,
    large=lambda: jump_case(60000, 400, 1, 10 ** 9))


def sol_bounded(s):
    v = ints(s)
    n, W = v[0], v[1]
    dp = [0] * (W + 1)
    for t in range(n):
        w, val, c = v[2 + 3 * t:5 + 3 * t]
        old = dp[:]
        for r in range(min(w, W + 1)):
            dq = deque()  # holds q; key = old[r + q·w] − q·val
            q = 0
            x = r
            while x <= W:
                key = old[x] - q * val
                while dq and dq[-1][1] <= key:
                    dq.pop()
                dq.append((q, key))
                while dq[0][0] < q - c:
                    dq.popleft()
                dp[x] = dq[0][1] + q * val
                q += 1
                x += w
    return str(dp[W])


def brute_bounded(n, W, items):
    dp = [0] * (W + 1)
    for w, val, c in items:
        new = dp[:]
        for x in range(W + 1):
            for t in range(1, c + 1):
                if t * w > x:
                    break
                new[x] = max(new[x], dp[x - t * w] + t * val)
        dp = new
    return dp[W]


for _ in range(200):
    _n = chk.randint(1, 5)
    _W = chk.randint(0, 30)
    _it = [(chk.randint(1, 8), chk.randint(1, 20), chk.randint(1, 4)) for _ in range(_n)]
    _s = f'{_n} {_W}\n' + ''.join(f'{a} {b} {c}\n' for a, b, c in _it)
    assert sol_bounded(_s) == str(brute_bounded(_n, _W, _it)), _s


def bounded_case(n, W, wmax, cmax):
    return f'{n} {W}\n' + ''.join(f'{random.randint(1, wmax)} {random.randint(1, 10 ** 4)} {random.randint(1, cmax)}\n' for _ in range(n))


add('dp3-c-bounded', 'Knapsack with limited copies', T, 'monotonic-queue-dp', 2100, ['dp', 'knapsack', 'monotonic queue'],
    '<p>A bag holds at most W kilograms. There are n kinds of items; kind i weighs w<sub>i</sub>, is worth v<sub>i</sub>, and there are c<sub>i</sub> copies of it. Pack the bag to make the total worth as large as possible.</p>',
    '<p>The first line holds n and W (1 ≤ n ≤ 100, 0 ≤ W ≤ 10<sup>4</sup>). Each of the next n lines holds w<sub>i</sub>, v<sub>i</sub> and c<sub>i</sub> (1 ≤ w<sub>i</sub> ≤ 10<sup>4</sup>, 1 ≤ v<sub>i</sub> ≤ 10<sup>4</sup>, 1 ≤ c<sub>i</sub> ≤ 10<sup>4</sup>).</p>',
    '<p>One integer: the largest total worth.</p>', sol_bounded,
    samples=['3 10\n3 4 2\n4 5 1\n2 3 3\n', '1 5\n6 100 3\n'],
    edge=['1 0\n1 1 1\n', '1 10000\n1 10000 10000\n', '2 7\n7 10 1\n1 1 7\n'],
    rand=lambda: bounded_case(random.randint(2, 20), random.randint(10, 2000), 50, 30), n_rand=6,
    large=lambda: bounded_case(100, 10 ** 4, 100, 10 ** 4))


# ═════════════════════════════ Lesson 8: divide and conquer optimisation ═════════════════════════════


def dc_rows(n, g, cost):
    """dp over g groups of the first i items; cost(j, i) = cost of items j .. i − 1. opt must be monotone."""
    INF = float('inf')
    prev = [INF] * (n + 1)
    prev[0] = 0
    for _ in range(g):
        cur = [INF] * (n + 1)
        stack = [(1, n, 0, n - 1)]
        while stack:
            lo, hi, olo, ohi = stack.pop()
            if lo > hi:
                continue
            mid = (lo + hi) // 2
            best, opt = INF, olo
            for j in range(olo, min(mid - 1, ohi) + 1):
                if prev[j] == INF:
                    continue
                c = prev[j] + cost(j, mid)
                if c < best:
                    best, opt = c, j
            cur[mid] = best
            stack.append((lo, mid - 1, olo, opt))
            stack.append((mid + 1, hi, opt, ohi))
        prev = cur
    return prev[n]


def sol_squares(s):
    v = ints(s)
    n, g = v[0], v[1]
    a = v[2:2 + n]
    pre = [0]
    for x in a:
        pre.append(pre[-1] + x)
    return str(dc_rows(n, g, lambda j, i: (pre[i] - pre[j]) ** 2))


def brute_squares(n, g, a):
    best = None
    for cuts in combinations(range(1, n), g - 1):
        b = (0,) + cuts + (n,)
        t = sum(sum(a[b[k]:b[k + 1]]) ** 2 for k in range(g))
        best = t if best is None or t < best else best
    return best


for _ in range(300):
    _n = chk.randint(1, 9)
    _g = chk.randint(1, _n)
    _a = [chk.randint(1, 9) for _ in range(_n)]
    assert sol_squares(f'{_n} {_g}\n{fmt(_a)}\n') == str(brute_squares(_n, _g, _a)), (_n, _g, _a)


def squares_case(n, g, hi=1000):
    return f'{n} {g}\n{fmt(random.randint(1, hi) for _ in range(n))}\n'


add('dp3-c-squares', 'Even work days', T, 'divide-conquer-dp', 2200, ['dp', 'divide and conquer'],
    '<p>n tasks must be done in order over exactly g days; each day does a block of consecutive tasks (at least one). Task i takes t<sub>i</sub> hours, and a day with H hours of work costs H<sup>2</sup> tiredness. Print the smallest total tiredness.</p>',
    '<p>The first line holds n and g (1 ≤ g ≤ n ≤ 3000, g ≤ 50). The second line holds t<sub>1</sub>, …, t<sub>n</sub> (1 ≤ t<sub>i</sub> ≤ 1000).</p>',
    '<p>One integer: the smallest total tiredness.</p>', sol_squares,
    samples=['7 3\n3 1 4 1 5 9 2\n', '4 2\n1 1 1 1\n'],
    edge=['1 1\n5\n', '5 5\n1 2 3 4 5\n', '5 1\n1 2 3 4 5\n', '6 2\n1 1 1 1 1 1000\n'],
    rand=lambda: (lambda n: squares_case(n, random.randint(1, min(n, 50))))(random.randint(5, 600)), n_rand=6,
    large=lambda: squares_case(3000, 50), viz='dp3-divide-conquer')


def sol_post(s):
    v = ints(s)
    n, k = v[0], v[1]
    x = v[2:2 + n]
    pre = [0]
    for y in x:
        pre.append(pre[-1] + y)

    def cost(j, i):  # villages j .. i − 1 share one office at their median
        m = (j + i - 1) // 2
        return x[m] * (m - j) - (pre[m] - pre[j]) + (pre[i] - pre[m + 1]) - x[m] * (i - 1 - m)
    return str(dc_rows(n, k, cost))


def brute_post(n, k, x):
    best = None
    for offs in combinations(range(min(x), max(x) + 1), k):
        t = sum(min(abs(y - o) for o in offs) for y in x)
        best = t if best is None or t < best else best
    return best


for _ in range(200):
    _n = chk.randint(1, 7)
    _k = chk.randint(1, _n)
    _x = sorted(chk.sample(range(0, 25), _n))
    if max(_x) - min(_x) + 1 < _k:
        continue
    assert sol_post(f'{_n} {_k}\n{fmt(_x)}\n') == str(brute_post(_n, _k, _x)), (_n, _k, _x)


def post_case(n, k, hi=10 ** 6):
    return f'{n} {k}\n{fmt(sorted(random.sample(range(hi), n)))}\n'


add('dp3-c-post', 'Post offices on a road', T, 'divide-conquer-dp', 2300, ['dp', 'divide and conquer'],
    '<p>n villages stand on a straight road at positions x<sub>1</sub> &lt; x<sub>2</sub> &lt; … &lt; x<sub>n</sub>. Build k post offices (at any whole-number positions) so that the sum, over all villages, of the distance to the nearest office is as small as possible. Print that sum.</p>',
    '<p>The first line holds n and k (1 ≤ k ≤ n ≤ 3000, k ≤ 50). The second line holds x<sub>1</sub> &lt; … &lt; x<sub>n</sub> (0 ≤ x<sub>i</sub> ≤ 10<sup>6</sup>).</p>',
    '<p>One integer: the smallest total distance.</p>', sol_post,
    samples=['10 5\n1 2 3 6 7 9 11 22 44 50\n', '3 1\n1 5 6\n'],
    edge=['1 1\n0\n', '4 4\n1 3 5 7\n', '5 1\n0 1 2 3 1000000\n', '6 2\n0 1 2 100 101 102\n'],
    rand=lambda: (lambda n: post_case(n, random.randint(1, min(n, 50))))(random.randint(5, 600)), n_rand=6,
    large=lambda: post_case(3000, 50))


# ═════════════════════════════ Lesson 9: convex hull trick ═════════════════════════════


def sol_frog(s):
    v = ints(s)
    n, C = v[0], v[1]
    h = v[2:2 + n]
    dp = [0] * n
    M = [0] * n
    B = [0] * n
    M[0], B[0] = -2 * h[0], h[0] * h[0]
    hull = [0]
    head = 0
    for i in range(1, n):
        x = h[i]
        while head + 1 < len(hull) and M[hull[head + 1]] * x + B[hull[head + 1]] <= M[hull[head]] * x + B[hull[head]]:
            head += 1
        j = hull[head]
        dp[i] = x * x + C + M[j] * x + B[j]
        M[i], B[i] = -2 * x, dp[i] + x * x
        while len(hull) - head >= 2:
            a, b = hull[-2], hull[-1]
            if (B[i] - B[a]) * (M[a] - M[b]) <= (B[b] - B[a]) * (M[a] - M[i]):
                hull.pop()
            else:
                break
        hull.append(i)
    return str(dp[n - 1])


def brute_frog(n, C, h):
    dp = [0] * n
    for i in range(1, n):
        dp[i] = min(dp[j] + (h[i] - h[j]) ** 2 + C for j in range(i))
    return dp[n - 1]


for _ in range(400):
    _n = chk.randint(2, 12)
    _C = chk.randint(0, 50)
    _h = sorted(chk.sample(range(1, 60), _n))
    assert sol_frog(f'{_n} {_C}\n{fmt(_h)}\n') == str(brute_frog(_n, _C, _h)), (_C, _h)


def frog_case(n, C, hi=10 ** 6):
    return f'{n} {C}\n{fmt(sorted(random.sample(range(1, hi + 1), n)))}\n'


add('dp3-c-frog', 'Frog on rising stones', T, 'convex-hull-trick', 2200, ['dp', 'convex hull trick'],
    '<p>n stones stand in a row with heights h<sub>1</sub> &lt; h<sub>2</sub> &lt; … &lt; h<sub>n</sub>. A frog on stone i may jump to any stone j &gt; i, paying (h<sub>j</sub> − h<sub>i</sub>)<sup>2</sup> + C. Print the smallest total cost to get from stone 1 to stone n.</p>',
    '<p>The first line holds n and C (2 ≤ n ≤ 2·10<sup>5</sup>, 1 ≤ C ≤ 10<sup>12</sup>). The second line holds h<sub>1</sub> &lt; … &lt; h<sub>n</sub> (1 ≤ h<sub>i</sub> ≤ 10<sup>6</sup>).</p>',
    '<p>One integer: the smallest total cost.</p>', sol_frog,
    samples=['5 6\n1 2 3 4 5\n', '2 1000000000000\n500000 1000000\n'],
    edge=['2 1\n1 2\n', '3 1\n1 2 1000000\n', '6 1000000000000\n1 2 3 4 5 6\n', '6 1\n1 3 6 10 15 21\n'],
    rand=lambda: (lambda n: frog_case(n, random.randint(1, 10 ** random.randint(1, 12)), random.choice([10 ** 3, 10 ** 6])))(random.randint(5, 900)), n_rand=6,
    large=lambda: frog_case(60000, 10 ** 6), viz='dp3-cht-run')


def sol_commando(s):
    v = ints(s)
    n, A, Bc, Cc = v[0], v[1], v[2], v[3]
    xs = v[4:4 + n]
    # dp[i] = max over j < i of dp[j] + f(S_i − S_j), f(t) = A t² + B t + C, A < 0
    S = 0
    M, Bl = [0], [0]   # line of j = 0: slope −2A·S_0 = 0, intercept dp[0] + A·S_0² − B·S_0 = 0
    head = 0
    dp = 0
    for i in range(n):
        S += xs[i]
        while head + 1 < len(M) and M[head + 1] * S + Bl[head + 1] >= M[head] * S + Bl[head]:
            head += 1
        dp = M[head] * S + Bl[head] + A * S * S + Bc * S + Cc
        m, b = -2 * A * S, dp + A * S * S - Bc * S
        while len(M) - head >= 2:
            m1, b1, m2, b2 = M[-2], Bl[-2], M[-1], Bl[-1]
            # slopes rise (A < 0); the last line is useless if the new one overtakes line −2 no later
            if (b - b1) * (m2 - m1) >= (b2 - b1) * (m - m1):
                M.pop()
                Bl.pop()
            else:
                break
        M.append(m)
        Bl.append(b)
    return str(dp)


def brute_commando(n, A, Bc, Cc, xs):
    pre = [0]
    for x in xs:
        pre.append(pre[-1] + x)
    dp = [0] * (n + 1)
    for i in range(1, n + 1):
        dp[i] = max(dp[j] + A * (pre[i] - pre[j]) ** 2 + Bc * (pre[i] - pre[j]) + Cc for j in range(i))
    return dp[n]


for _ in range(400):
    _n = chk.randint(1, 10)
    _A = chk.randint(-5, -1)
    _B = chk.randint(-50, 50)
    _C = chk.randint(-50, 50)
    _x = [chk.randint(1, 10) for _ in range(_n)]
    assert sol_commando(f'{_n}\n{_A} {_B} {_C}\n{fmt(_x)}\n') == str(brute_commando(_n, _A, _B, _C, _x)), (_A, _B, _C, _x)


def commando_case(n, xmax=100):
    return f'{n}\n{random.randint(-5, -1)} {random.randint(-10 ** 7, 10 ** 7)} {random.randint(-10 ** 7, 10 ** 7)}\n{fmt(random.randint(1, xmax) for _ in range(n))}\n'


add('dp3-c-commando', 'Squads in a line', T, 'convex-hull-trick', 2300, ['dp', 'convex hull trick'],
    '<p>n soldiers stand in a line; soldier i has strength x<sub>i</sub>. Split the line into squads of consecutive soldiers. A squad with total strength t has fighting value a·t<sup>2</sup> + b·t + c, where a &lt; 0. Print the largest total fighting value over all squads.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 10<sup>5</sup>). The second line holds a, b and c (−5 ≤ a ≤ −1, |b|, |c| ≤ 10<sup>7</sup>). The third line holds x<sub>1</sub>, …, x<sub>n</sub> (1 ≤ x<sub>i</sub> ≤ 100).</p>',
    '<p>One integer: the largest total fighting value.</p>', sol_commando,
    samples=['4\n-1 10 -20\n2 2 3 4\n', '1\n-1 0 0\n5\n'],
    edge=['1\n-5 -10000000 -10000000\n100\n', '5\n-1 10000000 10000000\n1 1 1 1 1\n', '5\n-5 0 -10000000\n100 100 100 100 100\n'],
    rand=lambda: commando_case(random.randint(5, 900)), n_rand=6,
    large=lambda: commando_case(60000))
