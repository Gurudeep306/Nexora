"""Greedy algorithms — judged problems (docs/dsa/PLAN.md, chapter 6.1)."""
import heapq
import random
from fractions import Fraction
from lib import add, fmt, ints, arr_input, SIZE

T = 'greedy'
chk = random.Random(20261222)  # self-checks only; never touches the test generator


def pairs_input(ps, head=None):
    first = f"{len(ps)}" + (f" {head}" if head is not None else '')
    return first + "\n" + "\n".join(f"{a} {b}" for a, b in ps) + "\n"


def read_pairs(s):
    v = ints(s)
    n = v[0]
    return n, [(v[1 + 2 * i], v[2 + 2 * i]) for i in range(n)], v[1 + 2 * n:]


N_LINE = '<p>The first line contains <code>n</code> (1 ≤ n ≤ 2·10<sup>5</sup>).'

# ═════════════════════════════ Lesson 1: the greedy choice ═════════════════════════════

NOTES = [2000, 500, 200, 100, 50, 20, 10, 5, 2, 1]


def sol_notes(s):
    a = int(s.split()[0])
    c = 0
    for x in NOTES:
        c += a // x
        a %= x
    return str(c)


def _dp_coins(coins, x):
    INF = float('inf')
    best = [0] + [INF] * x
    for v in range(1, x + 1):
        for c in coins:
            if c <= v and best[v - c] + 1 < best[v]:
                best[v] = best[v - c] + 1
    return best


_b = _dp_coins(NOTES, 3000)
assert all(int(sol_notes(str(x))) == _b[x] for x in range(1, 3001)), 'Indian notes are canonical'

add('gr-c-notes', 'Fewest notes', T, 'greedy-choice', 800, ['greedy', 'math'],
    '<p>A shop has unlimited notes of ₹2000, ₹500, ₹200, ₹100, ₹50, ₹20, ₹10, ₹5, ₹2 and ₹1. '
    'Print the fewest notes that add up to exactly ₹A.</p>',
    '<p>One integer <code>A</code> (1 ≤ A ≤ 10<sup>12</sup>).</p>',
    '<p>One integer: the fewest notes.</p>', sol_notes,
    samples=['2789\n', '6\n'],
    edge=['1\n', '2000\n', '1999\n', '1000000000000\n', '3999\n'],
    rand=lambda: f"{random.randint(1, 10**12)}\n", n_rand=6, viz='gr-coins')


def sol_lemonade(s):
    v = ints(s)
    five = ten = 0
    for x in v[1:1 + v[0]]:
        if x == 5:
            five += 1
        elif x == 10:
            if not five:
                return 'NO'
            five -= 1
            ten += 1
        else:
            if ten and five:
                ten -= 1
                five -= 1
            elif five >= 3:
                five -= 3
            else:
                return 'NO'
    return 'YES'


def rand_lemon(n=None):
    n = n or random.randint(1, SIZE)
    w = random.choice([[6, 3, 1], [3, 2, 1], [5, 1, 1]])
    return arr_input(random.choices([5, 10, 20], weights=w, k=n))


add('gr-c-lemonade', 'Lemonade change', T, 'greedy-choice', 900, ['greedy', 'simulation'],
    '<p>Lemonade costs ₹5. Customers come in order and each pays with one ₹5, ₹10 or ₹20 note. '
    'You start with no money at all and must give every customer the exact change at once. '
    'Print <code>YES</code> if you can serve everyone, otherwise <code>NO</code>.</p>',
    N_LINE + ' The second line contains n values, each 5, 10 or 20.</p>',
    '<p><code>YES</code> or <code>NO</code>.</p>', sol_lemonade,
    samples=[arr_input([5, 5, 5, 10, 20]), arr_input([5, 5, 10, 10, 20])],
    edge=[arr_input([10]), arr_input([5]), arr_input([5, 5, 5, 20]), arr_input([5, 10, 5, 20]), arr_input([5, 5, 10, 20, 5, 5, 5, 20])],
    rand=rand_lemon, n_rand=9)


def sol_cookies(s):
    v = ints(s)
    n, m = v[0], v[1]
    g = sorted(v[2:2 + n])
    c = sorted(v[2 + n:2 + n + m])
    i = 0
    for x in c:
        if i < n and x >= g[i]:
            i += 1
    return str(i)


def cookies_input(g, c):
    return f"{len(g)} {len(c)}\n{fmt(g)}\n{fmt(c)}\n"


add('gr-c-cookies', 'Assign cookies', T, 'greedy-choice', 900, ['greedy', 'sorting', 'two pointers'],
    '<p>Child i is happy with a cookie of size at least <code>g<sub>i</sub></code>. Cookie j has size <code>s<sub>j</sub></code>. '
    'Each child gets at most one cookie and each cookie goes to at most one child. Print the most children you can make happy.</p>',
    '<p>The first line contains <code>n m</code> (1 ≤ n, m ≤ 2·10<sup>5</sup>). The second line has the n greeds, '
    'the third the m sizes (all from 1 to 10<sup>9</sup>).</p>',
    '<p>One integer.</p>', sol_cookies,
    samples=[cookies_input([1, 2, 3], [1, 1]), cookies_input([5, 2, 8, 3], [1, 6, 3, 2, 9])],
    edge=[cookies_input([5], [4]), cookies_input([1], [10**9]), cookies_input([7, 7, 7], [7, 7]), cookies_input([10**9] * 3, [1] * 4)],
    rand=lambda: cookies_input([random.randint(1, 100) for _ in range(random.randint(1, SIZE))],
                               [random.randint(1, 100) for _ in range(random.randint(1, SIZE))]),
    n_rand=8, viz='gr-cookies')


def sol_truck(s):
    v = ints(s)
    n, cap = v[0], v[1]
    boxes = sorted(((v[2 + 2 * i], v[3 + 2 * i]) for i in range(n)), key=lambda b: -b[1])
    total = 0
    for cnt, units in boxes:
        take = min(cnt, cap)
        total += take * units
        cap -= take
        if cap == 0:
            break
    return str(total)


def rand_truck():
    n = random.randint(1, SIZE)
    big = random.random() < 0.3
    hi = 10**9 if big else 50
    return pairs_input([(random.randint(1, hi), random.randint(1, hi)) for _ in range(n)], random.randint(1, 10**9 if big else 2000))


add('gr-c-truck', 'Load the truck', T, 'greedy-choice', 900, ['greedy', 'sorting'],
    '<p>There are n kinds of boxes. Kind i has <code>c<sub>i</sub></code> boxes, each holding <code>u<sub>i</sub></code> units. '
    'A truck can carry at most <code>C</code> boxes in total. Print the most units the truck can carry.</p>',
    '<p>The first line contains <code>n C</code> (1 ≤ n ≤ 2·10<sup>5</sup>, 1 ≤ C ≤ 10<sup>9</sup>). '
    'Each of the next n lines has <code>c<sub>i</sub> u<sub>i</sub></code> (1 ≤ c<sub>i</sub>, u<sub>i</sub> ≤ 10<sup>9</sup>).</p>',
    '<p>One integer (it can exceed 2<sup>31</sup>).</p>', sol_truck,
    samples=[pairs_input([(1, 3), (2, 2), (3, 1)], 4), pairs_input([(5, 10), (2, 5), (4, 7), (3, 9)], 10)],
    edge=[pairs_input([(10**9, 10**9)], 10**9), pairs_input([(1, 5)], 100), pairs_input([(3, 4), (3, 4)], 5)],
    rand=rand_truck, n_rand=8)


def sol_negations(s):
    v = ints(s)
    n, k = v[0], v[1]
    a = sorted(v[2:2 + n])
    for i in range(n):
        if k and a[i] < 0:
            a[i] = -a[i]
            k -= 1
    total = sum(a)
    if k % 2:
        total -= 2 * min(a)
    return str(total)


def _brute_neg(a, k):
    best = None
    def go(arr, left):
        nonlocal best
        if left == 0:
            best = sum(arr) if best is None else max(best, sum(arr))
            return
        for i in range(len(arr)):
            arr[i] = -arr[i]
            go(arr, left - 1)
            arr[i] = -arr[i]
    go(list(a), k)
    return best


for _ in range(200):
    _a = [chk.randint(-5, 5) for _ in range(chk.randint(1, 4))]
    _k = chk.randint(1, 4)
    assert int(sol_negations(f"{len(_a)} {_k}\n{fmt(_a)}\n")) == _brute_neg(_a, _k)

add('gr-c-negations', 'Maximise after k negations', T, 'greedy-choice', 1100, ['greedy', 'sorting'],
    '<p>Do exactly <code>k</code> operations; each one picks any index i and replaces a<sub>i</sub> by −a<sub>i</sub> '
    '(the same index may be picked many times). Print the largest possible sum of the array.</p>',
    '<p>The first line contains <code>n k</code> (1 ≤ n ≤ 2·10<sup>5</sup>, 1 ≤ k ≤ 10<sup>9</sup>). '
    'The second line has n integers, |a<sub>i</sub>| ≤ 10<sup>9</sup>.</p>',
    '<p>One integer.</p>', sol_negations,
    samples=[arr_input([4, 2, 3], '1'), arr_input([3, -1, 0, 2], '3'), arr_input([2, -3, -1, 5, -4], '2')],
    edge=[arr_input([-5], '1000000000'), arr_input([-5], '999999999'), arr_input([0, 0], '7'), arr_input([-1, -2, -3], '5'), arr_input([10**9] * 4, '3')],
    rand=lambda: arr_input([random.randint(-10**9, 10**9) for _ in range(random.randint(1, SIZE))], str(random.randint(1, 3000))),
    n_rand=7)


def sol_boats(s):
    v = ints(s)
    n, lim = v[0], v[1]
    w = sorted(v[2:2 + n])
    i, j, boats = 0, n - 1, 0
    while i <= j:
        if w[i] + w[j] <= lim:
            i += 1
        j -= 1
        boats += 1
    return str(boats)


def rand_boats():
    lim = random.randint(1, 10**9) if random.random() < 0.4 else random.randint(1, 100)
    return arr_input([random.randint(1, lim) for _ in range(random.randint(1, SIZE))], str(lim))


add('gr-c-boats', 'Boats to save people', T, 'greedy-choice', 1200, ['greedy', 'sorting', 'two pointers'],
    '<p>Person i weighs <code>w<sub>i</sub></code>. A boat carries at most two people whose total weight is at most <code>L</code>. '
    'No one weighs more than L. Print the fewest boats needed to carry everyone.</p>',
    '<p>The first line contains <code>n L</code> (1 ≤ n ≤ 2·10<sup>5</sup>, 1 ≤ L ≤ 10<sup>9</sup>). '
    'The second line has the n weights (1 ≤ w<sub>i</sub> ≤ L).</p>',
    '<p>One integer.</p>', sol_boats,
    samples=[arr_input([1, 2], '3'), arr_input([3, 2, 2, 1], '3'), arr_input([3, 5, 3, 4], '5')],
    edge=[arr_input([5], '5'), arr_input([1, 1, 1, 1, 1], '2'), arr_input([10**9, 1, 10**9 - 1], str(10**9)), arr_input([2, 2, 2], '3')],
    rand=rand_boats, n_rand=8)


def sol_unique_freq(s):
    st = s.split()[0]
    cnt = sorted((st.count(c) for c in set(st)), reverse=True)
    used = set()
    dels = 0
    for f in cnt:
        while f > 0 and f in used:
            f -= 1
            dels += 1
        if f:
            used.add(f)
    return str(dels)


def rand_word(n, alpha='abcdefghijklmnopqrstuvwxyz'):
    return ''.join(random.choice(alpha) for _ in range(n))


add('gr-c-unique-freq', 'Make letter counts unique', T, 'greedy-choice', 1300, ['greedy', 'strings', 'counting'],
    '<p>Delete as few letters as possible from the string so that no two different letters that still appear '
    'have the same count. Print the number of deletions.</p>',
    '<p>One line: a string of 1 to 2·10<sup>5</sup> lowercase letters.</p>',
    '<p>One integer.</p>', sol_unique_freq,
    samples=['aab\n', 'aaabbbcc\n', 'ceabaacb\n'],
    edge=['a\n', 'abcdefghijklmnopqrstuvwxyz\n', 'aabbccdd\n', 'z' * 1000 + '\n'],
    rand=lambda: rand_word(random.randint(1, SIZE), 'abcdefghijklmnopqrstuvwxyz'[:random.randint(1, 26)]) + '\n', n_rand=8)


def sol_advantage(s):
    v = ints(s)
    n = v[0]
    a = sorted(v[1:1 + n])
    b = sorted(v[1 + n:1 + 2 * n])
    i = wins = 0
    for x in a:
        if x > b[i]:
            wins += 1
            i += 1
    return str(wins)


def two_arr(a, b):
    return f"{len(a)}\n{fmt(a)}\n{fmt(b)}\n"


add('gr-c-advantage', 'Win the most rounds', T, 'greedy-choice', 1500, ['greedy', 'sorting', 'two pointers'],
    '<p>You and a rival each hold n cards. The rival\'s cards are played in a fixed order; you may play yours in any order. '
    'Round i is a win if your card is strictly greater than the rival\'s. Print the most rounds you can win.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 2·10<sup>5</sup>). The second line has your n cards, the third the rival\'s '
    '(all from 1 to 10<sup>9</sup>).</p>',
    '<p>One integer.</p>', sol_advantage,
    samples=[two_arr([2, 7, 11, 15], [1, 10, 4, 11]), two_arr([12, 24, 8, 32], [13, 25, 32, 11])],
    edge=[two_arr([5], [5]), two_arr([6], [5]), two_arr([1, 1, 1], [1, 1, 1]), two_arr([3, 3, 3], [1, 2, 3])],
    rand=lambda: (lambda n: two_arr([random.randint(1, 60) for _ in range(n)], [random.randint(1, 60) for _ in range(n)]))(random.randint(1, SIZE)),
    n_rand=8)

# ═════════════════════════════ Lesson 2: exchange arguments ═════════════════════════════


def sol_wait(s):
    v = ints(s)
    d = sorted(v[1:1 + v[0]])
    w = t = 0
    for x in d:
        w += t
        t += x
    return str(w)


add('gr-c-wait', 'Shortest total waiting', T, 'exchange-arguments', 1000, ['greedy', 'sorting', 'exchange argument'],
    '<p>n people queue at one counter; person i needs <code>d<sub>i</sub></code> minutes. A person waits from time 0 until '
    'their own service starts. Choose the order to make the total waiting time smallest, and print it.</p>',
    N_LINE + ' The second line has n integers, 1 ≤ d<sub>i</sub> ≤ 10<sup>6</sup>.</p>',
    '<p>One integer.</p>', sol_wait,
    samples=[arr_input([6, 2, 8, 1, 4]), arr_input([3, 1, 2])],
    edge=[arr_input([7]), arr_input([5, 5, 5, 5]), arr_input([10**6] * 1000)],
    rand=lambda: arr_input([random.randint(1, 10**6) for _ in range(random.randint(1, SIZE))]),
    n_rand=7, large=lambda: arr_input([random.randint(1, 10**6) for _ in range(60000)]), viz='gr-exchange')


def sol_pair_diff(s):
    v = ints(s)
    n = v[0]
    a = sorted(v[1:1 + n])
    b = sorted(v[1 + n:1 + 2 * n])
    return str(sum(abs(x - y) for x, y in zip(a, b)))


add('gr-c-pair-diff', 'Pair up with least difference', T, 'exchange-arguments', 1000, ['greedy', 'sorting', 'exchange argument'],
    '<p>There are n students and n seats in a row; student i stands at position a<sub>i</sub> and seat j is at b<sub>j</sub>. '
    'Moving one step costs 1. Seat every student (one per seat) with the smallest total cost, and print it.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 2·10<sup>5</sup>). The second line has a, the third b (|values| ≤ 10<sup>9</sup>).</p>',
    '<p>One integer.</p>', sol_pair_diff,
    samples=[two_arr([3, 1, 5], [2, 7, 4]), two_arr([4, 1, 5, 9], [1, 3, 2, 6])],
    edge=[two_arr([-10**9], [10**9]), two_arr([2, 2], [2, 2]), two_arr([1, 2, 3], [-3, -2, -1])],
    rand=lambda: (lambda n: two_arr([random.randint(-10**9, 10**9) for _ in range(n)], [random.randint(-10**9, 10**9) for _ in range(n)]))(random.randint(1, SIZE)),
    n_rand=7)


def sol_two_city(s):
    v = ints(s)
    n = v[0]
    p = [(v[1 + 2 * i], v[2 + 2 * i]) for i in range(2 * n)]
    p.sort(key=lambda x: x[0] - x[1])
    return str(sum(a for a, _ in p[:n]) + sum(b for _, b in p[n:]))


def city_input(p):
    return f"{len(p) // 2}\n" + "\n".join(f"{a} {b}" for a, b in p) + "\n"


def _brute_city(p):
    from itertools import combinations
    m = len(p)
    return min(sum(p[i][0] if i in S else p[i][1] for i in range(m)) for S in map(set, combinations(range(m), m // 2)))


for _ in range(100):
    _p = [(chk.randint(1, 20), chk.randint(1, 20)) for _ in range(2 * chk.randint(1, 4))]
    assert int(sol_two_city(city_input(_p))) == _brute_city(_p)

add('gr-c-two-city', 'Two exam centres', T, 'exchange-arguments', 1300, ['greedy', 'sorting', 'exchange argument'],
    '<p>2n candidates must be sent to two exam centres, exactly n to each. Sending candidate i to centre A costs '
    '<code>a<sub>i</sub></code>, to centre B costs <code>b<sub>i</sub></code>. Print the smallest total cost.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 10<sup>5</sup>). Each of the next 2n lines has <code>a<sub>i</sub> b<sub>i</sub></code> '
    '(1 ≤ a<sub>i</sub>, b<sub>i</sub> ≤ 10<sup>9</sup>).</p>',
    '<p>One integer.</p>', sol_two_city,
    samples=[city_input([(10, 20), (30, 200), (400, 50), (30, 20)]), city_input([(259, 770), (448, 54), (926, 667), (184, 139), (840, 118), (577, 469)])],
    edge=[city_input([(5, 5), (5, 5)]), city_input([(1, 10**9), (1, 10**9)]), city_input([(10**9, 10**9)] * 4)],
    rand=lambda: city_input([(random.randint(1, 10**9), random.randint(1, 10**9)) for _ in range(2 * random.randint(1, SIZE // 2))]),
    n_rand=7)


def sol_lateness(s):
    n, jobs, _ = read_pairs(s)
    jobs.sort(key=lambda j: j[1])
    t = worst = 0
    for d, due in jobs:
        t += d
        worst = max(worst, t - due)
    return str(worst)


add('gr-c-lateness', 'Smallest worst lateness', T, 'exchange-arguments', 1300, ['greedy', 'sorting', 'scheduling'],
    '<p>One machine runs n jobs one at a time, starting at time 0 with no gaps. Job i takes <code>t<sub>i</sub></code> and is due at '
    '<code>d<sub>i</sub></code>; its lateness is max(0, finish − d<sub>i</sub>). Order the jobs to make the largest lateness as small as possible. Print it.</p>',
    N_LINE + ' Each of the next n lines has <code>t<sub>i</sub> d<sub>i</sub></code> (1 ≤ t<sub>i</sub> ≤ 10<sup>9</sup>, 1 ≤ d<sub>i</sub> ≤ 10<sup>14</sup>).</p>',
    '<p>One integer.</p>', sol_lateness,
    samples=[pairs_input([(3, 6), (2, 8), (1, 9), (4, 9), (3, 14)]), pairs_input([(1, 2), (10, 10)])],
    edge=[pairs_input([(5, 10)]), pairs_input([(5, 1)]), pairs_input([(10**9, 1)] * 3), pairs_input([(1, 1)] * 5)],
    rand=lambda: pairs_input([(random.randint(1, 10**9), random.randint(1, 10**9 * random.randint(1, 1000))) for _ in range(random.randint(1, SIZE))]),
    n_rand=8, viz='gr-lateness')


def sol_job_seq(s):
    n, jobs, _ = read_pairs(s)
    jobs.sort(key=lambda j: -j[1])
    parent = list(range(n + 1))  # parent[t]: latest free hour ≤ t (0 = none)

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    total = 0
    for d, p in jobs:
        h = find(min(d, n))
        if h:
            total += p
            parent[h] = h - 1
    return str(total)


def _brute_jobs(jobs):
    best = 0
    m = len(jobs)
    for mask in range(1 << m):
        sel = sorted(jobs[i][0] for i in range(m) if mask >> i & 1)
        if all(d >= k + 1 for k, d in enumerate(sel)):
            best = max(best, sum(jobs[i][1] for i in range(m) if mask >> i & 1))
    return best


for _ in range(150):
    _j = [(chk.randint(1, 4), chk.randint(1, 30)) for _ in range(chk.randint(1, 7))]
    assert int(sol_job_seq(pairs_input(_j))) == _brute_jobs(_j)

add('gr-c-job-seq', 'Job sequencing with deadlines', T, 'exchange-arguments', 1500, ['greedy', 'sorting', 'union-find'],
    '<p>Each of n jobs takes one hour. Hours are numbered 1, 2, 3, … Job i pays <code>p<sub>i</sub></code> only if it runs in an hour '
    '≤ its deadline <code>d<sub>i</sub></code>; at most one job runs per hour. Print the most money you can earn.</p>',
    N_LINE + ' Each of the next n lines has <code>d<sub>i</sub> p<sub>i</sub></code> (1 ≤ d<sub>i</sub> ≤ 10<sup>9</sup>, 1 ≤ p<sub>i</sub> ≤ 10<sup>9</sup>).</p>',
    '<p>One integer.</p>', sol_job_seq,
    samples=[pairs_input([(2, 100), (1, 19), (2, 27), (1, 25), (3, 15), (3, 40)]), pairs_input([(1, 20), (1, 10), (2, 40), (2, 30)])],
    edge=[pairs_input([(1, 5)]), pairs_input([(10**9, 10**9)] * 3), pairs_input([(1, 7)] * 6)],
    rand=lambda: (lambda n: pairs_input([(random.randint(1, max(1, n // 3)), random.randint(1, 10**9)) for _ in range(n)]))(random.randint(1, SIZE)),
    n_rand=7, large=lambda: pairs_input([(random.randint(1, 15000), random.randint(1, 10**9)) for _ in range(40000)]), viz='gr-job-seq')


def sol_concat(s):
    from functools import cmp_to_key
    v = s.split()
    a = v[1:1 + int(v[0])]
    a.sort(key=cmp_to_key(lambda x, y: -1 if x + y > y + x else (1 if x + y < y + x else 0)))
    r = ''.join(a).lstrip('0')
    return r or '0'


add('gr-c-concat', 'Largest number', T, 'exchange-arguments', 1400, ['greedy', 'sorting', 'strings'],
    '<p>Arrange the n non-negative integers in a row and join their digits to make the largest possible number. '
    'Print it without leading zeros (print <code>0</code> if it is zero).</p>',
    '<p>The first line contains n (1 ≤ n ≤ 10<sup>5</sup>). The second line has n integers from 0 to 10<sup>9</sup>.</p>',
    '<p>One line: the number.</p>', sol_concat,
    samples=[arr_input([10, 2]), arr_input([3, 30, 34, 5, 9])],
    edge=[arr_input([0, 0, 0]), arr_input([0]), arr_input([121, 12]), arr_input([824, 8247]), arr_input([1000000000, 1, 10])],
    rand=lambda: arr_input([random.choice([random.randint(0, 99), random.randint(0, 10**9), int(str(random.randint(1, 9)) * random.randint(1, 9))]) for _ in range(random.randint(1, SIZE))]),
    n_rand=7)


def sol_weighted(s):
    from functools import cmp_to_key
    n, jobs, _ = read_pairs(s)
    jobs.sort(key=cmp_to_key(lambda x, y: x[0] * y[1] - y[0] * x[1]))
    t = total = 0
    for ti, wi in jobs:
        t += ti
        total += wi * t
    return str(total)


def _brute_weighted(jobs):
    from itertools import permutations
    best = None
    for p in permutations(jobs):
        t = tot = 0
        for ti, wi in p:
            t += ti
            tot += wi * t
        best = tot if best is None else min(best, tot)
    return best


for _ in range(150):
    _j = [(chk.randint(1, 9), chk.randint(1, 9)) for _ in range(chk.randint(1, 5))]
    assert int(sol_weighted(pairs_input(_j))) == _brute_weighted(_j)

add('gr-c-weighted', 'Weighted completion time', T, 'exchange-arguments', 1600, ['greedy', 'sorting', 'exchange argument'],
    '<p>One machine runs n jobs back to back from time 0. Job i takes <code>t<sub>i</sub></code> and has weight <code>w<sub>i</sub></code>. '
    'If job i finishes at time C<sub>i</sub>, the cost is Σ w<sub>i</sub>·C<sub>i</sub>. Print the smallest possible cost.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 10<sup>5</sup>). Each of the next n lines has <code>t<sub>i</sub> w<sub>i</sub></code> '
    '(1 ≤ t<sub>i</sub>, w<sub>i</sub> ≤ 1000).</p>',
    '<p>One integer.</p>', sol_weighted,
    samples=[pairs_input([(3, 1), (1, 2), (2, 2)]), pairs_input([(1, 1), (2, 2), (3, 3)])],
    edge=[pairs_input([(5, 5)]), pairs_input([(1000, 1)] * 5 + [(1, 1000)] * 5), pairs_input([(2, 3), (4, 6), (6, 9)])],
    rand=lambda: pairs_input([(random.randint(1, 1000), random.randint(1, 1000)) for _ in range(random.randint(1, SIZE))]),
    n_rand=7, large=lambda: pairs_input([(random.randint(1, 1000), random.randint(1, 1000)) for _ in range(60000)]))

# ═════════════════════════════ Lesson 3: interval scheduling ═════════════════════════════


def rand_intervals(n, hi=10**9, maxlen=None):
    out = []
    for _ in range(n):
        s = random.randint(0, hi - 1)
        e = s + random.randint(1, maxlen or hi)
        out.append((s, min(e, hi)) if min(e, hi) > s else (s, s + 1))
    return out


def sol_activity(s):
    n, iv, _ = read_pairs(s)
    iv.sort(key=lambda x: x[1])
    c, last = 0, -1
    for a, b in iv:
        if a >= last:
            c += 1
            last = b
    return str(c)


IV_SPEC = N_LINE + ' Each of the next n lines has <code>s<sub>i</sub> e<sub>i</sub></code> (0 ≤ s<sub>i</sub> &lt; e<sub>i</sub> ≤ 10<sup>9</sup>).</p>'

add('gr-c-activity', 'Most talks in one hall', T, 'interval-scheduling', 1000, ['greedy', 'intervals', 'sorting'],
    '<p>Talk i occupies the hall during the half-open interval [s<sub>i</sub>, e<sub>i</sub>): a talk ending at 5 and one starting at 5 do not clash. '
    'Print the largest number of talks that can be held without any two overlapping.</p>',
    IV_SPEC, '<p>One integer.</p>', sol_activity,
    samples=[pairs_input([(1, 4), (3, 5), (0, 6), (5, 7), (3, 9), (5, 9), (8, 11), (6, 10)]), pairs_input([(1, 3), (2, 5), (4, 7), (6, 9), (8, 10)])],
    edge=[pairs_input([(0, 1)]), pairs_input([(0, 10)] * 4), pairs_input([(0, 10), (1, 2), (3, 4)]), pairs_input([(i, i + 1) for i in range(50)])],
    rand=lambda: pairs_input(rand_intervals(random.randint(1, SIZE), random.choice([100, 10**9]), random.choice([5, 50, None]))),
    n_rand=7, viz='gr-activity')


def sol_chain(s):
    n, ps, _ = read_pairs(s)
    ps.sort(key=lambda x: x[1])
    c, last = 0, None
    for a, b in ps:
        if last is None or a > last:
            c += 1
            last = b
    return str(c)


add('gr-c-chain', 'Longest chain of pairs', T, 'interval-scheduling', 1100, ['greedy', 'intervals', 'sorting'],
    '<p>Pair (a, b) has a &lt; b. Pair (c, d) can follow (a, b) if b &lt; c. Using each pair at most once and in any order, '
    'print the length of the longest chain.</p>',
    N_LINE + ' Each of the next n lines has <code>a b</code> (−10<sup>9</sup> ≤ a &lt; b ≤ 10<sup>9</sup>).</p>',
    '<p>One integer.</p>', sol_chain,
    samples=[pairs_input([(1, 2), (2, 3), (3, 4)]), pairs_input([(1, 2), (7, 8), (4, 5)])],
    edge=[pairs_input([(-10**9, 10**9)]), pairs_input([(1, 2)] * 3), pairs_input([(1, 3), (3, 5), (5, 7)])],
    rand=lambda: pairs_input([(lambda a: (a, a + random.randint(1, 30)))(random.randint(-1000, 1000)) for _ in range(random.randint(1, SIZE))]),
    n_rand=7)


def sol_erase(s):
    n = int(s.split()[0])
    return str(n - int(sol_activity(s)))


add('gr-c-erase', 'Fewest talks to cancel', T, 'interval-scheduling', 1200, ['greedy', 'intervals', 'sorting'],
    '<p>Talks are half-open intervals [s<sub>i</sub>, e<sub>i</sub>). Print the fewest talks to cancel so that no two of the remaining ones overlap.</p>',
    IV_SPEC, '<p>One integer.</p>', sol_erase,
    samples=[pairs_input([(1, 2), (2, 3), (3, 4), (1, 3)]), pairs_input([(1, 100), (11, 22), (1, 11), (2, 12)])],
    edge=[pairs_input([(5, 6)]), pairs_input([(1, 2)] * 5), pairs_input([(0, 10**9), (0, 1), (1, 2)])],
    rand=lambda: pairs_input(rand_intervals(random.randint(1, SIZE), random.choice([100, 10**9]), random.choice([5, 50, None]))),
    n_rand=7)


def sol_arrows(s):
    n, b, _ = read_pairs(s)
    b.sort(key=lambda x: x[1])
    c, x = 0, None
    for lo, hi in b:
        if x is None or lo > x:
            c += 1
            x = hi
    return str(c)


add('gr-c-arrows', 'Fewest arrows', T, 'interval-scheduling', 1300, ['greedy', 'intervals', 'sorting'],
    '<p>Balloon i covers the closed range [x<sub>i</sub>, y<sub>i</sub>] on a line. An arrow shot at point p bursts every balloon with '
    'x<sub>i</sub> ≤ p ≤ y<sub>i</sub>. Print the fewest arrows needed to burst all balloons.</p>',
    N_LINE + ' Each of the next n lines has <code>x<sub>i</sub> y<sub>i</sub></code> (−10<sup>9</sup> ≤ x<sub>i</sub> ≤ y<sub>i</sub> ≤ 10<sup>9</sup>).</p>',
    '<p>One integer.</p>', sol_arrows,
    samples=[pairs_input([(10, 16), (2, 8), (1, 6), (7, 12)]), pairs_input([(1, 2), (3, 4), (5, 6), (7, 8)]), pairs_input([(1, 2), (2, 3), (3, 4), (4, 5)])],
    edge=[pairs_input([(-10**9, 10**9)]), pairs_input([(3, 3), (3, 3)]), pairs_input([(-10**9, -10**9), (10**9, 10**9)])],
    rand=lambda: pairs_input([(lambda a: (a, a + random.randint(0, 40)))(random.randint(-1000, 1000)) for _ in range(random.randint(1, SIZE))]),
    n_rand=7, viz='gr-arrows')


def sol_cover(s):
    v = ints(s)
    n, T_ = v[0], v[1]
    c = sorted((v[2 + 2 * i], v[3 + 2 * i]) for i in range(n))
    cov = used = k = 0
    while cov < T_:
        best = cov
        while k < n and c[k][0] <= cov:
            best = max(best, c[k][1])
            k += 1
        if best == cov:
            return '-1'
        cov = best
        used += 1
    return str(used)


def rand_cover():
    T_ = random.randint(1, 10**4)
    n = random.randint(1, SIZE)
    c = []
    for _ in range(n):
        a = random.randint(0, T_)
        c.append((a, min(10**9, a + random.randint(0, max(1, T_ // random.choice([5, 20, 100]))))))
    if random.random() < 0.7:
        c.append((0, random.randint(0, T_)))
    random.shuffle(c)
    return pairs_input(c, T_)


add('gr-c-cover', 'Cover the whole match', T, 'interval-scheduling', 1500, ['greedy', 'intervals', 'sorting'],
    '<p>A match runs from time 0 to time <code>T</code>. Clip i records the closed range [s<sub>i</sub>, e<sub>i</sub>]. '
    'Print the fewest clips whose union covers all of [0, T], or <code>-1</code> if it is impossible.</p>',
    '<p>The first line contains <code>n T</code> (1 ≤ n ≤ 2·10<sup>5</sup>, 1 ≤ T ≤ 10<sup>9</sup>). '
    'Each of the next n lines has <code>s<sub>i</sub> e<sub>i</sub></code> (0 ≤ s<sub>i</sub> ≤ e<sub>i</sub> ≤ 10<sup>9</sup>).</p>',
    '<p>One integer.</p>', sol_cover,
    samples=[pairs_input([(0, 2), (4, 6), (8, 10), (1, 9), (1, 5), (5, 9)], 10), pairs_input([(0, 1), (1, 2)], 5)],
    edge=[pairs_input([(0, 10**9)], 10**9), pairs_input([(1, 5)], 5), pairs_input([(0, 3), (4, 6)], 6), pairs_input([(0, 3), (3, 6)], 6), pairs_input([(0, 0), (0, 0)], 1)],
    rand=rand_cover, n_rand=8, viz='gr-cover')


def sol_events(s):
    n, ev, _ = read_pairs(s)
    ev.sort()
    pq = []
    i = cnt = 0
    day = 0
    while i < n or pq:
        if not pq:
            day = max(day, ev[i][0])
        while i < n and ev[i][0] <= day:
            heapq.heappush(pq, ev[i][1])
            i += 1
        while pq and pq[0] < day:
            heapq.heappop(pq)
        if pq:
            heapq.heappop(pq)
            cnt += 1
            day += 1
    return str(cnt)


def _brute_events(ev):
    days = sorted({d for a, b in ev for d in range(a, b + 1)})
    best = 0
    m = len(ev)

    def go(i, used, c):
        nonlocal best
        if i == m:
            best = max(best, c)
            return
        go(i + 1, used, c)
        for d in range(ev[i][0], ev[i][1] + 1):
            if d not in used:
                used.add(d)
                go(i + 1, used, c + 1)
                used.discard(d)
    go(0, set(), 0)
    return best


for _ in range(120):
    _e = [(lambda a: (a, a + chk.randint(0, 3)))(chk.randint(1, 6)) for _ in range(chk.randint(1, 5))]
    assert int(sol_events(pairs_input(_e))) == _brute_events(_e)

add('gr-c-events', 'Attend the most events', T, 'interval-scheduling', 1700, ['greedy', 'heap', 'intervals'],
    '<p>Event i can be attended on any one day from s<sub>i</sub> to e<sub>i</sub> (inclusive). You can attend at most one event per day. '
    'Print the most events you can attend.</p>',
    N_LINE + ' Each of the next n lines has <code>s<sub>i</sub> e<sub>i</sub></code> (1 ≤ s<sub>i</sub> ≤ e<sub>i</sub> ≤ 10<sup>9</sup>).</p>',
    '<p>One integer.</p>', sol_events,
    samples=[pairs_input([(1, 2), (2, 3), (3, 4)]), pairs_input([(1, 2), (2, 3), (3, 4), (1, 2)]), pairs_input([(1, 4), (4, 4), (2, 2), (3, 4), (1, 1)])],
    edge=[pairs_input([(1, 1)] * 5), pairs_input([(1, 10**9)] * 4), pairs_input([(10**9, 10**9), (1, 1)])],
    rand=lambda: pairs_input([(lambda a: (a, a + random.randint(0, 20)))(random.randint(1, random.choice([50, 10**4, 10**9 - 100]))) for _ in range(random.randint(1, SIZE))]),
    n_rand=7, large=lambda: pairs_input([(lambda a: (a, a + random.randint(0, 1000)))(random.randint(1, 30000)) for _ in range(50000)]))

# ═════════════════════════════ Lesson 4: jumps and gas ═════════════════════════════


def sol_jump(s):
    v = ints(s)
    a = v[1:1 + v[0]]
    reach = 0
    for i, x in enumerate(a):
        if i > reach:
            return 'NO'
        reach = max(reach, i + x)
    return 'YES'


def rand_jumps(n, hi):
    return arr_input([random.randint(0, hi) for _ in range(n)])


add('gr-c-jump', 'Jump game', T, 'jumps-gas', 1000, ['greedy', 'arrays'],
    '<p>You stand on square 0 of n squares. From square i you may jump forward by any length from 1 to a<sub>i</sub>. '
    'Print <code>YES</code> if you can reach square n − 1, otherwise <code>NO</code>.</p>',
    N_LINE + ' The second line has n integers, 0 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>.</p>',
    '<p><code>YES</code> or <code>NO</code>.</p>', sol_jump,
    samples=[arr_input([2, 3, 1, 1, 4]), arr_input([3, 2, 1, 0, 4])],
    edge=[arr_input([0]), arr_input([0, 1]), arr_input([1, 0]), arr_input([10**9, 0, 0, 0]), arr_input([1] * 1000 + [0, 0])],
    rand=lambda: rand_jumps(random.randint(1, SIZE), random.choice([2, 3, 5])), n_rand=8, viz='gr-jump')


def sol_jump_min(s):
    v = ints(s)
    a = v[1:1 + v[0]]
    n = len(a)
    jumps = end = far = 0
    for i in range(n - 1):
        if i > far:
            return '-1'
        far = max(far, i + a[i])
        if i == end:
            if far <= i:
                return '-1'
            jumps += 1
            end = far
    return str(jumps)


add('gr-c-jump-min', 'Fewest jumps', T, 'jumps-gas', 1300, ['greedy', 'arrays', 'bfs'],
    '<p>Same squares as the jump game: from square i you may jump forward 1 to a<sub>i</sub> squares. '
    'Print the fewest jumps from square 0 to square n − 1, or <code>-1</code> if it cannot be reached.</p>',
    N_LINE + ' The second line has n integers, 0 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>.</p>',
    '<p>One integer.</p>', sol_jump_min,
    samples=[arr_input([2, 3, 1, 1, 4]), arr_input([2, 3, 0, 1, 4]), arr_input([1, 0, 2])],
    edge=[arr_input([0]), arr_input([5]), arr_input([1, 1, 1, 1]), arr_input([10**9, 1, 1]), arr_input([2, 0, 0, 1])],
    rand=lambda: rand_jumps(random.randint(1, SIZE), random.choice([2, 3, 5, 30])), n_rand=8, viz='gr-jump-min')


def sol_gas(s):
    v = ints(s)
    n = v[0]
    g = v[1:1 + n]
    c = v[1 + n:1 + 2 * n]
    total = tank = start = 0
    for i in range(n):
        d = g[i] - c[i]
        total += d
        tank += d
        if tank < 0:
            start = i + 1
            tank = 0
    return str(start) if total >= 0 else '-1'


def _brute_gas(g, c):
    n = len(g)
    for s0 in range(n):
        tank = 0
        ok = True
        for k in range(n):
            i = (s0 + k) % n
            tank += g[i] - c[i]
            if tank < 0:
                ok = False
                break
        if ok:
            return s0
    return -1


for _ in range(300):
    _n = chk.randint(1, 6)
    _g = [chk.randint(0, 5) for _ in range(_n)]
    _c = [chk.randint(0, 5) for _ in range(_n)]
    assert int(sol_gas(two_arr(_g, _c))) == _brute_gas(_g, _c)

add('gr-c-gas', 'Petrol pumps on a ring road', T, 'jumps-gas', 1400, ['greedy', 'arrays', 'prefix sums'],
    '<p>A ring road has n petrol pumps, numbered 0 to n − 1 in driving order. Pump i gives you g<sub>i</sub> litres; the road from pump i to the next '
    'uses c<sub>i</sub> litres. You start at some pump with an empty tank (the tank is unlimited) and must drive the full circle back to it, '
    'never running below zero. Print the smallest starting pump that works, or <code>-1</code>.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 2·10<sup>5</sup>). The second line has g, the third c (0 ≤ values ≤ 10<sup>9</sup>).</p>',
    '<p>One integer.</p>', sol_gas,
    samples=[two_arr([1, 2, 3, 4, 5], [3, 4, 5, 1, 2]), two_arr([2, 3, 4], [3, 4, 3])],
    edge=[two_arr([0], [0]), two_arr([5], [6]), two_arr([0, 0, 0], [0, 0, 0]), two_arr([1, 0, 1, 0], [0, 1, 0, 1]), two_arr([10**9] * 3, [10**9] * 3)],
    rand=lambda: (lambda n: two_arr([random.randint(0, 10) for _ in range(n)], [random.randint(0, 10) for _ in range(n)]))(random.randint(1, SIZE)),
    n_rand=8, viz='gr-gas')


def sol_broken(s):
    v = ints(s)
    q = v[0]
    out = []
    for k in range(q):
        x, y = v[1 + 2 * k], v[2 + 2 * k]
        ops = 0
        while y > x:
            y = y // 2 if y % 2 == 0 else y + 1
            ops += 1
        out.append(ops + x - y)
    return '\n'.join(map(str, out))


def _bfs_calc(x, y):
    from collections import deque
    lim = 2 * max(x, y) + 2
    dist = {x: 0}
    dq = deque([x])
    while dq:
        u = dq.popleft()
        if u == y:
            return dist[u]
        for w in (u * 2, u - 1):
            if 1 <= w <= lim and w not in dist:
                dist[w] = dist[u] + 1
                dq.append(w)


for _ in range(300):
    _x, _y = chk.randint(1, 40), chk.randint(1, 40)
    assert int(sol_broken(f"1\n{_x} {_y}\n")) == _bfs_calc(_x, _y)

add('gr-c-broken-calc', 'Broken calculator', T, 'jumps-gas', 1500, ['greedy', 'math'],
    '<p>A calculator shows X. It has only two working buttons: <b>double</b> (X → 2X) and <b>minus one</b> (X → X − 1). '
    'For each query, print the fewest presses that turn X into Y.</p>',
    '<p>The first line contains q (1 ≤ q ≤ 10<sup>4</sup>). Each of the next q lines has <code>X Y</code> (1 ≤ X, Y ≤ 10<sup>9</sup>).</p>',
    '<p>q lines, one integer each.</p>', sol_broken,
    samples=['3\n2 3\n5 8\n3 10\n'],
    edge=['1\n1 1\n', '1\n1000000000 1\n', '1\n1 1000000000\n', '2\n7 7\n4 7\n'],
    rand=lambda: (lambda q: f"{q}\n" + '\n'.join(f"{random.randint(1, 10**random.randint(1, 9))} {random.randint(1, 10**random.randint(1, 9))}" for _ in range(q)) + '\n')(random.randint(1, 2000)),
    n_rand=6)


def sol_refuel(s):
    v = ints(s)
    target, fuel, n = v[0], v[1], v[2]
    st = [(v[3 + 2 * i], v[4 + 2 * i]) for i in range(n)]
    pq = []
    stops = i = 0
    while fuel < target:
        while i < n and st[i][0] <= fuel:
            heapq.heappush(pq, -st[i][1])
            i += 1
        if not pq:
            return '-1'
        fuel += -heapq.heappop(pq)
        stops += 1
    return str(stops)


def refuel_input(target, fuel, st):
    return f"{target} {fuel} {len(st)}\n" + ''.join(f"{p} {f}\n" for p, f in st)


def _brute_refuel(target, fuel, st):
    best = None
    m = len(st)
    for mask in range(1 << m):
        f = fuel
        ok = True
        for i in range(m):
            if mask >> i & 1:
                if st[i][0] > f:
                    ok = False
                    break
                f += st[i][1]
        if ok and f >= target:
            c = bin(mask).count('1')
            best = c if best is None else min(best, c)
    return -1 if best is None else best


def rand_refuel(n=None, hi=10**9):
    n = random.randint(0, SIZE) if n is None else n
    target = random.randint(1, hi)
    pos = sorted(random.sample(range(1, target), min(n, target - 1))) if target > 1 else []
    st = [(p, random.randint(1, max(1, target // max(1, len(pos)) * 3))) for p in pos]
    return refuel_input(target, random.randint(1, max(1, target // 4)), st)


for _ in range(200):
    _t = chk.randint(1, 30)
    _pos = sorted(chk.sample(range(1, _t), min(chk.randint(0, 5), _t - 1))) if _t > 1 else []
    _st = [(p, chk.randint(1, 10)) for p in _pos]
    _f = chk.randint(1, 15)
    assert int(sol_refuel(refuel_input(_t, _f, _st))) == _brute_refuel(_t, _f, _st)

add('gr-c-refuel', 'Fewest refuelling stops', T, 'jumps-gas', 1800, ['greedy', 'heap'],
    '<p>A car drives east from position 0 to position <code>target</code>; it uses one litre per kilometre and starts with <code>F</code> litres '
    '(the tank has no limit). Station i is at position p<sub>i</sub> and gives f<sub>i</sub> litres if you stop there. '
    'Print the fewest stops needed to reach the target, or <code>-1</code>. Arriving with exactly 0 litres is fine.</p>',
    '<p>The first line has <code>target F n</code> (1 ≤ target, F ≤ 10<sup>9</sup>, 0 ≤ n ≤ 2·10<sup>5</sup>). '
    'Each of the next n lines has <code>p<sub>i</sub> f<sub>i</sub></code> with 0 &lt; p<sub>1</sub> &lt; p<sub>2</sub> &lt; … &lt; target and 1 ≤ f<sub>i</sub> ≤ 10<sup>9</sup>.</p>',
    '<p>One integer.</p>', sol_refuel,
    samples=[refuel_input(1, 1, []), refuel_input(100, 1, [(10, 100)]), refuel_input(100, 10, [(10, 60), (20, 30), (30, 30), (60, 40)])],
    edge=[refuel_input(100, 50, [(25, 25), (50, 25)]), refuel_input(10, 5, [(6, 100)]), refuel_input(10**9, 1, [(1, 10**9 - 1)]), refuel_input(5, 5, [(1, 1)])],
    rand=rand_refuel, n_rand=8)


def sol_patch(s):
    v = ints(s)
    n, N = v[0], v[1]
    a = v[2:2 + n]
    miss, i, patches = 1, 0, 0
    while miss <= N:
        if i < n and a[i] <= miss:
            miss += a[i]
            i += 1
        else:
            miss += miss
            patches += 1
    return str(patches)


def _brute_patch(a, N):
    for extra in range(0, 6):
        from itertools import combinations_with_replacement
        for add_ in combinations_with_replacement(range(1, N + 1), extra):
            sums = {0}
            for x in list(a) + list(add_):
                sums |= {s0 + x for s0 in sums}
            if all(k in sums for k in range(1, N + 1)):
                return extra


for _ in range(80):
    _N = chk.randint(1, 14)
    _a = sorted(chk.randint(1, 10) for _ in range(chk.randint(0, 3)))
    assert int(sol_patch(f"{len(_a)} {_N}\n{fmt(_a)}\n")) == _brute_patch(_a, _N)

add('gr-c-patch', 'Patch the coin set', T, 'jumps-gas', 1900, ['greedy', 'math'],
    '<p>You have coins with values a<sub>1</sub> ≤ a<sub>2</sub> ≤ … ≤ a<sub>n</sub> (each coin used at most once). '
    'Add as few new coins as possible (any positive values) so that every amount 1, 2, …, N can be paid exactly with some of the coins. '
    'Print the number of coins added.</p>',
    '<p>The first line has <code>n N</code> (0 ≤ n ≤ 2·10<sup>5</sup>, 1 ≤ N ≤ 10<sup>18</sup>). '
    'The second line has the n sorted values (1 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>); it is empty when n = 0.</p>',
    '<p>One integer.</p>', sol_patch,
    samples=['2 6\n1 3\n', '3 20\n1 5 10\n', '3 5\n1 2 2\n'],
    edge=['0 1\n\n', '0 1000000000000000000\n\n', '1 1\n1\n', '3 7\n1 2 4\n', '2 100\n50 60\n'],
    rand=lambda: (lambda n: f"{n} {random.randint(1, 10**random.randint(2, 18))}\n{fmt(sorted(random.randint(1, 10**random.randint(1, 9)) for _ in range(n)))}\n")(random.randint(0, SIZE)),
    n_rand=8)

# ═════════════════════════════ Lesson 5: Huffman and heaps ═════════════════════════════


def huff(ws):
    h = list(ws)
    heapq.heapify(h)
    cost = 0
    while len(h) > 1:
        x = heapq.heappop(h)
        y = heapq.heappop(h)
        cost += x + y
        heapq.heappush(h, x + y)
    return cost


def sol_ropes(s):
    v = ints(s)
    return str(huff(v[1:1 + v[0]]))


add('gr-c-ropes', 'Join the ropes', T, 'huffman', 1100, ['greedy', 'heap'],
    '<p>Joining two ropes of lengths x and y costs x + y and makes one rope of length x + y. '
    'Print the cheapest total cost of joining all n ropes into one.</p>',
    N_LINE + ' The second line has n lengths, 1 ≤ L<sub>i</sub> ≤ 10<sup>9</sup>.</p>',
    '<p>One integer.</p>', sol_ropes,
    samples=[arr_input([4, 3, 2, 6]), arr_input([5])],
    edge=[arr_input([10**9, 10**9]), arr_input([1] * 1000), arr_input([1, 2, 3, 5, 8, 13, 21, 34])],
    rand=lambda: arr_input([random.randint(1, 10**9) for _ in range(random.randint(1, SIZE))]),
    n_rand=7, large=lambda: arr_input([random.randint(1, 10**9) for _ in range(50000)]), viz='gr-huffman')


def sol_huffman(s):
    st = s.split()[0]
    cnt = [st.count(c) for c in set(st)]
    if len(cnt) == 1:
        return str(len(st))
    return str(huff(cnt))


add('gr-c-huffman', 'Huffman-compressed size', T, 'huffman', 1300, ['greedy', 'heap', 'strings'],
    '<p>Encode the text with an optimal prefix code (each letter gets a bit string, no code is the start of another). '
    'Print the fewest total bits. If the text uses only one distinct letter, that letter gets a 1-bit code.</p>',
    '<p>One line: 1 to 2·10<sup>5</sup> lowercase letters.</p>',
    '<p>One integer.</p>', sol_huffman,
    samples=['aaaaabbbbbbbbbccccccccccccdddddddddddddeeeeeeeeeeeeeeeeffffffffffffffffffffffffffffffffffffffffffffff\n', 'abracadabra\n'],
    edge=['a\n', 'zzzz\n', 'ab\n', 'abcdefghijklmnopqrstuvwxyz\n'],
    rand=lambda: ''.join(random.choices('abcdefghijklmnopqrstuvwxyz'[:random.randint(1, 26)], weights=None, k=random.randint(1, SIZE))) + '\n',
    n_rand=7, viz='gr-huffman')


def sol_kmerge(s):
    v = ints(s)
    n, k = v[0], v[1]
    a = v[2:2 + n]
    h = list(a)
    while (len(h) - 1) % (k - 1):
        h.append(0)
    heapq.heapify(h)
    cost = 0
    while len(h) > 1:
        t = sum(heapq.heappop(h) for _ in range(k))
        cost += t
        heapq.heappush(h, t)
    return str(cost)


def _brute_kmerge(a, k):
    from functools import lru_cache
    from itertools import combinations

    @lru_cache(None)
    def best(state):
        if len(state) == 1:
            return 0
        res = None
        idx = range(len(state))
        for r in range(2, min(k, len(state)) + 1):
            for comb in combinations(idx, r):
                t = sum(state[i] for i in comb)
                rest = tuple(sorted([state[i] for i in idx if i not in comb] + [t]))
                c = t + best(rest)
                res = c if res is None else min(res, c)
        return res
    return best(tuple(sorted(a)))


for _ in range(60):
    _a = [chk.randint(1, 9) for _ in range(chk.randint(1, 6))]
    _k = chk.randint(2, 4)
    assert int(sol_kmerge(f"{len(_a)} {_k}\n{fmt(_a)}\n")) == _brute_kmerge(_a, _k)

add('gr-c-kmerge', 'Merge files k at a time', T, 'huffman', 1900, ['greedy', 'heap'],
    '<p>n sorted files have sizes s<sub>1</sub>, …, s<sub>n</sub>. One merge takes between 2 and k files and produces one file; '
    'it costs the total size of the files it reads. Print the cheapest total cost of merging everything into one file (0 if n = 1).</p>',
    '<p>The first line contains <code>n k</code> (1 ≤ n ≤ 2·10<sup>5</sup>, 2 ≤ k ≤ 2·10<sup>5</sup>). '
    'The second line has n sizes, 1 ≤ s<sub>i</sub> ≤ 10<sup>9</sup>.</p>',
    '<p>One integer.</p>', sol_kmerge,
    samples=['4 3\n1 2 3 4\n', '5 2\n5 5 5 5 5\n', '6 4\n2 3 1 4 6 5\n'],
    edge=['1 5\n7\n', '3 10\n1 2 3\n', '2 2\n1000000000 1000000000\n', '7 3\n1 1 1 1 1 1 1\n'],
    rand=lambda: (lambda n: f"{n} {random.randint(2, min(n + 1, 12)) if random.random() < 0.8 else random.randint(2, 200000)}\n{fmt([random.randint(1, 10**9) for _ in range(n)])}\n")(random.randint(1, SIZE)),
    n_rand=8)


def sol_ipo(s):
    v = ints(s)
    n, k, w = v[0], v[1], v[2]
    pr = [(v[3 + 2 * i], v[4 + 2 * i]) for i in range(n)]  # (capital needed, profit)
    pr.sort()
    pq = []
    i = 0
    for _ in range(k):
        while i < n and pr[i][0] <= w:
            heapq.heappush(pq, -pr[i][1])
            i += 1
        if not pq:
            break
        w += -heapq.heappop(pq)
    return str(w)


def ipo_input(k, w, pr):
    return f"{len(pr)} {k} {w}\n" + ''.join(f"{c} {p}\n" for c, p in pr)


def _brute_ipo(k, w, pr):
    best = w
    def go(w0, used, left):
        nonlocal best
        best = max(best, w0)
        if left == 0:
            return
        for i, (c, p) in enumerate(pr):
            if i not in used and c <= w0:
                used.add(i)
                go(w0 + p, used, left - 1)
                used.discard(i)
    go(w, set(), k)
    return best


for _ in range(120):
    _pr = [(chk.randint(0, 8), chk.randint(1, 5)) for _ in range(chk.randint(1, 5))]
    _k, _w = chk.randint(1, 4), chk.randint(0, 4)
    assert int(sol_ipo(ipo_input(_k, _w, _pr))) == _brute_ipo(_k, _w, _pr)

add('gr-c-ipo', 'Grow the capital', T, 'huffman', 1800, ['greedy', 'heap', 'sorting'],
    '<p>You start with capital <code>W</code> and may finish at most <code>k</code> different projects, one after another. '
    'Project i can start only if your capital is at least c<sub>i</sub>; finishing it adds p<sub>i</sub> to your capital (nothing is spent). '
    'Print the largest capital you can end with.</p>',
    '<p>The first line has <code>n k W</code> (1 ≤ n, k ≤ 2·10<sup>5</sup>, 0 ≤ W ≤ 10<sup>9</sup>). '
    'Each of the next n lines has <code>c<sub>i</sub> p<sub>i</sub></code> (0 ≤ c<sub>i</sub> ≤ 10<sup>9</sup>, 1 ≤ p<sub>i</sub> ≤ 10<sup>4</sup>).</p>',
    '<p>One integer.</p>', sol_ipo,
    samples=[ipo_input(2, 0, [(0, 1), (1, 2), (1, 3)]), ipo_input(3, 0, [(0, 1), (1, 2), (2, 3)])],
    edge=[ipo_input(5, 0, [(1, 10)]), ipo_input(1, 10**9, [(10**9, 10**4)]), ipo_input(200000, 0, [(0, 1)] * 5)],
    rand=lambda: (lambda n: ipo_input(random.randint(1, n), random.randint(0, 50), [(random.randint(0, 2000), random.randint(1, 30)) for _ in range(n)]))(random.randint(1, SIZE)),
    n_rand=8)


def sol_courses(s):
    n, cs, _ = read_pairs(s)
    cs.sort(key=lambda c: c[1])
    pq = []
    t = 0
    for d, last in cs:
        t += d
        heapq.heappush(pq, -d)
        if t > last:
            t += heapq.heappop(pq)
    return str(len(pq))


def _brute_courses(cs):
    best = 0
    m = len(cs)
    for mask in range(1 << m):
        sel = sorted((cs[i] for i in range(m) if mask >> i & 1), key=lambda c: c[1])
        t = 0
        ok = True
        for d, last in sel:
            t += d
            if t > last:
                ok = False
                break
        if ok:
            best = max(best, len(sel))
    return best


for _ in range(150):
    _c = [(chk.randint(1, 6), chk.randint(1, 12)) for _ in range(chk.randint(1, 7))]
    assert int(sol_courses(pairs_input(_c))) == _brute_courses(_c)

add('gr-c-courses', 'Most courses before their last days', T, 'huffman', 1900, ['greedy', 'heap', 'scheduling'],
    '<p>Course i takes d<sub>i</sub> days in a row and must be finished by day L<sub>i</sub>. You take courses one at a time starting on day 1 '
    '(a course of 3 days started on day 1 finishes on day 3). Print the most courses you can finish.</p>',
    N_LINE + ' Each of the next n lines has <code>d<sub>i</sub> L<sub>i</sub></code> (1 ≤ d<sub>i</sub>, L<sub>i</sub> ≤ 10<sup>9</sup>).</p>',
    '<p>One integer.</p>', sol_courses,
    samples=[pairs_input([(100, 200), (200, 1300), (1000, 1250), (2000, 3200)]), pairs_input([(3, 2), (4, 3)]), pairs_input([(5, 5), (4, 6), (2, 6)])],
    edge=[pairs_input([(1, 1)]), pairs_input([(2, 1)]), pairs_input([(10**9, 10**9)] * 3), pairs_input([(1, 10**9)] * 6)],
    rand=lambda: (lambda n: pairs_input([(random.randint(1, 100), random.randint(1, 30 * n)) for _ in range(n)]))(random.randint(1, SIZE)),
    n_rand=7, large=lambda: pairs_input([(random.randint(1, 10**4), random.randint(1, 10**9)) for _ in range(40000)]))


def sol_tasks(s):
    v = s.split()
    st, cool = v[0], int(v[1])
    cnt = [st.count(c) for c in set(st)]
    m = max(cnt)
    k = cnt.count(m)
    return str(max(len(st), (m - 1) * (cool + 1) + k))


def _sim_tasks(st, cool):
    from collections import Counter
    left = Counter(st)
    ready = {c: 0 for c in left}
    t = 0
    while sum(left.values()):
        cands = [c for c in left if left[c] and ready[c] <= t]
        if cands:
            c = max(cands, key=lambda x: (left[x], x))
            left[c] -= 1
            ready[c] = t + cool + 1
        t += 1
    return t


for _ in range(200):
    _s = ''.join(chk.choice('abcd'[:chk.randint(1, 4)]) for _ in range(chk.randint(1, 10)))
    _cool = chk.randint(0, 4)
    assert int(sol_tasks(f"{_s} {_cool}\n")) == _sim_tasks(_s, _cool)

add('gr-c-tasks', 'Task scheduler with cooldown', T, 'huffman', 1600, ['greedy', 'counting', 'heap'],
    '<p>A processor runs tasks given as letters; each task takes one time unit, and in any unit it runs one task or stays idle. '
    'Two tasks with the same letter must be at least <code>c</code> units apart (there must be c other units between them). '
    'The tasks may run in any order. Print the fewest time units needed.</p>',
    '<p>One line: a string of 1 to 2·10<sup>5</sup> uppercase letters, a space, and <code>c</code> (0 ≤ c ≤ 100).</p>',
    '<p>One integer.</p>', sol_tasks,
    samples=['AAABBB 2\n', 'AAABBB 0\n', 'AAAAAABCDEFG 2\n'],
    edge=['A 5\n', 'AAAA 3\n', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ 100\n', 'AABB 100\n'],
    rand=lambda: ''.join(random.choices('ABCDEFGHIJKLMNOPQRSTUVWXYZ'[:random.randint(1, 26)], k=random.randint(1, SIZE))) + f" {random.randint(0, 100)}\n",
    n_rand=7)

# ═════════════════════════════ Lesson 6: scanning greedy ═════════════════════════════


def sol_candy(s):
    v = ints(s)
    r = v[1:1 + v[0]]
    n = len(r)
    c = [1] * n
    for i in range(1, n):
        if r[i] > r[i - 1]:
            c[i] = c[i - 1] + 1
    for i in range(n - 2, -1, -1):
        if r[i] > r[i + 1]:
            c[i] = max(c[i], c[i + 1] + 1)
    return str(sum(c))


add('gr-c-candy', 'Sweets for the class', T, 'greedy-sweeps', 1500, ['greedy', 'arrays'],
    '<p>n children stand in a line; child i has rating r<sub>i</sub>. Every child gets at least one sweet, and a child with a higher rating '
    'than a neighbour gets more sweets than that neighbour. Print the fewest sweets in total.</p>',
    N_LINE + ' The second line has n ratings, 0 ≤ r<sub>i</sub> ≤ 10<sup>9</sup>.</p>',
    '<p>One integer.</p>', sol_candy,
    samples=[arr_input([1, 0, 2]), arr_input([1, 2, 2]), arr_input([1, 3, 4, 5, 2, 1, 2, 2, 1])],
    edge=[arr_input([7]), arr_input(list(range(1000))), arr_input(list(range(1000, 0, -1))), arr_input([5] * 10)],
    rand=lambda: arr_input([random.randint(0, random.choice([3, 10, 10**9])) for _ in range(random.randint(1, SIZE))]),
    n_rand=7, large=lambda: arr_input(list(range(50000)) + list(range(50000, 0, -1))), viz='gr-candy')


def sol_partition(s):
    st = s.split()[0]
    last = {c: i for i, c in enumerate(st)}
    out = []
    start = end = 0
    for i, c in enumerate(st):
        end = max(end, last[c])
        if i == end:
            out.append(end - start + 1)
            start = i + 1
    return f"{len(out)}\n{fmt(out)}"


add('gr-c-partition', 'Partition labels', T, 'greedy-sweeps', 1300, ['greedy', 'strings', 'two pointers'],
    '<p>Cut the string into as many pieces as possible so that each letter appears in at most one piece. '
    'Print the number of pieces, then their lengths in order.</p>',
    '<p>One line: 1 to 2·10<sup>5</sup> lowercase letters.</p>',
    '<p>Two lines: the count, then the lengths separated by spaces.</p>', sol_partition,
    samples=['ababcbacadefegdehijhklij\n', 'eccbbbbdec\n'],
    edge=['a\n', 'abcdef\n', 'abca\n', 'zzzz\n'],
    rand=lambda: rand_word(random.randint(1, SIZE), 'abcdefghijklmnopqrstuvwxyz'[:random.randint(1, 26)]) + '\n',
    n_rand=7, viz='gr-partition')


def sol_remove_k(s):
    v = s.split()
    num, k = v[0], int(v[1])
    st = []
    for d in num:
        while k and st and st[-1] > d:
            st.pop()
            k -= 1
        st.append(d)
    if k:
        st = st[:-k]
    return ''.join(st).lstrip('0') or '0'


def _brute_remove(num, k):
    from itertools import combinations
    n = len(num)
    return min((''.join(num[i] for i in keep).lstrip('0') or '0') for keep in combinations(range(n), n - k)) if k < n else '0'


def _num_key(x):
    return (len(x), x)


for _ in range(300):
    _n = ''.join(chk.choice('0123456789') for _ in range(chk.randint(1, 7)))
    _k = chk.randint(0, len(_n))
    _all = []
    from itertools import combinations as _comb
    _cands = [(''.join(_n[i] for i in keep).lstrip('0') or '0') for keep in _comb(range(len(_n)), len(_n) - _k)] or ['0']
    assert sol_remove_k(f"{_n} {_k}\n") == min(_cands, key=_num_key)

add('gr-c-remove-k', 'Remove k digits', T, 'greedy-sweeps', 1600, ['greedy', 'stack', 'monotonic stack'],
    '<p>Remove exactly <code>k</code> digits from the number so that the digits left, in their original order, form the smallest possible number. '
    'Print it without leading zeros (print <code>0</code> if nothing or only zeros remain).</p>',
    '<p>One line: the number (1 to 2·10<sup>5</sup> digits, it may start with zeros), a space, and k (0 ≤ k ≤ number of digits).</p>',
    '<p>One line: the smallest number.</p>', sol_remove_k,
    samples=['1432219 3\n', '10200 1\n', '10 2\n'],
    edge=['12345 2\n', '54321 2\n', '0 0\n', '000123 0\n', '9 1\n', '1111111 3\n'],
    rand=lambda: (lambda n: f"{''.join(random.choice('0123456789'[:random.randint(2, 10)]) for _ in range(n))} {random.randint(0, n)}\n")(random.randint(1, SIZE)),
    n_rand=8, viz='gr-remove-digits')


def sol_queue(s):
    n, ppl, _ = read_pairs(s)
    ppl.sort(key=lambda p: (-p[0], p[1]))
    q = []
    for p in ppl:
        q.insert(p[1], p)
    return '\n'.join(f"{h} {k}" for h, k in q)


def make_queue(n, hi):
    hs = [random.randint(1, hi) for _ in range(n)]
    ppl = [(h, sum(1 for j in range(i) if hs[j] >= h)) for i, h in enumerate(hs)]
    random.shuffle(ppl)
    return pairs_input(ppl)


add('gr-c-queue', 'Rebuild the queue by height', T, 'greedy-sweeps', 1500, ['greedy', 'sorting'],
    '<p>People stood in a queue, but the order was lost. For each person we know their height h and k, the number of people <b>in front</b> of them '
    'whose height is at least h. The data is guaranteed to come from a real queue. Print the queue from front to back, one person per line as <code>h k</code>.</p>',
    '<p>The first line contains n (1 ≤ n ≤ 2000). Each of the next n lines has <code>h k</code> (1 ≤ h ≤ 10<sup>9</sup>).</p>',
    '<p>n lines.</p>', sol_queue,
    samples=[pairs_input([(7, 0), (4, 4), (7, 1), (5, 0), (6, 1), (5, 2)])],
    edge=[pairs_input([(5, 0)]), pairs_input([(3, 0), (3, 1), (3, 2)]), pairs_input([(1, 3), (2, 2), (3, 1), (4, 0)])],
    rand=lambda: make_queue(random.randint(1, 2000), random.choice([5, 100, 10**9])), n_rand=8)


def sol_subseq(s):
    st = s.split()[0]
    last = {c: i for i, c in enumerate(st)}
    out = []
    inside = set()
    for i, c in enumerate(st):
        if c in inside:
            continue
        while out and out[-1] > c and last[out[-1]] > i:
            inside.discard(out.pop())
        out.append(c)
        inside.add(c)
    return ''.join(out)


for _ in range(200):
    _s = ''.join(chk.choice('abcd') for _ in range(chk.randint(1, 8)))
    _need = set(_s)
    _best = None
    for _mask in range(1, 1 << len(_s)):
        _t = ''.join(_s[i] for i in range(len(_s)) if _mask >> i & 1)
        if len(_t) == len(_need) and set(_t) == _need and (_best is None or _t < _best):
            _best = _t
    assert sol_subseq(_s + '\n') == _best

add('gr-c-distinct-subseq', 'Smallest subsequence of distinct letters', T, 'greedy-sweeps', 1800, ['greedy', 'stack', 'strings'],
    '<p>Among all subsequences of the string that contain every distinct letter of the string exactly once, '
    'print the lexicographically smallest.</p>',
    '<p>One line: 1 to 2·10<sup>5</sup> lowercase letters.</p>',
    '<p>One line.</p>', sol_subseq,
    samples=['bcabc\n', 'cbacdcbc\n'],
    edge=['a\n', 'zyxwvutsrqponmlkjihgfedcba\n', 'aaaa\n', 'abacb\n'],
    rand=lambda: rand_word(random.randint(1, SIZE), 'abcdefghijklmnopqrstuvwxyz'[:random.randint(1, 26)]) + '\n',
    n_rand=8)

# ═════════════════════════════ Lesson 7: when greedy fails ═════════════════════════════


def sol_coins_any(s):
    v = ints(s)
    k, x = v[0], v[1]
    coins = v[2:2 + k]
    INF = 10**9
    best = [0] + [INF] * x
    for a in range(1, x + 1):
        b = INF
        for c in coins:
            if c <= a and best[a - c] + 1 < b:
                b = best[a - c] + 1
        best[a] = b
    return str(best[x] if best[x] < INF else -1)


def coins_input(coins, x):
    return f"{len(coins)} {x}\n{fmt(coins)}\n"


add('gr-c-coins-any', 'Fewest coins, any coin set', T, 'greedy-fails', 1300, ['dynamic programming', 'greedy fails'],
    '<p>Coins come in k values (unlimited of each). Print the fewest coins that add up to exactly X, or <code>-1</code> if X cannot be paid. '
    'Careful: "largest coin first" is not always right here.</p>',
    '<p>The first line has <code>k X</code> (1 ≤ k ≤ 50, 1 ≤ X ≤ 10<sup>4</sup>). The second line has k distinct values from 1 to 10<sup>4</sup>.</p>',
    '<p>One integer.</p>', sol_coins_any,
    samples=[coins_input([1, 3, 4], 6), coins_input([2], 3), coins_input([1, 5, 6, 9], 11)],
    edge=[coins_input([7], 7), coins_input([10000], 1), coins_input([1], 10000), coins_input([5, 7], 1)],
    rand=lambda: coins_input(random.sample(range(1, random.choice([20, 200, 10000]) + 1), random.randint(1, 20)), random.randint(1, 10**4)),
    n_rand=7, viz='gr-coins-fail')


def sol_fractional(s):
    v = ints(s)
    n, W = v[0], v[1]
    it = [(v[2 + 2 * i], v[3 + 2 * i]) for i in range(n)]  # (weight, value)
    it.sort(key=lambda x: Fraction(x[1], x[0]), reverse=True)
    total = Fraction(0)
    for w, val in it:
        take = min(w, W)
        total += Fraction(val * take, w)
        W -= take
        if W == 0:
            break
    return str(total.numerator) if total.denominator == 1 else f"{total.numerator}/{total.denominator}"


add('gr-c-fractional', 'Fractional knapsack', T, 'greedy-fails', 1200, ['greedy', 'sorting', 'math'],
    '<p>Item i weighs w<sub>i</sub> kg and is worth v<sub>i</sub>; you may take any fraction of an item (a fraction f is worth f·v<sub>i</sub>). '
    'The bag holds at most W kg. Print the best total value as a fraction <code>p/q</code> in lowest terms, or just <code>p</code> if it is a whole number.</p>',
    '<p>The first line has <code>n W</code> (1 ≤ n ≤ 10<sup>5</sup>, 1 ≤ W ≤ 10<sup>9</sup>). '
    'Each of the next n lines has <code>w<sub>i</sub> v<sub>i</sub></code> (1 ≤ w<sub>i</sub>, v<sub>i</sub> ≤ 10<sup>4</sup>).</p>',
    '<p>One line.</p>', sol_fractional,
    samples=[pairs_input([(10, 60), (20, 100), (30, 120)], 50), pairs_input([(3, 10), (2, 5)], 4)],
    edge=[pairs_input([(5, 7)], 10**9), pairs_input([(10**4, 1)], 1), pairs_input([(7, 3), (7, 3), (7, 3)], 10), pairs_input([(1, 10**4)] * 4, 3)],
    rand=lambda: (lambda n: pairs_input([(random.randint(1, 10**4), random.randint(1, 10**4)) for _ in range(n)], random.randint(1, random.choice([100, 10**5, 10**9]))))(random.randint(1, SIZE)),
    n_rand=8, viz='gr-fractional')


def sol_canonical(s):
    v = ints(s)
    k = v[0]
    cs = sorted(v[1:1 + k])
    if k < 2:
        return '-1'
    bound = cs[-1] + cs[-2]
    best = _dp_coins(cs, bound)
    desc = cs[::-1]
    for x in range(1, bound + 1):
        a, g = x, 0
        for c in desc:
            g += a // c
            a %= c
        if g > best[x]:
            return str(x)
    return '-1'


def _first_fail_slow(cs, lim):
    best = _dp_coins(cs, lim)
    for x in range(1, lim + 1):
        a, g = x, 0
        for c in sorted(cs, reverse=True):
            g += a // c
            a %= c
        if g > best[x]:
            return x
    return -1


for _ in range(150):
    _cs = sorted({1} | {chk.randint(2, 25) for _ in range(chk.randint(1, 4))})
    assert int(sol_canonical(f"{len(_cs)}\n{fmt(_cs)}\n")) == _first_fail_slow(_cs, 200)


def rand_canon():
    k = random.randint(2, 100)
    hi = random.choice([30, 1000, 10**4])
    cs = sorted({1} | set(random.sample(range(2, hi + 1), min(k - 1, hi - 1))))
    if random.random() < 0.3:
        cs = sorted({1} | {2 ** i for i in range(1, 13)} | {random.randint(2, 30)})
    return f"{len(cs)}\n{fmt(cs)}\n"


add('gr-c-canonical', 'Is the coin system greedy-safe?', T, 'greedy-fails', 1700, ['greedy', 'dynamic programming', 'math'],
    '<p>A coin system contains the coin 1 and k − 1 other values. Greedy pays an amount by taking the largest coin that fits again and again. '
    'Print the smallest amount for which greedy uses more coins than the best possible payment, or <code>-1</code> if greedy is always optimal.</p>',
    '<p>The first line has k (1 ≤ k ≤ 100). The second line has k distinct values in increasing order, the first being 1, all at most 10<sup>4</sup>.</p>',
    '<p>One integer.</p>', sol_canonical,
    samples=['3\n1 3 4\n', '4\n1 5 10 25\n', '4\n1 5 6 9\n'],
    edge=['1\n1\n', '2\n1 10000\n', '10\n1 2 5 10 20 50 100 200 500 2000\n', '3\n1 9999 10000\n'],
    rand=rand_canon, n_rand=7)


def sol_knap01(s):
    v = ints(s)
    n, W = v[0], v[1]
    dp = [0] * (W + 1)
    for i in range(n):
        w, val = v[2 + 2 * i], v[3 + 2 * i]
        for c in range(W, w - 1, -1):
            if dp[c - w] + val > dp[c]:
                dp[c] = dp[c - w] + val
    return str(dp[W])


add('gr-c-knap01', 'Whole items only', T, 'greedy-fails', 1300, ['dynamic programming', 'knapsack', 'greedy fails'],
    '<p>Item i weighs w<sub>i</sub> and is worth v<sub>i</sub>; each item is taken whole or not at all. The bag holds at most W. '
    'Print the best total value. (Value per kilo first is not always right here.)</p>',
    '<p>The first line has <code>n W</code> (1 ≤ n ≤ 100, 1 ≤ W ≤ 10<sup>4</sup>). '
    'Each of the next n lines has <code>w<sub>i</sub> v<sub>i</sub></code> (1 ≤ w<sub>i</sub> ≤ 10<sup>4</sup>, 1 ≤ v<sub>i</sub> ≤ 10<sup>9</sup>).</p>',
    '<p>One integer.</p>', sol_knap01,
    samples=[pairs_input([(10, 60), (20, 100), (30, 120)], 50), pairs_input([(5, 10), (4, 40), (6, 30), (3, 50)], 10)],
    edge=[pairs_input([(11, 5)], 10), pairs_input([(1, 10**9)] * 100, 10**4), pairs_input([(10**4, 7)], 10**4)],
    rand=lambda: (lambda n: pairs_input([(random.randint(1, 10**4 // random.choice([1, 10, 50])), random.randint(1, 10**9)) for _ in range(n)], random.randint(1, 10**4)))(random.randint(1, 100)),
    n_rand=7, viz='gr-knap-fail')
