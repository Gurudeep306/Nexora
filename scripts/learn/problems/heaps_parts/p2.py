# Heaps judged problems, part 2: priority queues in practice, top-k.

import heapq as _hq
from collections import Counter as _Counter


def _lines_text(lines):
    return f'{len(lines)}\n' + '\n'.join(lines) + '\n'


# ═══════════════ priority-queues ═══════════════

def _tasks(s):
    lines = s.split('\n')
    q = int(lines[0])
    h, out = [], []
    for line in lines[1:1 + q]:
        p = line.split()
        if p[0] == 'add':
            _hq.heappush(h, (-int(p[2]), p[1]))
        else:
            out.append(_hq.heappop(h)[1] if h else 'EMPTY')
    return '\n'.join(out)


def _name():
    return ''.join(random.choice('abcdefghij') for _ in range(random.randint(1, 6)))


def _tasks_rand(q=None):
    q = q or random.randint(1, SIZE)
    ops = []
    for _ in range(q):
        if random.random() < 0.55:
            ops.append(f'add {_name()} {random.randint(1, random.choice([5, 1000, 10**9]))}')
        else:
            ops.append('next')
    return _lines_text(ops)


add('heap-c-tasks', 'Most urgent task first', T_HEAP, 'priority-queues', 1100, ['heap', 'priority-queue'],
    '<p>A to-do list takes two operations:</p><ul><li><code>add name p</code>: a task called <i>name</i> with '
    'priority p arrives.</li><li><code>next</code>: remove and print the task with the <b>highest</b> priority. Among '
    'equal priorities, take the name that comes first alphabetically (equal names are interchangeable). If there is '
    'no task, print <code>EMPTY</code>.</li></ul>',
    '<p>The first line holds q, then one operation per line. Names are 1 to 10 lowercase letters.</p>'
    '<p>1 ≤ q ≤ 2·10<sup>5</sup>; 1 ≤ p ≤ 10<sup>9</sup>.</p>',
    '<p>One line for every <code>next</code>.</p>',
    _tasks,
    samples=[_lines_text(['add mail 2', 'add bug 5', 'add call 5', 'next', 'next', 'add tea 1', 'next', 'next', 'next', 'next'])],
    edge=[_lines_text(['next']), _lines_text(['add b 1', 'add a 1', 'add ab 1', 'next', 'next', 'next']),
          _lines_text(['add x 7', 'add x 7', 'next', 'next', 'next'])],
    rand=_tasks_rand, n_rand=8,
    large=lambda: _tasks_rand(BIG))


def _stones(s):
    d = ints(s)
    h = [-x for x in d[1:1 + d[0]]]
    _hq.heapify(h)
    while len(h) > 1:
        y = -_hq.heappop(h)
        x = -_hq.heappop(h)
        if y != x:
            _hq.heappush(h, -(y - x))
    return str(-h[0] if h else 0)


add('heap-c-last-stone', 'Last stone standing', T_HEAP, 'priority-queues', 900, ['heap', 'simulation'],
    '<p>You have n stones with given weights. Each turn, take the two <b>heaviest</b> stones, of weights y ≥ x. If '
    'x = y both are destroyed; otherwise x is destroyed and the other becomes a stone of weight y − x. Repeat until '
    'at most one stone is left. Print its weight, or 0 if none is left.</p>',
    ARR_IN + '<p>1 ≤ n ≤ 2·10<sup>5</sup>; 1 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>.</p>',
    '<p>The weight of the last stone, or 0.</p>',
    _stones,
    samples=[a_text([2, 7, 4, 1, 8, 1]), a_text([3, 3])],
    edge=[a_text([5]), a_text([1, 1, 1]), a_text([10**9, 1]), a_text([4, 4, 4, 4])],
    rand=lambda: a_text(rarr(random.randint(1, SIZE), 1, random.choice([10, 10**9]))), n_rand=8,
    large=lambda: a_text(rarr(BIG, 1, 10**9)))


def _wmax(s):
    d = ints(s)
    n, k, a = d[0], d[1], d[2:2 + d[0]]
    h, out = [], []
    for i, x in enumerate(a):
        _hq.heappush(h, (-x, i))
        if i >= k - 1:
            while h[0][1] <= i - k:
                _hq.heappop(h)
            out.append(-h[0][0])
    return fmt(out)


def _wmax_rand():
    n = random.randint(1, SIZE)
    return a_text(rarr(n, -1000, 1000), str(random.randint(1, n)))


add('heap-c-window-max', 'Sliding window maximum', T_HEAP, 'priority-queues', 1300, ['heap', 'sliding-window'],
    '<p>A window of length k slides over the array one step at a time. Print the maximum of every window, from left '
    'to right.</p>',
    '<p>The first line holds n and k. The second line holds n integers.</p>'
    '<p>1 ≤ k ≤ n ≤ 2·10<sup>5</sup>; |a<sub>i</sub>| ≤ 10<sup>9</sup>.</p>',
    '<p>n − k + 1 integers: the maximum of each window.</p>',
    _wmax,
    samples=[a_text([9, 3, 1, 2, 6, 4, 2, 1], '3'), a_text([1, 3, -1, -3, 5, 3, 6, 7], '3')],
    edge=[a_text([5], '1'), a_text([1, 2, 3, 4], '4'), a_text([4, 3, 2, 1], '1'), a_text(list(range(500, 0, -1)), '7')],
    rand=_wmax_rand, n_rand=8,
    large=lambda: a_text(list(range(BIG, 0, -1)), '50'),
    viz='heap-window-max')


def _lazy(s):
    lines = s.split('\n')
    q = int(lines[0])
    h, dead, out = [], _Counter(), []
    for line in lines[1:1 + q]:
        p = line.split()
        if p[0] == 'add':
            _hq.heappush(h, int(p[1]))
        elif p[0] == 'del':
            dead[int(p[1])] += 1
        else:
            while h and dead[h[0]]:
                dead[h[0]] -= 1
                _hq.heappop(h)
            out.append(str(h[0]) if h else 'EMPTY')
    return '\n'.join(out)


def _lazy_rand(q=None):
    q = q or random.randint(1, SIZE)
    hi = random.choice([10, 1000, 10**9])
    live, ops = [], []
    for _ in range(q):
        r = random.random()
        if r < 0.45 or not live:
            x = random.randint(-hi, hi)
            live.append(x)
            ops.append(f'add {x}')
        elif r < 0.7:
            x = live.pop(random.randrange(len(live)))
            ops.append(f'del {x}')
        else:
            ops.append('min')
    return _lines_text(ops)


add('heap-c-lazy-delete', 'A heap that can forget', T_HEAP, 'priority-queues', 1500, ['heap', 'lazy-deletion'],
    '<p>Keep a multiset of numbers under three operations:</p><ul><li><code>add x</code>: insert x.</li>'
    '<li><code>del x</code>: remove one copy of x (it is guaranteed to be present).</li><li><code>min</code>: print '
    'the smallest number, or <code>EMPTY</code>.</li></ul><p>A heap cannot remove from the middle, so remember what '
    'was deleted and discard it when it reaches the top.</p>',
    '<p>The first line holds q, then one operation per line.</p><p>1 ≤ q ≤ 2·10<sup>5</sup>; |x| ≤ 10<sup>9</sup>.</p>',
    '<p>One line for every <code>min</code>.</p>',
    _lazy,
    samples=[_lines_text(['add 5', 'add 1', 'add 3', 'min', 'del 1', 'min', 'del 5', 'min', 'del 3', 'min'])],
    edge=[_lines_text(['min']), _lines_text(['add 2', 'add 2', 'del 2', 'min', 'del 2', 'min'])],
    rand=_lazy_rand, n_rand=8,
    large=lambda: _lazy_rand(BIG))


def _upd(s):
    lines = s.split('\n')
    n, q = map(int, lines[0].split())
    key = list(map(int, lines[1].split()))
    h = [(k, i) for i, k in enumerate(key)]
    _hq.heapify(h)
    out = []
    for line in lines[2:2 + q]:
        p = line.split()
        if p[0] == 'set':
            i, v = int(p[1]), int(p[2])
            key[i] = v
            _hq.heappush(h, (v, i))
        else:
            while h[0][0] != key[h[0][1]]:
                _hq.heappop(h)
            out.append(f'{h[0][1]} {h[0][0]}')
    return '\n'.join(out)


def _upd_text(keys, ops):
    return f'{len(keys)} {len(ops)}\n{fmt(keys)}\n' + '\n'.join(ops) + '\n'


def _upd_rand(n=None, q=None):
    n = n or random.randint(1, 300)
    q = q or random.randint(1, SIZE)
    hi = random.choice([5, 1000, 10**9])
    ops = [f'set {random.randrange(n)} {random.randint(-hi, hi)}' if random.random() < 0.6 else 'min' for _ in range(q)]
    return _upd_text(rarr(n, -hi, hi), ops)


add('heap-c-update-key', 'Change a key, find the minimum', T_HEAP, 'priority-queues', 1500, ['heap', 'decrease-key'],
    '<p>Items 0 … n − 1 each have a key. Process the operations:</p><ul><li><code>set i v</code>: item i’s key '
    'becomes v (it may go up or down).</li><li><code>min</code>: print the item with the smallest key and that key. '
    'Among equal keys, print the smallest item number.</li></ul>',
    '<p>The first line holds n and q. The second line holds the n starting keys. Then q operations, one per line.</p>'
    '<p>1 ≤ n, q ≤ 2·10<sup>5</sup>; |keys| ≤ 10<sup>9</sup>.</p>',
    '<p>For every <code>min</code>, one line: the item and its key.</p>',
    _upd,
    samples=[_upd_text([5, 3, 8], ['min', 'set 1 9', 'min', 'set 2 1', 'min', 'set 0 1', 'min'])],
    edge=[_upd_text([7], ['min', 'set 0 -7', 'min']), _upd_text([2, 2, 2], ['min', 'set 0 3', 'min', 'set 1 3', 'min'])],
    rand=_upd_rand, n_rand=8,
    large=lambda: _upd_rand(2000, BIG),
    viz='heap-update-key')


def _dij(s):
    d = ints(s)
    n, m = d[0], d[1]
    adj = [[] for _ in range(n + 1)]
    for j in range(m):
        u, v, w = d[2 + 3 * j:5 + 3 * j]
        adj[u].append((v, w))
        adj[v].append((u, w))
    dist = [-1] * (n + 1)
    h = [(0, 1)]
    best = {1: 0}
    while h:
        du, u = _hq.heappop(h)
        if dist[u] != -1:
            continue
        dist[u] = du
        for v, w in adj[u]:
            nd = du + w
            if dist[v] == -1 and nd < best.get(v, nd + 1):
                best[v] = nd
                _hq.heappush(h, (nd, v))
    return fmt(dist[1:])


def _graph_text(n, edges):
    return f'{n} {len(edges)}\n' + '\n'.join(f'{u} {v} {w}' for u, v, w in edges) + '\n'


def _dij_rand(n=None, m=None):
    n = n or random.randint(1, 200)
    m = m if m is not None else random.randint(0, min(3 * n, SIZE))
    hi = random.choice([10, 10**9])
    return _graph_text(n, [(random.randint(1, n), random.randint(1, n), random.randint(0, hi)) for _ in range(m)])


add('heap-c-dijkstra', 'Shortest paths with a heap', T_HEAP, 'priority-queues', 1500, ['heap', 'graphs', 'dijkstra'],
    '<p>A road map has n towns and m two-way roads, each with a non-negative length. Find the shortest distance from '
    'town 1 to every town. Use Dijkstra’s algorithm: a min-heap of (distance, town) always hands out the closest town '
    'not yet settled; outdated entries are skipped when they come out.</p>',
    '<p>The first line holds n and m. Each of the next m lines holds u, v and w: a road between towns u and v of '
    'length w (roads may repeat or join a town to itself).</p>'
    '<p>1 ≤ n ≤ 10<sup>5</sup>; 0 ≤ m ≤ 2·10<sup>5</sup>; 0 ≤ w ≤ 10<sup>9</sup>.</p>',
    '<p>n integers: the distance from town 1 to towns 1 … n, or −1 if a town cannot be reached.</p>',
    _dij,
    samples=[_graph_text(5, [(1, 2, 4), (1, 3, 1), (3, 2, 2), (2, 4, 5), (3, 4, 8)])],
    edge=[_graph_text(1, []), _graph_text(3, [(2, 3, 1)]), _graph_text(2, [(1, 2, 0), (1, 2, 5), (2, 2, 1)]),
          _graph_text(4, [(1, 2, 10**9), (2, 3, 10**9), (3, 4, 10**9)])],
    rand=_dij_rand, n_rand=7,
    large=lambda: _dij_rand(3000, 8000))


# ═══════════════ top-k ═══════════════

def _kth(s):
    d = ints(s)
    return str(_hq.nlargest(d[1], d[2:2 + d[0]])[-1])


def _k_rand(lo=-10**9, hi=10**9):
    n = random.randint(1, SIZE)
    return a_text(rarr(n, lo, hi), str(random.randint(1, n)))


add('heap-c-kth-largest', 'K-th largest value', T_HEAP, 'top-k', 1000, ['heap', 'top-k'],
    '<p>Find the k-th largest value of the array (counting repeated values separately: in 5 5 3 the 2nd largest is '
    '5). Aim for O(n log k) with a min-heap of size k.</p>',
    '<p>The first line holds n and k. The second line holds n integers.</p>'
    '<p>1 ≤ k ≤ n ≤ 2·10<sup>5</sup>; |a<sub>i</sub>| ≤ 10<sup>9</sup>.</p>',
    '<p>The k-th largest value.</p>',
    _kth,
    samples=[a_text([3, 1, 5, 12, 2, 11, 9, 7], '3'), a_text([5, 5, 3], '2')],
    edge=[a_text([4], '1'), a_text([1, 2, 3], '3'), a_text([-5, -5, -5], '2')],
    rand=_k_rand, n_rand=8,
    large=lambda: a_text(rarr(BIG, -10**6, 10**6), str(BIG // 3)),
    viz='heap-topk')


def _stream(s):
    d = ints(s)
    n, k, a = d[0], d[1], d[2:2 + d[0]]
    h, out = [], []
    for x in a:
        if len(h) < k:
            _hq.heappush(h, x)
        elif x > h[0]:
            _hq.heapreplace(h, x)
        out.append(h[0] if len(h) == k else -1)
    return fmt(out)


add('heap-c-stream-kth', 'K-th largest in a stream', T_HEAP, 'top-k', 1100, ['heap', 'top-k', 'stream'],
    '<p>Values arrive one at a time. After each arrival, print the k-th largest value seen so far, or −1 while fewer '
    'than k values have arrived.</p>',
    '<p>The first line holds n and k. The second line holds the n values in arrival order.</p>'
    '<p>1 ≤ k ≤ n ≤ 2·10<sup>5</sup>; 0 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>.</p>',
    '<p>n integers, one per arrival.</p>',
    _stream,
    samples=[a_text([4, 5, 8, 2, 3, 5, 10, 9, 4], '3')],
    edge=[a_text([7], '1'), a_text([1, 1, 1], '3'), a_text([3, 2, 1], '1')],
    rand=lambda: _k_rand(0, random.choice([20, 10**9])), n_rand=8,
    large=lambda: a_text(rarr(BIG, 0, 10**6), '100'))


def _freq(s):
    d = ints(s)
    k = d[1]
    c = _Counter(d[2:2 + d[0]])
    best = sorted(c.items(), key=lambda t: (-t[1], t[0]))[:k]
    return '\n'.join(f'{v} {n}' for v, n in best)


def _freq_rand():
    n = random.randint(1, SIZE)
    a = rarr(n, -random.randint(1, 60), random.randint(1, 60))
    return a_text(a, str(random.randint(1, len(set(a)))))


add('heap-c-top-freq', 'Top k most frequent', T_HEAP, 'top-k', 1200, ['heap', 'top-k', 'hashing'],
    '<p>Print the k values that occur most often, from the most frequent down. Among values with the same count, the '
    'smaller value comes first (and is preferred when only some of them fit in the k).</p>',
    '<p>The first line holds n and k. The second line holds n integers.</p>'
    '<p>1 ≤ n ≤ 2·10<sup>5</sup>; 1 ≤ k ≤ the number of different values; |a<sub>i</sub>| ≤ 10<sup>9</sup>.</p>',
    '<p>k lines, each a value and its count.</p>',
    _freq,
    samples=[a_text([1, 1, 1, 2, 2, 3, 4, 4, 4, 4, 5, 5], '2')],
    edge=[a_text([9], '1'), a_text([3, 1, 2], '2'), a_text([5, 5, 7, 7, 6, 6], '3')],
    rand=_freq_rand, n_rand=8,
    large=lambda: (lambda a: a_text(a, '20'))(rarr(BIG, -3000, 3000)),
    viz='heap-topk-freq')


def _closest(s):
    d = ints(s)
    n, k = d[0], d[1]
    pts = [(d[2 + 2 * i], d[3 + 2 * i]) for i in range(n)]
    pts.sort(key=lambda p: (p[0] * p[0] + p[1] * p[1], p[0], p[1]))
    return '\n'.join(f'{x} {y}' for x, y in pts[:k])


def _pts_text(pts, k):
    return f'{len(pts)} {k}\n' + '\n'.join(f'{x} {y}' for x, y in pts) + '\n'


def _closest_rand(n=None):
    n = n or random.randint(1, SIZE)
    hi = random.choice([5, 1000, 10**6])
    return _pts_text([(random.randint(-hi, hi), random.randint(-hi, hi)) for _ in range(n)], random.randint(1, min(n, 50)))


add('heap-c-k-closest', 'K closest points to the origin', T_HEAP, 'top-k', 1200, ['heap', 'top-k', 'geometry'],
    '<p>Given n points on a grid, print the k points closest to the origin (0, 0), from the closest. Compare by '
    'squared distance x² + y²; break ties by smaller x, then smaller y. Points may repeat.</p>',
    '<p>The first line holds n and k. Each of the next n lines holds a point x y.</p>'
    '<p>1 ≤ k ≤ n ≤ 2·10<sup>5</sup>; k ≤ 10<sup>4</sup>; |x|, |y| ≤ 10<sup>6</sup>.</p>',
    '<p>k lines, each a point x y.</p>',
    _closest,
    samples=[_pts_text([(1, 3), (-2, 2), (5, -1), (0, 1), (2, -2)], 3)],
    edge=[_pts_text([(0, 0)], 1), _pts_text([(1, 0), (0, 1), (-1, 0), (0, -1)], 2), _pts_text([(3, 4), (3, 4), (5, 0)], 2)],
    rand=_closest_rand, n_rand=8,
    large=lambda: _closest_rand(BIG))


def _negate(s):
    d = ints(s)
    n, k, a = d[0], d[1], d[2:2 + d[0]]
    _hq.heapify(a)
    for _ in range(k):
        _hq.heapreplace(a, -a[0])
    return str(sum(a))


def _negate_rand():
    n = random.randint(1, SIZE)
    return a_text(rarr(n, -random.choice([5, 10**9]), random.choice([5, 10**9])), str(random.randint(1, 2 * n)))


add('heap-c-negate-k', 'Largest sum after k negations', T_HEAP, 'top-k', 1100, ['heap', 'greedy'],
    '<p>Exactly k times, pick an index and replace a<sub>i</sub> with −a<sub>i</sub> (the same index may be picked '
    'again). What is the largest possible sum of the array afterwards?</p>',
    '<p>The first line holds n and k. The second line holds n integers.</p>'
    '<p>1 ≤ n, k ≤ 2·10<sup>5</sup>; |a<sub>i</sub>| ≤ 10<sup>9</sup>.</p>',
    '<p>The largest sum.</p>',
    _negate,
    samples=[a_text([4, 2, 3], '1'), a_text([3, -1, 0, 2], '3'), a_text([2, -3, -1, 5, -4], '2')],
    edge=[a_text([5], '2'), a_text([-5], '3'), a_text([0, 0], '5'), a_text([-10**9] * 50, '50')],
    rand=_negate_rand, n_rand=8,
    large=lambda: a_text(rarr(BIG, -10**9, 10**9), str(BIG)))


def _team(s):
    d = ints(s)
    n, k = d[0], d[1]
    sp, ef = d[2:2 + n], d[2 + n:2 + 2 * n]
    best, total, h = 0, 0, []
    for e, v in sorted(zip(ef, sp), reverse=True):
        _hq.heappush(h, v)
        total += v
        if len(h) > k:
            total -= _hq.heappop(h)
        best = max(best, total * e)
    return str(best)


def _team_text(k, sp, ef):
    return f'{len(sp)} {k}\n{fmt(sp)}\n{fmt(ef)}\n'


def _team_rand(n=None):
    n = n or random.randint(1, SIZE)
    return _team_text(random.randint(1, n), rarr(n, 1, random.choice([10, 10**5])), rarr(n, 1, random.choice([10, 10**8])))


add('heap-c-team', 'Best team performance', T_HEAP, 'top-k', 1900, ['heap', 'greedy', 'sorting'],
    '<p>Engineer i has a speed s<sub>i</sub> and an efficiency e<sub>i</sub>. A team of at most k engineers (at least '
    'one) has performance (sum of their speeds) × (smallest efficiency among them). Find the largest performance.</p>',
    '<p>The first line holds n and k. The second line holds the n speeds, the third the n efficiencies.</p>'
    '<p>1 ≤ k ≤ n ≤ 10<sup>5</sup>; 1 ≤ s<sub>i</sub> ≤ 10<sup>5</sup>; 1 ≤ e<sub>i</sub> ≤ 10<sup>8</sup>. '
    'The answer fits in a signed 64-bit integer.</p>',
    '<p>The largest performance.</p>',
    _team,
    samples=[_team_text(2, [2, 10, 3, 1, 5, 8], [5, 4, 3, 9, 7, 2]), _team_text(3, [2, 10, 3, 1, 5, 8], [5, 4, 3, 9, 7, 2])],
    edge=[_team_text(1, [7], [3]), _team_text(2, [1, 1], [10**8, 10**8]),
          _team_text(3, [10**5] * 3, [10**8] * 3)],
    rand=_team_rand, n_rand=8,
    large=lambda: _team_rand(BIG))
