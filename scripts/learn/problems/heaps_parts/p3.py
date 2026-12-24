# Heaps judged problems, part 3: k-way merge, running median, scheduling.

import bisect as _bisect
import heapq as _hq


# ═══════════════ k-way-merge ═══════════════

def _lists_text(ls):
    return f'{len(ls)}\n' + '\n'.join(f'{len(l)}' + (' ' + fmt(l) if l else '') for l in ls) + '\n'


def _read_lists(s):
    d = ints(s)
    k, p, ls = d[0], 1, []
    for _ in range(k):
        m = d[p]
        ls.append(d[p + 1:p + 1 + m])
        p += 1 + m
    return ls


def _merge_k(s):
    return fmt(sorted(x for l in _read_lists(s) for x in l))


def _rand_lists(k, total, lo=-10**6, hi=10**6, allow_empty=True):
    cuts = sorted(random.randint(0, total) for _ in range(k - 1))
    sizes = [b - a for a, b in zip([0] + cuts, cuts + [total])]
    if not allow_empty:
        sizes = [max(1, x) for x in sizes]
    return [sorted(rarr(m, lo, hi)) for m in sizes]


def _merge_rand(total=None):
    total = total or random.randint(1, SIZE)
    return _lists_text(_rand_lists(random.randint(1, min(50, total)), total, -random.choice([10, 10**6]), random.choice([10, 10**6])))


add('heap-c-merge-k', 'Merge k sorted lists', T_HEAP, 'k-way-merge', 1100, ['heap', 'k-way-merge'],
    '<p>You are given k lists, each sorted in non-decreasing order (some may be empty). Merge them into one sorted '
    'list. Aim for O(N log k), where N is the total number of values.</p>',
    '<p>The first line holds k. Each of the next k lines starts with the list’s length m, followed by its m values.</p>'
    '<p>1 ≤ k ≤ 10<sup>4</sup>; 1 ≤ N ≤ 2·10<sup>5</sup>; |values| ≤ 10<sup>9</sup>.</p>',
    '<p>All N values in non-decreasing order.</p>',
    _merge_k,
    samples=[_lists_text([[1, 4, 7], [2, 5, 8, 9], [0, 3, 6]])],
    edge=[_lists_text([[5]]), _lists_text([[], [1, 1], []]), _lists_text([[1, 2, 3], [1, 2, 3]]),
          _lists_text([[i] for i in range(300, 0, -1)])],
    rand=_merge_rand, n_rand=8,
    large=lambda: _merge_rand(BIG),
    viz='heap-kmerge')


def _k_pairs(s):
    d = ints(s)
    n, m, k = d[0], d[1], d[2]
    a, b = d[3:3 + n], d[3 + n:3 + n + m]
    h = [(a[i] + b[0], i, 0) for i in range(n)]
    _hq.heapify(h)
    out = []
    for _ in range(k):
        v, i, j = _hq.heappop(h)
        out.append(v)
        if j + 1 < m:
            _hq.heappush(h, (a[i] + b[j + 1], i, j + 1))
    return fmt(out)


def _pairs_text(a, b, k):
    return f'{len(a)} {len(b)} {k}\n{fmt(a)}\n{fmt(b)}\n'


def _pairs_rand(n=None, m=None):
    n = n or random.randint(1, 400)
    m = m or random.randint(1, 400)
    hi = random.choice([10, 10**9])
    return _pairs_text(sorted(rarr(n, -hi, hi)), sorted(rarr(m, -hi, hi)), random.randint(1, min(n * m, 500)))


add('heap-c-k-pairs', 'K smallest pair sums', T_HEAP, 'k-way-merge', 1400, ['heap', 'k-way-merge'],
    '<p>Arrays a (length n) and b (length m) are sorted. Each pair (i, j) has the sum a<sub>i</sub> + b<sub>j</sub>. '
    'Print the k smallest of the n·m sums in non-decreasing order, without listing every pair.</p>',
    '<p>The first line holds n, m and k. The second line holds a, the third b.</p>'
    '<p>1 ≤ n, m ≤ 10<sup>5</sup>; 1 ≤ k ≤ min(n·m, 10<sup>5</sup>); |values| ≤ 10<sup>9</sup>.</p>',
    '<p>The k smallest sums.</p>',
    _k_pairs,
    samples=[_pairs_text([1, 7, 11], [2, 4, 6], 4), _pairs_text([1, 1, 2], [1, 2, 3], 2)],
    edge=[_pairs_text([5], [5], 1), _pairs_text([1, 2], [3], 2), _pairs_text([0, 0, 0], [0, 0], 6)],
    rand=_pairs_rand, n_rand=8,
    large=lambda: _pairs_text(sorted(rarr(BIG, -10**6, 10**6)), sorted(rarr(BIG, -10**6, 10**6)), 5000),
    viz='heap-pairs')


def _matrix(s):
    d = ints(s)
    n, k = d[0], d[1]
    return str(sorted(d[2:2 + n * n])[k - 1])


def _matrix_text(mat, k):
    return f'{len(mat)} {k}\n' + '\n'.join(fmt(r) for r in mat) + '\n'


def _matrix_gen(n, step):
    m = [[0] * n for _ in range(n)]
    for i in range(n):
        for j in range(n):
            base = max(m[i - 1][j] if i else -10**6, m[i][j - 1] if j else -10**6)
            m[i][j] = base + random.randint(0, step)
    return m


def _matrix_rand(n=None):
    n = n or random.randint(1, 30)
    return _matrix_text(_matrix_gen(n, random.choice([0, 2, 1000])), random.randint(1, n * n))


add('heap-c-matrix-kth', 'K-th smallest in a sorted matrix', T_HEAP, 'k-way-merge', 1400, ['heap', 'k-way-merge', 'matrix'],
    '<p>Every row and every column of an n × n matrix is sorted in non-decreasing order. Find the k-th smallest value '
    '(counting repeats). Each row is a sorted list, so a heap of row fronts finds it in O(n + k log n).</p>',
    '<p>The first line holds n and k. Then n lines of n integers.</p>'
    '<p>1 ≤ n ≤ 300; 1 ≤ k ≤ n²; |values| ≤ 10<sup>9</sup>.</p>',
    '<p>The k-th smallest value.</p>',
    _matrix,
    samples=[_matrix_text([[1, 5, 9], [10, 11, 13], [12, 13, 15]], 8)],
    edge=[_matrix_text([[7]], 1), _matrix_text([[1, 2], [1, 3]], 2), _matrix_text([[2, 2], [2, 2]], 4)],
    rand=_matrix_rand, n_rand=8,
    large=lambda: _matrix_text(_matrix_gen(70, 50), 2500))


def _range(s):
    ls = _read_lists(s)
    k = len(ls)
    items = sorted((x, i) for i, l in enumerate(ls) for x in l)
    cnt = [0] * k
    covered, j, best = 0, 0, None
    for x, i in items:                                   # x = right end of the window
        if cnt[i] == 0:
            covered += 1
        cnt[i] += 1
        while covered == k:
            lo, li = items[j]
            if best is None or x - lo < best[1] - best[0] or (x - lo == best[1] - best[0] and lo < best[0]):
                best = (lo, x)
            cnt[li] -= 1
            if cnt[li] == 0:
                covered -= 1
            j += 1
    return f'{best[0]} {best[1]}'


def _range_rand(total=None):
    total = total or random.randint(1, SIZE)
    k = random.randint(1, min(30, total))
    return _lists_text(_rand_lists(k, max(total, k), -random.choice([20, 10**6]), random.choice([20, 10**6]), False))


add('heap-c-smallest-range', 'Smallest range covering k lists', T_HEAP, 'k-way-merge', 1800, ['heap', 'k-way-merge', 'sliding-window'],
    '<p>You are given k sorted lists. Find the smallest range [lo, hi] that contains at least one value from each list. '
    'A range [a, b] is smaller than [c, d] when b − a &lt; d − c, or when the widths are equal and a &lt; c.</p>',
    '<p>The first line holds k. Each of the next k lines starts with the list’s length m ≥ 1, followed by its values in '
    'non-decreasing order.</p><p>1 ≤ k ≤ 3500; total values ≤ 2·10<sup>5</sup>; |values| ≤ 10<sup>9</sup>.</p>',
    '<p>Two integers lo and hi.</p>',
    _range,
    samples=[_lists_text([[4, 10, 15, 24, 26], [0, 9, 12, 20], [5, 18, 22, 30]]), _lists_text([[1, 2, 3], [1, 2, 3], [1, 2, 3]])],
    edge=[_lists_text([[5]]), _lists_text([[1], [100]]), _lists_text([[1, 10], [2, 11], [3, 12]]), _lists_text([[1, 5], [3, 7]])],
    rand=_range_rand, n_rand=8,
    large=lambda: _range_rand(BIG))


_LIM = 10**18


def _ugly(s):
    d = ints(s)
    n, k, ps = d[0], d[1], d[2:2 + d[1]]
    h, seen, x = [1], {1}, 1
    for _ in range(n):
        if not h:                                        # past the limit (only while generating tests)
            return str(_LIM)
        x = _hq.heappop(h)
        for p in ps:
            if x <= _LIM // p and x * p not in seen:
                seen.add(x * p)
                _hq.heappush(h, x * p)
    return str(x)


def _ugly_text(n, ps):
    return f'{n} {len(ps)}\n{fmt(ps)}\n'


_PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97]


def _ugly_rand(n=None):
    while True:
        ps = sorted(random.sample(_PRIMES, random.randint(1, 10)))
        t = _ugly_text(n or random.randint(1, 2000), ps)
        if int(_ugly(t)) < _LIM // 100:
            return t


add('heap-c-ugly', 'N-th number made of given primes', T_HEAP, 'k-way-merge', 1300, ['heap', 'math'],
    '<p>Given a set of primes, list in increasing order every positive integer whose prime factors all come from the '
    'set: 1 comes first (it has no prime factors). Print the n-th number of the list. With primes 2, 3, 5 the list '
    'starts 1, 2, 3, 4, 5, 6, 8, 9, 10, 12, …</p>',
    '<p>The first line holds n and k. The second line holds k distinct primes in increasing order.</p>'
    '<p>1 ≤ n ≤ 10<sup>4</sup>; 1 ≤ k ≤ 10; every prime &lt; 100. The answer is below 10<sup>16</sup>.</p>',
    '<p>The n-th number.</p>',
    _ugly,
    samples=[_ugly_text(10, [2, 3, 5]), _ugly_text(12, [2, 7, 13, 19])],
    edge=[_ugly_text(1, [2]), _ugly_text(50, [2]), _ugly_text(10000, [2, 3, 5]), _ugly_text(9, [97])],
    rand=_ugly_rand, n_rand=7,
    large=lambda: _ugly_text(10000, [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]))


# ═══════════════ running-median ═══════════════

def _median(s):
    d = ints(s)
    xs, out = [], []
    for x in d[1:1 + d[0]]:
        _bisect.insort(xs, x)
        m = len(xs)
        if m % 2:
            out.append(str(xs[m // 2]))
        else:
            t = xs[m // 2 - 1] + xs[m // 2]
            out.append(str(t // 2) + ('.5' if t % 2 else ''))
    return '\n'.join(out)


add('heap-c-median-stream', 'Median of a stream', T_HEAP, 'running-median', 1300, ['heap', 'two-heaps'],
    '<p>Numbers arrive one at a time. After each one, print the median of all numbers so far: the middle one when the '
    'count is odd, and the average of the two middle ones when it is even (print it exactly, like <code>7</code> or '
    '<code>7.5</code>).</p>',
    ARR_IN + '<p>1 ≤ n ≤ 2·10<sup>5</sup>; 0 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>.</p>',
    '<p>n lines, the median after each arrival.</p>',
    _median,
    samples=[a_text([5, 15, 1, 3, 8, 7, 9, 10])],
    edge=[a_text([4]), a_text([1, 2]), a_text([10**9, 10**9 - 1]), a_text([3, 3, 3, 3]), a_text(list(range(300, 0, -1)))],
    rand=lambda: a_text(rarr(random.randint(1, SIZE), 0, random.choice([10, 10**9]))), n_rand=7,
    large=lambda: a_text(rarr(BIG, 0, 10**9)),
    viz='heap-median')


def _wmedian(s):
    d = ints(s)
    n, k, a = d[0], d[1], d[2:2 + d[0]]
    win = sorted(a[:k])
    out = [win[(k - 1) // 2]]
    for i in range(k, n):
        win.pop(_bisect.bisect_left(win, a[i - k]))
        _bisect.insort(win, a[i])
        out.append(win[(k - 1) // 2])
    return fmt(out)


def _wmed_rand(n=None):
    n = n or random.randint(1, SIZE)
    return a_text(rarr(n, -random.choice([5, 10**9]), random.choice([5, 10**9])), str(random.randint(1, n)))


add('heap-c-window-median', 'Sliding window median', T_HEAP, 'running-median', 1900, ['heap', 'two-heaps', 'lazy-deletion'],
    '<p>A window of length k slides over the array. For each window print its <b>lower median</b>: the '
    '⌈k/2⌉-th smallest value of the window (for odd k, the middle value).</p>',
    '<p>The first line holds n and k. The second line holds n integers.</p>'
    '<p>1 ≤ k ≤ n ≤ 2·10<sup>5</sup>; |a<sub>i</sub>| ≤ 10<sup>9</sup>.</p>',
    '<p>n − k + 1 integers.</p>',
    _wmedian,
    samples=[a_text([1, 3, -1, -3, 5, 3, 6, 7], '3'), a_text([1, 2, 3, 4, 2, 3, 1, 4, 2], '4')],
    edge=[a_text([5], '1'), a_text([2, 1], '2'), a_text([7, 7, 7, 7], '2'), a_text(list(range(100, 0, -1)), '10')],
    rand=_wmed_rand, n_rand=7,
    large=lambda: a_text(rarr(BIG, -10**6, 10**6), '501'))


def _pct(s):
    d = ints(s)
    n, p, a = d[0], d[1], d[2:2 + d[0]]
    xs, out = [], []
    for i, x in enumerate(a, 1):
        _bisect.insort(xs, x)
        r = (p * i + 99) // 100
        out.append(xs[r - 1])
    return fmt(out)


def _pct_rand():
    n = random.randint(1, SIZE)
    return a_text(rarr(n, -random.choice([10, 10**9]), random.choice([10, 10**9])), str(random.choice([1, 50, 90, 99, 100, random.randint(1, 100)])))


add('heap-c-percentile', 'Live percentile', T_HEAP, 'running-median', 1500, ['heap', 'two-heaps'],
    '<p>A monitoring tool tracks response times. After the i-th value arrives, print the p-th percentile so far: the '
    'r-th smallest value seen, where r = ⌈p·i / 100⌉. (p = 50 gives the lower median; p = 100 the maximum.)</p>',
    '<p>The first line holds n and p. The second line holds the n values in arrival order.</p>'
    '<p>1 ≤ n ≤ 2·10<sup>5</sup>; 1 ≤ p ≤ 100; |a<sub>i</sub>| ≤ 10<sup>9</sup>.</p>',
    '<p>n integers, one per arrival.</p>',
    _pct,
    samples=[a_text([40, 10, 30, 20, 50, 70, 60, 90, 80, 100], '90'), a_text([5, 1, 4], '50')],
    edge=[a_text([3], '1'), a_text([3, 1, 2], '100'), a_text([2, 2, 1, 1], '75'), a_text(list(range(200, 0, -1)), '1')],
    rand=_pct_rand, n_rand=7,
    large=lambda: a_text(rarr(BIG, -10**6, 10**6), '95'))


# ═══════════════ scheduling ═══════════════

def _iv_text(ps):
    return f'{len(ps)}\n' + '\n'.join(f'{a} {b}' for a, b in ps) + '\n'


def _rooms(s):
    d = ints(s)
    iv = sorted((d[1 + 2 * i], d[2 + 2 * i]) for i in range(d[0]))
    h, best = [], 0
    for st, en in iv:
        while h and h[0] <= st:
            _hq.heappop(h)
        _hq.heappush(h, en)
        best = max(best, len(h))
    return str(best)


def _rooms_rand(n=None):
    n = n or random.randint(1, SIZE)
    hi = random.choice([30, 10**9])
    out = []
    for _ in range(n):
        a = random.randint(0, hi - 1)
        out.append((a, random.randint(a + 1, min(hi, a + random.choice([3, hi])))))
    return _iv_text(out)


add('heap-c-rooms', 'Fewest meeting rooms', T_HEAP, 'scheduling', 1100, ['heap', 'intervals', 'greedy'],
    '<p>Each meeting occupies a room from its start time up to (not including) its end time, so a meeting ending at 10 '
    'and one starting at 10 can share a room. What is the smallest number of rooms that fits all meetings?</p>',
    '<p>The first line holds n. Each of the next n lines holds a meeting’s start s and end e.</p>'
    '<p>1 ≤ n ≤ 2·10<sup>5</sup>; 0 ≤ s &lt; e ≤ 10<sup>9</sup>.</p>',
    '<p>The number of rooms.</p>',
    _rooms,
    samples=[_iv_text([(0, 30), (5, 10), (15, 20), (10, 25), (25, 35), (31, 40)]), _iv_text([(7, 10), (2, 4)])],
    edge=[_iv_text([(0, 1)]), _iv_text([(1, 2), (2, 3), (3, 4)]), _iv_text([(0, 10**9)] * 5)],
    rand=_rooms_rand, n_rand=8,
    large=lambda: _rooms_rand(BIG),
    viz='heap-rooms')


def _cpu(s):
    d = ints(s)
    n = d[0]
    tasks = sorted((d[1 + 2 * i], d[2 + 2 * i], i) for i in range(n))
    h, out, t, j = [], [], 0, 0
    while len(out) < n:
        if not h and t < tasks[j][0]:
            t = tasks[j][0]
        while j < n and tasks[j][0] <= t:
            _hq.heappush(h, (tasks[j][1], tasks[j][2]))
            j += 1
        dur, i = _hq.heappop(h)
        out.append(i)
        t += dur
    return fmt(out)


def _cpu_rand(n=None):
    n = n or random.randint(1, SIZE)
    hi = random.choice([10, 10**9])
    return _iv_text([(random.randint(1, hi), random.randint(1, random.choice([5, hi]))) for _ in range(n)])


add('heap-c-cpu', 'Shortest job first', T_HEAP, 'scheduling', 1500, ['heap', 'simulation'],
    '<p>A single CPU receives n tasks; task i becomes available at time s<sub>i</sub> and takes d<sub>i</sub> time '
    'units. Whenever the CPU is idle it starts the available task with the <b>shortest</b> duration (ties: the '
    'smallest index) and runs it to the end. If no task is available it waits for the next one. Print the order in '
    'which the tasks run.</p>',
    '<p>The first line holds n. Line i + 1 holds s<sub>i</sub> and d<sub>i</sub> for task i (0-based).</p>'
    '<p>1 ≤ n ≤ 2·10<sup>5</sup>; 1 ≤ s<sub>i</sub>, d<sub>i</sub> ≤ 10<sup>9</sup>.</p>',
    '<p>The n task indices in running order.</p>',
    _cpu,
    samples=[_iv_text([(1, 2), (2, 4), (3, 2), (4, 1)]), _iv_text([(7, 10), (7, 12), (7, 5), (7, 4), (7, 2)])],
    edge=[_iv_text([(5, 5)]), _iv_text([(1, 1), (10, 1), (100, 1)]), _iv_text([(1, 3), (1, 3), (1, 3)])],
    rand=_cpu_rand, n_rand=8,
    large=lambda: _cpu_rand(BIG),
    viz='heap-sjf')


def _ropes(s):
    d = ints(s)
    h = d[1:1 + d[0]]
    _hq.heapify(h)
    cost = 0
    while len(h) > 1:
        x = _hq.heappop(h) + _hq.heappop(h)
        cost += x
        _hq.heappush(h, x)
    return str(cost)


add('heap-c-ropes', 'Join ropes at the lowest cost', T_HEAP, 'scheduling', 900, ['heap', 'greedy'],
    '<p>Joining two ropes of lengths x and y into one rope of length x + y costs x + y. Join all n ropes into one at '
    'the smallest total cost.</p>',
    ARR_IN + '<p>1 ≤ n ≤ 2·10<sup>5</sup>; 1 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>.</p>',
    '<p>The smallest total cost (0 when there is only one rope).</p>',
    _ropes,
    samples=[a_text([4, 3, 2, 6]), a_text([1, 2, 3, 4, 5])],
    edge=[a_text([7]), a_text([5, 5]), a_text([10**9] * 100)],
    rand=lambda: a_text(rarr(random.randint(1, SIZE), 1, random.choice([10, 10**9]))), n_rand=8,
    large=lambda: a_text(rarr(BIG, 1, 10**9)),
    viz='heap-ropes')


def _servers(s):
    d = ints(s)
    n, m = d[0], d[1]
    w, task = d[2:2 + n], d[2 + n:2 + n + m]
    free = [(w[i], i) for i in range(n)]
    _hq.heapify(free)
    busy, out = [], []
    for j, dur in enumerate(task):
        t = j
        while busy and busy[0][0] <= t:
            _, wi, i = _hq.heappop(busy)
            _hq.heappush(free, (wi, i))
        if not free:
            t = busy[0][0]
            while busy and busy[0][0] == t:
                _, wi, i = _hq.heappop(busy)
                _hq.heappush(free, (wi, i))
        wi, i = _hq.heappop(free)
        out.append(i)
        _hq.heappush(busy, (t + dur, wi, i))
    return fmt(out)


def _srv_text(w, t):
    return f'{len(w)} {len(t)}\n{fmt(w)}\n{fmt(t)}\n'


def _srv_rand(n=None, m=None):
    n = n or random.randint(1, 50)
    m = m or random.randint(1, SIZE)
    return _srv_text(rarr(n, 1, random.choice([3, 10**6])), rarr(m, 1, random.choice([3, 100, 10**6])))


add('heap-c-servers', 'Assign tasks to servers', T_HEAP, 'scheduling', 1700, ['heap', 'simulation'],
    '<p>Server i has weight w<sub>i</sub>. Task j (0-based) arrives at time j and takes t<sub>j</sub> time units. Tasks '
    'are handled in order: a task goes to the free server with the smallest weight (ties: the smallest index). If no '
    'server is free, the task waits until the earliest time a server becomes free and then picks among the servers '
    'free at that moment by the same rule; later tasks wait behind it. A server that finishes at time x is free for '
    'any task assigned at time x. Print the server each task goes to.</p>',
    '<p>The first line holds n and m. The second line holds the n weights, the third the m durations.</p>'
    '<p>1 ≤ n, m ≤ 2·10<sup>5</sup>; 1 ≤ w<sub>i</sub>, t<sub>j</sub> ≤ 2·10<sup>5</sup>.</p>',
    '<p>m integers: the server of each task.</p>',
    _servers,
    samples=[_srv_text([3, 3, 2], [1, 2, 3, 2, 1, 2]), _srv_text([5, 1, 4, 3, 2], [2, 1, 2, 4, 5, 2, 1])],
    edge=[_srv_text([1], [5, 5, 5]), _srv_text([2, 1], [1]), _srv_text([1, 1, 1], [10, 10, 10, 1, 1, 1])],
    rand=_srv_rand, n_rand=8,
    large=lambda: _srv_rand(300, BIG))


def _ipo(s):
    d = ints(s)
    n, k, w = d[0], d[1], d[2]
    pro, cap = d[3:3 + n], d[3 + n:3 + 2 * n]
    proj = sorted(zip(cap, pro))
    h, j = [], 0
    for _ in range(k):
        while j < n and proj[j][0] <= w:
            _hq.heappush(h, -proj[j][1])
            j += 1
        if not h:
            break
        w += -_hq.heappop(h)
    return str(w)


def _ipo_text(k, w, pro, cap):
    return f'{len(pro)} {k} {w}\n{fmt(pro)}\n{fmt(cap)}\n'


def _ipo_rand(n=None):
    n = n or random.randint(1, SIZE)
    return _ipo_text(random.randint(1, n), random.randint(0, 50), rarr(n, 0, random.choice([20, 10**4])),
                     rarr(n, 0, random.choice([100, 10**9])))


add('heap-c-ipo', 'Pick projects to grow capital', T_HEAP, 'scheduling', 1600, ['heap', 'greedy', 'two-heaps'],
    '<p>You start with capital w and may finish at most k projects, one after another. Project i needs capital at '
    'least c<sub>i</sub> to start (the capital is not spent) and adds its profit p<sub>i</sub> to your capital when '
    'done. Each project can be done once. What is the largest capital you can end with?</p>',
    '<p>The first line holds n, k and w. The second line holds the n profits, the third the n capital needs.</p>'
    '<p>1 ≤ k ≤ n ≤ 10<sup>5</sup>; 0 ≤ w ≤ 10<sup>9</sup>; 0 ≤ p<sub>i</sub> ≤ 10<sup>4</sup>; 0 ≤ c<sub>i</sub> ≤ '
    '10<sup>9</sup>.</p>',
    '<p>The final capital.</p>',
    _ipo,
    samples=[_ipo_text(2, 0, [1, 2, 3], [0, 1, 1]), _ipo_text(3, 0, [1, 2, 3], [0, 1, 2])],
    edge=[_ipo_text(1, 0, [5], [1]), _ipo_text(2, 10**9, [10**4, 10**4], [10**9, 0]), _ipo_text(3, 1, [0, 0, 0], [0, 0, 0])],
    rand=_ipo_rand, n_rand=8,
    large=lambda: _ipo_rand(BIG))


def _courses(s):
    d = ints(s)
    cs = sorted(((d[1 + 2 * i], d[2 + 2 * i]) for i in range(d[0])), key=lambda c: c[1])
    h, t = [], 0
    for dur, last in cs:
        _hq.heappush(h, -dur)
        t += dur
        if t > last:
            t += _hq.heappop(h)
    return str(len(h))


def _courses_rand(n=None):
    n = n or random.randint(1, SIZE)
    hi = random.choice([10, 1000, 10**9])
    out = []
    for _ in range(n):
        dur = random.randint(1, hi)
        out.append((dur, random.randint(1, max(1, hi * random.randint(1, 5)))))
    return _iv_text(out)


add('heap-c-courses', 'Most courses before their deadlines', T_HEAP, 'scheduling', 1900, ['heap', 'greedy'],
    '<p>Course i takes d<sub>i</sub> days of continuous study and must be finished by day l<sub>i</sub>. You start on '
    'day 1 and take courses one after another (a course started on day t ends on day t + d<sub>i</sub> − 1). What is '
    'the largest number of courses you can finish on time?</p>',
    '<p>The first line holds n. Each of the next n lines holds d<sub>i</sub> and l<sub>i</sub>.</p>'
    '<p>1 ≤ n ≤ 10<sup>5</sup>; 1 ≤ d<sub>i</sub>, l<sub>i</sub> ≤ 10<sup>9</sup>.</p>',
    '<p>The largest number of courses.</p>',
    _courses,
    samples=[_iv_text([(100, 200), (200, 1300), (1000, 1250), (2000, 3200)]), _iv_text([(3, 2), (4, 3)])],
    edge=[_iv_text([(1, 1)]), _iv_text([(2, 1)]), _iv_text([(5, 5), (4, 6), (2, 6)]), _iv_text([(10**9, 10**9)] * 3)],
    rand=_courses_rand, n_rand=8,
    large=lambda: _courses_rand(BIG))


def _refuel(s):
    d = ints(s)
    target, fuel, n = d[0], d[1], d[2]
    st = [(d[3 + 2 * i], d[4 + 2 * i]) for i in range(n)] + [(target, 0)]
    h, stops = [], 0
    for pos, f in st:
        while fuel < pos and h:
            fuel += -_hq.heappop(h)
            stops += 1
        if fuel < pos:
            return '-1'
        _hq.heappush(h, -f)
    return str(stops)


def _fuel_text(target, start, st):
    return f'{target} {start} {len(st)}\n' + ''.join(f'{p} {f}\n' for p, f in st)


def _fuel_rand(n=None):
    n = n if n is not None else random.randint(0, SIZE)
    target = random.randint(n + 1, random.choice([n + 50, 10**9]))
    pos = sorted(random.sample(range(1, target), min(n, target - 1)))
    avg = max(1, target // (len(pos) + 1))
    st = [(p, random.randint(1, avg * random.choice([1, 2, 3]))) for p in pos]
    return _fuel_text(target, random.randint(1, avg * 3), st)


add('heap-c-refuel', 'Fewest refuelling stops', T_HEAP, 'scheduling', 1800, ['heap', 'greedy'],
    '<p>A car drives from position 0 to position <i>target</i> and uses one litre per unit of distance. It starts with '
    '<i>start</i> litres and an unlimited tank. Station i at position p<sub>i</sub> holds f<sub>i</sub> litres; when '
    'the car stops there it takes all of it. What is the fewest number of stops needed to reach the target? Arriving '
    'with 0 litres left counts as arriving. Print −1 if the target cannot be reached.</p>',
    '<p>The first line holds target, start and n. Each of the next n lines holds p<sub>i</sub> and f<sub>i</sub>, with '
    'positions strictly increasing.</p>'
    '<p>1 ≤ start, target ≤ 10<sup>9</sup>; 0 ≤ n ≤ 2·10<sup>5</sup>; 0 &lt; p<sub>i</sub> &lt; target; 1 ≤ '
    'f<sub>i</sub> ≤ 10<sup>9</sup>.</p>',
    '<p>The fewest stops, or −1.</p>',
    _refuel,
    samples=[_fuel_text(100, 10, [(10, 60), (20, 30), (30, 30), (60, 40)]), _fuel_text(100, 1, [(10, 100)])],
    edge=[_fuel_text(1, 1, []), _fuel_text(100, 50, [(50, 50)]), _fuel_text(10, 5, []), _fuel_text(10, 5, [(5, 4), (6, 1)])],
    rand=_fuel_rand, n_rand=8,
    large=lambda: _fuel_rand(BIG))
