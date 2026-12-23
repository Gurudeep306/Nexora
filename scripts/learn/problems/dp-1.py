"""Dynamic programming I — judged problems (docs/dsa/PLAN.md, chapter 6.3)."""
import random
from bisect import bisect_left, bisect_right
from functools import lru_cache
from itertools import combinations, product
from lib import add, fmt, ints, arr_input

T = 'dp-1'
MOD = 10 ** 9 + 7
chk = random.Random(20261224)  # self-checks only; never touches the test generator


def num_input(*xs):
    return ' '.join(map(str, xs)) + '\n'


MOD_NOTE = '<p>The answer can be huge, so print it modulo 10<sup>9</sup> + 7.</p>'


# ═════════════════════════════ Lesson 1: from recursion to DP ═════════════════════════════


def sol_fib(s):
    n = ints(s)[0]
    a, b = 0, 1
    for _ in range(n):
        a, b = b, (a + b) % MOD
    return str(a)


assert sol_fib('10\n') == '55' and sol_fib('0\n') == '0'

add('dp1-c-fib', 'Fibonacci, fast', T, 'recursion-to-dp', 900, ['dp', 'math'],
    '<p>F(0) = 0, F(1) = 1 and F(n) = F(n − 1) + F(n − 2). Print F(n) modulo 10<sup>9</sup> + 7. Plain recursion is far too slow for these n.</p>',
    '<p>One integer n (0 ≤ n ≤ 10<sup>6</sup>).</p>',
    '<p>F(n) mod 10<sup>9</sup> + 7.</p>', sol_fib,
    samples=['10\n', '1\n'],
    edge=['0\n', '2\n', '1000000\n'],
    rand=lambda: num_input(random.randint(0, 10 ** 6)), n_rand=6, viz='dp1-fib-memo')


def sol_calls(s):
    n = ints(s)[0]
    a, b = 1, 1  # C(0), C(1)
    for _ in range(n):
        a, b = b, (1 + a + b) % MOD
    return str(a)


def _calls_brute(n):
    return 1 if n < 2 else 1 + _calls_brute(n - 1) + _calls_brute(n - 2)


for _n in range(0, 16):
    assert sol_calls(f'{_n}\n') == str(_calls_brute(_n))

add('dp1-c-call-count', 'How many calls?', T, 'recursion-to-dp', 1100, ['dp', 'recursion'],
    '<p>This is the plain recursive Fibonacci:</p><pre>fib(k):\n    if k &lt; 2: return k\n    return fib(k - 1) + fib(k - 2)</pre>'
    '<p>Counting the first call, how many calls does <code>fib(n)</code> make in total? Print the count modulo 10<sup>9</sup> + 7.</p>',
    '<p>One integer n (0 ≤ n ≤ 10<sup>6</sup>).</p>',
    '<p>The number of calls, mod 10<sup>9</sup> + 7.</p>', sol_calls,
    samples=['5\n', '0\n'],
    edge=['1\n', '2\n', '1000000\n'],
    rand=lambda: num_input(random.randint(0, 10 ** 6)), n_rand=6, viz='dp1-fib-tree')


def sol_halves(s):
    n = ints(s)[0]
    memo = {0: 1}

    def f(k):
        if k in memo:
            return memo[k]
        memo[k] = f(k // 2) + f(k // 3)
        return memo[k]
    return str(f(n))


def _halves_brute(k):
    return 1 if k == 0 else _halves_brute(k // 2) + _halves_brute(k // 3)


for _n in range(0, 300):
    assert sol_halves(f'{_n}\n') == str(_halves_brute(_n))

add('dp1-c-halves', 'Halves and thirds', T, 'recursion-to-dp', 1400, ['dp', 'memoization'],
    '<p>f(0) = 1, and for k ≥ 1, f(k) = f(⌊k/2⌋) + f(⌊k/3⌋). Print f(n). A table up to n is far too big, but a memo only ever holds the few values the recursion actually asks for.</p>',
    '<p>One integer n (0 ≤ n ≤ 10<sup>18</sup>).</p>',
    '<p>f(n). It fits in a signed 64-bit integer.</p>', sol_halves,
    samples=['2\n', '10\n'],
    edge=['0\n', '1\n', str(10 ** 18) + '\n', str(10 ** 18 - 1) + '\n'],
    rand=lambda: num_input(random.choice([random.randint(0, 1000), random.randint(1, 10 ** 18)])), n_rand=6)


def sol_no11(s):
    n = ints(s)[0]
    end0, end1 = 1, 1  # strings of length 1 ending in 0 / 1
    for _ in range(n - 1):
        end0, end1 = (end0 + end1) % MOD, end0
    return str((end0 + end1) % MOD)


for _n in range(1, 13):
    assert sol_no11(f'{_n}\n') == str(sum('11' not in ''.join(p) for p in product('01', repeat=_n)))

add('dp1-c-no-11', 'No two 1s together, counted', T, 'recursion-to-dp', 1000, ['dp', 'strings'],
    '<p>How many strings of 0s and 1s of length n have no two 1s next to each other? ' + 'Print the count modulo 10<sup>9</sup> + 7.</p>',
    '<p>One integer n (1 ≤ n ≤ 10<sup>6</sup>).</p>',
    '<p>The count, mod 10<sup>9</sup> + 7.</p>', sol_no11,
    samples=['3\n', '1\n'],
    edge=['2\n', '1000000\n'],
    rand=lambda: num_input(random.randint(1, 10 ** 6)), n_rand=6)


# ═════════════════════════════ Lesson 2: states and transitions ═════════════════════════════


def sol_stairs(s):
    n = ints(s)[0]
    a, b = 1, 1  # ways[0], ways[1]
    for _ in range(n - 1):
        a, b = b, (a + b) % MOD
    return str(b if n >= 1 else a)


assert sol_stairs('2\n') == '2' and sol_stairs('5\n') == '8'

add('dp1-c-stairs', 'Climbing stairs', T, 'states-transitions', 800, ['dp'],
    '<p>You climb a staircase of n steps, taking 1 or 2 steps at a time. In how many different ways can you reach the top? ' + 'Print it modulo 10<sup>9</sup> + 7.</p>',
    '<p>One integer n (1 ≤ n ≤ 10<sup>6</sup>).</p>',
    '<p>The number of ways, mod 10<sup>9</sup> + 7.</p>', sol_stairs,
    samples=['2\n', '5\n'],
    edge=['1\n', '3\n', '1000000\n'],
    rand=lambda: num_input(random.randint(1, 10 ** 6)), n_rand=5, viz='dp1-stairs')


def sol_stairs_set(s):
    v = ints(s)
    n, k = v[0], v[1]
    steps = v[2:2 + k]
    ways = [0] * (n + 1)
    ways[0] = 1
    for i in range(1, n + 1):
        t = 0
        for st in steps:
            if st <= i:
                t += ways[i - st]
        ways[i] = t % MOD
    return str(ways[n])


def _stairs_set_brute(n, steps):
    if n == 0:
        return 1
    return sum(_stairs_set_brute(n - st, steps) for st in steps if st <= n)


for _ in range(60):
    _k = chk.randint(1, 4)
    _st = sorted(chk.sample(range(1, 7), _k))
    _n = chk.randint(1, 14)
    assert sol_stairs_set(f'{_n} {_k}\n{fmt(_st)}\n') == str(_stairs_set_brute(_n, _st) % MOD)


def rand_stairs_set(nmax=10 ** 5):
    k = random.randint(1, 10)
    st = sorted(random.sample(range(1, 101), k))
    return f'{random.randint(1, nmax)} {k}\n{fmt(st)}\n'


add('dp1-c-stairs-set', 'Stairs with chosen steps', T, 'states-transitions', 1100, ['dp'],
    '<p>You climb n steps. In one move you may climb any number of steps from a given set S. In how many ordered ways can you land exactly on step n? ' + 'Print it modulo 10<sup>9</sup> + 7.</p>',
    '<p>The first line has n and k (1 ≤ n ≤ 10<sup>5</sup>, 1 ≤ k ≤ 10). The second line has the k distinct step sizes of S, each from 1 to 100.</p>',
    '<p>The number of ways, mod 10<sup>9</sup> + 7.</p>', sol_stairs_set,
    samples=['4 3\n1 2 3\n', '7 2\n2 4\n'],
    edge=['1 1\n2\n', '5 1\n1\n', '100000 10\n1 2 3 4 5 6 7 8 9 10\n'],
    rand=rand_stairs_set, n_rand=6)


def sol_min_cost_stairs(s):
    v = ints(s)
    n, c = v[0], v[1:]
    a, b = 0, 0  # best to stand on 0 and 1 (start on either for free)
    for i in range(2, n + 1):
        a, b = b, min(b + c[i - 1], a + c[i - 2])
    return str(b)


def _mcs_brute(c):
    n = len(c)

    def go(i):
        if i >= n:
            return 0
        return c[i] + min(go(i + 1), go(i + 2))
    return min(go(0), go(1))


for _ in range(80):
    _c = [chk.randint(0, 20) for _ in range(chk.randint(2, 12))]
    assert sol_min_cost_stairs(arr_input(_c)) == str(_mcs_brute(_c))

add('dp1-c-min-cost-stairs', 'Cheapest way up', T, 'states-transitions', 1000, ['dp'],
    '<p>Step i of a staircase costs c<sub>i</sub> to stand on (steps 0 … n − 1). You start on step 0 or step 1 for free, pay the cost of each step you leave, and climb 1 or 2 steps at a time. The top is just past step n − 1. What is the least total cost to reach the top?</p>',
    '<p>The first line has n (2 ≤ n ≤ 10<sup>5</sup>). The second line has c<sub>0</sub> … c<sub>n−1</sub> (0 ≤ c<sub>i</sub> ≤ 10<sup>4</sup>).</p>',
    '<p>The least cost.</p>', sol_min_cost_stairs,
    samples=['3\n10 15 20\n', '10\n1 100 1 1 1 100 1 1 100 1\n'],
    edge=['2\n5 3\n', '2\n0 0\n', '5\n10000 10000 10000 10000 10000\n'],
    rand=lambda: arr_input([random.randint(0, 10 ** 4) for _ in range(random.randint(2, 1000))]), n_rand=6,
    large=lambda: arr_input([random.randint(0, 10 ** 4) for _ in range(100000)]), viz='dp1-min-cost')


def sol_broken(s):
    v = ints(s)
    n, m = v[0], v[1]
    bad = set(v[2:2 + m])
    a, b = 1, (0 if 1 in bad else 1)  # ways[0], ways[1]
    if n == 1:
        return str(b)
    for i in range(2, n + 1):
        a, b = b, (0 if i in bad else (a + b) % MOD)
    return str(b)


def _broken_brute(n, bad):
    if n < 0 or n in bad:
        return 0
    if n == 0:
        return 1
    return _broken_brute(n - 1, bad) + _broken_brute(n - 2, bad)


for _ in range(80):
    _n = chk.randint(1, 15)
    _bad = sorted(chk.sample(range(1, _n), chk.randint(0, max(0, min(4, _n - 1))))) if _n > 1 else []
    assert sol_broken(f'{_n} {len(_bad)}\n{fmt(_bad)}\n') == str(_broken_brute(_n, set(_bad)))


def rand_broken(nmax=10 ** 5):
    n = random.randint(2, nmax)
    m = random.randint(0, min(n - 1, 50))
    bad = sorted(random.sample(range(1, n), m))
    return f'{n} {m}\n{fmt(bad)}\n'


add('dp1-c-broken-steps', 'Broken steps', T, 'states-transitions', 1100, ['dp'],
    '<p>A staircase has n steps; some of them (never the top, step n) are broken and cannot be stood on. Climbing 1 or 2 steps at a time from the ground (step 0), in how many ways can you reach step n? ' + 'Print it modulo 10<sup>9</sup> + 7.</p>',
    '<p>The first line has n and m (1 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m &lt; n). The second line has the m broken steps in increasing order, each from 1 to n − 1 (the line may be empty).</p>',
    '<p>The number of ways, mod 10<sup>9</sup> + 7.</p>', sol_broken,
    samples=['6 1\n3\n', '5 2\n2 3\n'],
    edge=['1 0\n\n', '2 1\n1\n', '100000 0\n\n'],
    rand=rand_broken, n_rand=6)


def sol_dice(s):
    n = ints(s)[0]
    ways = [0] * (n + 1)
    ways[0] = 1
    for i in range(1, n + 1):
        ways[i] = sum(ways[max(0, i - 6):i]) % MOD
    return str(ways[n])


def _dice_brute(n):
    return 1 if n == 0 else sum(_dice_brute(n - f) for f in range(1, 7) if f <= n)


for _n in range(1, 15):
    assert sol_dice(f'{_n}\n') == str(_dice_brute(_n))

add('dp1-c-dice-sum', 'Dice sums', T, 'states-transitions', 1100, ['dp'],
    '<p>You throw a die (faces 1 to 6) again and again and add up the results. In how many ordered sequences of throws is the total exactly n? For n = 3 there are 4: 1+1+1, 1+2, 2+1 and 3. ' + 'Print the count modulo 10<sup>9</sup> + 7.</p>',
    '<p>One integer n (1 ≤ n ≤ 10<sup>6</sup>).</p>',
    '<p>The count, mod 10<sup>9</sup> + 7.</p>', sol_dice,
    samples=['3\n', '7\n'],
    edge=['1\n', '6\n', '1000000\n'],
    rand=lambda: num_input(random.randint(1, 10 ** 6)), n_rand=4)


def sol_tiles(s):
    n = ints(s)[0]
    f = [1, 1, 2] + [0] * max(0, n - 2)
    for i in range(3, n + 1):
        f[i] = (2 * f[i - 1] + f[i - 3]) % MOD
    return str(f[n])


def _tiles_brute(n):
    # profile DP over columns: mask of cells of column i already covered
    from functools import lru_cache

    @lru_cache(None)
    def go(i, m):  # m: bit0 top, bit1 bottom of column i already filled
        if i == n:
            return 1 if m == 0 else 0
        if m == 3:
            return go(i + 1, 0)
        r = 0
        if m == 0:
            r += go(i + 1, 0)            # vertical domino
            if i + 1 < n:
                r += go(i + 2, 0)        # two horizontal dominoes
                r += go(i + 1, 1)        # L: both cells here + top of next
                r += go(i + 1, 2)        # L: both cells here + bottom of next
        elif m == 1:  # top filled, bottom empty
            if i + 1 < n:
                r += go(i + 1, 2)        # horizontal on bottom
                r += go(i + 1, 3)        # L: bottom here + both of next
        else:
            if i + 1 < n:
                r += go(i + 1, 1)
                r += go(i + 1, 3)
        return r
    return go(0, 0)


for _n in range(1, 13):
    assert sol_tiles(f'{_n}\n') == str(_tiles_brute(_n) % MOD), _n

add('dp1-c-tiles', 'Dominoes and L-pieces', T, 'states-transitions', 1500, ['dp', 'counting'],
    '<p>Fill a board of 2 rows and n columns with two kinds of pieces: a 2×1 domino (either way round) and an L-shaped piece of three cells (in any of its four turns). Pieces may not overlap or stick out. In how many ways can the board be filled? ' + 'Print it modulo 10<sup>9</sup> + 7.</p>',
    '<p>One integer n (1 ≤ n ≤ 10<sup>6</sup>).</p>',
    '<p>The number of fillings, mod 10<sup>9</sup> + 7.</p>', sol_tiles,
    samples=['3\n', '1\n'],
    edge=['2\n', '4\n', '1000000\n'],
    rand=lambda: num_input(random.randint(1, 10 ** 6)), n_rand=4)


def sol_to_one(s):
    n = ints(s)[0]
    best = [0] * (n + 1)
    for i in range(2, n + 1):
        b = best[i - 1]
        if i % 2 == 0 and best[i // 2] < b:
            b = best[i // 2]
        if i % 3 == 0 and best[i // 3] < b:
            b = best[i // 3]
        best[i] = b + 1
    return str(best[n])


def _to_one_brute(n):
    from collections import deque
    dist = {n: 0}
    q = deque([n])
    while q:
        x = q.popleft()
        if x == 1:
            return dist[x]
        for y in [x - 1] + ([x // 2] if x % 2 == 0 else []) + ([x // 3] if x % 3 == 0 else []):
            if y >= 1 and y not in dist:
                dist[y] = dist[x] + 1
                q.append(y)


for _n in range(1, 400):
    assert sol_to_one(f'{_n}\n') == str(_to_one_brute(_n))

add('dp1-c-to-one', 'Down to one', T, 'states-transitions', 1100, ['dp'],
    '<p>Starting from n, in one move you may subtract 1, divide by 2 (if n is even) or divide by 3 (if n is divisible by 3). What is the fewest number of moves to reach 1? Always halving when possible is not optimal: for 10 it gives 10 → 5 → 4 → 2 → 1, but 10 → 9 → 3 → 1 is shorter.</p>',
    '<p>One integer n (1 ≤ n ≤ 10<sup>6</sup>).</p>',
    '<p>The fewest moves.</p>', sol_to_one,
    samples=['10\n', '1\n'],
    edge=['2\n', '3\n', '1000000\n', '999999\n'],
    rand=lambda: num_input(random.randint(1, 10 ** 6)), n_rand=4)


# ═════════════════════════════ Lesson 3: memo or table ═════════════════════════════


def sol_digits(s):
    n = ints(s)[0]
    best = [0] * (n + 1)
    for i in range(1, n + 1):
        b = 10 ** 9
        x = i
        while x:
            d = x % 10
            x //= 10
            if d and best[i - d] < b:
                b = best[i - d]
        best[i] = b + 1
    return str(best[n])


def _digits_brute(n):
    from collections import deque
    dist = {n: 0}
    q = deque([n])
    while q:
        x = q.popleft()
        if x == 0:
            return dist[0]
        for d in set(str(x)):
            y = x - int(d)
            if d != '0' and y not in dist:
                dist[y] = dist[x] + 1
                q.append(y)


for _n in range(0, 300):
    assert sol_digits(f'{_n}\n') == str(_digits_brute(_n))

add('dp1-c-remove-digits', 'Subtract a digit', T, 'memo-vs-table', 1200, ['dp'],
    '<p>You have a number n. In one move you subtract one of its non-zero digits from it. What is the fewest number of moves to reach 0? For 27: 27 → 20 → 18 → 10 → 9 → 0, five moves.</p>',
    '<p>One integer n (0 ≤ n ≤ 10<sup>6</sup>).</p>',
    '<p>The fewest moves.</p>', sol_digits,
    samples=['27\n', '9\n'],
    edge=['0\n', '1\n', '10\n', '1000000\n'],
    rand=lambda: num_input(random.randint(0, 10 ** 6)), n_rand=3)


def sol_queries(s):
    v = ints(s)
    q = v[0]
    ns = v[1:1 + q]
    top = max(ns)
    ways = [0] * (top + 1)
    ways[0] = 1
    for i in range(1, top + 1):
        ways[i] = (ways[i - 1] + (ways[i - 2] if i >= 2 else 0) + (ways[i - 3] if i >= 3 else 0)) % MOD
    return '\n'.join(str(ways[x]) for x in ns)


assert sol_queries('3\n1\n3\n4\n') == '1\n4\n7'


def rand_queries(q=None, top=10 ** 6):
    q = q or random.randint(1, 300)
    return f'{q}\n' + '\n'.join(str(random.randint(1, top)) for _ in range(q)) + '\n'


add('dp1-c-many-questions', 'One table, many questions', T, 'memo-vs-table', 1000, ['dp', 'precomputation'],
    '<p>You climb n steps taking 1, 2 or 3 steps at a time. You are asked q times, each time for a different n: in how many ways can you reach the top? ' + 'Print each answer modulo 10<sup>9</sup> + 7. Fill one table once, then answer every question by looking it up.</p>',
    '<p>The first line has q (1 ≤ q ≤ 10<sup>5</sup>). Each of the next q lines has one n (1 ≤ n ≤ 10<sup>6</sup>).</p>',
    '<p>q lines, the answers in order.</p>', sol_queries,
    samples=['3\n1\n3\n4\n'],
    edge=['1\n1000000\n', '2\n2\n2\n'],
    rand=rand_queries, n_rand=4,
    large=lambda: rand_queries(30000), viz='dp1-bottomup')


def sol_break(s):
    n = ints(s)[0]
    best = [0, 1] + [0] * (n - 1)
    for i in range(2, n + 1):
        b = 0
        for j in range(1, i):
            b = max(b, j * max(i - j, best[i - j]))
        best[i] = b
    return str(best[n])


def _break_brute(n):
    # all partitions into at least two parts
    best = 0

    def go(rem, mn, parts, prod):
        nonlocal best
        if rem == 0:
            if parts >= 2:
                best = max(best, prod)
            return
        for p in range(mn, rem + 1):
            go(rem - p, p, parts + 1, prod * p)
    go(n, 1, 0, 1)
    return best


for _n in range(2, 30):
    assert sol_break(f'{_n}\n') == str(_break_brute(_n))

add('dp1-c-break-number', 'Break a number', T, 'memo-vs-table', 1200, ['dp', 'math'],
    '<p>Split n into a sum of at least two positive integers so that their product is as large as possible. Print that product. For 10: 3 + 3 + 4 gives 36.</p>',
    '<p>One integer n (2 ≤ n ≤ 58).</p>',
    '<p>The largest product. It fits in a signed 64-bit integer.</p>', sol_break,
    samples=['10\n', '2\n'],
    edge=['3\n', '4\n', '58\n', '57\n'],
    rand=lambda: num_input(random.randint(2, 58)), n_rand=5)


def sol_squares(s):
    n = ints(s)[0]
    sq = [k * k for k in range(1, int(n ** 0.5) + 2) if k * k <= n]
    best = [0] + [n] * n
    for i in range(1, n + 1):
        b = i
        for q in sq:
            if q > i:
                break
            if best[i - q] < b:
                b = best[i - q]
        best[i] = b + 1
    return str(best[n])


def _squares_brute(n):
    from collections import deque
    dist = {n: 0}
    q = deque([n])
    while q:
        x = q.popleft()
        if x == 0:
            return dist[0]
        k = 1
        while k * k <= x:
            y = x - k * k
            if y not in dist:
                dist[y] = dist[x] + 1
                q.append(y)
            k += 1


for _n in range(1, 200):
    assert sol_squares(f'{_n}\n') == str(_squares_brute(_n))

add('dp1-c-squares', 'Fewest square numbers', T, 'memo-vs-table', 1300, ['dp', 'math'],
    '<p>What is the fewest number of perfect squares (1, 4, 9, 16, …) that add up to n? A square may be used more than once. For 12: 4 + 4 + 4, three squares.</p>',
    '<p>One integer n (1 ≤ n ≤ 10<sup>4</sup>).</p>',
    '<p>The fewest squares.</p>', sol_squares,
    samples=['12\n', '13\n'],
    edge=['1\n', '7\n', '10000\n', '9999\n'],
    rand=lambda: num_input(random.randint(1, 10 ** 4)), n_rand=5)


# ═════════════════════════════ Lesson 4: 1D DP ═════════════════════════════


def robber_line(a):
    prev2, prev1 = 0, 0
    for x in a:
        prev2, prev1 = prev1, max(prev1, prev2 + x)
    return prev1


def sol_robber(s):
    v = ints(s)
    return str(robber_line(v[1:1 + v[0]]))


def _robber_brute(a, circle=False):
    n = len(a)
    best = 0
    for m in range(1 << n):
        if m & (m >> 1):
            continue
        if circle and n > 1 and (m & 1) and (m >> (n - 1)) & 1:
            continue
        best = max(best, sum(a[i] for i in range(n) if m >> i & 1))
    return best


for _ in range(100):
    _a = [chk.randint(0, 30) for _ in range(chk.randint(1, 12))]
    assert sol_robber(arr_input(_a)) == str(_robber_brute(_a))


def rand_money(nmax=1000, vmax=10 ** 4):
    return arr_input([random.randint(0, vmax) for _ in range(random.randint(1, nmax))])


add('dp1-c-robber', 'Robbing a street', T, 'one-d-dp', 1100, ['dp'],
    '<p>Houses stand in a row; house i holds a<sub>i</sub> rupees. Taking money from two neighbouring houses sets off an alarm. What is the most money you can take?</p>',
    '<p>The first line has n (1 ≤ n ≤ 10<sup>5</sup>). The second line has a<sub>1</sub> … a<sub>n</sub> (0 ≤ a<sub>i</sub> ≤ 10<sup>4</sup>).</p>',
    '<p>The most money. It fits in a signed 32-bit integer.</p>', sol_robber,
    samples=['5\n2 7 9 3 1\n', '4\n1 2 3 1\n'],
    edge=['1\n5\n', '2\n3 9\n', '3\n0 0 0\n'],
    rand=rand_money, n_rand=6,
    large=lambda: arr_input([random.randint(0, 10 ** 4) for _ in range(100000)]), viz='dp1-robber')


def sol_robber_circle(s):
    v = ints(s)
    a = v[1:1 + v[0]]
    if len(a) == 1:
        return str(a[0])
    return str(max(robber_line(a[1:]), robber_line(a[:-1])))


for _ in range(100):
    _a = [chk.randint(0, 30) for _ in range(chk.randint(1, 12))]
    assert sol_robber_circle(arr_input(_a)) == str(_robber_brute(_a, True))

add('dp1-c-robber-circle', 'Robbing a ring of houses', T, 'one-d-dp', 1300, ['dp'],
    '<p>The same as robbing a street, but the houses stand in a circle: the first and the last house are neighbours too. What is the most money you can take without robbing two neighbours?</p>',
    '<p>The first line has n (1 ≤ n ≤ 10<sup>5</sup>). The second line has a<sub>1</sub> … a<sub>n</sub> (0 ≤ a<sub>i</sub> ≤ 10<sup>4</sup>).</p>',
    '<p>The most money.</p>', sol_robber_circle,
    samples=['3\n2 3 2\n', '4\n1 2 3 1\n'],
    edge=['1\n7\n', '2\n4 9\n', '3\n5 1 5\n'],
    rand=rand_money, n_rand=6,
    large=lambda: arr_input([random.randint(0, 10 ** 4) for _ in range(100000)]), viz='dp1-robber')


def sol_decode(s):
    t = s.split()[0]
    n = len(t)
    prev2, prev1 = 1, 1 if t[0] != '0' else 0  # ways[0], ways[1]
    for i in range(2, n + 1):
        cur = 0
        if t[i - 1] != '0':
            cur += prev1
        if t[i - 2] == '1' or (t[i - 2] == '2' and t[i - 1] <= '6'):
            cur += prev2
        prev2, prev1 = prev1, cur % MOD
    return str(prev1)


def _decode_brute(t):
    if not t:
        return 1
    r = 0
    if t[0] != '0':
        r += _decode_brute(t[1:])
        if len(t) >= 2 and 10 <= int(t[:2]) <= 26:
            r += _decode_brute(t[2:])
    return r


for _ in range(300):
    _t = ''.join(chk.choice('0112226789') for _ in range(chk.randint(1, 14)))
    assert sol_decode(_t + '\n') == str(_decode_brute(_t)), _t


def rand_digits(nmax=1000):
    n = random.randint(1, nmax)
    # mostly decodable: avoid 0 after 0 or after 3..9 most of the time
    out = []
    for i in range(n):
        if out and out[-1] in '12' and random.random() < 0.15:
            out.append('0')
        else:
            out.append(random.choice('1111222345678926'))
    return ''.join(out) + '\n'


add('dp1-c-decode', 'Decode a message', T, 'one-d-dp', 1300, ['dp', 'strings'],
    '<p>Letters were coded as numbers, A = 1, B = 2, …, Z = 26, and written together with no gaps. Given the digits, in how many ways can they be read back as letters? "226" can be BBF, VF or BZ. A piece may not start with 0. ' + 'Print the count modulo 10<sup>9</sup> + 7 (it may be 0).</p>',
    '<p>One line with a string of digits, length 1 to 10<sup>5</sup>.</p>',
    '<p>The number of readings, mod 10<sup>9</sup> + 7.</p>', sol_decode,
    samples=['226\n', '06\n'],
    edge=['0\n', '10\n', '100\n', '2101\n', '1' * 100000 + '\n'],
    rand=rand_digits, n_rand=6,
    large=lambda: ''.join(random.choice('1212126') for _ in range(100000)) + '\n', viz='dp1-decode')


def frog(h, k):
    n = len(h)
    cost = [0] + [None] * (n - 1)
    for j in range(1, n):
        cost[j] = min(cost[i] + abs(h[j] - h[i]) for i in range(max(0, j - k), j))
    return cost[-1]


def sol_frog2(s):
    v = ints(s)
    return str(frog(v[1:1 + v[0]], 2))


def sol_frogk(s):
    v = ints(s)
    n, k = v[0], v[1]
    return str(frog(v[2:2 + n], k))


def _frog_brute(h, k):
    n = len(h)

    @lru_cache(None)
    def go(i):
        if i == n - 1:
            return 0
        return min(abs(h[j] - h[i]) + go(j) for j in range(i + 1, min(n, i + k + 1)))
    return go(0)


for _ in range(100):
    _h = [chk.randint(1, 50) for _ in range(chk.randint(1, 12))]
    _k = chk.randint(1, 4)
    assert sol_frogk(arr_input(_h, str(_k))) == str(_frog_brute(tuple(_h), _k))
    assert sol_frog2(arr_input(_h)) == str(_frog_brute(tuple(_h), 2))

add('dp1-c-frog', 'Frog on stones', T, 'one-d-dp', 1000, ['dp'],
    '<p>Stones 1 … n stand in a row; stone i has height h<sub>i</sub>. A frog on stone i can jump to stone i + 1 or i + 2, paying |h<sub>i</sub> − h<sub>j</sub>| for a jump to stone j. What is the least total cost to get from stone 1 to stone n?</p>',
    '<p>The first line has n (1 ≤ n ≤ 10<sup>5</sup>). The second line has h<sub>1</sub> … h<sub>n</sub> (1 ≤ h<sub>i</sub> ≤ 10<sup>4</sup>).</p>',
    '<p>The least cost.</p>', sol_frog2,
    samples=['4\n10 30 40 20\n', '6\n30 10 60 10 60 50\n'],
    edge=['1\n5\n', '2\n10 10\n', '3\n1 10000 1\n'],
    rand=lambda: arr_input([random.randint(1, 10 ** 4) for _ in range(random.randint(1, 1000))]), n_rand=6,
    large=lambda: arr_input([random.randint(1, 10 ** 4) for _ in range(100000)]), viz='dp1-frog')


def rand_frogk(nmax=1000, kmax=100):
    n = random.randint(1, nmax)
    return arr_input([random.randint(1, 10 ** 4) for _ in range(n)], str(random.randint(1, kmax)))


add('dp1-c-frog-k', 'Frog with long jumps', T, 'one-d-dp', 1200, ['dp'],
    '<p>The same frog, but now it can jump from stone i to any of the stones i + 1, i + 2, …, i + k. Each jump to stone j costs |h<sub>i</sub> − h<sub>j</sub>|. What is the least total cost from stone 1 to stone n?</p>',
    '<p>The first line has n and k (1 ≤ n ≤ 10<sup>5</sup>, 1 ≤ k ≤ 100). The second line has h<sub>1</sub> … h<sub>n</sub> (1 ≤ h<sub>i</sub> ≤ 10<sup>4</sup>).</p>',
    '<p>The least cost.</p>', sol_frogk,
    samples=['5 3\n10 30 40 50 20\n', '3 1\n10 20 10\n'],
    edge=['1 100\n5\n', '2 100\n10 1\n', '10 100\n1 2 3 4 5 6 7 8 9 10\n'],
    rand=rand_frogk, n_rand=6,
    large=lambda: arr_input([random.randint(1, 10 ** 4) for _ in range(20000)], '100'), viz='dp1-frog')


def sol_kadane(s):
    v = ints(s)
    a = v[1:1 + v[0]]
    best = cur = a[0]
    for x in a[1:]:
        cur = x + max(0, cur)
        best = max(best, cur)
    return str(best)


for _ in range(100):
    _a = [chk.randint(-20, 20) for _ in range(chk.randint(1, 12))]
    assert sol_kadane(arr_input(_a)) == str(max(sum(_a[i:j]) for i in range(len(_a)) for j in range(i + 1, len(_a) + 1)))


def rand_signed(nmax=1000, vmax=10 ** 9):
    return arr_input([random.randint(-vmax, vmax) for _ in range(random.randint(1, nmax))])


add('dp1-c-max-subarray', 'Best stretch of days', T, 'one-d-dp', 1000, ['dp', 'kadane'],
    '<p>Day i brought a profit of a<sub>i</sub> (negative for a loss). Choose a non-empty stretch of consecutive days with the largest total profit, and print that total.</p>',
    '<p>The first line has n (1 ≤ n ≤ 10<sup>5</sup>). The second line has a<sub>1</sub> … a<sub>n</sub> (|a<sub>i</sub>| ≤ 10<sup>9</sup>).</p>',
    '<p>The largest total. Use 64-bit integers.</p>', sol_kadane,
    samples=['9\n-2 1 -3 4 -1 2 1 -5 4\n', '3\n-5 -2 -7\n'],
    edge=['1\n-1000000000\n', '2\n1000000000 1000000000\n', '5\n0 0 0 0 0\n'],
    rand=rand_signed, n_rand=6,
    large=lambda: arr_input([random.randint(-10 ** 9, 10 ** 9) for _ in range(60000)]))


def sol_earn(s):
    v = ints(s)
    a = v[1:1 + v[0]]
    top = max(a)
    gain = [0] * (top + 1)
    for x in a:
        gain[x] += x
    return str(robber_line(gain))


def _earn_brute(a):
    vals = sorted(set(a))
    best = 0
    for m in range(1 << len(vals)):
        pick = [vals[i] for i in range(len(vals)) if m >> i & 1]
        if any(pick[i + 1] == pick[i] + 1 for i in range(len(pick) - 1)):
            continue
        best = max(best, sum(x * a.count(x) for x in pick))
    return best


for _ in range(100):
    _a = [chk.randint(1, 10) for _ in range(chk.randint(1, 10))]
    assert sol_earn(arr_input(_a)) == str(_earn_brute(_a))

add('dp1-c-delete-earn', 'Take a number, lose its neighbours', T, 'one-d-dp', 1400, ['dp'],
    '<p>You have n numbers. In one move you pick a number x, earn x points and remove it, and every copy of x − 1 and x + 1 is removed too (earning nothing). Repeat while numbers remain. What is the most points you can earn?</p>',
    '<p>The first line has n (1 ≤ n ≤ 10<sup>5</sup>). The second line has the numbers, each from 1 to 10<sup>4</sup>.</p>',
    '<p>The most points. Use 64-bit integers.</p>', sol_earn,
    samples=['3\n3 4 2\n', '6\n2 2 3 3 3 4\n'],
    edge=['1\n10000\n', '2\n1 2\n', '4\n5 5 5 5\n'],
    rand=lambda: arr_input([random.randint(1, random.choice([10, 100, 10 ** 4])) for _ in range(random.randint(1, 1000))]), n_rand=6,
    large=lambda: arr_input([random.randint(1, 10 ** 4) for _ in range(100000)]), viz='dp1-robber')


def sol_three(s):
    v = ints(s)
    n = v[0]
    best = [0, 0, 0]
    for d in range(n):
        a, b, c = v[1 + 3 * d:4 + 3 * d]
        best = [a + max(best[1], best[2]), b + max(best[0], best[2]), c + max(best[0], best[1])]
    return str(max(best))


for _ in range(80):
    _n = chk.randint(1, 7)
    _g = [[chk.randint(1, 20) for _ in range(3)] for _ in range(_n)]
    _want = max(sum(_g[d][p[d]] for d in range(_n)) for p in product(range(3), repeat=_n)
                if all(p[d] != p[d + 1] for d in range(_n - 1)))
    assert sol_three(f'{_n}\n' + '\n'.join(fmt(r) for r in _g) + '\n') == str(_want)


def rand_three(nmax=1000, exact=False):
    n = nmax if exact else random.randint(1, nmax)
    return f'{n}\n' + '\n'.join(fmt([random.randint(1, 10 ** 4) for _ in range(3)]) for _ in range(n)) + '\n'


add('dp1-c-three-activities', 'Never the same twice in a row', T, 'one-d-dp', 1300, ['dp'],
    '<p>Each of n days of a holiday you do one of three activities: swim, hike or read. On day i they give a<sub>i</sub>, b<sub>i</sub> and c<sub>i</sub> points of happiness. You never do the same activity on two days in a row. What is the most total happiness?</p>',
    '<p>The first line has n (1 ≤ n ≤ 10<sup>5</sup>). Each of the next n lines has a<sub>i</sub> b<sub>i</sub> c<sub>i</sub> (1 ≤ each ≤ 10<sup>4</sup>).</p>',
    '<p>The most happiness.</p>', sol_three,
    samples=['3\n10 40 70\n20 50 80\n30 60 90\n', '1\n100 10 1\n'],
    edge=['2\n5 5 5\n5 5 5\n', '2\n10 1 1\n10 1 1\n'],
    rand=rand_three, n_rand=6, large=lambda: rand_three(40000, exact=True))


def sol_max_product(s):
    v = ints(s)
    a = v[1:1 + v[0]]
    hi = lo = best = a[0]
    for x in a[1:]:
        cand = (x, hi * x, lo * x)
        hi, lo = max(cand), min(cand)
        best = max(best, hi)
    return str(best)


for _ in range(200):
    _a = [chk.randint(-4, 4) for _ in range(chk.randint(1, 10))]
    _want = None
    for i in range(len(_a)):
        p = 1
        for j in range(i, len(_a)):
            p *= _a[j]
            _want = p if _want is None else max(_want, p)
    assert sol_max_product(arr_input(_a)) == str(_want)


def rand_product(nmax=50):
    # products stay below 2^53 (exact even as a double): at most 50 numbers of size ≤ 2 in absolute value, plus zeros
    n = random.randint(1, nmax)
    return arr_input([random.choice([-2, -1, 0, 1, 2, 2, -2, 1]) for _ in range(n)])


add('dp1-c-max-product', 'Largest product stretch', T, 'one-d-dp', 1500, ['dp'],
    '<p>Find the non-empty stretch of consecutive numbers whose product is largest, and print that product. Negative numbers matter: two of them make a positive.</p>',
    '<p>The first line has n (1 ≤ n ≤ 50). The second line has n integers, each from −2 to 2 (so every product is below 2<sup>53</sup>).</p>',
    '<p>The largest product.</p>', sol_max_product,
    samples=['4\n2 -1 2 -2\n', '3\n-2 0 -1\n'],
    edge=['1\n-2\n', '2\n-2 -2\n', '50\n' + ' '.join(['2'] * 50) + '\n', '5\n-1 -1 -1 -1 -1\n'],
    rand=rand_product, n_rand=7)


# ═════════════════════════════ Lesson 5: grid paths ═════════════════════════════


def read_grid(s):
    lines = s.split('\n')
    r, c = map(int, lines[0].split())
    return r, c, [lines[1 + i][:c] for i in range(r)]


def sol_grid_count(s):
    r, c = ints(s)[:2]
    row = [1] * c
    for _ in range(1, r):
        for j in range(1, c):
            row[j] = (row[j] + row[j - 1]) % MOD
    return str(row[-1])


assert sol_grid_count('3 7\n') == '28' and sol_grid_count('3 3\n') == '6'

add('dp1-c-grid-count', 'Routes across a grid', T, 'grid-paths', 900, ['dp', 'grid'],
    '<p>A robot stands in the top-left cell of a grid with r rows and c columns and moves only right or down. In how many ways can it reach the bottom-right cell? ' + 'Print it modulo 10<sup>9</sup> + 7.</p>',
    '<p>One line with r and c (1 ≤ r, c ≤ 1000).</p>',
    '<p>The number of routes, mod 10<sup>9</sup> + 7.</p>', sol_grid_count,
    samples=['3 7\n', '3 3\n'],
    edge=['1 1\n', '1 1000\n', '1000 1\n', '1000 1000\n'],
    rand=lambda: num_input(random.randint(1, 1000), random.randint(1, 1000)), n_rand=4, viz='dp1-grid-paths')


def sol_grid_walls(s):
    r, c, g = read_grid(s)
    row = [0] * c
    row[0] = 1 if g[0][0] == '.' else 0
    for i in range(r):
        for j in range(c):
            if g[i][j] == '#':
                row[j] = 0
            elif j:
                row[j] = (row[j] + row[j - 1]) % MOD
    return str(row[-1])


def _walls_brute(r, c, g):
    @lru_cache(None)
    def go(i, j):
        if i >= r or j >= c or g[i][j] == '#':
            return 0
        if (i, j) == (r - 1, c - 1):
            return 1
        return go(i + 1, j) + go(i, j + 1)
    return go(0, 0)


def rand_walls(rmax=8, cmax=8, p=None):
    r, c = random.randint(1, rmax), random.randint(1, cmax)
    p = random.choice([0.1, 0.2, 0.3]) if p is None else p
    g = [''.join('#' if random.random() < p else '.' for _ in range(c)) for _ in range(r)]
    return f'{r} {c}\n' + '\n'.join(g) + '\n'


_saved = random.getstate()
random.seed(99)
for _ in range(150):
    _s = rand_walls()
    assert sol_grid_walls(_s) == str(_walls_brute(*read_grid(_s)) % MOD)
random.setstate(_saved)

add('dp1-c-grid-walls', 'Routes around walls', T, 'grid-paths', 1100, ['dp', 'grid'],
    '<p>A grid has r rows and c columns; <code>.</code> is free and <code>#</code> is a wall. Moving only right or down through free cells, in how many ways can you go from the top-left cell to the bottom-right cell? Either corner may be a wall (then the answer is 0). ' + 'Print it modulo 10<sup>9</sup> + 7.</p>',
    '<p>The first line has r and c (1 ≤ r, c ≤ 500). Then r lines of c characters.</p>',
    '<p>The number of routes, mod 10<sup>9</sup> + 7.</p>', sol_grid_walls,
    samples=['4 4\n....\n.#..\n...#\n....\n', '2 2\n.#\n#.\n'],
    edge=['1 1\n.\n', '1 1\n#\n', '3 3\n...\n...\n..#\n', '1 5\n..#..\n'],
    rand=lambda: rand_walls(60, 60), n_rand=6,
    large=lambda: rand_walls(500, 500, 0.05) if False else '500 500\n' + '\n'.join(''.join('#' if random.random() < 0.04 else '.' for _ in range(500)) for _ in range(500)) + '\n',
    viz='dp1-grid-obstacles')


def read_num_grid(s):
    v = ints(s)
    r, c = v[0], v[1]
    return r, c, [v[2 + i * c:2 + (i + 1) * c] for i in range(r)]


def sol_min_path(s):
    r, c, g = read_num_grid(s)
    INF = float('inf')
    row = [INF] * c
    row[0] = 0
    for i in range(r):
        row[0] += g[i][0]
        for j in range(1, c):
            row[j] = g[i][j] + min(row[j], row[j - 1])
    return str(row[-1])


def _all_paths(r, c):
    for m in combinations(range(r + c - 2), r - 1):
        yield ['D' if k in m else 'R' for k in range(r + c - 2)]


def _path_sums(r, c, g):
    for p in _all_paths(r, c):
        i = j = 0
        t = g[0][0]
        for mv in p:
            if mv == 'D':
                i += 1
            else:
                j += 1
            t += g[i][j]
        yield t, ''.join(p)


def num_grid_input(r, c, lo, hi):
    return f'{r} {c}\n' + '\n'.join(fmt([random.randint(lo, hi) for _ in range(c)]) for _ in range(r)) + '\n'


for _ in range(80):
    _r, _c = chk.randint(1, 5), chk.randint(1, 5)
    _g = [[chk.randint(0, 9) for _ in range(_c)] for _ in range(_r)]
    _s = f'{_r} {_c}\n' + '\n'.join(fmt(x) for x in _g) + '\n'
    assert sol_min_path(_s) == str(min(t for t, _ in _path_sums(_r, _c, _g)))

add('dp1-c-min-path', 'Cheapest route through a grid', T, 'grid-paths', 1100, ['dp', 'grid'],
    '<p>Each cell of an r × c grid has a cost. Moving only right or down from the top-left to the bottom-right cell, you pay the cost of every cell you stand on, both corners included. What is the least total cost?</p>',
    '<p>The first line has r and c (1 ≤ r, c ≤ 500). Then r lines of c integers, each from 0 to 1000.</p>',
    '<p>The least cost.</p>', sol_min_path,
    samples=['3 3\n1 3 1\n1 5 1\n4 2 1\n', '2 3\n1 2 3\n4 5 6\n'],
    edge=['1 1\n7\n', '1 4\n1 2 3 4\n', '4 1\n1\n2\n3\n4\n'],
    rand=lambda: num_grid_input(random.randint(1, 60), random.randint(1, 60), 0, 1000), n_rand=6,
    large=lambda: num_grid_input(300, 300, 0, 1000), viz='dp1-min-path')


def sol_gold(s):
    r, c, g = read_num_grid(s)
    # suffix table: best[i][j] = most gold from (i, j) to the corner
    best = [[0] * c for _ in range(r)]
    for i in range(r - 1, -1, -1):
        for j in range(c - 1, -1, -1):
            nxt = []
            if i + 1 < r:
                nxt.append(best[i + 1][j])
            if j + 1 < c:
                nxt.append(best[i][j + 1])
            best[i][j] = g[i][j] + (max(nxt) if nxt else 0)
    i = j = 0
    path = []
    while (i, j) != (r - 1, c - 1):
        if i + 1 < r and (j + 1 >= c or best[i + 1][j] >= best[i][j + 1]):
            path.append('D')
            i += 1
        else:
            path.append('R')
            j += 1
    return f'{best[0][0]}\n{"".join(path)}'


for _ in range(80):
    _r, _c = chk.randint(1, 5), chk.randint(1, 5)
    _g = [[chk.randint(0, 3) for _ in range(_c)] for _ in range(_r)]
    _s = f'{_r} {_c}\n' + '\n'.join(fmt(x) for x in _g) + '\n'
    _sums = list(_path_sums(_r, _c, _g))
    _m = max(t for t, _ in _sums)
    _p = min(p for t, p in _sums if t == _m)
    assert sol_gold(_s) == f'{_m}\n{_p}', (_s, sol_gold(_s), _m, _p)

add('dp1-c-gold-route', 'Collect the most gold', T, 'grid-paths', 1400, ['dp', 'grid', 'reconstruction'],
    '<p>Each cell of an r × c grid holds some gold. Moving only right (<code>R</code>) or down (<code>D</code>) from the top-left to the bottom-right cell, you collect the gold of every cell you stand on. Print the most gold you can collect, and on the next line the route as a string of <code>R</code> and <code>D</code>. If several routes collect the most, print the one that comes first in dictionary order (<code>D</code> before <code>R</code>). For a 1 × 1 grid, the route is an empty line.</p>',
    '<p>The first line has r and c (1 ≤ r, c ≤ 300). Then r lines of c integers, each from 0 to 1000.</p>',
    '<p>The most gold, then the route.</p>', sol_gold,
    samples=['3 3\n1 3 1\n1 5 1\n4 2 1\n', '2 2\n1 1\n1 1\n'],
    edge=['1 1\n5\n', '1 3\n1 2 3\n', '3 1\n0\n0\n0\n'],
    rand=lambda: num_grid_input(random.randint(1, 40), random.randint(1, 40), 0, random.choice([2, 1000])), n_rand=6,
    large=lambda: num_grid_input(300, 300, 0, 1000))


def sol_triangle(s):
    v = ints(s)
    n = v[0]
    rows, k = [], 1
    for i in range(n):
        rows.append(v[k:k + i + 1])
        k += i + 1
    best = rows[-1][:]
    for i in range(n - 2, -1, -1):
        best = [rows[i][j] + min(best[j], best[j + 1]) for j in range(i + 1)]
    return str(best[0])


def _tri_brute(rows):
    n = len(rows)

    def go(i, j):
        if i == n - 1:
            return rows[i][j]
        return rows[i][j] + min(go(i + 1, j), go(i + 1, j + 1))
    return go(0, 0)


def tri_input(n, lo, hi):
    return f'{n}\n' + '\n'.join(fmt([random.randint(lo, hi) for _ in range(i + 1)]) for i in range(n)) + '\n'


for _ in range(80):
    _n = chk.randint(1, 8)
    _rows = [[chk.randint(-9, 9) for _ in range(i + 1)] for i in range(_n)]
    _s = f'{_n}\n' + '\n'.join(fmt(x) for x in _rows) + '\n'
    assert sol_triangle(_s) == str(_tri_brute(_rows))

add('dp1-c-triangle', 'Down the triangle', T, 'grid-paths', 1100, ['dp'],
    '<p>A triangle of numbers has n rows; row i has i numbers. From the top, each step goes to one of the two numbers just below (same position or one to the right). What is the smallest total of a route from the top to the bottom row?</p>',
    '<p>The first line has n (1 ≤ n ≤ 500). Row i (i = 1 … n) follows with i integers, each from −10<sup>4</sup> to 10<sup>4</sup>.</p>',
    '<p>The smallest total.</p>', sol_triangle,
    samples=['4\n2\n3 4\n6 5 7\n4 1 8 3\n', '1\n-10\n'],
    edge=['2\n1\n2 3\n', '3\n-1\n2 3\n1 -1 -3\n'],
    rand=lambda: tri_input(random.randint(1, 80), -10 ** 4, 10 ** 4), n_rand=6,
    large=lambda: tri_input(320, -10 ** 4, 10 ** 4), viz='dp1-min-path')


def sol_square(s):
    r, c, g = read_grid(s)
    row = [0] * (c + 1)
    best = 0
    for i in range(r):
        diag = 0  # old row[j - 1] (the cell up-left)
        for j in range(1, c + 1):
            up = row[j]
            row[j] = 1 + min(row[j], row[j - 1], diag) if g[i][j - 1] == '1' else 0
            diag = up
            if row[j] > best:
                best = row[j]
    return str(best)


def _square_brute(r, c, g):
    best = 0
    for i in range(r):
        for j in range(c):
            k = 1
            while i + k <= r and j + k <= c and all(g[a][b] == '1' for a in range(i, i + k) for b in range(j, j + k)):
                best = max(best, k)
                k += 1
    return best


def rand_bits(rmax, cmax, p=None):
    r, c = random.randint(1, rmax), random.randint(1, cmax)
    p = random.choice([0.5, 0.8, 0.95]) if p is None else p
    return f'{r} {c}\n' + '\n'.join(''.join('1' if random.random() < p else '0' for _ in range(c)) for _ in range(r)) + '\n'


_saved = random.getstate()
random.seed(7)
for _ in range(150):
    _s = rand_bits(7, 7)
    assert sol_square(_s) == str(_square_brute(*read_grid(_s)))
random.setstate(_saved)

add('dp1-c-largest-square', 'Largest square of 1s', T, 'grid-paths', 1400, ['dp', 'grid'],
    '<p>A grid of r rows and c columns holds 0s and 1s. What is the side of the largest square made only of 1s? (Print 0 if there is no 1.)</p>',
    '<p>The first line has r and c (1 ≤ r, c ≤ 500). Then r lines of c characters, each <code>0</code> or <code>1</code>.</p>',
    '<p>The side of the largest square.</p>', sol_square,
    samples=['4 5\n10100\n10111\n11111\n10010\n', '2 2\n01\n10\n'],
    edge=['1 1\n0\n', '1 1\n1\n', '3 3\n111\n111\n111\n'],
    rand=lambda: rand_bits(60, 60), n_rand=6,
    large=lambda: '500 500\n' + '\n'.join(''.join('1' if random.random() < 0.97 else '0' for _ in range(500)) for _ in range(500)) + '\n')


# ═════════════════════════════ Lesson 6: 0/1 knapsack ═════════════════════════════


def knap01(items, cap):
    best = [0] * (cap + 1)
    for w, v in items:
        if w > cap:
            continue
        # c from cap down to w, written as one slice update
        head = best[:w]
        tail = [max(best[c], best[c - w] + v) for c in range(w, cap + 1)]
        best = head + tail
    return best


def read_items(s):
    v = ints(s)
    n, cap = v[0], v[1]
    return cap, [(v[2 + 2 * i], v[3 + 2 * i]) for i in range(n)]


def items_input(items, cap):
    return f'{len(items)} {cap}\n' + '\n'.join(f'{w} {v}' for w, v in items) + '\n'


def _knap_brute(cap, items):
    best = 0
    for m in range(1 << len(items)):
        w = sum(items[i][0] for i in range(len(items)) if m >> i & 1)
        if w <= cap:
            best = max(best, sum(items[i][1] for i in range(len(items)) if m >> i & 1))
    return best


def sol_knap(s):
    cap, items = read_items(s)
    return str(knap01(items, cap)[cap])


for _ in range(100):
    _it = [(chk.randint(1, 10), chk.randint(1, 20)) for _ in range(chk.randint(1, 10))]
    _cap = chk.randint(1, 30)
    assert sol_knap(items_input(_it, _cap)) == str(_knap_brute(_cap, _it))


def rand_knap(nmax=100, capmax=10 ** 4, wmax=None, vmax=10 ** 9):
    n = random.randint(1, nmax)
    cap = random.randint(1, capmax)
    wmax = wmax or cap
    return items_input([(random.randint(1, wmax), random.randint(1, vmax)) for _ in range(n)], cap)


add('dp1-c-knapsack', 'Fill the bag', T, 'knapsack-01', 1300, ['dp', 'knapsack'],
    '<p>There are n items; item i weighs w<sub>i</sub> and is worth v<sub>i</sub>. Your bag holds at most W in total weight. Each item can be taken at most once. What is the largest total worth you can carry?</p>',
    '<p>The first line has n and W (1 ≤ n ≤ 100, 1 ≤ W ≤ 10<sup>5</sup>). Each of the next n lines has w<sub>i</sub> and v<sub>i</sub> (1 ≤ w<sub>i</sub> ≤ W, 1 ≤ v<sub>i</sub> ≤ 10<sup>9</sup>).</p>',
    '<p>The largest total worth. Use 64-bit integers.</p>', sol_knap,
    samples=['3 8\n3 30\n4 50\n5 60\n', '4 7\n1 1\n3 4\n4 5\n5 7\n'],
    edge=['1 5\n5 10\n', '1 4\n5 10\n', '2 10\n5 3\n5 4\n'],
    rand=rand_knap, n_rand=6,
    large=lambda: items_input([(random.randint(1, 100000), random.randint(1, 10 ** 9)) for _ in range(100)], 100000),
    viz='dp1-knap-1d')


def sol_knap_value(s):
    cap, items = read_items(s)
    total = sum(v for _, v in items)
    INF = float('inf')
    least = [0] + [INF] * total  # least[x]: smallest weight worth exactly x
    for w, v in items:
        for x in range(total, v - 1, -1):
            if least[x - v] + w < least[x]:
                least[x] = least[x - v] + w
    return str(max(x for x in range(total + 1) if least[x] <= cap))


for _ in range(100):
    _it = [(chk.randint(1, 10 ** 9), chk.randint(1, 20)) for _ in range(chk.randint(1, 10))]
    _cap = chk.randint(1, 3 * 10 ** 9)
    assert sol_knap_value(items_input(_it, _cap)) == str(_knap_brute(_cap, _it))


def rand_knap_value(nmax=100, vmax=1000, exact=False):
    n = nmax if exact else random.randint(1, nmax)
    cap = random.randint(1, 10 ** 9) * random.randint(1, n)
    cap = min(cap, 10 ** 9)
    return items_input([(random.randint(1, 10 ** 9), random.randint(1, vmax)) for _ in range(n)], cap)


add('dp1-c-knapsack-heavy', 'Fill the bag, huge weights', T, 'knapsack-01', 1600, ['dp', 'knapsack'],
    '<p>The same bag, but now the weights and the capacity are huge while the worths are small. Each item at most once; what is the largest total worth that fits? A table over the capacity is far too big; build one over the total worth instead.</p>',
    '<p>The first line has n and W (1 ≤ n ≤ 100, 1 ≤ W ≤ 10<sup>9</sup>). Each of the next n lines has w<sub>i</sub> and v<sub>i</sub> (1 ≤ w<sub>i</sub> ≤ 10<sup>9</sup>, 1 ≤ v<sub>i</sub> ≤ 1000).</p>',
    '<p>The largest total worth.</p>', sol_knap_value,
    samples=['3 8\n3 30\n4 50\n5 60\n', '1 1000000000\n1000000000 10\n'],
    edge=['1 1\n2 5\n', '2 1000000000\n1000000000 1000\n1000000000 999\n'],
    rand=lambda: rand_knap_value(30), n_rand=6,
    large=lambda: rand_knap_value(100, 1000, True), viz='dp1-knap-table')


def sol_subset(s):
    v = ints(s)
    n, target = v[0], v[1]
    can = 1  # bit s is on when total s is reachable
    mask = (1 << (target + 1)) - 1
    for x in v[2:2 + n]:
        can = (can | (can << x)) & mask
    return 'YES' if can >> target & 1 else 'NO'


for _ in range(150):
    _a = [chk.randint(1, 15) for _ in range(chk.randint(1, 10))]
    _t = chk.randint(1, 60)
    _want = any(sum(c) == _t for k in range(1, len(_a) + 1) for c in combinations(_a, k))
    assert sol_subset(arr_input(_a, str(_t))) == ('YES' if _want else 'NO')


def rand_subset(nmax=100, vmax=1000, tmax=10 ** 5):
    n = random.randint(1, nmax)
    a = [random.randint(1, vmax) for _ in range(n)]
    t = random.choice([random.randint(1, tmax), min(tmax, sum(random.sample(a, random.randint(1, n))))])
    return arr_input(a, str(t))


add('dp1-c-subset-sum', 'Hit the total exactly', T, 'knapsack-01', 1100, ['dp', 'knapsack'],
    '<p>Given n positive numbers and a target t, can you choose some of them (each at most once, at least one) that add up to exactly t? Print <code>YES</code> or <code>NO</code>.</p>',
    '<p>The first line has n and t (1 ≤ n ≤ 100, 1 ≤ t ≤ 10<sup>5</sup>). The second line has n integers, each from 1 to 1000.</p>',
    '<p><code>YES</code> or <code>NO</code>.</p>', sol_subset,
    samples=['3 10\n3 5 2\n', '3 9\n3 5 2\n'],
    edge=['1 1\n1\n', '1 2\n1\n', '4 100000\n1000 1000 1000 1000\n'],
    rand=rand_subset, n_rand=10, viz='dp1-subset-sum')


def sol_partition(s):
    v = ints(s)
    a = v[1:1 + v[0]]
    total = sum(a)
    if total % 2:
        return 'NO'
    can = 1
    for x in a:
        can |= can << x
    return 'YES' if can >> (total // 2) & 1 else 'NO'


def _part_brute(a):
    t = sum(a)
    return any(2 * sum(a[i] for i in range(len(a)) if m >> i & 1) == t for m in range(1 << len(a)))


for _ in range(150):
    _a = [chk.randint(1, 12) for _ in range(chk.randint(1, 10))]
    assert sol_partition(arr_input(_a)) == ('YES' if _part_brute(_a) else 'NO')

add('dp1-c-partition', 'Two equal halves', T, 'knapsack-01', 1200, ['dp', 'knapsack'],
    '<p>Can the n numbers be split into two groups with equal sums? Every number goes into exactly one group. Print <code>YES</code> or <code>NO</code>.</p>',
    '<p>The first line has n (1 ≤ n ≤ 200). The second line has n integers, each from 1 to 100.</p>',
    '<p><code>YES</code> or <code>NO</code>.</p>', sol_partition,
    samples=['4\n1 5 11 5\n', '4\n1 2 3 5\n'],
    edge=['1\n4\n', '2\n7 7\n', '3\n1 1 1\n'],
    rand=lambda: arr_input([random.randint(1, random.choice([5, 100])) for _ in range(random.randint(1, 200))]), n_rand=10,
    viz='dp1-subset-sum')


def sol_min_diff(s):
    v = ints(s)
    a = v[1:1 + v[0]]
    total = sum(a)
    can = 1
    for x in a:
        can |= can << x
    return str(min(abs(total - 2 * x) for x in range(total + 1) if can >> x & 1))


for _ in range(150):
    _a = [chk.randint(1, 30) for _ in range(chk.randint(1, 10))]
    _t = sum(_a)
    _want = min(abs(_t - 2 * sum(_a[i] for i in range(len(_a)) if m >> i & 1)) for m in range(1 << len(_a)))
    assert sol_min_diff(arr_input(_a)) == str(_want)

add('dp1-c-closest-split', 'Split as evenly as you can', T, 'knapsack-01', 1300, ['dp', 'knapsack'],
    '<p>Split the n numbers into two groups (one may be empty) so that the difference between the two sums is as small as possible. Print that smallest difference.</p>',
    '<p>The first line has n (1 ≤ n ≤ 200). The second line has n integers, each from 1 to 1000.</p>',
    '<p>The smallest difference.</p>', sol_min_diff,
    samples=['4\n1 6 11 5\n', '2\n3 9\n'],
    edge=['1\n1000\n', '2\n5 5\n'],
    rand=lambda: arr_input([random.randint(1, 1000) for _ in range(random.randint(1, 200))]), n_rand=8, viz='dp1-subset-sum')


def sol_count_subsets(s):
    v = ints(s)
    n, t = v[0], v[1]
    ways = [1] + [0] * t
    for x in v[2:2 + n]:
        for c in range(t, x - 1, -1):
            ways[c] = (ways[c] + ways[c - x]) % MOD
    return str(ways[t])


for _ in range(150):
    _a = [chk.randint(0, 8) for _ in range(chk.randint(1, 10))]
    _t = chk.randint(0, 25)
    _want = sum(1 for m in range(1 << len(_a)) if sum(_a[i] for i in range(len(_a)) if m >> i & 1) == _t)
    assert sol_count_subsets(arr_input(_a, str(_t))) == str(_want % MOD)

add('dp1-c-count-subsets', 'How many ways to hit the total', T, 'knapsack-01', 1300, ['dp', 'knapsack', 'counting'],
    '<p>Given n numbers (zeros allowed) and a target t, in how many ways can you choose a set of positions whose numbers add up to t? Two choices differ if some position is in one and not the other; the empty choice counts when t = 0. ' + 'Print the count modulo 10<sup>9</sup> + 7.</p>',
    '<p>The first line has n and t (1 ≤ n ≤ 100, 0 ≤ t ≤ 10<sup>4</sup>). The second line has n integers, each from 0 to 1000.</p>',
    '<p>The count, mod 10<sup>9</sup> + 7.</p>', sol_count_subsets,
    samples=['4 5\n1 2 3 2\n', '3 0\n0 0 1\n'],
    edge=['1 0\n0\n', '1 3\n2\n', '100 0\n' + ' '.join(['0'] * 100) + '\n'],
    rand=lambda: arr_input([random.randint(0, random.choice([10, 1000])) for _ in range(random.randint(1, 100))], str(random.randint(0, 10 ** 4))), n_rand=8)


def sol_signs(s):
    v = ints(s)
    n, t = v[0], v[1]
    a = v[2:2 + n]
    total = sum(a)
    # plus-group P: P − (total − P) = t, so P = (total + t) / 2
    if abs(t) > total or (total + t) % 2:
        return '0'
    goal = (total + t) // 2
    ways = [1] + [0] * goal
    for x in a:
        for c in range(goal, x - 1, -1):
            ways[c] = (ways[c] + ways[c - x]) % MOD
    return str(ways[goal])


for _ in range(150):
    _a = [chk.randint(0, 6) for _ in range(chk.randint(1, 10))]
    _t = chk.randint(-15, 15)
    _want = sum(1 for sg in product((1, -1), repeat=len(_a)) if sum(x * y for x, y in zip(_a, sg)) == _t)
    assert sol_signs(arr_input(_a, str(_t))) == str(_want % MOD)

add('dp1-c-plus-minus', 'Plus or minus', T, 'knapsack-01', 1400, ['dp', 'knapsack', 'counting'],
    '<p>Put a + or a − in front of each of the n numbers. In how many ways does the expression equal t? (A + and a − in front of a 0 count as different ways.) ' + 'Print the count modulo 10<sup>9</sup> + 7.</p>',
    '<p>The first line has n and t (1 ≤ n ≤ 100, |t| ≤ 10<sup>4</sup>). The second line has n integers, each from 0 to 100.</p>',
    '<p>The count, mod 10<sup>9</sup> + 7.</p>', sol_signs,
    samples=['5 3\n1 1 1 1 1\n', '1 1\n1\n'],
    edge=['1 -1\n1\n', '2 0\n0 0\n', '2 7\n1 2\n'],
    rand=lambda: arr_input([random.randint(0, random.choice([3, 100])) for _ in range(random.randint(1, 100))], str(random.randint(-200, 200))), n_rand=8)


def sol_bits_bag(s):
    toks = s.split()
    n, m0, m1 = int(toks[0]), int(toks[1]), int(toks[2])
    best = [[0] * (m1 + 1) for _ in range(m0 + 1)]
    for word in toks[3:3 + n]:
        z, o = word.count('0'), word.count('1')
        for a in range(m0, z - 1, -1):
            for b in range(m1, o - 1, -1):
                if best[a - z][b - o] + 1 > best[a][b]:
                    best[a][b] = best[a - z][b - o] + 1
    return str(best[m0][m1])


for _ in range(100):
    _w = [''.join(chk.choice('01') for _ in range(chk.randint(1, 4))) for _ in range(chk.randint(1, 8))]
    _m0, _m1 = chk.randint(0, 6), chk.randint(0, 6)
    _want = max(bin(m).count('1') for m in range(1 << len(_w))
                if sum(_w[i].count('0') for i in range(len(_w)) if m >> i & 1) <= _m0
                and sum(_w[i].count('1') for i in range(len(_w)) if m >> i & 1) <= _m1)
    assert sol_bits_bag(f'{len(_w)} {_m0} {_m1}\n' + '\n'.join(_w) + '\n') == str(_want)


def rand_bits_bag(nmax=100, mmax=100):
    n = random.randint(1, nmax)
    w = [''.join(random.choice('01') for _ in range(random.randint(1, 10))) for _ in range(n)]
    return f'{n} {random.randint(0, mmax)} {random.randint(0, mmax)}\n' + '\n'.join(w) + '\n'


add('dp1-c-zeros-ones', 'A budget of 0s and 1s', T, 'knapsack-01', 1500, ['dp', 'knapsack'],
    '<p>You have n binary strings and a budget of at most m<sub>0</sub> zeros and m<sub>1</sub> ones in total. What is the largest number of strings you can choose (each at most once) without going over either budget? This is a knapsack with two capacities.</p>',
    '<p>The first line has n, m<sub>0</sub> and m<sub>1</sub> (1 ≤ n ≤ 100, 0 ≤ m<sub>0</sub>, m<sub>1</sub> ≤ 100). Each of the next n lines has a string of 0s and 1s, length 1 to 10.</p>',
    '<p>The largest number of strings.</p>', sol_bits_bag,
    samples=['5 5 3\n10\n0001\n111001\n1\n0\n', '3 1 1\n10\n0\n1\n'],
    edge=['1 0 0\n0\n', '2 100 100\n0\n1\n'],
    rand=rand_bits_bag, n_rand=8, viz='dp1-knap-1d')


# ═════════════════════════════ Lesson 7: unbounded knapsack and coins ═════════════════════════════


def read_coins(s):
    v = ints(s)
    k, x = v[0], v[1]
    return x, v[2:2 + k]


def coins_input(coins, x):
    return f'{len(coins)} {x}\n{fmt(coins)}\n'


def sol_coin_min(s):
    x, coins = read_coins(s)
    INF = 10 ** 9
    best = [0] + [INF] * x
    for a in range(1, x + 1):
        b = INF
        for c in coins:
            if c <= a and best[a - c] + 1 < b:
                b = best[a - c] + 1
        best[a] = b
    return str(best[x] if best[x] < INF else -1)


def _coin_brute(x, coins):
    from collections import deque
    dist = {0: 0}
    q = deque([0])
    while q:
        a = q.popleft()
        if a == x:
            return dist[a]
        for c in coins:
            if a + c <= x and a + c not in dist:
                dist[a + c] = dist[a] + 1
                q.append(a + c)
    return -1


for _ in range(150):
    _c = sorted(set(chk.randint(1, 15) for _ in range(chk.randint(1, 4))))
    _x = chk.randint(0, 60)
    assert sol_coin_min(coins_input(_c, _x)) == str(_coin_brute(_x, _c))


def rand_coins(kmax=10, xmax=10 ** 4, cmax=None):
    k = random.randint(1, kmax)
    x = random.randint(0, xmax)
    cmax = cmax or max(1, x)
    return coins_input(sorted(set(random.randint(1, random.choice([cmax, 50])) for _ in range(k))), x)


add('dp1-c-fewest-coins', 'Fewest coins', T, 'unbounded-knapsack', 1100, ['dp', 'coins'],
    '<p>You have coins of k values, as many of each as you like. What is the fewest number of coins that add up to exactly x? Print −1 if it cannot be done.</p>',
    '<p>The first line has k and x (1 ≤ k ≤ 100, 0 ≤ x ≤ 10<sup>5</sup>). The second line has the k distinct coin values, each from 1 to 10<sup>5</sup>.</p>',
    '<p>The fewest coins, or −1.</p>', sol_coin_min,
    samples=['3 6\n1 3 4\n', '2 7\n4 6\n'],
    edge=['1 0\n5\n', '1 100000\n1\n', '3 11\n2 5 10\n'],
    rand=rand_coins, n_rand=8,
    large=lambda: coins_input(sorted(random.sample(range(2, 1000), 30)), 100000), viz='dp1-coin-min')


def sol_coin_combos(s):
    x, coins = read_coins(s)
    ways = [1] + [0] * x
    for c in coins:
        for a in range(c, x + 1):
            ways[a] = (ways[a] + ways[a - c]) % MOD
    return str(ways[x])


def _combo_brute(x, coins):
    @lru_cache(None)
    def go(i, a):
        if a == 0:
            return 1
        if i == len(coins):
            return 0
        return sum(go(i + 1, a - t * coins[i]) for t in range(a // coins[i] + 1))
    return go(0, x)


for _ in range(150):
    _c = sorted(set(chk.randint(1, 10) for _ in range(chk.randint(1, 4))))
    _x = chk.randint(0, 40)
    assert sol_coin_combos(coins_input(_c, _x)) == str(_combo_brute(_x, tuple(_c)) % MOD)

add('dp1-c-coin-combinations', 'Ways to pay (order does not matter)', T, 'unbounded-knapsack', 1200, ['dp', 'coins', 'counting'],
    '<p>Coins of k values, unlimited of each. In how many ways can you pay exactly x, if the order of the coins does not matter (2 + 3 and 3 + 2 are the same way)? ' + 'Print the count modulo 10<sup>9</sup> + 7.</p>',
    '<p>The first line has k and x (1 ≤ k ≤ 100, 0 ≤ x ≤ 10<sup>5</sup>). The second line has the k distinct coin values, each from 1 to 10<sup>5</sup>.</p>',
    '<p>The count, mod 10<sup>9</sup> + 7.</p>', sol_coin_combos,
    samples=['3 5\n1 2 5\n', '1 3\n2\n'],
    edge=['1 0\n7\n', '3 10\n2 3 5\n', '2 100000\n1 2\n'],
    rand=rand_coins, n_rand=8,
    large=lambda: coins_input(sorted(random.sample(range(1, 500), 30)), 100000), viz='dp1-coin-ways')


def sol_coin_orders(s):
    x, coins = read_coins(s)
    ways = [1] + [0] * x
    for a in range(1, x + 1):
        t = 0
        for c in coins:
            if c <= a:
                t += ways[a - c]
        ways[a] = t % MOD
    return str(ways[x])


def _order_brute(x, coins):
    @lru_cache(None)
    def go(a):
        return 1 if a == 0 else sum(go(a - c) for c in coins if c <= a)
    return go(x)


for _ in range(150):
    _c = sorted(set(chk.randint(1, 10) for _ in range(chk.randint(1, 4))))
    _x = chk.randint(0, 40)
    assert sol_coin_orders(coins_input(_c, _x)) == str(_order_brute(_x, tuple(_c)) % MOD)

add('dp1-c-coin-orders', 'Ways to pay (order matters)', T, 'unbounded-knapsack', 1200, ['dp', 'coins', 'counting'],
    '<p>Coins of k values, unlimited of each. You lay coins down one after another. In how many ordered sequences do they add up to exactly x (2 + 3 and 3 + 2 are different)? ' + 'Print the count modulo 10<sup>9</sup> + 7.</p>',
    '<p>The first line has k and x (1 ≤ k ≤ 100, 0 ≤ x ≤ 10<sup>5</sup>). The second line has the k distinct coin values, each from 1 to 10<sup>5</sup>.</p>',
    '<p>The count, mod 10<sup>9</sup> + 7.</p>', sol_coin_orders,
    samples=['3 9\n2 3 5\n', '3 4\n1 2 5\n'],
    edge=['1 0\n7\n', '1 5\n2\n', '2 100000\n1 2\n'],
    rand=rand_coins, n_rand=8,
    large=lambda: coins_input(sorted(random.sample(range(1, 500), 30)), 100000), viz='dp1-coin-orders')


def sol_rod(s):
    v = ints(s)
    n = v[0]
    price = [0] + v[1:1 + n]
    best = [0] * (n + 1)
    for length in range(1, n + 1):
        best[length] = max(price[p] + best[length - p] for p in range(1, length + 1))
    return str(best[n])


def _rod_brute(n, price):
    if n == 0:
        return 0
    return max(price[p] + _rod_brute(n - p, price) for p in range(1, n + 1))


for _ in range(100):
    _n = chk.randint(1, 12)
    _p = [chk.randint(1, 30) for _ in range(_n)]
    assert sol_rod(arr_input(_p)) == str(_rod_brute(_n, [0] + _p))

add('dp1-c-rod', 'Cut the rod', T, 'unbounded-knapsack', 1200, ['dp', 'knapsack'],
    '<p>A rod has length n. A piece of length i sells for p<sub>i</sub>. Cut the rod into pieces (or sell it whole) to earn the most. Print the most you can earn.</p>',
    '<p>The first line has n (1 ≤ n ≤ 3000). The second line has p<sub>1</sub> … p<sub>n</sub> (1 ≤ p<sub>i</sub> ≤ 10<sup>6</sup>).</p>',
    '<p>The most you can earn. Use 64-bit integers.</p>', sol_rod,
    samples=['8\n1 5 8 9 10 17 17 20\n', '4\n1 5 8 9\n'],
    edge=['1\n7\n', '3\n10 1 1\n', '3\n1 1 10\n'],
    rand=lambda: arr_input([random.randint(1, 10 ** 6) for _ in range(random.randint(1, 300))]), n_rand=6,
    large=lambda: arr_input(sorted(random.randint(1, 10 ** 6) for _ in range(2000))))


def sol_unbounded(s):
    cap, items = read_items(s)
    best = [0] * (cap + 1)
    for w, v in items:
        for c in range(w, cap + 1):
            if best[c - w] + v > best[c]:
                best[c] = best[c - w] + v
    return str(best[cap])


def _unb_brute(cap, items):
    @lru_cache(None)
    def go(c):
        return max([0] + [v + go(c - w) for w, v in items if w <= c])
    return go(cap)


for _ in range(100):
    _it = tuple((chk.randint(1, 10), chk.randint(1, 20)) for _ in range(chk.randint(1, 5)))
    _cap = chk.randint(1, 40)
    assert sol_unbounded(items_input(_it, _cap)) == str(_unb_brute(_cap, _it))

add('dp1-c-unbounded', 'Fill the bag, unlimited copies', T, 'unbounded-knapsack', 1300, ['dp', 'knapsack'],
    '<p>n kinds of items; an item of kind i weighs w<sub>i</sub> and is worth v<sub>i</sub>, and you may take as many of each kind as you like. The bag holds at most W. What is the largest total worth?</p>',
    '<p>The first line has n and W (1 ≤ n ≤ 100, 1 ≤ W ≤ 10<sup>4</sup>). Each of the next n lines has w<sub>i</sub> and v<sub>i</sub> (1 ≤ w<sub>i</sub> ≤ 10<sup>4</sup>, 1 ≤ v<sub>i</sub> ≤ 10<sup>6</sup>).</p>',
    '<p>The largest total worth. Use 64-bit integers.</p>', sol_unbounded,
    samples=['2 10\n5 10\n4 7\n', '3 8\n1 10\n3 40\n4 50\n'],
    edge=['1 5\n6 10\n', '1 10000\n1 1000000\n'],
    rand=lambda: items_input([(random.randint(1, 10 ** 3), random.randint(1, 10 ** 6)) for _ in range(random.randint(1, 100))], random.randint(1, 10 ** 4)), n_rand=6,
    large=lambda: items_input([(random.randint(1, 10 ** 4), random.randint(1, 10 ** 6)) for _ in range(100)], 10 ** 4))


def sol_tickets(s):
    v = ints(s)
    n = v[0]
    days = v[1:1 + n]
    p1, p7, p30 = v[1 + n:4 + n]
    last = days[-1]
    travel = set(days)
    best = [0] * (last + 1)
    for d in range(1, last + 1):
        if d not in travel:
            best[d] = best[d - 1]
        else:
            best[d] = min(best[d - 1] + p1, best[max(0, d - 7)] + p7, best[max(0, d - 30)] + p30)
    return str(best[last])


def _tickets_brute(days, p1, p7, p30):
    days = tuple(days)

    @lru_cache(None)
    def go(i):
        if i == len(days):
            return 0
        r = []
        for length, price in ((1, p1), (7, p7), (30, p30)):
            j = i
            while j < len(days) and days[j] < days[i] + length:
                j += 1
            r.append(price + go(j))
        return min(r)
    return go(0)


def rand_tickets(nmax=365):
    n = random.randint(1, nmax)
    days = sorted(random.sample(range(1, 366), n))
    return f'{n}\n{fmt(days)}\n{random.randint(1, 1000)} {random.randint(1, 1000)} {random.randint(1, 1000)}\n'


_saved = random.getstate()
random.seed(5)
for _ in range(150):
    _s = rand_tickets(20)
    _v = ints(_s)
    _n = _v[0]
    assert sol_tickets(_s) == str(_tickets_brute(_v[1:1 + _n], *_v[1 + _n:4 + _n]))
random.setstate(_saved)

add('dp1-c-travel-passes', 'Cheapest travel passes', T, 'unbounded-knapsack', 1400, ['dp'],
    '<p>You will travel on n given days of the year (days 1 to 365). A 1-day pass costs p<sub>1</sub>, a 7-day pass p<sub>7</sub> and a 30-day pass p<sub>30</sub>; a pass bought for day d covers d and the following days of its length (a 7-day pass bought on day 2 covers days 2 to 8). What is the least total cost to cover every travel day?</p>',
    '<p>The first line has n (1 ≤ n ≤ 365). The second line has the n travel days in increasing order. The third line has p<sub>1</sub> p<sub>7</sub> p<sub>30</sub> (1 ≤ each ≤ 1000).</p>',
    '<p>The least cost.</p>', sol_tickets,
    samples=['6\n1 4 6 7 8 20\n2 7 15\n', '12\n1 2 3 4 5 6 7 8 9 10 30 31\n2 7 15\n'],
    edge=['1\n365\n5 1 100\n', '1\n1\n1 1000 1000\n'],
    rand=rand_tickets, n_rand=8)


# ═════════════════════════════ Lesson 8: longest increasing subsequence ═════════════════════════════


def lis_len(a, strict=True):
    tails = []
    for x in a:
        i = bisect_left(tails, x) if strict else bisect_right(tails, x)
        if i == len(tails):
            tails.append(x)
        else:
            tails[i] = x
    return len(tails)


def _lis_brute(a, strict=True):
    n = len(a)
    best = 0
    for m in range(1, 1 << n):
        s = [a[i] for i in range(n) if m >> i & 1]
        if all((s[i] < s[i + 1]) if strict else (s[i] <= s[i + 1]) for i in range(len(s) - 1)):
            best = max(best, len(s))
    return best


for _ in range(150):
    _a = [chk.randint(1, 8) for _ in range(chk.randint(1, 11))]
    assert lis_len(_a) == _lis_brute(_a) and lis_len(_a, False) == _lis_brute(_a, False)


def sol_lis_small(s):
    v = ints(s)
    a = v[1:1 + v[0]]
    n = len(a)
    length = [1] * n
    for i in range(n):
        for j in range(i):
            if a[j] < a[i] and length[j] + 1 > length[i]:
                length[i] = length[j] + 1
    return str(max(length))


for _ in range(100):
    _a = [chk.randint(1, 8) for _ in range(chk.randint(1, 11))]
    assert sol_lis_small(arr_input(_a)) == str(_lis_brute(_a))

add('dp1-c-lis', 'Longest rising run', T, 'lis', 1200, ['dp', 'lis'],
    '<p>Pick some of the numbers, keeping their order, so that each picked number is strictly bigger than the one before. What is the most numbers you can pick? (The picked numbers need not be next to each other.)</p>',
    '<p>The first line has n (1 ≤ n ≤ 2500). The second line has n integers, each from −10<sup>9</sup> to 10<sup>9</sup>.</p>',
    '<p>The length of the longest strictly increasing subsequence.</p>', sol_lis_small,
    samples=['8\n10 9 2 5 3 7 101 18\n', '6\n0 1 0 3 2 3\n'],
    edge=['1\n5\n', '5\n7 7 7 7 7\n', '5\n5 4 3 2 1\n'],
    rand=lambda: arr_input([random.randint(-10 ** 9, 10 ** 9) if random.random() < 0.5 else random.randint(1, 50) for _ in range(random.randint(1, 300))]), n_rand=6,
    large=lambda: arr_input([random.randint(-10 ** 9, 10 ** 9) for _ in range(2500)]), viz='dp1-lis-n2')


def sol_lis_fast(s):
    v = ints(s)
    return str(lis_len(v[1:1 + v[0]]))


add('dp1-c-lis-fast', 'Longest rising run, fast', T, 'lis', 1500, ['dp', 'lis', 'binary-search'],
    '<p>The same question for up to 2·10<sup>5</sup> numbers: what is the length of the longest strictly increasing subsequence? An O(n²) loop is too slow; keep the smallest possible tail for each length and binary search it.</p>',
    '<p>The first line has n (1 ≤ n ≤ 2·10<sup>5</sup>). The second line has n integers, each from 1 to 10<sup>9</sup>.</p>',
    '<p>The length of the longest strictly increasing subsequence.</p>', sol_lis_fast,
    samples=['8\n10 9 2 5 3 7 101 18\n', '4\n3 3 3 3\n'],
    edge=['1\n1\n', '6\n1 2 3 4 5 6\n'],
    rand=lambda: arr_input([random.randint(1, random.choice([20, 10 ** 9])) for _ in range(random.randint(1, 2000))]), n_rand=6,
    large=lambda: arr_input([random.randint(1, 10 ** 9) for _ in range(60000)]), viz='dp1-lis-tails')


def sol_lis_print(s):
    v = ints(s)
    a = v[1:1 + v[0]]
    n = len(a)
    longest = [1] * n  # longest increasing run starting at i
    for i in range(n - 1, -1, -1):
        for j in range(i + 1, n):
            if a[j] > a[i] and longest[j] + 1 > longest[i]:
                longest[i] = longest[j] + 1
    L = max(longest)
    out = []
    prev_i, prev_v = -1, None
    for need in range(L, 0, -1):
        pick = None
        for j in range(prev_i + 1, n):
            if longest[j] == need and (prev_v is None or a[j] > prev_v) and (pick is None or a[j] < a[pick]):
                pick = j
        out.append(a[pick])
        prev_i, prev_v = pick, a[pick]
    return f'{L}\n{fmt(out)}'


for _ in range(200):
    _a = [chk.randint(1, 9) for _ in range(chk.randint(1, 10))]
    _n = len(_a)
    _L = _lis_brute(_a)
    _cands = []
    for _m in range(1, 1 << _n):
        _s = [_a[i] for i in range(_n) if _m >> i & 1]
        if len(_s) == _L and all(_s[i] < _s[i + 1] for i in range(_L - 1)):
            _cands.append(_s)
    assert sol_lis_print(arr_input(_a)) == f'{_L}\n{fmt(min(_cands))}', _a

add('dp1-c-lis-print', 'Show the rising run', T, 'lis', 1600, ['dp', 'lis', 'reconstruction'],
    '<p>Print the length of the longest strictly increasing subsequence, and then the subsequence itself. If there are several, print the one whose list of values is smallest in dictionary order (compare the first values, then the second, and so on).</p>',
    '<p>The first line has n (1 ≤ n ≤ 2000). The second line has n integers, each from 1 to 10<sup>9</sup>.</p>',
    '<p>The length, then the values of the subsequence on one line.</p>', sol_lis_print,
    samples=['8\n10 9 2 5 3 7 101 18\n', '5\n5 1 4 2 3\n'],
    edge=['1\n9\n', '3\n3 2 1\n', '4\n2 2 2 2\n'],
    rand=lambda: arr_input([random.randint(1, random.choice([10, 10 ** 9])) for _ in range(random.randint(1, 200))]), n_rand=6,
    large=lambda: arr_input([random.randint(1, 10 ** 9) for _ in range(2000)]), viz='dp1-lis-path')


def sol_nondecr(s):
    v = ints(s)
    return str(lis_len(v[1:1 + v[0]], strict=False))


add('dp1-c-non-decreasing', 'Equal steps allowed', T, 'lis', 1500, ['dp', 'lis', 'binary-search'],
    '<p>Now a picked number may also equal the one before it. What is the length of the longest non-decreasing subsequence?</p>',
    '<p>The first line has n (1 ≤ n ≤ 2·10<sup>5</sup>). The second line has n integers, each from 1 to 10<sup>9</sup>.</p>',
    '<p>The length of the longest non-decreasing subsequence.</p>', sol_nondecr,
    samples=['6\n3 3 1 2 2 2\n', '5\n5 4 3 2 1\n'],
    edge=['1\n1\n', '4\n7 7 7 7\n'],
    rand=lambda: arr_input([random.randint(1, random.choice([5, 100, 10 ** 9])) for _ in range(random.randint(1, 2000))]), n_rand=6,
    large=lambda: arr_input([random.randint(1, 1000) for _ in range(100000)]), viz='dp1-lis-tails')


def sol_envelopes(s):
    v = ints(s)
    n = v[0]
    env = sorted(((v[1 + 2 * i], v[2 + 2 * i]) for i in range(n)), key=lambda e: (e[0], -e[1]))
    return str(lis_len([h for _, h in env]))


def _env_brute(env):
    env = sorted(env)
    n = len(env)
    best = [1] * n
    for i in range(n):
        for j in range(i):
            if env[j][0] < env[i][0] and env[j][1] < env[i][1]:
                best[i] = max(best[i], best[j] + 1)
    return max(best)


def env_input(env):
    return f'{len(env)}\n' + '\n'.join(f'{w} {h}' for w, h in env) + '\n'


for _ in range(150):
    _e = [(chk.randint(1, 6), chk.randint(1, 6)) for _ in range(chk.randint(1, 10))]
    assert sol_envelopes(env_input(_e)) == str(_env_brute(_e))

add('dp1-c-envelopes', 'Envelopes inside envelopes', T, 'lis', 1800, ['dp', 'lis', 'sorting'],
    '<p>Envelope i has width w<sub>i</sub> and height h<sub>i</sub>. One envelope fits inside another only if both its width and its height are strictly smaller (no turning). What is the largest number of envelopes you can nest one inside another?</p>',
    '<p>The first line has n (1 ≤ n ≤ 10<sup>5</sup>). Each of the next n lines has w<sub>i</sub> and h<sub>i</sub> (1 ≤ each ≤ 10<sup>9</sup>).</p>',
    '<p>The largest number of nested envelopes.</p>', sol_envelopes,
    samples=['4\n5 4\n6 4\n6 7\n2 3\n', '3\n1 1\n1 1\n1 1\n'],
    edge=['1\n3 3\n', '3\n1 3\n1 2\n1 1\n', '3\n3 1\n2 2\n1 3\n'],
    rand=lambda: env_input([(random.randint(1, random.choice([10, 10 ** 9])), random.randint(1, random.choice([10, 10 ** 9]))) for _ in range(random.randint(1, 1500))]), n_rand=6,
    large=lambda: env_input([(random.randint(1, 10 ** 5), random.randint(1, 10 ** 5)) for _ in range(40000)]))


def sol_max_sum_inc(s):
    v = ints(s)
    a = v[1:1 + v[0]]
    n = len(a)
    best = a[:]
    for i in range(n):
        for j in range(i):
            if a[j] < a[i] and best[j] + a[i] > best[i]:
                best[i] = best[j] + a[i]
    return str(max(best))


for _ in range(150):
    _a = [chk.randint(1, 20) for _ in range(chk.randint(1, 11))]
    _n = len(_a)
    _want = 0
    for _m in range(1, 1 << _n):
        _s = [_a[i] for i in range(_n) if _m >> i & 1]
        if all(_s[i] < _s[i + 1] for i in range(len(_s) - 1)):
            _want = max(_want, sum(_s))
    assert sol_max_sum_inc(arr_input(_a)) == str(_want)

add('dp1-c-heaviest-rising', 'Heaviest rising run', T, 'lis', 1300, ['dp', 'lis'],
    '<p>Pick a strictly increasing subsequence whose <b>sum</b> is as large as possible (not the longest one). Print that sum.</p>',
    '<p>The first line has n (1 ≤ n ≤ 2500). The second line has n integers, each from 1 to 10<sup>6</sup>.</p>',
    '<p>The largest sum. Use 64-bit integers.</p>', sol_max_sum_inc,
    samples=['7\n1 101 2 3 100 4 5\n', '3\n10 5 4\n'],
    edge=['1\n7\n', '4\n1 2 3 4\n', '4\n4 4 4 4\n'],
    rand=lambda: arr_input([random.randint(1, random.choice([20, 10 ** 6])) for _ in range(random.randint(1, 300))]), n_rand=6,
    large=lambda: arr_input([random.randint(1, 10 ** 6) for _ in range(2500)]), viz='dp1-lis-n2')
