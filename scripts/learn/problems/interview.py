"""Interview playbook: judged problems, mixed across the whole course.

The problems are grouped by the lesson they practise, but inside a lesson the
patterns are mixed on purpose: the learner chooses the idea. Statements are
written in our own words; classic interview problems are labelled "classic"
only by being familiar, never with a company's name.
"""
import random
from collections import Counter, deque
import heapq
from lib import *  # noqa: F401,F403

T = 'interview'
BIG = 30000  # one performance test per problem that needs it: O(n^2) fails, the tests stay small


def two_lines(a, b):
    return f"{a}\n{b}\n"


# ─────────────────────────── The solving routine ───────────────────────────


def sol_two_sum(s):
    v = ints(s)
    n, t = v[0], v[1]
    a = v[2:2 + n]
    first = {}
    for j, x in enumerate(a):
        if t - x in first:
            return f"{first[t - x]} {j}"
        if x not in first:
            first[x] = j
    return '-1'


def gen_two_sum(n, lo=-10**9, hi=10**9, hit=True):
    a = [random.randint(lo, hi) for _ in range(n)]
    if hit and n >= 2:
        i, j = sorted(random.sample(range(n), 2))
        t = a[i] + a[j]
    else:
        t = random.randint(2 * lo, 2 * hi)
    return f"{n} {t}\n{fmt(a)}\n"


add('int-c-two-sum', 'Two tickets for the budget', T, 'solving-routine', 900, ['hash map', 'arrays'],
    '<p>A railway counter lists the prices of n tickets in order. You have exactly T rupees and want two <b>different</b> tickets whose prices add up to exactly T.</p>'
    '<p>Among all such pairs (i, j) with i &lt; j, report the one with the <b>smallest j</b>; if several share that j, the one with the smallest i. Indexes are 0-based. If no pair exists, print <code>-1</code>.</p>',
    '<p>The first line holds n and T (2 ≤ n ≤ 2·10<sup>5</sup>, |T| ≤ 2·10<sup>9</sup>). The second line holds n integers a<sub>i</sub> (|a<sub>i</sub>| ≤ 10<sup>9</sup>).</p>',
    '<p>Print <code>i j</code>, or <code>-1</code>.</p>', sol_two_sum,
    samples=['7 14\n9 4 12 6 1 15 8\n', '4 6\n3 1 3 5\n'],
    edge=['2 6\n3 3\n', '2 7\n3 3\n', '5 0\n0 0 0 0 0\n', '3 -2000000000\n-1000000000 5 -1000000000\n', '4 10\n1 2 3 4\n', '6 4\n2 2 2 1 3 2\n'],
    rand=lambda: gen_two_sum(random.randint(2, SIZE), hit=random.random() < 0.8),
    n_rand=8, large=lambda: gen_two_sum(BIG, -10**5, 10**5, hit=True), viz='int-two-sum-race')


def sol_stock(s):
    v = ints(s)
    p = v[1:1 + v[0]]
    low, best = p[0], 0
    for x in p[1:]:
        if x < low:
            low = x
        elif x - low > best:
            best = x - low
    return str(best)


add('int-c-stock', 'One buy, one sell', T, 'solving-routine', 900, ['arrays', 'running minimum'],
    '<p>You know the price of a share for each of the next n days. You may buy once and sell once, on a <b>later</b> day. What is the largest profit you can make? If no trade makes money, the answer is 0.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 2·10<sup>5</sup>). The second line holds n prices, each between 1 and 10<sup>9</sup>.</p>',
    '<p>Print the largest profit.</p>', sol_stock,
    samples=[arr_input([7, 2, 5, 1, 6, 4, 3, 8, 2, 9, 5]), arr_input([9, 7, 4, 1])],
    edge=[arr_input([5]), arr_input([3, 3, 3]), arr_input([1, 10**9]), arr_input([10**9, 1]), arr_input([2, 9, 1, 5])],
    rand=lambda: arr_input([random.randint(1, random.choice([20, 10**9])) for _ in range(random.randint(1, SIZE))]),
    n_rand=8, large=lambda: arr_input([random.randint(1, 10**5) for _ in range(BIG)]), viz='int-stock-one-pass')


def sol_near_dup(s):
    v = ints(s)
    n, k = v[0], v[1]
    a = v[2:2 + n]
    last = {}
    for i, x in enumerate(a):
        if x in last and i - last[x] <= k:
            return 'YES'
        last[x] = i
    return 'NO'


def gen_near_dup():
    n = random.randint(1, SIZE)
    k = random.randint(0, n)
    a = [random.randint(1, random.choice([n * 3, 10**9])) for _ in range(n)]
    return f"{n} {k}\n{fmt(a)}\n"


add('int-c-near-dup', 'Repeat within reach', T, 'solving-routine', 1000, ['hash map', 'sliding window'],
    '<p>A list of n roll numbers was scanned at a gate. A scan is suspicious if the same roll number appears twice with the two scans at most k positions apart, that is, indexes i &lt; j with a<sub>i</sub> = a<sub>j</sub> and j − i ≤ k.</p><p>Print <code>YES</code> if there is a suspicious pair, otherwise <code>NO</code>.</p>',
    '<p>The first line holds n and k (1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ k ≤ n). The second line holds n integers, each between 1 and 10<sup>9</sup>.</p>',
    '<p><code>YES</code> or <code>NO</code>.</p>', sol_near_dup,
    samples=['6 2\n4 7 1 4 9 1\n', '6 3\n4 7 1 4 9 1\n'],
    edge=['1 1\n5\n', '2 0\n5 5\n', '2 1\n5 5\n', '5 4\n1 2 3 4 1\n', '5 3\n1 2 3 4 1\n'],
    rand=gen_near_dup, n_rand=8,
    large=lambda: f"{BIG} 1000\n{fmt(random.sample(range(1, 10**6), BIG))}\n")


def sol_move_zeros(s):
    v = ints(s)
    a = v[1:1 + v[0]]
    nz = [x for x in a if x != 0]
    return fmt(nz + [0] * (len(a) - len(nz)))


add('int-c-move-zeros', 'Zeros to the back', T, 'solving-routine', 800, ['two pointers', 'arrays'],
    '<p>Move every 0 in the array to the end, keeping the other values in their original order. Do it in place with O(1) extra memory if you can, then print the array.</p>',
    N_SPEC + '<p>|a<sub>i</sub>| ≤ 10<sup>9</sup>.</p>', '<p>The n values after the move, space-separated.</p>', sol_move_zeros,
    samples=[arr_input([0, 3, 0, 5, 7, 0, 2]), arr_input([4, 0])],
    edge=[arr_input([0]), arr_input([7]), arr_input([0, 0, 0]), arr_input([1, 2, 3]), arr_input([-1, 0, -2, 0])],
    rand=lambda: arr_input([random.choice([0, 0, random.randint(-10**9, 10**9)]) for _ in range(random.randint(1, SIZE))]),
    n_rand=8)


def sol_missing(s):
    v = ints(s)
    n = v[0]
    return str(n * (n + 1) // 2 - sum(v[1:1 + n]))


def gen_missing(n):
    a = list(range(n + 1))
    a.remove(random.randint(0, n))
    random.shuffle(a)
    return arr_input(a)


add('int-c-missing', 'The missing seat number', T, 'solving-routine', 900, ['math', 'xor'],
    '<p>A coach has seats numbered 0 to n. Exactly n distinct seat numbers were booked, so exactly one number from 0 to n is missing. Find it in O(n) time and O(1) extra memory.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 2·10<sup>5</sup>). The second line holds n distinct integers from 0 to n.</p>',
    '<p>Print the missing number.</p>', sol_missing,
    samples=[arr_input([3, 0, 1]), arr_input([0, 1, 2, 4, 5, 6, 7, 8, 3])],
    edge=[arr_input([0]), arr_input([1]), arr_input([1, 2]), arr_input([0, 1])],
    rand=lambda: gen_missing(random.randint(1, SIZE)), n_rand=8, large=lambda: gen_missing(BIG))


MOD = 10**9 + 7


def sol_product_except(s):
    v = ints(s)
    a = v[1:1 + v[0]]
    n = len(a)
    pre = [1] * (n + 1)
    for i, x in enumerate(a):
        pre[i + 1] = pre[i] * x % MOD
    out = [0] * n
    suf = 1
    for i in range(n - 1, -1, -1):
        out[i] = pre[i] * suf % MOD
        suf = suf * a[i] % MOD
    return fmt(out)


add('int-c-product-except', 'Product of all the others', T, 'solving-routine', 1200, ['prefix products', 'arrays'],
    '<p>For every index i, print the product of all the values <b>except</b> a<sub>i</sub>, modulo 1,000,000,007. Values may be zero or negative, so dividing the total product by a<sub>i</sub> does not work.</p>'
    '<p>Print each result as a number from 0 to 1,000,000,006 (for a negative product, add 1,000,000,007 until it is non-negative).</p>',
    '<p>The first line holds n (2 ≤ n ≤ 2·10<sup>5</sup>). The second line holds n integers, |a<sub>i</sub>| ≤ 10<sup>9</sup>.</p>',
    '<p>n numbers, space-separated.</p>', sol_product_except,
    samples=[arr_input([1, 2, 3, 4]), arr_input([-1, 1, 0, -3, 3])],
    edge=[arr_input([5, 7]), arr_input([0, 0]), arr_input([0, 4, 5]), arr_input([10**9, 10**9, 10**9]), arr_input([-1, -1, -1]), arr_input([2, -10**9, 3])],
    rand=lambda: arr_input([random.choice([0, random.randint(-10**9, 10**9), random.randint(-3, 3)]) for _ in range(random.randint(2, SIZE))]),
    n_rand=8, large=lambda: arr_input([random.randint(-10**5, 10**5) for _ in range(20000)]))


def sol_max_subarray(s):
    v = ints(s)
    a = v[1:1 + v[0]]
    cur = best = a[0]
    for x in a[1:]:
        cur = max(x, cur + x)
        best = max(best, cur)
    return str(best)


add('int-c-max-subarray', 'Best stretch of the season', T, 'solving-routine', 1000, ['kadane', 'arrays'],
    '<p>A team\'s net run rate change for each of n matches is listed in order. Find the largest total of a <b>non-empty</b> run of consecutive matches.</p><p>Careful: every value may be negative.</p>',
    N_SPEC + '<p>|a<sub>i</sub>| ≤ 10<sup>9</sup>.</p>', '<p>Print the largest sum.</p>', sol_max_subarray,
    samples=[arr_input([-2, 1, -3, 4, -1, 2, 1, -5, 4]), arr_input([-8, -3, -6])],
    edge=[arr_input([-5]), arr_input([7]), arr_input([10**9] * 6), arr_input([-10**9] * 6), arr_input([0, -1, 0])],
    rand=lambda: arr_input([random.randint(-10**9, 10**9) if random.random() < 0.5 else random.randint(-9, 9) for _ in range(random.randint(1, SIZE))]),
    n_rand=8, large=lambda: arr_input([random.randint(-10**5, 10**5) for _ in range(BIG)]), viz='int-kadane')


def sol_anagram(s):
    a, b = (s.split('\n') + ['', ''])[:2]
    return 'YES' if sorted(a.strip()) == sorted(b.strip()) else 'NO'


def rword(n, alpha='abcdefghijklmnopqrstuvwxyz'):
    return ''.join(random.choice(alpha) for _ in range(n))


def gen_anagram():
    n = random.randint(1, 2000)
    a = rword(n, 'abcde' if random.random() < 0.5 else 'abcdefghijklmnopqrstuvwxyz')
    if random.random() < 0.5:
        b = ''.join(random.sample(a, len(a)))
    else:
        b = list(a)
        random.shuffle(b)
        b[random.randrange(len(b))] = random.choice('abcdefghijklmnopqrstuvwxyz')
        b = ''.join(b)
    return two_lines(a, b)


add('int-c-anagram', 'Same letters?', T, 'solving-routine', 800, ['counting', 'strings'],
    '<p>Two words are given. Print <code>YES</code> if one is a rearrangement of the other (the same letters, each used the same number of times), otherwise <code>NO</code>.</p>',
    '<p>Two lines, each a word of 1 to 10<sup>5</sup> lowercase English letters.</p>', '<p><code>YES</code> or <code>NO</code>.</p>', sol_anagram,
    samples=[two_lines('listen', 'silent'), two_lines('rat', 'car')],
    edge=[two_lines('a', 'a'), two_lines('a', 'b'), two_lines('ab', 'abb'), two_lines('aabb', 'abab'), two_lines('aab', 'abb')],
    rand=gen_anagram, n_rand=8)


# ─────────────────────────── Spotting the pattern ───────────────────────────


def sol_eat_speed(s):
    v = ints(s)
    n, h = v[0], v[1]
    p = v[2:2 + n]
    lo, hi = 1, max(p)
    while lo < hi:
        mid = (lo + hi) // 2
        if sum((x + mid - 1) // mid for x in p) <= h:
            hi = mid
        else:
            lo = mid + 1
    return str(lo)


def gen_eat(n, big):
    p = [random.randint(1, big) for _ in range(n)]
    h = random.randint(n, max(n, min(10**9, sum(p))))
    return f"{n} {h}\n{fmt(p)}\n"


add('int-c-eat-speed', 'Slowest reading speed', T, 'pattern-recognition', 1400, ['binary search on the answer'],
    '<p>Before an exam you must read n chapters; chapter i has p<sub>i</sub> pages. You pick a speed s (pages per hour). Each hour you read up to s pages of <b>one</b> chapter; if a chapter has fewer pages left, you finish it and rest for the rest of that hour.</p>'
    '<p>You have h hours. Print the <b>smallest</b> speed s that lets you finish every chapter within h hours.</p>',
    '<p>The first line holds n and h (1 ≤ n ≤ 10<sup>5</sup>, n ≤ h ≤ 10<sup>9</sup>). The second line holds n integers p<sub>i</sub> (1 ≤ p<sub>i</sub> ≤ 10<sup>9</sup>).</p>',
    '<p>Print the smallest speed.</p>', sol_eat_speed,
    samples=['4 8\n3 6 7 11\n', '5 5\n30 11 23 4 20\n'],
    edge=['1 1\n1\n', '1 1\n1000000000\n', '1 1000000000\n1000000000\n', '3 3\n5 5 5\n', '2 1000000000\n1000000000 1000000000\n'],
    rand=lambda: gen_eat(random.randint(1, 1000), random.choice([30, 10**9])), n_rand=8,
    large=lambda: gen_eat(20000, 10**9), viz='int-binary-answer', viz_input={'piles': '3 6 7 11', 'h': '8'})


def sol_flip_k(s):
    v = ints(s)
    n, k = v[0], v[1]
    a = v[2:2 + n]
    left = zeros = best = 0
    for r, x in enumerate(a):
        zeros += x == 0
        while zeros > k:
            zeros -= a[left] == 0
            left += 1
        best = max(best, r - left + 1)
    return str(best)


def gen_flip(n):
    p = random.random()
    return f"{n} {random.randint(0, n)}\n{fmt([1 if random.random() < p else 0 for _ in range(n)])}\n"


add('int-c-flip-k', 'Longest working streak', T, 'pattern-recognition', 1300, ['sliding window'],
    '<p>A machine\'s log has n entries: 1 means it worked that hour, 0 means it failed. A technician can repair at most k failed hours, turning those 0s into 1s. What is the longest run of consecutive 1s you can get?</p>',
    '<p>The first line holds n and k (1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ k ≤ n). The second line holds n values, each 0 or 1.</p>',
    '<p>Print the longest run.</p>', sol_flip_k,
    samples=['11 2\n1 1 1 0 0 0 1 1 1 1 0\n', '5 0\n0 0 0 0 0\n'],
    edge=['1 0\n0\n', '1 1\n0\n', '1 0\n1\n', '6 6\n0 0 0 0 0 0\n', '6 1\n1 0 1 0 1 1\n'],
    rand=lambda: gen_flip(random.randint(1, SIZE)), n_rand=8, large=lambda: gen_flip(BIG * 2))


def sol_islands(s):
    lines = lines_of(s)
    R, C = map(int, lines[0].split())
    g = [list(lines[1 + r].strip()) for r in range(R)]
    seen = [[False] * C for _ in range(R)]
    count = 0
    for r in range(R):
        for c in range(C):
            if g[r][c] == '#' and not seen[r][c]:
                count += 1
                seen[r][c] = True
                st = [(r, c)]
                while st:
                    x, y = st.pop()
                    for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                        if 0 <= nx < R and 0 <= ny < C and g[nx][ny] == '#' and not seen[nx][ny]:
                            seen[nx][ny] = True
                            st.append((nx, ny))
    return str(count)


def grid_input(rows):
    return f"{len(rows)} {len(rows[0])}\n" + '\n'.join(rows) + '\n'


def gen_islands(R, C, p):
    return grid_input([''.join('#' if random.random() < p else '.' for _ in range(C)) for _ in range(R)])


add('int-c-islands', 'Count the islands', T, 'pattern-recognition', 1200, ['dfs', 'bfs', 'grid'],
    '<p>A satellite map is a grid of <code>#</code> (land) and <code>.</code> (water). Land cells that touch up, down, left or right belong to the same island. How many islands are there?</p>',
    '<p>The first line holds R and C (1 ≤ R, C ≤ 500). Then R lines of C characters each.</p>',
    '<p>Print the number of islands.</p>', sol_islands,
    samples=[grid_input(['##..#', '#...#', '..#..', '.....', '##.##']), grid_input(['...'])],
    edge=[grid_input(['#']), grid_input(['.']), grid_input(['#.#', '.#.', '#.#']), grid_input(['###', '###']),
          grid_input(['#' * 500] * 1), grid_input(['#.' * 150 + '#'] * 3)],
    rand=lambda: gen_islands(random.randint(1, 60), random.randint(1, 60), random.choice([0.3, 0.5, 0.6])), n_rand=7,
    large=lambda: grid_input([''.join('#' if (r // 2 + c) % 3 else '.' for c in range(400)) if r % 7 else '#' * 400 for r in range(400)]))


def sol_kth_largest(s):
    v = ints(s)
    n, k = v[0], v[1]
    return str(sorted(v[2:2 + n], reverse=True)[k - 1])


add('int-c-kth-largest', 'The k-th highest score', T, 'pattern-recognition', 1100, ['heap', 'quickselect', 'sorting'],
    '<p>n students took a test. Print the k-th highest score, counting repeated scores separately (so in <code>9 9 7</code> the 2nd highest is 9).</p>',
    '<p>The first line holds n and k (1 ≤ k ≤ n ≤ 2·10<sup>5</sup>). The second line holds n integers, |a<sub>i</sub>| ≤ 10<sup>9</sup>.</p>',
    '<p>Print the k-th highest value.</p>', sol_kth_largest,
    samples=['6 2\n3 2 1 5 6 4\n', '3 2\n9 9 7\n'],
    edge=['1 1\n-5\n', '5 5\n1 2 3 4 5\n', '5 1\n1 2 3 4 5\n', '4 3\n7 7 7 7\n'],
    rand=lambda: (lambda n: f"{n} {random.randint(1, n)}\n{fmt([random.randint(-10**9, 10**9) for _ in range(n)])}\n")(random.randint(1, SIZE)),
    n_rand=8, large=lambda: f"{BIG} {BIG // 3}\n{fmt([random.randint(-10**5, 10**5) for _ in range(BIG)])}\n")


def sol_course_order(s):
    v = ints(s)
    n, m = v[0], v[1]
    adj = [[] for _ in range(n + 1)]
    indeg = [0] * (n + 1)
    for i in range(m):
        a, b = v[2 + 2 * i], v[3 + 2 * i]
        adj[a].append(b)
        indeg[b] += 1
    h = [u for u in range(1, n + 1) if indeg[u] == 0]
    heapq.heapify(h)
    out = []
    while h:
        u = heapq.heappop(h)
        out.append(u)
        for w in adj[u]:
            indeg[w] -= 1
            if indeg[w] == 0:
                heapq.heappush(h, w)
    return fmt(out) if len(out) == n else '-1'


def gen_courses(n, m, cyc):
    perm = list(range(1, n + 1))
    random.shuffle(perm)
    pos = {u: i for i, u in enumerate(perm)}
    edges = set()
    while len(edges) < m:
        a, b = random.sample(range(1, n + 1), 2) if n >= 2 else (1, 1)
        if n < 2:
            break
        if pos[a] > pos[b]:
            a, b = b, a
        edges.add((a, b))
    edges = list(edges)
    if cyc and edges:
        a, b = edges[0]
        edges.append((b, a))
    random.shuffle(edges)
    return f"{n} {len(edges)}\n" + ''.join(f"{a} {b}\n" for a, b in edges)


add('int-c-course-order', 'Plan the semester', T, 'pattern-recognition', 1500, ['topological sort', 'heap'],
    '<p>There are n courses, numbered 1 to n, and m rules "a b": course a must be finished before course b. Print an order to take all n courses that obeys every rule. If several orders work, print the one that is <b>smallest in dictionary order</b> (at each step, take the smallest-numbered course that is allowed). If no order works, print <code>-1</code>.</p>',
    '<p>The first line holds n and m (1 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>). Then m lines, each with a and b (a ≠ b).</p>',
    '<p>The n course numbers, space-separated, or <code>-1</code>.</p>', sol_course_order,
    samples=['4 3\n1 2\n3 2\n2 4\n', '3 3\n1 2\n2 3\n3 1\n'],
    edge=['1 0\n', '3 0\n', '2 1\n2 1\n', '2 2\n1 2\n2 1\n', '5 4\n5 4\n4 3\n3 2\n2 1\n'],
    rand=lambda: (lambda n: gen_courses(n, random.randint(0, min(n * (n - 1) // 2, 2 * n)), random.random() < 0.3))(random.randint(1, 300)),
    n_rand=8, large=lambda: gen_courses(BIG // 2, BIG // 2, False))


def sol_coins(s):
    v = ints(s)
    m, amt = v[0], v[1]
    coins = v[2:2 + m]
    INF = float('inf')
    dp = [0] + [INF] * amt
    for x in range(1, amt + 1):
        for c in coins:
            if c <= x and dp[x - c] + 1 < dp[x]:
                dp[x] = dp[x - c] + 1
    return str(dp[amt]) if dp[amt] != INF else '-1'


add('int-c-fewest-coins', 'Fewest coins', T, 'pattern-recognition', 1300, ['dp', 'unbounded knapsack'],
    '<p>You have coins of m different values, as many of each as you like. Print the fewest coins that add up to exactly the amount A, or <code>-1</code> if it cannot be done. (Greedy, always taking the largest coin, is not always right.)</p>',
    '<p>The first line holds m and A (1 ≤ m ≤ 50, 0 ≤ A ≤ 10<sup>4</sup>). The second line holds m distinct coin values, each between 1 and 10<sup>4</sup>.</p>',
    '<p>Print the fewest coins, or <code>-1</code>.</p>', sol_coins,
    samples=['3 6\n1 3 4\n', '1 3\n2\n'],
    edge=['1 0\n5\n', '1 1\n1\n', '2 7\n2 4\n', '3 10000\n1 2 5\n', '2 9999\n10000 9999\n'],
    rand=lambda: f"{(m := random.randint(1, 12))} {random.randint(0, 3000)}\n{fmt(random.sample(range(1, 200), m))}\n",
    n_rand=8, large=lambda: f"50 10000\n{fmt(random.sample(range(2, 10001), 50))}\n")


def sol_brackets(s):
    t = s.strip()
    pair = {')': '(', ']': '[', '}': '{'}
    st = []
    for ch in t:
        if ch in '([{':
            st.append(ch)
        elif not st or st.pop() != pair[ch]:
            return 'NO'
    return 'YES' if not st else 'NO'


def gen_brackets(n, good):
    if good:
        st, out = [], []
        for _ in range(n):
            if st and (random.random() < 0.5):
                out.append({'(': ')', '[': ']', '{': '}'}[st.pop()])
            else:
                c = random.choice('([{')
                st.append(c)
                out.append(c)
        while st:
            out.append({'(': ')', '[': ']', '{': '}'}[st.pop()])
        return ''.join(out) + '\n'
    return ''.join(random.choice('()[]{}') for _ in range(n)) + '\n'


add('int-c-brackets', 'Balanced brackets', T, 'pattern-recognition', 900, ['stack'],
    '<p>A line of code has only the characters <code>()[]{}</code>. Print <code>YES</code> if every bracket is closed by the matching kind, in the right order, otherwise <code>NO</code>.</p>',
    '<p>One line of 1 to 2·10<sup>5</sup> bracket characters.</p>', '<p><code>YES</code> or <code>NO</code>.</p>', sol_brackets,
    samples=['{[()()]}\n', '([)]\n'],
    edge=['(\n', ')\n', '()\n', '((((((\n', '(]\n', '{}[]()\n', '))((\n'],
    rand=lambda: gen_brackets(random.randint(1, 1000), random.random() < 0.6), n_rand=8,
    large=lambda: gen_brackets(BIG * 2, True))


def sol_subset_count(s):
    v = ints(s)
    n, k = v[0], v[1]
    a = v[2:2 + n]
    cnt = 0
    for mask in range(1, 1 << n):
        if sum(a[i] for i in range(n) if mask >> i & 1) == k:
            cnt += 1
    return str(cnt)


def fast_subset_count(s):
    v = ints(s)
    n, k = v[0], v[1]
    a = v[2:2 + n]
    sums = Counter({0: 1})
    for x in a:
        nxt = Counter(sums)
        for t, c in sums.items():
            nxt[t + x] += c
        sums = nxt
    return str(sums[k] - (1 if k == 0 else 0))


for _ in range(200):
    _n = random.randint(1, 8)
    _s = f"{_n} {random.randint(-6, 6)}\n{fmt([random.randint(-3, 3) for _ in range(_n)])}\n"
    assert sol_subset_count(_s) == fast_subset_count(_s)


add('int-c-subset-count', 'Pick a team with exact total', T, 'pattern-recognition', 1200, ['backtracking', 'bitmask'],
    '<p>n players have skill scores (some may be negative). How many <b>non-empty</b> groups of players have a total score of exactly k? Two groups are different if some player is in one but not the other, even when their scores match.</p>',
    '<p>The first line holds n and k (1 ≤ n ≤ 20, |k| ≤ 2·10<sup>7</sup>). The second line holds n integers, |a<sub>i</sub>| ≤ 10<sup>6</sup>.</p>',
    '<p>Print the number of groups.</p>', fast_subset_count,
    samples=['4 5\n1 2 3 4\n', '3 0\n1 -1 0\n'],
    edge=['1 5\n5\n', '1 0\n0\n', '1 0\n3\n', '20 0\n' + fmt([0] * 20) + '\n', '20 10\n' + fmt([1] * 20) + '\n'],
    rand=lambda: (lambda n: f"{n} {random.randint(-10, 10)}\n{fmt([random.randint(-5, 5) for _ in range(n)])}\n")(random.randint(1, 20)),
    n_rand=8)


def sol_merge(s):
    v = ints(s)
    n = v[0]
    iv = sorted((v[1 + 2 * i], v[2 + 2 * i]) for i in range(n))
    out = []
    for l, r in iv:
        if out and l <= out[-1][1]:
            out[-1][1] = max(out[-1][1], r)
        else:
            out.append([l, r])
    return f"{len(out)}\n" + '\n'.join(f"{l} {r}" for l, r in out)


def gen_intervals(n, span):
    out = []
    for _ in range(n):
        l = random.randint(0, span)
        out.append((l, l + random.randint(0, max(1, span // 20))))
    return f"{n}\n" + ''.join(f"{l} {r}\n" for l, r in out)


add('int-c-merge-intervals', 'Merge the bookings', T, 'pattern-recognition', 1100, ['intervals', 'sorting'],
    '<p>A hall has n bookings, each a closed time range [l, r]. Bookings that overlap or touch (one ends exactly when the other starts) merge into one. Print the merged ranges in increasing order.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 10<sup>5</sup>). Then n lines, each with l and r (0 ≤ l ≤ r ≤ 10<sup>9</sup>).</p>',
    '<p>First the number of merged ranges, then one range per line.</p>', sol_merge,
    samples=['4\n1 3\n8 10\n2 6\n15 18\n', '2\n1 4\n4 5\n'],
    edge=['1\n5 5\n', '2\n1 2\n3 4\n', '3\n1 10\n2 3\n4 5\n', '3\n5 5\n5 5\n5 5\n', '2\n0 1000000000\n1000000000 1000000000\n'],
    rand=lambda: gen_intervals(random.randint(1, 800), random.choice([50, 10**9])), n_rand=8,
    large=lambda: gen_intervals(BIG // 2, 10**6))


def sol_group_anagrams(s):
    v = s.split()
    n = int(v[0])
    groups = {}
    for w in v[1:1 + n]:
        groups.setdefault(''.join(sorted(w)), []).append(w)
    gs = sorted(sorted(g) for g in groups.values())
    return f"{len(gs)}\n" + '\n'.join(' '.join(g) for g in gs)


def gen_words(n, L, alpha):
    base = [rword(random.randint(1, L), alpha) for _ in range(max(1, n // 3))]
    out = []
    for _ in range(n):
        b = random.choice(base)
        out.append(''.join(random.sample(b, len(b))) if random.random() < 0.7 else rword(random.randint(1, L), alpha))
    return f"{n}\n" + '\n'.join(out) + '\n'


add('int-c-group-anagrams', 'Group the jumbled words', T, 'pattern-recognition', 1200, ['hash map', 'strings', 'sorting'],
    '<p>Group n words so that words made of exactly the same letters (with the same counts) are together. Inside a group, list the words in dictionary order (repeated words are kept). List the groups in dictionary order of their first word.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 10<sup>4</sup>). Then n words of 1 to 20 lowercase letters.</p>',
    '<p>First the number of groups, then one group per line, words separated by spaces.</p>', sol_group_anagrams,
    samples=['6\neat\ntea\ntan\nate\nnat\nbat\n', '1\na\n'],
    edge=['3\nab\nba\nab\n', '3\na\nb\nc\n', '2\nabc\nabcc\n'],
    rand=lambda: gen_words(random.randint(1, 600), 6, 'abcde'), n_rand=8,
    large=lambda: gen_words(10000, 12, 'abcdefghijklmnopqrstuvwxyz'))


# ─────────────────────────── Talking while you code ───────────────────────────


def sol_longest_unique(s):
    t = s.strip()
    last, left, best = {}, 0, 0
    for r, c in enumerate(t):
        if last.get(c, -1) >= left:
            left = last[c] + 1
        last[c] = r
        best = max(best, r - left + 1)
    return str(best)


add('int-c-longest-unique', 'Longest stretch with no repeat', T, 'talking', 1200, ['sliding window', 'hash map', 'strings'],
    '<p>A string of letters and digits is given. Print the length of its longest substring (a contiguous stretch) in which no character appears twice.</p>',
    '<p>One line: a string of 1 to 2·10<sup>5</sup> characters, each a lowercase letter, an uppercase letter or a digit.</p>',
    '<p>Print the length.</p>', sol_longest_unique,
    samples=['abcbdeafbc\n', 'bbbb\n'],
    edge=['a\n', 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789\n', 'abba\n', 'aA\n', 'dvdf\n'],
    rand=lambda: rword(random.randint(1, 3000), random.choice(['abc', 'abcdefgh', 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'])) + '\n',
    n_rand=8, large=lambda: rword(BIG * 3, 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789') + '\n',
    viz='int-narrated-window', viz_input={'s': 'abcbdeafbc'})


def sol_rotate(s):
    v = ints(s)
    n = v[0]
    m = [v[1 + r * n:1 + (r + 1) * n] for r in range(n)]
    rot = [[m[n - 1 - c][r] for c in range(n)] for r in range(n)]
    return '\n'.join(fmt(row) for row in rot)


def mat_input(rows):
    return f"{len(rows)}\n" + ''.join(fmt(r) + '\n' for r in rows)


add('int-c-rotate-matrix', 'Turn the photo', T, 'talking', 1000, ['matrix', 'in place'],
    '<p>A square photo is stored as an n × n grid of numbers. Rotate it 90° clockwise and print it. (In an interview you would be asked to do it in place.)</p>',
    '<p>The first line holds n (1 ≤ n ≤ 300). Then n lines of n integers (|a| ≤ 10<sup>9</sup>).</p>',
    '<p>The rotated grid, n lines of n integers.</p>', sol_rotate,
    samples=[mat_input([[1, 2, 3], [4, 5, 6], [7, 8, 9]]), mat_input([[1, 2], [3, 4]])],
    edge=[mat_input([[42]]), mat_input([[-1, -2], [-3, -4]])],
    rand=lambda: (lambda n: mat_input([[random.randint(-99, 99) for _ in range(n)] for _ in range(n)]))(random.randint(1, 40)),
    n_rand=8, large=lambda: mat_input([[random.randint(0, 999) for _ in range(150)] for _ in range(150)]))


def sol_spiral(s):
    v = ints(s)
    R, C = v[0], v[1]
    m = [v[2 + r * C:2 + (r + 1) * C] for r in range(R)]
    out = []
    top, bot, lf, rt = 0, R - 1, 0, C - 1
    while top <= bot and lf <= rt:
        for c in range(lf, rt + 1):
            out.append(m[top][c])
        for r in range(top + 1, bot + 1):
            out.append(m[r][rt])
        if top < bot:
            for c in range(rt - 1, lf - 1, -1):
                out.append(m[bot][c])
        if lf < rt:
            for r in range(bot - 1, top, -1):
                out.append(m[r][lf])
        top, bot, lf, rt = top + 1, bot - 1, lf + 1, rt - 1
    return fmt(out)


def rect_input(rows):
    return f"{len(rows)} {len(rows[0])}\n" + ''.join(fmt(r) + '\n' for r in rows)


add('int-c-spiral', 'Read it in a spiral', T, 'talking', 1100, ['matrix', 'simulation'],
    '<p>Print the numbers of an R × C grid in spiral order: along the top row left to right, down the right column, along the bottom row right to left, up the left column, then the same for the inner grid, and so on.</p>',
    '<p>The first line holds R and C (1 ≤ R, C ≤ 300). Then R lines of C integers (|a| ≤ 10<sup>9</sup>).</p>',
    '<p>All R·C numbers in spiral order, on one line.</p>', sol_spiral,
    samples=[rect_input([[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]), rect_input([[1, 2], [3, 4], [5, 6]])],
    edge=[rect_input([[7]]), rect_input([[1, 2, 3, 4, 5]]), rect_input([[1], [2], [3]]), rect_input([[1, 2, 3], [4, 5, 6], [7, 8, 9]])],
    rand=lambda: rect_input([[random.randint(-99, 99) for _ in range(random.randint(1, 30))]] * 0 or
                            (lambda R, C: [[random.randint(-99, 99) for _ in range(C)] for _ in range(R)])(random.randint(1, 30), random.randint(1, 30))),
    n_rand=8, large=lambda: rect_input([[random.randint(0, 999) for _ in range(250)] for _ in range(150)]))


def sol_reverse_words(s):
    return ' '.join(s.split()[::-1])


def gen_sentence(nw):
    words = [rword(random.randint(1, 8)) for _ in range(nw)]
    out = ' ' * random.randint(0, 3)
    for i, w in enumerate(words):
        out += w + (' ' * random.randint(1, 3) if i + 1 < nw else ' ' * random.randint(0, 3))
    return out + '\n'


add('int-c-reverse-words', 'Reverse the word order', T, 'talking', 900, ['strings', 'two pointers'],
    '<p>A line holds words separated by one or more spaces, possibly with spaces at the start or end. Print the words in reverse order, separated by single spaces, with no spaces at the ends.</p>',
    '<p>One line of at most 2·10<sup>5</sup> characters: lowercase letters and spaces, with at least one word.</p>',
    '<p>The words in reverse order.</p>', sol_reverse_words,
    samples=['the sky is blue\n', '  hello   world  \n'],
    edge=['a\n', '   single   \n', 'a b\n', 'x  y  z\n'],
    rand=lambda: gen_sentence(random.randint(1, 300)), n_rand=8, large=lambda: gen_sentence(BIG // 2))


def sol_compress(s):
    t = s.strip()
    out, i = [], 0
    while i < len(t):
        j = i
        while j < len(t) and t[j] == t[i]:
            j += 1
        out.append(t[i] + (str(j - i) if j - i > 1 else ''))
        i = j
    return ''.join(out)


def gen_runs(k, alpha='abc'):
    return ''.join(random.choice(alpha) * random.choice([1, 1, 2, 3, random.randint(1, 120)]) for _ in range(k)) + '\n'


add('int-c-compress', 'Shorthand for repeats', T, 'talking', 900, ['strings', 'two pointers'],
    '<p>Write a string in shorthand: each maximal run of the same letter becomes the letter followed by the run\'s length, except that a run of length 1 is written as just the letter. So <code>aaabcc</code> becomes <code>a3bc2</code>.</p>',
    '<p>One line: 1 to 2·10<sup>5</sup> lowercase letters.</p>', '<p>The shorthand.</p>', sol_compress,
    samples=['aaabcc\n', 'abc\n'],
    edge=['a\n', 'aaaaaaaaaaaa\n', 'abab\n', 'z' * 20000 + '\n'],
    rand=lambda: gen_runs(random.randint(1, 400)), n_rand=8, large=lambda: gen_runs(4000, 'abcdefghij'))


def sol_clean_pal(s):
    t = [c.lower() for c in s.rstrip('\n') if c.isalnum()]
    return 'YES' if t == t[::-1] else 'NO'


def gen_pal_line(n, pal):
    alpha = 'abcAB12'
    core = [random.choice(alpha) for _ in range(n)]
    if pal:
        core = core + core[::-1]
        core = [c.swapcase() if random.random() < 0.3 else c for c in core]
    out = []
    for c in core:
        out.append(c)
        if random.random() < 0.3:
            out.append(random.choice(' ,.!?:;-'))
    return ''.join(out) + '\n'


add('int-c-clean-palindrome', 'A palindrome, punctuation aside', T, 'talking', 900, ['two pointers', 'strings'],
    '<p>A line of text is given. Ignore everything that is not a letter or a digit, and treat capital and small letters as the same. Print <code>YES</code> if what is left reads the same forwards and backwards, otherwise <code>NO</code>. (If nothing is left, the answer is <code>YES</code>.)</p>',
    '<p>One line of 1 to 2·10<sup>5</sup> printable ASCII characters (letters, digits, spaces and punctuation).</p>',
    '<p><code>YES</code> or <code>NO</code>.</p>', sol_clean_pal,
    samples=['Never odd or even.\n', 'race a car\n'],
    edge=['a\n', '.,!\n', 'Aa\n', '0P\n', 'ab, BA\n'],
    rand=lambda: gen_pal_line(random.randint(1, 500), random.random() < 0.6), n_rand=8,
    large=lambda: gen_pal_line(BIG, True))


# ─────────────────────────── Testing and edge cases ───────────────────────────


def isqrt(x):
    r = int(x ** 0.5)
    while r * r > x:
        r -= 1
    while (r + 1) * (r + 1) <= x:
        r += 1
    return r


def sol_isqrt(s):
    v = ints(s)
    return '\n'.join(str(isqrt(x)) for x in v[1:1 + v[0]])


def gen_sqrt_q(q):
    xs = []
    for _ in range(q):
        k = random.randint(0, 10**9)
        xs.append(random.choice([k * k, k * k - 1, k * k + 1, random.randint(0, 10**18), random.randint(0, 100)]))
    return gen_queries([max(0, min(10**18, x)) for x in xs])


add('int-c-isqrt', 'Whole square root', T, 'testing', 1100, ['binary search', 'overflow'],
    '<p>For each query x, print ⌊√x⌋: the largest whole number r with r·r ≤ x. Values go up to 10<sup>18</sup>, so watch out for overflow and for floating-point square roots that are off by one.</p>',
    '<p>The first line holds q (1 ≤ q ≤ 10<sup>4</sup>). Then q lines, each with x (0 ≤ x ≤ 10<sup>18</sup>).</p>',
    '<p>One line per query.</p>', sol_isqrt,
    samples=[gen_queries([0, 1, 8, 9, 10, 1000000000000000000])],
    edge=[gen_queries([999999999999999999, 999999998000000001, 999999998000000000, 2, 3, 4, 15, 16, 17]),
          gen_queries([(10**9 - 1) ** 2 + k for k in range(-2, 3)]),
          gen_queries([4503599761588224, 4503599761588223, 4503599761588225])],
    rand=lambda: gen_sqrt_q(random.randint(1, 300)), n_rand=7, large=lambda: gen_sqrt_q(10000))


def atoi(line):
    i, n = 0, len(line)
    while i < n and line[i] == ' ':
        i += 1
    sign = 1
    if i < n and line[i] in '+-':
        sign = -1 if line[i] == '-' else 1
        i += 1
    v = 0
    while i < n and line[i].isdigit():
        v = v * 10 + int(line[i])
        if v > 2**31:
            v = 2**31
        i += 1
    return max(-2**31, min(2**31 - 1, sign * v))


def sol_atoi(s):
    lines = s.split('\n')
    q = int(lines[0])
    return '\n'.join(str(atoi(lines[1 + i])) for i in range(q))


def gen_atoi_line():
    parts = [' ' * random.choice([0, 0, 1, 3])]
    parts.append(random.choice(['', '', '-', '+', '+-', '-+']))
    parts.append('0' * random.choice([0, 0, 3]))
    parts.append(str(random.choice([random.randint(0, 99), random.randint(0, 2**31 + 5), random.randint(0, 10**30)])) if random.random() < 0.9 else '')
    parts.append(random.choice(['', '', ' words', 'abc', '.5', ' 12', '-3']))
    line = ''.join(parts)
    return line if line.strip() or random.random() < 0.2 else 'x' + line


add('int-c-atoi', 'Read a number from text', T, 'testing', 1300, ['strings', 'parsing', 'overflow'],
    '<p>Turn each line of text into a 32-bit signed integer, the way many standard libraries do:</p>'
    '<ul><li>skip leading spaces;</li><li>read an optional single <code>+</code> or <code>-</code>;</li><li>read digits until the first non-digit (or the end of the line);</li>'
    '<li>no digits read gives 0;</li><li>clamp the value to [−2147483648, 2147483647].</li></ul>',
    '<p>The first line holds q (1 ≤ q ≤ 1000). Then q lines, each with up to 60 printable ASCII characters (the line may be empty or start with spaces).</p>',
    '<p>One integer per line.</p>', sol_atoi,
    samples=['5\n42\n   -42 apples\n4193 with words\nwords and 987\n-91283472332\n'],
    edge=['6\n+1\n+-12\n   \n2147483647\n2147483648\n-2147483648\n', '5\n-2147483649\n00000000000123\n-0\n  +0 12\n99999999999999999999999999\n', '3\n.1\n-\n+\n'],
    rand=lambda: (lambda q: f"{q}\n" + ''.join(gen_atoi_line() + '\n' for _ in range(q)))(random.randint(1, 1000)),
    n_rand=8)


def sol_search_rotated(s):
    v = ints(s)
    n = v[0]
    a = v[1:1 + n]
    q = v[1 + n]
    pos = {x: i for i, x in enumerate(a)}
    return '\n'.join(str(pos.get(x, -1)) for x in v[2 + n:2 + n + q])


def gen_rotated(n, q):
    a = sorted(random.sample(range(-10**9, 10**9), n))
    k = random.randint(0, n - 1)
    a = a[k:] + a[:k]
    qs = [random.choice(a) if random.random() < 0.6 else random.randint(-10**9, 10**9) for _ in range(q)]
    return f"{n}\n{fmt(a)}\n{q}\n" + '\n'.join(map(str, qs)) + '\n'


add('int-c-search-rotated', 'Search a turned list', T, 'testing', 1300, ['binary search'],
    '<p>A list of n <b>distinct</b> numbers was sorted in increasing order and then rotated: some prefix was moved to the end (for example <code>4 5 6 7 0 1 2</code>). For each query x, print its index (0-based) or <code>-1</code>, in O(log n) per query.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 10<sup>5</sup>), the second the n numbers (|a<sub>i</sub>| ≤ 10<sup>9</sup>). Then q (1 ≤ q ≤ 10<sup>5</sup>) and q lines with one query each.</p>',
    '<p>One line per query.</p>', sol_search_rotated,
    samples=['7\n4 5 6 7 0 1 2\n3\n0\n3\n4\n'],
    edge=['1\n5\n2\n5\n4\n', '2\n2 1\n3\n1\n2\n3\n', '5\n1 2 3 4 5\n2\n1\n5\n', '5\n5 1 2 3 4\n3\n5\n4\n0\n'],
    rand=lambda: gen_rotated(random.randint(1, 500), random.randint(1, 200)), n_rand=8,
    large=lambda: gen_rotated(8000, 8000))


def sol_first_last(s):
    import bisect
    v = ints(s)
    n = v[0]
    a = v[1:1 + n]
    q = v[1 + n]
    out = []
    for x in v[2 + n:2 + n + q]:
        lo, hi = bisect.bisect_left(a, x), bisect.bisect_right(a, x)
        out.append(f"{lo} {hi - 1}" if lo < hi else '-1 -1')
    return '\n'.join(out)


def gen_sorted_q(n, q, span):
    a = sorted(random.randint(0, span) for _ in range(n))
    qs = [random.choice(a) if random.random() < 0.6 else random.randint(-1, span + 1) for _ in range(q)]
    return f"{n}\n{fmt(a)}\n{q}\n" + '\n'.join(map(str, qs)) + '\n'


add('int-c-first-last', 'First and last place of a mark', T, 'testing', 1100, ['binary search', 'lower bound'],
    '<p>Marks of n students are listed in non-decreasing order. For each query x, print the first and the last index (0-based) where x appears, or <code>-1 -1</code> if it does not appear.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 10<sup>5</sup>), the second the n marks (0 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>, non-decreasing). Then q (1 ≤ q ≤ 10<sup>5</sup>) and q lines with one query each.</p>',
    '<p>One line per query: two indexes.</p>', sol_first_last,
    samples=['6\n5 7 7 8 8 10\n3\n8\n6\n5\n'],
    edge=['1\n3\n3\n3\n2\n4\n', '5\n2 2 2 2 2\n2\n2\n1\n', '4\n1 2 3 4\n2\n4\n0\n'],
    rand=lambda: gen_sorted_q(random.randint(1, 600), random.randint(1, 200), random.choice([10, 10**9])), n_rand=8,
    large=lambda: gen_sorted_q(10000, 10000, 3000))


def sol_max_product(s):
    v = ints(s)
    a = v[1:1 + v[0]]
    best = a[0]
    for i in range(len(a)):
        p = 1
        for j in range(i, len(a)):
            p *= a[j]
            best = max(best, p)
    return str(best)


add('int-c-max-product', 'Largest product of a stretch', T, 'testing', 1400, ['dp', 'edge cases'],
    '<p>Find the largest product of a non-empty run of consecutive values. Zeros and negative values are allowed, which is where most attempts go wrong: two negatives make a positive, and a zero resets everything.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 18). The second line holds n integers, |a<sub>i</sub>| ≤ 10 (so every product fits in a 64-bit integer).</p>',
    '<p>Print the largest product.</p>', sol_max_product,
    samples=[arr_input([2, 3, -2, 4]), arr_input([-2, 0, -1])],
    edge=[arr_input([-5]), arr_input([0]), arr_input([-2, -3]), arr_input([-2, 3, -4]), arr_input([-10] * 18), arr_input([10] * 18), arr_input([-1, 0, -1, 0])],
    rand=lambda: arr_input([random.randint(-10, 10) for _ in range(random.randint(1, 18))]), n_rand=8)


def sol_merge_sorted(s):
    v = ints(s)
    n, m = v[0], v[1]
    return fmt(sorted(v[2:2 + n] + v[2 + n:2 + n + m]))


def gen_two_sorted(n, m, span):
    a = sorted(random.randint(-span, span) for _ in range(n))
    b = sorted(random.randint(-span, span) for _ in range(m))
    return f"{n} {m}\n{fmt(a)}\n{fmt(b)}\n"


add('int-c-merge-sorted', 'Merge two sorted lists', T, 'testing', 800, ['two pointers', 'merge'],
    '<p>Two lists, each in non-decreasing order, are given. Print all their values together in non-decreasing order, in O(n + m) time. Either list may be empty.</p>',
    '<p>The first line holds n and m (0 ≤ n, m ≤ 10<sup>5</sup>, n + m ≥ 1). The second line holds the n values of the first list (an empty line if n = 0); the third the m values of the second.</p>',
    '<p>The n + m values, space-separated.</p>', sol_merge_sorted,
    samples=['3 4\n1 4 9\n2 3 9 10\n', '0 2\n\n5 6\n'],
    edge=['1 0\n7\n\n', '0 1\n\n-3\n', '3 3\n1 1 1\n1 1 1\n', '2 2\n-1000000000 1000000000\n-1000000000 1000000000\n', '2 3\n8 9\n1 2 3\n'],
    rand=lambda: gen_two_sorted(random.randint(0, 600), random.randint(1, 600), random.choice([5, 10**9])), n_rand=8,
    large=lambda: gen_two_sorted(10000, 10000, 10**5))


def sol_plus_one(s):
    d = list(s.strip())
    i = len(d) - 1
    while i >= 0 and d[i] == '9':
        d[i] = '0'
        i -= 1
    if i < 0:
        return '1' + ''.join(d)
    d[i] = str(int(d[i]) + 1)
    return ''.join(d)


add('int-c-plus-one', 'Add one to a huge number', T, 'testing', 800, ['arrays', 'carry'],
    '<p>A non-negative number is written with up to 10<sup>5</sup> digits, far too many for any built-in integer type. Print the number plus one.</p>',
    '<p>One line: the digits, with no leading zeros (the number 0 is written as <code>0</code>).</p>',
    '<p>The digits of the number plus one.</p>', sol_plus_one,
    samples=['1299\n', '999\n'],
    edge=['0\n', '9\n', '1\n', '9' * 1000 + '\n', '1' + '9' * 500 + '\n', '10\n'],
    rand=lambda: str(random.randint(1, 9)) + ''.join(random.choice('0123456789' if random.random() < 0.5 else '9') for _ in range(random.randint(0, 2000))) + '\n',
    n_rand=8, large=lambda: str(random.randint(1, 9)) + '9' * (BIG * 3) + '\n')


def sol_two_rect(s):
    v = ints(s)
    ax1, ay1, ax2, ay2, bx1, by1, bx2, by2 = v[:8]
    a = (ax2 - ax1) * (ay2 - ay1)
    b = (bx2 - bx1) * (by2 - by1)
    w = max(0, min(ax2, bx2) - max(ax1, bx1))
    h = max(0, min(ay2, by2) - max(ay1, by1))
    return str(a + b - w * h)


def gen_rect(span):
    x1, x2 = sorted(random.sample(range(-span, span + 1), 2))
    y1, y2 = sorted(random.sample(range(-span, span + 1), 2))
    return f"{x1} {y1} {x2} {y2}"


add('int-c-two-rect', 'Area under two tarpaulins', T, 'testing', 1100, ['geometry', 'overflow', 'edge cases'],
    '<p>Two rectangular sheets lie flat on a field, their sides parallel to the axes. Each is given by its lower-left corner (x1, y1) and upper-right corner (x2, y2). Print the total area of ground they cover; where they overlap, count it once.</p>'
    '<p>Sheets may be far apart, touch along an edge, or one may lie inside the other. Coordinates are large, so the area needs 64 bits.</p>',
    '<p>Two lines, each with x1 y1 x2 y2 (−10<sup>9</sup> ≤ x1 &lt; x2 ≤ 10<sup>9</sup>, −10<sup>9</sup> ≤ y1 &lt; y2 ≤ 10<sup>9</sup>).</p>',
    '<p>Print the covered area.</p>', sol_two_rect,
    samples=['-3 0 3 4\n0 -1 9 2\n', '0 0 2 2\n2 0 4 2\n'],
    edge=['-1000000000 -1000000000 1000000000 1000000000\n-1000000000 -1000000000 1000000000 1000000000\n',
          '-1000000000 -1000000000 1000000000 1000000000\n0 0 1 1\n', '0 0 1 1\n5 5 6 6\n', '0 0 4 4\n1 4 3 6\n',
          '-1000000000 -1000000000 0 0\n0 0 1000000000 1000000000\n'],
    rand=lambda: gen_rect(random.choice([5, 10**9])) + '\n' + gen_rect(random.choice([5, 10**9])) + '\n', n_rand=8)


# ─────────────────────────── Talking about cost ───────────────────────────


def sol_pair_count(s):
    v = ints(s)
    n, t = v[0], v[1]
    a = sorted(v[2:2 + n])
    i, j, cnt = 0, n - 1, 0
    while i < j:
        if a[i] + a[j] <= t:
            cnt += j - i
            i += 1
        else:
            j -= 1
    return str(cnt)


def brute_pair_count(s):
    v = ints(s)
    n, t = v[0], v[1]
    a = v[2:2 + n]
    return str(sum(1 for i in range(n) for j in range(i + 1, n) if a[i] + a[j] <= t))


for _ in range(200):
    _n = random.randint(1, 9)
    _s = f"{_n} {random.randint(-10, 10)}\n{fmt([random.randint(-6, 6) for _ in range(_n)])}\n"
    assert sol_pair_count(_s) == brute_pair_count(_s)


def gen_pairs(n, big):
    a = [random.randint(-big, big) for _ in range(n)]
    return f"{n} {random.randint(-2 * big, 2 * big)}\n{fmt(a)}\n"


add('int-c-pair-count', 'Pairs within budget', T, 'complexity-talk', 1300, ['sorting', 'two pointers'],
    '<p>Count the pairs of positions i &lt; j with a<sub>i</sub> + a<sub>j</sub> ≤ T. With n up to 10<sup>5</sup> there can be about 5·10<sup>9</sup> pairs, so checking each one is too slow, and the count itself needs 64 bits.</p>',
    '<p>The first line holds n and T (1 ≤ n ≤ 10<sup>5</sup>, |T| ≤ 2·10<sup>9</sup>). The second line holds n integers, |a<sub>i</sub>| ≤ 10<sup>9</sup>.</p>',
    '<p>Print the number of pairs.</p>', sol_pair_count,
    samples=['5 6\n1 5 3 2 4\n', '3 0\n5 6 7\n'],
    edge=['1 5\n1\n', '4 100\n1 1 1 1\n', '4 1\n1 1 1 1\n', '3 -2000000000\n-1000000000 -1000000000 -1000000000\n'],
    rand=lambda: gen_pairs(random.randint(1, SIZE), random.choice([10, 10**9])), n_rand=8,
    large=lambda: gen_pairs(BIG, 10**5))


def sol_range_sum(s):
    v = ints(s)
    n = v[0]
    a = v[1:1 + n]
    pre = [0]
    for x in a:
        pre.append(pre[-1] + x)
    q = v[1 + n]
    out = []
    for k in range(q):
        l, r = v[2 + n + 2 * k], v[3 + n + 2 * k]
        out.append(str(pre[r + 1] - pre[l]))
    return '\n'.join(out)


def gen_range(n, q, big):
    a = [random.randint(-big, big) for _ in range(n)]
    qs = []
    for _ in range(q):
        l = random.randint(0, n - 1)
        qs.append(f"{l} {random.randint(l, n - 1)}")
    return f"{n}\n{fmt(a)}\n{q}\n" + '\n'.join(qs) + '\n'


add('int-c-range-sum', 'Runs scored between overs', T, 'complexity-talk', 1000, ['prefix sums'],
    '<p>A bowler\'s runs conceded in each of n overs are listed. Answer q questions "how many runs from over l to over r (0-based, inclusive)?". Both n and q go up to 10<sup>5</sup>, so adding up each range afresh is too slow.</p>',
    '<p>n (1 ≤ n ≤ 10<sup>5</sup>), then n integers (|a<sub>i</sub>| ≤ 10<sup>9</sup>). Then q (1 ≤ q ≤ 10<sup>5</sup>) and q lines with l and r (0 ≤ l ≤ r &lt; n).</p>',
    '<p>One sum per line.</p>', sol_range_sum,
    samples=['5\n4 2 7 1 6\n3\n0 2\n1 3\n4 4\n'],
    edge=['1\n-5\n1\n0 0\n', '3\n1000000000 1000000000 1000000000\n1\n0 2\n'],
    rand=lambda: gen_range(random.randint(1, 800), random.randint(1, 300), random.choice([10, 10**9])), n_rand=8,
    large=lambda: gen_range(10000, 10000, 10**5))


def sol_distinct_window(s):
    v = ints(s)
    n, k = v[0], v[1]
    a = v[2:2 + n]
    cnt = Counter(a[:k])
    out = [len(cnt)]
    for i in range(k, n):
        cnt[a[i]] += 1
        cnt[a[i - k]] -= 1
        if cnt[a[i - k]] == 0:
            del cnt[a[i - k]]
        out.append(len(cnt))
    return fmt(out)


def gen_window(n, span):
    return f"{n} {random.randint(1, n)}\n{fmt([random.randint(1, span) for _ in range(n)])}\n"


add('int-c-distinct-window', 'Different dishes each week', T, 'complexity-talk', 1300, ['sliding window', 'hash map'],
    '<p>A mess served dish number a<sub>i</sub> on day i. For every block of k consecutive days (days 0..k−1, 1..k, and so on), print how many different dishes were served.</p>',
    '<p>The first line holds n and k (1 ≤ k ≤ n ≤ 10<sup>5</sup>). The second line holds n integers (1 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>).</p>',
    '<p>n − k + 1 numbers, space-separated.</p>', sol_distinct_window,
    samples=['7 4\n1 2 1 3 4 2 3\n', '3 1\n5 5 5\n'],
    edge=['1 1\n9\n', '5 5\n1 2 3 4 5\n', '5 2\n7 7 7 7 7\n'],
    rand=lambda: gen_window(random.randint(1, SIZE), random.choice([5, 50, 10**9])), n_rand=8,
    large=lambda: gen_window(BIG, 3000))


def sol_inversions(s):
    v = ints(s)
    a = v[1:1 + v[0]]

    def sort(x):
        if len(x) <= 1:
            return x, 0
        m = len(x) // 2
        l, cl = sort(x[:m])
        r, cr = sort(x[m:])
        out, i, j, c = [], 0, 0, cl + cr
        while i < len(l) and j < len(r):
            if l[i] <= r[j]:
                out.append(l[i])
                i += 1
            else:
                out.append(r[j])
                c += len(l) - i
                j += 1
        out += l[i:] + r[j:]
        return out, c

    return str(sort(a)[1])


add('int-c-inversions', 'How unsorted is the merit list?', T, 'complexity-talk', 1600, ['merge sort', 'divide and conquer', 'fenwick tree'],
    '<p>An inversion is a pair of positions i &lt; j with a<sub>i</sub> &gt; a<sub>j</sub>. Count them. With n up to 10<sup>5</sup> there may be about 5·10<sup>9</sup> pairs, so an O(n²) count is too slow.</p>',
    N_SPEC.replace('2·10<sup>5</sup>', '10<sup>5</sup>') + '<p>|a<sub>i</sub>| ≤ 10<sup>9</sup>.</p>',
    '<p>Print the number of inversions.</p>', sol_inversions,
    samples=[arr_input([3, 1, 2, 5, 4]), arr_input([5, 4, 3, 2, 1])],
    edge=[arr_input([1]), arr_input([2, 2, 2]), arr_input([1, 2, 3]), arr_input([2, 1, 2, 1])],
    rand=lambda: arr_input([random.randint(1, random.choice([5, 10**9])) for _ in range(random.randint(1, SIZE))]), n_rand=8,
    large=lambda: arr_input(list(range(BIG, 0, -1))))


def sol_majority(s):
    v = ints(s)
    a = v[1:1 + v[0]]
    c = Counter(a).most_common(1)[0]
    return str(c[0]) if c[1] * 2 > len(a) else '-1'


def gen_majority(n):
    if random.random() < 0.6:
        m = random.randint(1, 10**9)
        k = n // 2 + 1
        a = [m] * k + [random.randint(1, 10**9) for _ in range(n - k)]
    else:
        a = [random.randint(1, 3) for _ in range(n)]
    random.shuffle(a)
    return arr_input(a)


add('int-c-majority', 'The clear winner', T, 'complexity-talk', 1000, ['boyer-moore', 'counting'],
    '<p>Votes for n candidates are listed by candidate number. Print the candidate who got <b>more than half</b> of the votes, or <code>-1</code> if nobody did. Aim for O(n) time and O(1) extra memory.</p>',
    N_SPEC + '<p>1 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>.</p>', '<p>The winner, or <code>-1</code>.</p>', sol_majority,
    samples=[arr_input([2, 2, 1, 1, 1, 2, 2]), arr_input([1, 2, 3, 1])],
    edge=[arr_input([7]), arr_input([1, 2]), arr_input([1, 1, 2]), arr_input([3, 3, 4, 4])],
    rand=lambda: gen_majority(random.randint(1, SIZE)), n_rand=8, large=lambda: gen_majority(BIG))


def sol_next_greater(s):
    v = ints(s)
    a = v[1:1 + v[0]]
    out = [-1] * len(a)
    st = []
    for i, x in enumerate(a):
        while st and a[st[-1]] < x:
            out[st.pop()] = x
        st.append(i)
    return fmt(out)


add('int-c-next-greater', 'Next taller student', T, 'complexity-talk', 1200, ['monotonic stack'],
    '<p>Students stand in a line with heights a<sub>i</sub>. For each student, print the height of the first student to their right who is strictly taller, or <code>-1</code> if there is none.</p>',
    N_SPEC + '<p>1 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>.</p>', '<p>n numbers, space-separated.</p>', sol_next_greater,
    samples=[arr_input([4, 5, 2, 25, 7, 8]), arr_input([3, 3, 3])],
    edge=[arr_input([1]), arr_input([5, 4, 3, 2, 1]), arr_input([1, 2, 3, 4, 5])],
    rand=lambda: arr_input([random.randint(1, random.choice([5, 10**9])) for _ in range(random.randint(1, SIZE))]), n_rand=8,
    large=lambda: arr_input([random.randint(1, 10**5) for _ in range(BIG)]), viz='int-mock-temps',
    viz_input={'temps': '4 5 2 25 7 8'})


# ─────────────────────────── Mixed sets ───────────────────────────


def sol_sum_k(s):
    v = ints(s)
    n, k = v[0], v[1]
    seen, P, cnt = Counter({0: 1}), 0, 0
    for x in v[2:2 + n]:
        P += x
        cnt += seen[P - k]
        seen[P] += 1
    return str(cnt)


add('int-c-subarray-sum-k', 'Stretches that balance to k', T, 'mixed-sets', 1400, ['prefix sums', 'hash map'],
    '<p>Count the subarrays (non-empty contiguous stretches) whose sum is exactly k. Values can be negative.</p>',
    '<p>The first line holds n and k (1 ≤ n ≤ 2·10<sup>5</sup>, |k| ≤ 10<sup>9</sup>). The second line holds n integers, |a<sub>i</sub>| ≤ 10<sup>4</sup>.</p>',
    '<p>Print the count (it can exceed 2<sup>31</sup>).</p>', sol_sum_k,
    samples=['8 7\n3 4 -7 3 1 3 1 -4\n', '3 2\n1 1 1\n'],
    edge=['1 0\n0\n', '1 5\n5\n', '5 0\n0 0 0 0 0\n', '4 0\n1 -1 1 -1\n'],
    rand=lambda: (lambda n: f"{n} {random.randint(-5, 5)}\n{fmt([random.randint(-3, 3) for _ in range(n)])}\n")(random.randint(1, SIZE)),
    n_rand=8, large=lambda: f"{BIG} 0\n{fmt([random.choice([0, 0, 1, -1]) for _ in range(BIG)])}\n",
    viz='int-window-vs-prefix', viz_input={'arr': '3 4 -7 3 1 3 1 -4', 'k': '7'})


def sol_min_len(s):
    v = ints(s)
    n, S = v[0], v[1]
    a = v[2:2 + n]
    left = tot = 0
    best = n + 1
    for r, x in enumerate(a):
        tot += x
        while tot >= S:
            best = min(best, r - left + 1)
            tot -= a[left]
            left += 1
    return str(best if best <= n else 0)


add('int-c-min-len-sum', 'Shortest stretch reaching the target', T, 'mixed-sets', 1300, ['sliding window'],
    '<p>All values are positive. Print the length of the shortest contiguous stretch whose sum is at least S, or <code>0</code> if even the whole array falls short.</p>',
    '<p>The first line holds n and S (1 ≤ n ≤ 2·10<sup>5</sup>, 1 ≤ S ≤ 10<sup>15</sup>). The second line holds n integers (1 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>).</p>',
    '<p>Print the length, or 0.</p>', sol_min_len,
    samples=['6 7\n2 3 1 2 4 3\n', '3 100\n1 2 3\n'],
    edge=['1 1\n1\n', '1 2\n1\n', '4 4\n1 1 1 1\n', '3 1000000000000000\n1000000000 1000000000 1000000000\n', '5 11\n1 2 3 4 5\n'],
    rand=lambda: (lambda n: f"{n} {random.randint(1, 30 * n)}\n{fmt([random.randint(1, 50) for _ in range(n)])}\n")(random.randint(1, SIZE)),
    n_rand=8, large=lambda: f"{BIG} {10**6}\n{fmt([random.randint(1, 100) for _ in range(BIG)])}\n")


def sol_three_sum(s):
    v = ints(s)
    a = sorted(v[1:1 + v[0]])
    n, res = len(a), 0
    for i in range(n):
        if i and a[i] == a[i - 1]:
            continue
        lo, hi = i + 1, n - 1
        while lo < hi:
            t = a[i] + a[lo] + a[hi]
            if t < 0:
                lo += 1
            elif t > 0:
                hi -= 1
            else:
                res += 1
                x, y = a[lo], a[hi]
                while lo < hi and a[lo] == x:
                    lo += 1
                while lo < hi and a[hi] == y:
                    hi -= 1
    return str(res)


def brute_three(s):
    v = ints(s)
    a = v[1:1 + v[0]]
    seen = set()
    for i in range(len(a)):
        for j in range(i + 1, len(a)):
            for k in range(j + 1, len(a)):
                if a[i] + a[j] + a[k] == 0:
                    seen.add(tuple(sorted((a[i], a[j], a[k]))))
    return str(len(seen))


for _ in range(150):
    _s = arr_input([random.randint(-5, 5) for _ in range(random.randint(1, 10))])
    assert sol_three_sum(_s) == brute_three(_s)


add('int-c-three-sum', 'Three that cancel out', T, 'mixed-sets', 1500, ['sorting', 'two pointers'],
    '<p>Count the different triples of values {x, y, z}, taken from three <b>different positions</b>, with x + y + z = 0. Triples with the same values count once, whatever positions they come from (so <code>-1 0 1 0</code> has one triple).</p>',
    '<p>The first line holds n (1 ≤ n ≤ 3000). The second line holds n integers, |a<sub>i</sub>| ≤ 10<sup>5</sup>.</p>',
    '<p>Print the number of different triples.</p>', sol_three_sum,
    samples=[arr_input([-1, 0, 1, 2, -1, -4]), arr_input([0, 0, 0, 0])],
    edge=[arr_input([0]), arr_input([0, 0]), arr_input([1, 2, 3]), arr_input([-2, 1, 1, 1]), arr_input([5, -5, 0, 5, -5, 0])],
    rand=lambda: arr_input([random.randint(-random.choice([5, 50, 10**5]), 50) for _ in range(random.randint(1, 400))]), n_rand=8,
    large=lambda: arr_input([random.randint(-2000, 2000) for _ in range(3000)]))


def sol_container(s):
    v = ints(s)
    h = v[1:1 + v[0]]
    i, j, best = 0, len(h) - 1, 0
    while i < j:
        best = max(best, min(h[i], h[j]) * (j - i))
        if h[i] < h[j]:
            i += 1
        else:
            j -= 1
    return str(best)


add('int-c-container', 'Widest water tank', T, 'mixed-sets', 1300, ['two pointers', 'greedy'],
    '<p>n vertical walls stand at positions 0, 1, …, n−1 with heights h<sub>i</sub>. Pick two walls; the water they hold is (distance between them) × (height of the shorter one). Print the most water any pair can hold.</p>',
    '<p>The first line holds n (2 ≤ n ≤ 2·10<sup>5</sup>). The second line holds n integers (0 ≤ h<sub>i</sub> ≤ 10<sup>9</sup>).</p>',
    '<p>Print the largest amount (64-bit).</p>', sol_container,
    samples=[arr_input([1, 8, 6, 2, 5, 4, 8, 3, 7]), arr_input([1, 1])],
    edge=[arr_input([0, 0]), arr_input([10**9, 10**9]), arr_input([5, 1, 1, 1, 5]), arr_input([1, 2, 3, 4, 5])],
    rand=lambda: arr_input([random.randint(0, random.choice([10, 10**9])) for _ in range(random.randint(2, SIZE))]), n_rand=8,
    large=lambda: arr_input([random.randint(0, 10**5) for _ in range(BIG)]))


def sol_trap(s):
    v = ints(s)
    h = v[1:1 + v[0]]
    L, R, lm, rm, w = 0, len(h) - 1, 0, 0, 0
    while L < R:
        if h[L] < h[R]:
            lm = max(lm, h[L])
            w += lm - h[L]
            L += 1
        else:
            rm = max(rm, h[R])
            w += rm - h[R]
            R -= 1
    return str(w)


add('int-c-trap-rain', 'Rain on the rooftops', T, 'mixed-sets', 1600, ['two pointers', 'prefix maximum'],
    '<p>Buildings of width 1 stand side by side with heights h<sub>i</sub>. After heavy rain, how many units of water stay trapped between them?</p>',
    '<p>The first line holds n (1 ≤ n ≤ 2·10<sup>5</sup>). The second line holds n integers (0 ≤ h<sub>i</sub> ≤ 10<sup>9</sup>).</p>',
    '<p>Print the total water (64-bit).</p>', sol_trap,
    samples=[arr_input([0, 2, 0, 3, 1, 0, 1, 3, 2, 1, 2, 1]), arr_input([4, 2, 0, 3, 2, 5])],
    edge=[arr_input([5]), arr_input([1, 2, 3]), arr_input([3, 2, 1]), arr_input([3, 0, 3]), arr_input([10**9, 0, 0, 10**9])],
    rand=lambda: arr_input([random.randint(0, random.choice([6, 10**9])) for _ in range(random.randint(1, SIZE))]), n_rand=8,
    large=lambda: arr_input([random.randint(0, 10**5) for _ in range(BIG)]), viz='int-trap',
    viz_input={'h': '0 2 0 3 1 0 1 3 2 1 2 1'})


def sol_rotten(s):
    v = ints(s)
    R, C = v[0], v[1]
    g = [v[2 + r * C:2 + (r + 1) * C] for r in range(R)]
    q = deque((r, c) for r in range(R) for c in range(C) if g[r][c] == 2)
    fresh = sum(row.count(1) for row in g)
    minute = 0
    while q and fresh:
        minute += 1
        for _ in range(len(q)):
            r, c = q.popleft()
            for x, y in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if 0 <= x < R and 0 <= y < C and g[x][y] == 1:
                    g[x][y] = 2
                    fresh -= 1
                    q.append((x, y))
    return str(minute if fresh == 0 else -1)


def gen_fruit(R, C, p_empty):
    g = [[0 if random.random() < p_empty else 1 for _ in range(C)] for _ in range(R)]
    for _ in range(random.randint(0, 3)):
        g[random.randrange(R)][random.randrange(C)] = 2
    return rect_input(g)


add('int-c-rotten', 'Spoiling mangoes', T, 'mixed-sets', 1400, ['bfs', 'multi-source bfs', 'grid'],
    '<p>A crate is an R × C grid: 0 is an empty spot, 1 a fresh mango, 2 a spoilt one. Every minute, each spoilt mango spoils the fresh mangoes directly above, below, left and right of it. How many minutes until no fresh mango is left? Print <code>-1</code> if some fresh mango can never spoil, and 0 if there is none to begin with.</p>',
    '<p>The first line holds R and C (1 ≤ R, C ≤ 300). Then R lines of C values, each 0, 1 or 2.</p>',
    '<p>Print the number of minutes, or −1.</p>', sol_rotten,
    samples=[rect_input([[2, 1, 1], [1, 1, 0], [0, 1, 1]]), rect_input([[2, 1, 1, 0], [1, 1, 0, 1], [0, 1, 1, 1], [1, 0, 1, 2]])],
    edge=[rect_input([[0]]), rect_input([[1]]), rect_input([[2]]), rect_input([[0, 2]]), rect_input([[2, 1, 1, 1, 1, 1, 1]]), rect_input([[1, 1], [1, 2]])],
    rand=lambda: gen_fruit(random.randint(1, 30), random.randint(1, 30), random.choice([0.05, 0.2, 0.4])), n_rand=7,
    large=lambda: rect_input([[2 if (r, c) == (0, 0) else 1 for c in range(300)] for r in range(300)]),
    viz='int-rotten-bfs', viz_input={'grid': '2 1 1 0 / 1 1 0 1 / 0 1 1 1 / 1 0 1 2'})


def sol_maze(s):
    lines = lines_of(s)
    R, C = map(int, lines[0].split())
    g = [lines[1 + r].strip() for r in range(R)]
    for r in range(R):
        for c in range(C):
            if g[r][c] == 'S':
                sr, sc = r, c
    dist = [[-1] * C for _ in range(R)]
    dist[sr][sc] = 0
    q = deque([(sr, sc)])
    while q:
        r, c = q.popleft()
        if g[r][c] == 'E':
            return str(dist[r][c])
        for x, y in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= x < R and 0 <= y < C and g[x][y] != '#' and dist[x][y] < 0:
                dist[x][y] = dist[r][c] + 1
                q.append((x, y))
    return '-1'


def gen_maze(R, C, p):
    g = [['#' if random.random() < p else '.' for _ in range(C)] for _ in range(R)]
    cells = random.sample([(r, c) for r in range(R) for c in range(C)], 2) if R * C >= 2 else None
    (a, b), (x, y) = cells
    g[a][b] = 'S'
    g[x][y] = 'E'
    return grid_input([''.join(row) for row in g])


add('int-c-maze', 'Fewest steps through the campus', T, 'mixed-sets', 1300, ['bfs', 'grid'],
    '<p>A campus map is a grid: <code>.</code> is open ground, <code>#</code> a wall, <code>S</code> where you start and <code>E</code> the exam hall. Each step moves up, down, left or right onto a non-wall cell. Print the fewest steps from S to E, or <code>-1</code> if E cannot be reached.</p>',
    '<p>The first line holds R and C (1 ≤ R, C ≤ 500, R·C ≥ 2). Then R lines of C characters, with exactly one S and one E.</p>',
    '<p>Print the number of steps, or −1.</p>', sol_maze,
    samples=[grid_input(['S.#.', '..#E', '#...']), grid_input(['S#E'])],
    edge=[grid_input(['SE']), grid_input(['S', 'E']), grid_input(['S.', '#E']), grid_input(['S#', '#E'])],
    rand=lambda: gen_maze(random.randint(1, 40), random.randint(2, 40), random.choice([0.1, 0.3, 0.45])), n_rand=8,
    large=lambda: grid_input(['S' + '.' * 399] + [('.' * 399 + '#') if r % 2 else ('#' + '.' * 399) for r in range(1, 299)] + ['.' * 399 + 'E']))


def sol_robber(s):
    v = ints(s)
    take = skip = 0
    for x in v[1:1 + v[0]]:
        take, skip = skip + x, max(take, skip)
    return str(max(take, skip))


add('int-c-house-robber', 'Festival stalls, no two side by side', T, 'mixed-sets', 1200, ['dp'],
    '<p>n stalls stand in a row and stall i would earn a<sub>i</sub> rupees. The organisers will not let you run two <b>adjacent</b> stalls. What is the most you can earn? (You may run no stalls at all.)</p>',
    N_SPEC + '<p>0 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>.</p>', '<p>Print the largest total (64-bit).</p>', sol_robber,
    samples=[arr_input([2, 7, 9, 3, 1]), arr_input([5, 1, 1, 5])],
    edge=[arr_input([4]), arr_input([0, 0]), arr_input([3, 10]), arr_input([10**9] * 5)],
    rand=lambda: arr_input([random.randint(0, random.choice([10, 10**9])) for _ in range(random.randint(1, SIZE))]), n_rand=8,
    large=lambda: arr_input([random.randint(0, 10**5) for _ in range(BIG)]))


def sol_lis(s):
    import bisect
    v = ints(s)
    tails = []
    for x in v[1:1 + v[0]]:
        i = bisect.bisect_left(tails, x)
        if i == len(tails):
            tails.append(x)
        else:
            tails[i] = x
    return str(len(tails))


add('int-c-lis', 'Longest rising streak (not necessarily together)', T, 'mixed-sets', 1600, ['dp', 'binary search', 'patience sorting'],
    '<p>From a list of n numbers, pick some (keeping their order, not necessarily adjacent) so that each picked number is <b>strictly larger</b> than the one before. Print the largest number of picks possible.</p>',
    N_SPEC + '<p>|a<sub>i</sub>| ≤ 10<sup>9</sup>.</p>', '<p>Print the length.</p>', sol_lis,
    samples=[arr_input([10, 9, 2, 5, 3, 7, 101, 18]), arr_input([7, 7, 7])],
    edge=[arr_input([5]), arr_input([1, 2, 3, 4]), arr_input([4, 3, 2, 1]), arr_input([1, 3, 2, 3])],
    rand=lambda: arr_input([random.randint(-random.choice([5, 10**9]), 10**9) for _ in range(random.randint(1, SIZE))]), n_rand=8,
    large=lambda: arr_input([random.randint(1, 10**5) for _ in range(BIG)]))


def sol_edit(s):
    a, b = s.split()[:2]
    prev = list(range(len(b) + 1))
    for i in range(1, len(a) + 1):
        cur = [i] + [0] * len(b)
        for j in range(1, len(b) + 1):
            cur[j] = prev[j - 1] if a[i - 1] == b[j - 1] else 1 + min(prev[j - 1], prev[j], cur[j - 1])
        prev = cur
    return str(prev[-1])


add('int-c-edit-distance', 'Fix the typo', T, 'mixed-sets', 1600, ['dp', 'strings'],
    '<p>Change word A into word B using the fewest edits, where one edit inserts a letter, deletes a letter or replaces a letter. Print the number of edits.</p>',
    '<p>Two lines, each a word of 1 to 2000 lowercase letters.</p>', '<p>Print the fewest edits.</p>', sol_edit,
    samples=[two_lines('horse', 'ros'), two_lines('intention', 'execution')],
    edge=[two_lines('a', 'a'), two_lines('a', 'b'), two_lines('abc', 'abcdef'), two_lines('abcdef', 'f')],
    rand=lambda: two_lines(rword(random.randint(1, 120), 'abc'), rword(random.randint(1, 120), 'abc')), n_rand=7,
    large=lambda: two_lines(rword(1500, 'abcd'), rword(1500, 'abcd')))


def sol_topk(s):
    v = ints(s)
    n, k = v[0], v[1]
    c = Counter(v[2:2 + n])
    return fmt([x for x, _ in sorted(c.items(), key=lambda p: (-p[1], p[0]))[:k]])


def gen_topk(n, span):
    a = [random.randint(1, span) for _ in range(n)]
    return f"{n} {random.randint(1, len(set(a)))}\n{fmt(a)}\n"


add('int-c-top-k-frequent', 'Most requested songs', T, 'mixed-sets', 1300, ['hash map', 'heap', 'bucket sort'],
    '<p>A radio station logged n song requests by song number. Print the k most requested songs, most requests first; when two songs have the same number of requests, the smaller song number comes first.</p>',
    '<p>The first line holds n and k (1 ≤ n ≤ 2·10<sup>5</sup>; k is at most the number of different songs). The second line holds n integers (1 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>).</p>',
    '<p>k song numbers, space-separated.</p>', sol_topk,
    samples=['6 2\n1 1 1 2 2 3\n', '5 3\n4 4 9 9 1\n'],
    edge=['1 1\n5\n', '4 4\n4 3 2 1\n', '3 1\n7 7 7\n'],
    rand=lambda: gen_topk(random.randint(1, SIZE), random.choice([5, 50, 10**9])), n_rand=8,
    large=lambda: gen_topk(BIG, 2000))


def sol_rooms(s):
    v = ints(s)
    n = v[0]
    ev = []
    for i in range(n):
        ev.append((v[1 + 2 * i], 1))
        ev.append((v[2 + 2 * i], -1))
    ev.sort(key=lambda e: (e[0], e[1]))
    cur = best = 0
    for _, d in ev:
        cur += d
        best = max(best, cur)
    return str(best)


def gen_meetings(n, span):
    out = []
    for _ in range(n):
        s0 = random.randint(0, span)
        out.append(f"{s0} {s0 + random.randint(1, max(1, span // 10))}")
    return f"{n}\n" + '\n'.join(out) + '\n'


add('int-c-meeting-rooms', 'How many classrooms?', T, 'mixed-sets', 1400, ['sweep line', 'sorting', 'heap'],
    '<p>n classes each run from time s to time e (the class uses the room for s ≤ t &lt; e, so a class ending at 11 and one starting at 11 can share a room). Print the fewest rooms needed so that no two classes in the same room overlap.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 10<sup>5</sup>). Then n lines with s and e (0 ≤ s &lt; e ≤ 10<sup>9</sup>).</p>',
    '<p>Print the fewest rooms.</p>', sol_rooms,
    samples=['5\n9 12\n10 11\n11 13\n12 14\n9 10\n', '2\n1 5\n5 9\n'],
    edge=['1\n0 1\n', '3\n1 4\n1 4\n1 4\n', '3\n1 2\n2 3\n3 4\n', '2\n0 1000000000\n999999999 1000000000\n'],
    rand=lambda: gen_meetings(random.randint(1, 800), random.choice([30, 10**9])), n_rand=8,
    large=lambda: gen_meetings(BIG // 2, 10**6), viz='int-rooms-sweep', viz_input={'iv': '9 12 10 11 11 13 12 14 9 10'})


def sol_jump(s):
    v = ints(s)
    a = v[1:1 + v[0]]
    reach = 0
    for i, x in enumerate(a):
        if i > reach:
            return 'NO'
        reach = max(reach, i + x)
    return 'YES'


def gen_jump(n):
    return arr_input([random.choice([0, 0, 1, 1, 2, 3, random.randint(0, n)]) for _ in range(n)])


add('int-c-jump-game', 'Hop to the last stone', T, 'mixed-sets', 1200, ['greedy'],
    '<p>Stones are numbered 0 to n−1. From stone i you may hop forward to any stone from i+1 up to i+a<sub>i</sub>. Starting on stone 0, can you reach stone n−1? Print <code>YES</code> or <code>NO</code>.</p>',
    N_SPEC + '<p>0 ≤ a<sub>i</sub> ≤ 10<sup>5</sup>.</p>', '<p><code>YES</code> or <code>NO</code>.</p>', sol_jump,
    samples=[arr_input([2, 3, 1, 1, 4]), arr_input([3, 2, 1, 0, 4])],
    edge=[arr_input([0]), arr_input([0, 1]), arr_input([1, 0]), arr_input([5, 0, 0, 0, 0, 0])],
    rand=lambda: gen_jump(random.randint(1, SIZE)), n_rand=8, large=lambda: arr_input([1] * BIG))


def sol_delay(s):
    v = ints(s)
    n, m, src = v[0], v[1], v[2]
    adj = [[] for _ in range(n + 1)]
    for i in range(m):
        a, b, w = v[3 + 3 * i:6 + 3 * i]
        adj[a].append((b, w))
    dist = [None] * (n + 1)
    pq = [(0, src)]
    while pq:
        d, u = heapq.heappop(pq)
        if dist[u] is not None:
            continue
        dist[u] = d
        for w2, c in adj[u]:
            if dist[w2] is None:
                heapq.heappush(pq, (d + c, w2))
    return '-1' if any(x is None for x in dist[1:]) else str(max(dist[1:]))


def gen_delay(n, m, wmax):
    edges = []
    order = list(range(1, n + 1))
    random.shuffle(order)
    if random.random() < 0.7:
        for i in range(1, n):
            edges.append((order[random.randint(0, i - 1)], order[i], random.randint(1, wmax)))
    while len(edges) < m:
        a, b = random.randint(1, n), random.randint(1, n)
        if a != b:
            edges.append((a, b, random.randint(1, wmax)))
    random.shuffle(edges)
    return f"{n} {len(edges)} {order[0]}\n" + ''.join(f"{a} {b} {w}\n" for a, b, w in edges)


add('int-c-network-delay', 'Message across the network', T, 'mixed-sets', 1600, ['dijkstra', 'shortest paths', 'heap'],
    '<p>A network has n servers and m one-way links; a message takes w milliseconds to cross link (a → b). A message starts at server s. How long until every server has received it? Print <code>-1</code> if some server never gets it.</p>',
    '<p>The first line holds n, m and s (1 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>, 1 ≤ s ≤ n). Then m lines with a, b and w (1 ≤ a, b ≤ n, a ≠ b, 1 ≤ w ≤ 10<sup>9</sup>).</p>',
    '<p>Print the time (64-bit), or −1.</p>', sol_delay,
    samples=['4 3 2\n2 1 1\n2 3 1\n3 4 1\n', '2 1 2\n1 2 1\n'],
    edge=['1 0 1\n', '3 3 1\n1 2 5\n1 3 1\n3 2 1\n', '3 2 1\n1 2 1000000000\n2 3 1000000000\n'],
    rand=lambda: (lambda n: gen_delay(n, random.randint(n, 3 * n), random.choice([10, 10**9])))(random.randint(1, 300)), n_rand=8,
    large=lambda: gen_delay(BIG // 3, BIG // 2, 10**6))


# ─────────────────────────── Timed mocks ───────────────────────────


def sol_daily_temps(s):
    v = ints(s)
    a = v[1:1 + v[0]]
    out = [0] * len(a)
    st = []
    for i, x in enumerate(a):
        while st and a[st[-1]] < x:
            j = st.pop()
            out[j] = i - j
        st.append(i)
    return fmt(out)


add('int-c-daily-temps', 'Days until a warmer day', T, 'timed-mocks', 1300, ['monotonic stack'],
    '<p>Given n daily temperatures, print for each day how many days you wait for a <b>strictly warmer</b> day, or 0 if no warmer day comes.</p>',
    N_SPEC + '<p>1 ≤ a<sub>i</sub> ≤ 100.</p>', '<p>n numbers, space-separated.</p>', sol_daily_temps,
    samples=[arr_input([30, 32, 35, 31, 29, 33, 37, 34]), arr_input([30, 30, 30])],
    edge=[arr_input([50]), arr_input([10, 20]), arr_input([20, 10]), arr_input([5, 4, 3, 2, 1, 100])],
    rand=lambda: arr_input([random.randint(1, random.choice([3, 100])) for _ in range(random.randint(1, SIZE))]), n_rand=8,
    large=lambda: arr_input([100 - (i * 100 // BIG) for i in range(BIG - 1)] + [100]),
    viz='int-mock-temps', viz_input={'temps': '30 32 35 31 29 33 37 34'})


def sol_lru(s):
    lines = lines_of(s)
    cap, q = map(int, lines[0].split())
    from collections import OrderedDict
    od = OrderedDict()
    out = []
    for k in range(q):
        p = lines[1 + k].split()
        key = int(p[1])
        if p[0] == 'get':
            if key in od:
                od.move_to_end(key)
                out.append(str(od[key]))
            else:
                out.append('-1')
        else:
            if key in od:
                od.move_to_end(key)
            od[key] = int(p[2])
            if len(od) > cap:
                od.popitem(last=False)
    return '\n'.join(out)


def gen_lru(cap, q, keys):
    ops = []
    for _ in range(q - 1):
        k = random.randint(1, keys)
        ops.append(f"get {k}" if random.random() < 0.5 else f"put {k} {random.randint(0, 10**9)}")
    ops.append(f"get {random.randint(1, keys)}")
    return f"{cap} {q}\n" + '\n'.join(ops) + '\n'


add('int-c-lru', 'The app\'s recent-items cache', T, 'timed-mocks', 1600, ['design', 'hash map', 'linked list'],
    '<p>Build a cache that holds at most <code>cap</code> keys and forgets the <b>least recently used</b> one when it overflows. Two operations: <code>get k</code> prints k\'s value, or −1 if k is not cached, and counts as a use of k; <code>put k v</code> sets k\'s value (adding k, or updating it) and counts as a use. When a put makes the cache hold cap + 1 keys, the key used longest ago is removed. Each operation should take O(1).</p>',
    '<p>The first line holds cap and q (1 ≤ cap ≤ 10<sup>5</sup>, 1 ≤ q ≤ 10<sup>5</sup>). Then q lines, each <code>get k</code> or <code>put k v</code> (1 ≤ k ≤ 10<sup>9</sup>, 0 ≤ v ≤ 10<sup>9</sup>). At least one line is a get.</p>',
    '<p>One line per get: the value, or −1.</p>', sol_lru,
    samples=['2 9\nput 1 1\nput 2 2\nget 1\nput 3 3\nget 2\nput 4 4\nget 1\nget 3\nget 4\n'],
    edge=['1 4\nput 5 50\nput 6 60\nget 5\nget 6\n', '2 5\nput 1 1\nput 1 10\nput 2 2\nput 3 3\nget 1\n', '3 1\nget 7\n', '2 5\nput 1 1\nput 2 2\nget 1\nput 3 3\nget 1\n'],
    rand=lambda: gen_lru(random.randint(1, 6), random.randint(1, 300), random.choice([4, 10, 40])), n_rand=8,
    large=lambda: gen_lru(500, BIG, 2000))


def sol_histogram(s):
    v = ints(s)
    h = v[1:1 + v[0]] + [0]
    st, best = [], 0
    for i, x in enumerate(h):
        start = i
        while st and st[-1][1] >= x:
            j, y = st.pop()
            best = max(best, y * (i - j))
            start = j
        st.append((start, x))
    return str(best)


add('int-c-largest-rectangle', 'Biggest banner on the skyline', T, 'timed-mocks', 1800, ['monotonic stack'],
    '<p>Bars of width 1 stand side by side with heights h<sub>i</sub>. Print the area of the largest rectangle that fits inside the bars (its sides line up with the bars, and it may span several of them).</p>',
    N_SPEC + '<p>0 ≤ h<sub>i</sub> ≤ 10<sup>9</sup>.</p>', '<p>Print the largest area (64-bit).</p>', sol_histogram,
    samples=[arr_input([2, 1, 5, 6, 2, 3]), arr_input([2, 4])],
    edge=[arr_input([0]), arr_input([7]), arr_input([3, 3, 3]), arr_input([1, 2, 3, 4, 5]), arr_input([10**9] * 4)],
    rand=lambda: arr_input([random.randint(0, random.choice([5, 10**9])) for _ in range(random.randint(1, SIZE))]), n_rand=8,
    large=lambda: arr_input([random.randint(0, 10**5) for _ in range(BIG)]))


def sol_sliding_max(s):
    v = ints(s)
    n, k = v[0], v[1]
    a = v[2:2 + n]
    dq, out = deque(), []
    for i, x in enumerate(a):
        while dq and a[dq[-1]] <= x:
            dq.pop()
        dq.append(i)
        if dq[0] <= i - k:
            dq.popleft()
        if i >= k - 1:
            out.append(a[dq[0]])
    return fmt(out)


add('int-c-sliding-max', 'Best score in every window', T, 'timed-mocks', 1600, ['monotonic deque', 'sliding window'],
    '<p>For each block of k consecutive values, print its maximum. Recomputing each block is O(n·k), too slow for n = k/2 = 10<sup>5</sup>.</p>',
    '<p>The first line holds n and k (1 ≤ k ≤ n ≤ 2·10<sup>5</sup>). The second line holds n integers, |a<sub>i</sub>| ≤ 10<sup>9</sup>.</p>',
    '<p>n − k + 1 numbers, space-separated.</p>', sol_sliding_max,
    samples=['8 3\n1 3 -1 -3 5 3 6 7\n', '3 3\n2 9 4\n'],
    edge=['1 1\n-4\n', '4 1\n4 3 2 1\n', '5 2\n5 5 5 5 5\n', '6 3\n6 5 4 3 2 1\n'],
    rand=lambda: gen_window(random.randint(1, SIZE), random.choice([5, 10**9])), n_rand=8,
    large=lambda: f"{BIG} {BIG // 2}\n{fmt(list(range(BIG, 0, -1)))}\n")


def sol_word_break(s):
    lines = lines_of(s)
    text = lines[0].strip()
    m = int(lines[1])
    words = set(lines[2].split()[:m]) if m else set()
    L = max((len(w) for w in words), default=0)
    ok = [True] + [False] * len(text)
    for i in range(1, len(text) + 1):
        for ln in range(1, min(L, i) + 1):
            if ok[i - ln] and text[i - ln:i] in words:
                ok[i] = True
                break
    return 'YES' if ok[-1] else 'NO'


def gen_word_break(n, alpha, good):
    words = list({rword(random.randint(1, 4), alpha) for _ in range(random.randint(1, 8))})
    if good:
        text = ''
        while len(text) < n:
            text += random.choice(words)
    else:
        text = rword(n, alpha)
    return f"{text}\n{len(words)}\n{' '.join(words)}\n"


add('int-c-word-break', 'Split the hashtag into words', T, 'timed-mocks', 1500, ['dp', 'strings'],
    '<p>A hashtag lost its spaces. Can the text be cut into pieces so that every piece is a word from the dictionary? Words may be used any number of times. Print <code>YES</code> or <code>NO</code>.</p>',
    '<p>The first line is the text (1 to 5000 lowercase letters). The second line holds m (1 ≤ m ≤ 1000), the third the m dictionary words, each 1 to 20 lowercase letters.</p>',
    '<p><code>YES</code> or <code>NO</code>.</p>', sol_word_break,
    samples=['indiawins\n3\nwin india wins\n', 'catsandog\n5\ncats dog sand and cat\n'],
    edge=['a\n1\na\n', 'a\n1\nb\n', 'aaaaaaab\n2\na aa\n', 'abab\n1\nab\n'],
    rand=lambda: gen_word_break(random.randint(1, 60), random.choice(['ab', 'abc']), random.random() < 0.5), n_rand=9,
    large=lambda: f"{'a' * 4999}b\n20\n{' '.join('a' * i for i in range(1, 21))}\n")


def sol_median(s):
    v = ints(s)
    lo, hi, out = [], [], []
    for x in v[1:1 + v[0]]:
        if not lo or x <= -lo[0]:
            heapq.heappush(lo, -x)
        else:
            heapq.heappush(hi, x)
        if len(lo) > len(hi) + 1:
            heapq.heappush(hi, -heapq.heappop(lo))
        elif len(hi) > len(lo):
            heapq.heappush(lo, -heapq.heappop(hi))
        out.append(-lo[0])
    return fmt(out)


add('int-c-median-stream', 'Running median of marks', T, 'timed-mocks', 1700, ['heap', 'two heaps', 'design'],
    '<p>Marks arrive one at a time. After each one, print the median of all marks so far; with an even count, print the <b>lower</b> of the two middle marks.</p>',
    N_SPEC + '<p>|a<sub>i</sub>| ≤ 10<sup>9</sup>.</p>', '<p>n numbers, space-separated.</p>', sol_median,
    samples=[arr_input([5, 15, 1, 3, 8]), arr_input([2, 2, 2])],
    edge=[arr_input([7]), arr_input([2, 1]), arr_input([1, 2]), arr_input([5, 4, 3, 2, 1])],
    rand=lambda: arr_input([random.randint(-random.choice([5, 10**9]), 10**9) for _ in range(random.randint(1, SIZE))]), n_rand=8,
    large=lambda: arr_input([random.randint(1, 10**5) for _ in range(BIG)]))


def sol_decode(s):
    text = s.split()[0]
    stack, cur, num = [], '', 0
    for ch in text:
        if ch.isdigit():
            num = num * 10 + int(ch)
        elif ch == '[':
            stack.append((cur, num))
            cur, num = '', 0
        elif ch == ']':
            prev, k = stack.pop()
            cur = prev + cur * k
        else:
            cur += ch
    return cur


def gen_encoded(budget, depth=0):
    """A random encoded string whose decoded length stays at most budget."""
    out, used = '', 0
    while used < budget and random.random() < 0.8:
        if depth < 4 and budget - used >= 4 and random.random() < 0.4:
            k = random.randint(2, 12)
            inner_budget = (budget - used) // k
            inner = gen_encoded(inner_budget, depth + 1)
            if not inner:
                continue
            out += f"{k}[{inner}]"
            used += k * len(sol_decode(inner))
        else:
            out += rword(1, 'abcxyz')
            used += 1
    return out


def enc_input(budget):
    e = ''
    while not e:
        e = gen_encoded(budget)
    return e + '\n'


add('int-c-decode-string', 'Unpack the compressed message', T, 'timed-mocks', 1500, ['stack', 'strings', 'recursion'],
    '<p>A message is compressed with the rule <code>k[text]</code>, meaning text written k times; rules can nest. For example <code>3[a2[c]]</code> unpacks to <code>accaccacc</code>. Print the unpacked message.</p>',
    '<p>One line: the compressed message, at most 10<sup>4</sup> characters, made of lowercase letters, digits and brackets. Every k is between 1 and 300 and is followed by a bracket; brackets are balanced. The unpacked message has 1 to 10<sup>5</sup> letters.</p>',
    '<p>The unpacked message.</p>', sol_decode,
    samples=['3[a2[c]]\n', '2[ab]3[x]y\n'],
    edge=['a\n', '1[z]\n', '10[a]\n', 'ab2[q]c\n', '2[2[2[b]]]\n'],
    rand=lambda: enc_input(random.choice([20, 200, 2000])), n_rand=8,
    large=lambda: '300[' + '3[ab]' * 30 + 'x' + ']\n')


def sol_min_window(s):
    a, b = s.split()[:2]
    need = Counter(b)
    missing = len(b)
    left, best = 0, None
    for r, ch in enumerate(a):
        if need[ch] > 0:
            missing -= 1
        need[ch] -= 1
        if missing == 0:
            while need[a[left]] < 0:
                need[a[left]] += 1
                left += 1
            if best is None or r - left + 1 < best[1] - best[0]:
                best = (left, r + 1)
            need[a[left]] += 1
            missing += 1
            left += 1
    return a[best[0]:best[1]] if best else '-'


def brute_min_window(s):
    a, b = s.split()[:2]
    need = Counter(b)
    for ln in range(len(b), len(a) + 1):
        for i in range(len(a) - ln + 1):
            c = Counter(a[i:i + ln])
            if all(c[k] >= v for k, v in need.items()):
                return a[i:i + ln]
    return '-'


for _ in range(300):
    _s = two_lines(rword(random.randint(1, 12), 'abc'), rword(random.randint(1, 4), 'abc'))
    assert sol_min_window(_s) == brute_min_window(_s), _s


add('int-c-min-window-substring', 'Shortest stretch with every letter', T, 'timed-mocks', 1900, ['sliding window', 'hash map', 'strings'],
    '<p>Find the shortest contiguous piece of text A that contains every letter of B, counting repeats (if B has two <code>a</code>s, the piece needs two). If several shortest pieces exist, print the one that starts first; if none exists, print <code>-</code>.</p>',
    '<p>Two lines: A and B, each 1 to 10<sup>5</sup> lowercase letters.</p>', '<p>The piece, or <code>-</code>.</p>', sol_min_window,
    samples=[two_lines('adobecodebanc', 'abc'), two_lines('a', 'aa')],
    edge=[two_lines('a', 'a'), two_lines('ab', 'b'), two_lines('abc', 'cba'), two_lines('aaflslflsldkalskaaa', 'aaa'), two_lines('xyz', 'q')],
    rand=lambda: two_lines(rword(random.randint(1, 400), random.choice(['abc', 'abcdefgh'])), rword(random.randint(1, 6), 'abcd')), n_rand=8,
    large=lambda: two_lines(rword(BIG, 'abcdefghij'), rword(30, 'abcdefghij')))
