# Heaps judged problems, part 1: the shape and rule, sifting, build-heap, heapsort.

import heapq as _hq


def _heap_arr(n, lo=-10**9, hi=10**9):
    a = rarr(n, lo, hi)
    heapify(a)
    return a


# ═══════════════ heap-rule ═══════════════

def _check(s):
    d = ints(s)
    n, a = d[0], d[1:1 + d[0]]
    for i in range(1, n):
        if a[i] < a[(i - 1) // 2]:
            return f'NO {i}'
    return 'YES'


def _check_rand():
    n = random.randint(1, 60)
    a = _heap_arr(n, -50, 50)
    if n > 1 and random.random() < 0.6:
        i = random.randint(1, n - 1)
        a[i] = a[(i - 1) // 2] - random.randint(1, 5)
    return a_text(a)


add('heap-c-check', 'Is it a min-heap?', T_HEAP, 'heap-rule', 800, ['heap'],
    '<p>An array is a <b>min-heap</b> when every entry is at least its parent: a[i] ≥ a[⌊(i − 1) / 2⌋] for every '
    'i ≥ 1. Decide whether the given array is a min-heap. If it is not, report the <b>first</b> index i whose value is '
    'smaller than its parent’s.</p>',
    ARR_IN + lim(),
    '<p><code>YES</code>, or <code>NO i</code> with the smallest index i that breaks the rule.</p>',
    _check,
    samples=[a_text([1, 3, 2, 7, 4, 5, 9, 8, 6]), a_text([1, 2, 3, 4, 5]), a_text([2, 2, 2])],
    edge=[a_text([5]), a_text([2, 1]), a_text([1, 1]), a_text(list(range(1, 1001))),
          a_text(list(range(1000, 0, -1))), a_text([0] * 500 + [-1])],
    rand=_check_rand, n_rand=8,
    large=lambda: a_text(_heap_arr(BIG, -10**6, 10**6)),
    viz='heap-check')


def _family(s):
    d = ints(s)
    n, q = d[0], d[1]
    out = []
    for k in d[2:2 + q]:
        p = (k - 1) // 2 if k > 0 else -1
        l = 2 * k + 1 if 2 * k + 1 < n else -1
        r = 2 * k + 2 if 2 * k + 2 < n else -1
        out.append(f'{p} {l} {r} {(k + 1).bit_length()}')
    return '\n'.join(out)


def _family_text(n, ks):
    return f'{n} {len(ks)}\n' + '\n'.join(map(str, ks)) + '\n'


def _family_rand():
    n = random.choice([random.randint(1, 100), random.randint(1, 10**9), random.randint(1, 10**18)])
    ks = [random.randint(0, n - 1) for _ in range(random.randint(1, 30))]
    ks += [0, n - 1, (n - 1) // 2, max(0, n // 2 - 1)]
    return _family_text(n, ks)


add('heap-c-family', 'Parent, children and level', T_HEAP, 'heap-rule', 900, ['heap', 'math'],
    '<p>A heap of n entries is stored in an array from index 0. For each query index k, print its parent, its left '
    'child, its right child and its level (the root is on level 1). Print −1 for a parent or child that does not '
    'exist. The heap can be huge, so work with the index arithmetic only.</p>',
    '<p>The first line holds n and q. Each of the next q lines holds one index k (0 ≤ k &lt; n).</p>'
    '<p>1 ≤ n ≤ 10<sup>18</sup>; 1 ≤ q ≤ 10<sup>5</sup>.</p>',
    '<p>For each query one line: parent, left child, right child, level.</p>',
    _family,
    samples=[_family_text(10, [0, 4, 5, 9])],
    edge=[_family_text(1, [0]), _family_text(2, [0, 1]), _family_text(3, [0, 1, 2]),
          _family_text(10**18, [0, 10**18 - 1, 5 * 10**17, 2**59 - 1, 2**59 - 2, 2**59])],
    rand=_family_rand, n_rand=8,
    viz='heap-index')


def _rows(s):
    d = ints(s)
    n, a = d[0], d[1:1 + d[0]]
    out, start, w = [], 0, 1
    while start < n:
        out.append(fmt(a[start:start + w]))
        start += w
        w *= 2
    return '\n'.join(out)


add('heap-c-rows', 'Print the heap row by row', T_HEAP, 'heap-rule', 800, ['heap'],
    '<p>The array of a heap fills its tree row by row: the root, then its two children, then the next four, and so '
    'on. Print the array one row of the tree per line. The last row may be shorter.</p>',
    ARR_IN + lim(),
    '<p>One line per row of the tree, the values separated by spaces.</p>',
    _rows,
    samples=[a_text([2, 5, 3, 9, 6, 8, 4, 7, 10])],
    edge=[a_text([7]), a_text([1, 2]), a_text([1, 2, 3]), a_text(list(range(15))), a_text(list(range(16)))],
    rand=lambda: a_text(rarr(random.randint(1, 300), -99, 99)), n_rand=8,
    viz='heap-index')


# ═══════════════ sift ═══════════════

def _push_swaps(s):
    d = ints(s)
    n, vals = d[0], d[1:1 + d[0]]
    a, sw = [], []
    for x in vals:
        a.append(x)
        sw.append(sift_up(a, len(a) - 1, LT))
    return fmt(sw) + '\n' + fmt(a)


add('heap-c-push-swaps', 'Push and count the climbs', T_HEAP, 'sift', 1000, ['heap'],
    '<p>Push the values one by one into an empty min-heap. Each push appends the value and swaps it with its parent '
    'while the parent is strictly larger. Report how many swaps each push made, and the heap’s array at the end.</p>',
    ARR_IN + lim(),
    '<p>First line: n integers, the swaps of each push. Second line: the final array.</p>',
    _push_swaps,
    samples=[a_text([9, 5, 7, 2, 8, 1])],
    edge=[a_text([4]), a_text([3, 3, 3, 3]), a_text(list(range(1, 300))), a_text(list(range(300, 0, -1)))],
    rand=lambda: a_text(rarr(random.randint(1, SIZE), -1000, 1000)), n_rand=7,
    large=lambda: a_text(rarr(BIG, -10**6, 10**6)),
    viz='heap-push')


def _pop_k(s):
    d = ints(s)
    n, k, a = d[0], d[1], d[2:2 + d[0]]
    out = []
    for _ in range(k):
        out.append(a[0])
        last = a.pop()
        if a:
            a[0] = last
            sift_down(a, 0, len(a), LT)
    return fmt(out) + '\n' + (fmt(a) if a else 'EMPTY')


def _pop_text(a, k):
    return f'{len(a)} {k}\n{fmt(a)}\n'


def _pop_rand():
    n = random.randint(1, SIZE)
    return _pop_text(_heap_arr(n, -500, 500), random.randint(1, n))


add('heap-c-pop-k', 'Pop k times', T_HEAP, 'sift', 1000, ['heap'],
    '<p>The array is a valid min-heap. Pop it k times. Each pop takes the root, moves the last entry into the root’s '
    'place and sifts it down, swapping with the smaller child while that child is strictly smaller.</p>' + TIE_RULE,
    '<p>The first line holds n and k. The second line holds the heap’s n values.</p>'
    '<p>1 ≤ k ≤ n ≤ 2·10<sup>5</sup>; |a<sub>i</sub>| ≤ 10<sup>9</sup>.</p>',
    '<p>First line: the k popped values in order. Second line: the array left, or <code>EMPTY</code>.</p>',
    _pop_k,
    samples=[_pop_text([1, 3, 2, 6, 4, 5, 9, 8, 7], 3)],
    edge=[_pop_text([5], 1), _pop_text([1, 2], 1), _pop_text([1, 1, 1, 1, 1], 2), _pop_text([1, 2, 2, 3, 3, 2, 2], 4),
          _pop_text(list(range(100)), 100)],
    rand=_pop_rand, n_rand=7,
    large=lambda: _pop_text(_heap_arr(BIG, -10**6, 10**6), BIG // 2),
    viz='heap-pop')


def _ops(s):
    lines = s.split('\n')
    q = int(lines[0])
    h, out = [], []
    for line in lines[1:1 + q]:
        p = line.split()
        if p[0] == 'push':
            _hq.heappush(h, int(p[1]))
        elif p[0] == 'pop':
            out.append(str(_hq.heappop(h)) if h else 'EMPTY')
        elif p[0] == 'top':
            out.append(str(h[0]) if h else 'EMPTY')
        else:
            out.append(str(len(h)))
    return '\n'.join(out)


def _ops_text(ops):
    return f'{len(ops)}\n' + '\n'.join(ops) + '\n'


def _ops_rand(q=None):
    q = q or random.randint(1, SIZE)
    ops, size = [], 0
    for _ in range(q):
        r = random.random()
        if r < 0.45:
            ops.append(f'push {random.randint(-10**9, 10**9)}')
            size += 1
        elif r < 0.75:
            ops.append('pop')
            size = max(0, size - 1)
        elif r < 0.92:
            ops.append('top')
        else:
            ops.append('size')
    return _ops_text(ops)


add('heap-c-ops', 'Build your own min-heap', T_HEAP, 'sift', 900, ['heap', 'design'],
    '<p>Write a min-heap from scratch (push with sift-up, pop with sift-down) and use it to answer the operations:</p>'
    '<ul><li><code>push x</code>: add x.</li><li><code>pop</code>: remove the smallest value and print it.</li>'
    '<li><code>top</code>: print the smallest value without removing it.</li><li><code>size</code>: print how many '
    'values are stored.</li></ul><p>If <code>pop</code> or <code>top</code> finds the heap empty, print '
    '<code>EMPTY</code>.</p>',
    '<p>The first line holds q, the number of operations, then one operation per line.</p>'
    '<p>1 ≤ q ≤ 2·10<sup>5</sup>; |x| ≤ 10<sup>9</sup>.</p>',
    '<p>One line for every pop, top and size.</p>',
    _ops,
    samples=[_ops_text(['push 5', 'push 3', 'push 8', 'top', 'pop', 'size', 'pop', 'pop', 'pop'])],
    edge=[_ops_text(['pop']), _ops_text(['size', 'top']), _ops_text(['push 1', 'push 1', 'pop', 'pop', 'pop'])],
    rand=_ops_rand, n_rand=8,
    large=lambda: _ops_rand(BIG),
    viz='heap-pq-ops')


def _dary(s):
    d = ints(s)
    n, dd, vals = d[0], d[1], d[2:2 + d[0]]
    a = []
    for x in vals:
        a.append(x)
        i = len(a) - 1
        while i > 0 and a[(i - 1) // dd] > a[i]:
            p = (i - 1) // dd
            a[i], a[p] = a[p], a[i]
            i = p
    return fmt(a)


add('heap-c-dary', 'A d-ary heap', T_HEAP, 'sift', 1200, ['heap'],
    '<p>In a <b>d-ary</b> min-heap every node has up to d children: node k’s children are at indices d·k + 1 … d·k + d, '
    'and its parent is at ⌊(k − 1) / d⌋. Push the values one by one into an empty d-ary min-heap (append, then swap '
    'with the parent while the parent is strictly larger) and print the final array.</p>',
    '<p>The first line holds n and d. The second line holds n integers.</p>'
    '<p>1 ≤ n ≤ 2·10<sup>5</sup>; 2 ≤ d ≤ 10; |a<sub>i</sub>| ≤ 10<sup>9</sup>.</p>',
    '<p>The heap’s array after all pushes.</p>',
    _dary,
    samples=[a_text([9, 8, 7, 6, 5, 4, 3, 2, 1], '3'), a_text([5, 1, 4, 2, 3], '2')],
    edge=[a_text([1], '10'), a_text(list(range(50, 0, -1)), '10'), a_text([2, 2, 1, 1], '2')],
    rand=lambda: a_text(rarr(random.randint(1, SIZE), -1000, 1000), str(random.randint(2, 10))), n_rand=8,
    large=lambda: a_text(rarr(BIG, -10**6, 10**6), '4'))


# ═══════════════ build-heap ═══════════════

def _heapify_s(s):
    d = ints(s)
    a = d[1:1 + d[0]]
    sw = heapify(a)
    return f'{sw}\n{fmt(a)}'


add('heap-c-heapify', 'Build a heap in linear time', T_HEAP, 'build-heap', 1000, ['heap'],
    '<p>Turn the array into a min-heap in place with bottom-up build-heap: for i from ⌊n/2⌋ − 1 down to 0, sift a[i] '
    'down. Print the total number of swaps and the resulting array.</p>' + TIE_RULE,
    ARR_IN + lim(),
    '<p>First line: the number of swaps. Second line: the heap’s array.</p>',
    _heapify_s,
    samples=[a_text([9, 4, 7, 1, 8, 2, 6, 3, 5]), a_text([5, 3, 4, 1, 2])],
    edge=[a_text([1]), a_text([2, 1]), a_text([1, 1, 1, 1]), a_text(list(range(1, 1001))), a_text(list(range(1000, 0, -1)))],
    rand=lambda: a_text(rarr(random.randint(1, SIZE), -1000, 1000)), n_rand=7,
    large=lambda: a_text(rarr(BIG, -10**6, 10**6)),
    viz='heap-build')


def _compare(s):
    d = ints(s)
    vals = d[1:1 + d[0]]
    a, up = [], 0
    for x in vals:
        a.append(x)
        up += sift_up(a, len(a) - 1, LT)
    b = list(vals)
    return f'{up} {heapify(b)}'


add('heap-c-build-compare', 'Pushes against build-heap', T_HEAP, 'build-heap', 1100, ['heap'],
    '<p>There are two ways to make a min-heap from an array: push the values one by one into an empty heap (each '
    'climbs while its parent is strictly larger), or run bottom-up build-heap on the array. Count the swaps each way '
    'makes.</p>' + TIE_RULE,
    ARR_IN + lim(),
    '<p>Two integers: the swaps made by pushing, then the swaps made by build-heap.</p>',
    _compare,
    samples=[a_text([9, 8, 7, 6, 5, 4, 3, 2, 1]), a_text([1, 2, 3, 4])],
    edge=[a_text([3]), a_text([5, 5, 5]), a_text(list(range(2000, 0, -1)))],
    rand=lambda: a_text(rarr(random.randint(1, SIZE), -10**6, 10**6)), n_rand=8,
    large=lambda: a_text(list(range(BIG, 0, -1))),
    viz='heap-build-push')


_MOD = 10**9 + 7


def _count_heaps_all(qs):
    top = max(qs)
    fact = [1] * (top + 1)
    for i in range(1, top + 1):
        fact[i] = fact[i - 1] * i % _MOD
    inv = [1] * (top + 1)
    inv[top] = pow(fact[top], _MOD - 2, _MOD)
    for i in range(top, 0, -1):
        inv[i - 1] = inv[i] * i % _MOD
    memo = {0: 1, 1: 1}

    def left_size(n):
        h = n.bit_length() - 1                 # full rows above the last
        last = n - ((1 << h) - 1)              # nodes on the last row
        half = 1 << (h - 1) if h >= 1 else 0
        return (half - 1 if h >= 1 else 0) + min(last, half)

    def f(n):
        if n in memo:
            return memo[n]
        l = left_size(n)
        r = n - 1 - l
        v = fact[n - 1] * inv[l] % _MOD * inv[r] % _MOD * f(l) % _MOD * f(r) % _MOD
        memo[n] = v
        return v

    return [f(n) for n in qs]


def _count_heaps(s):
    d = ints(s)
    return '\n'.join(map(str, _count_heaps_all(d[1:1 + d[0]])))


def _q_text(qs):
    return f'{len(qs)}\n' + '\n'.join(map(str, qs)) + '\n'


add('heap-c-count-heaps', 'How many heaps?', T_HEAP, 'build-heap', 1900, ['heap', 'combinatorics', 'dp'],
    '<p>The numbers 1, 2, …, n can be arranged in an array of length n in many ways. How many of those arrangements are '
    'valid min-heaps? Answer each query modulo 10<sup>9</sup> + 7.</p>',
    '<p>The first line holds q. Each of the next q lines holds one n.</p>'
    '<p>1 ≤ q ≤ 10<sup>5</sup>; 1 ≤ n ≤ 10<sup>6</sup>.</p>',
    '<p>For each query, the number of min-heaps of 1 … n, modulo 10<sup>9</sup> + 7.</p>',
    _count_heaps,
    samples=[_q_text([1, 3, 4, 5])],
    edge=[_q_text([2]), _q_text([7, 8, 15, 16]), _q_text([10**6, 999999, 1])],
    rand=lambda: _q_text([random.randint(1, random.choice([20, 1000, 10**6])) for _ in range(random.randint(1, 50))]),
    n_rand=5)


# ═══════════════ heapsort ═══════════════

def _heapsort(s):
    d = ints(s)
    a = d[1:1 + d[0]]
    heapify(a, GT)
    built = fmt(a)
    for end in range(len(a) - 1, 0, -1):
        a[0], a[end] = a[end], a[0]
        sift_down(a, 0, end, GT)
    return built + '\n' + fmt(a)


add('heap-c-heapsort', 'Heapsort', T_HEAP, 'heapsort', 1000, ['heap', 'sorting'],
    '<p>Sort the array in increasing order with heapsort: build a <b>max-heap</b> bottom-up, then repeatedly swap the '
    'root with the last entry of the heap, shrink the heap by one and sift the new root down. Print the array right '
    'after the build, and the sorted array.</p>' + TIE_RULE,
    ARR_IN + lim(),
    '<p>First line: the array after building the max-heap. Second line: the sorted array.</p>',
    _heapsort,
    samples=[a_text([5, 9, 3, 7, 1, 8, 2])],
    edge=[a_text([1]), a_text([2, 1]), a_text([4, 4, 4]), a_text(list(range(1, 501))), a_text(list(range(500, 0, -1)))],
    rand=lambda: a_text(rarr(random.randint(1, SIZE), -1000, 1000)), n_rand=7,
    large=lambda: a_text(rarr(BIG, -10**6, 10**6)),
    viz='heap-sort')


def _rounds(s):
    d = ints(s)
    n, k, a = d[0], d[1], d[2:2 + d[0]]
    heapify(a, GT)
    out = [fmt(a)]
    end = n - 1
    for _ in range(k):
        a[0], a[end] = a[end], a[0]
        sift_down(a, 0, end, GT)
        end -= 1
        out.append(fmt(a))
    return '\n'.join(out)


def _rounds_rand():
    n = random.randint(2, 300)
    return a_text(rarr(n, -99, 99), str(random.randint(1, min(n - 1, 30))))


add('heap-c-heapsort-rounds', 'Heapsort, round by round', T_HEAP, 'heapsort', 1200, ['heap', 'sorting'],
    '<p>Run heapsort (max-heap, increasing order) and print the whole array after the build and after each of the '
    'first k rounds. A round swaps the root with the last entry of the heap part, shrinks the heap by one, and sifts '
    'the new root down.</p>' + TIE_RULE,
    '<p>The first line holds n and k. The second line holds n integers.</p>'
    '<p>2 ≤ n ≤ 2000; 1 ≤ k ≤ min(n − 1, 50); |a<sub>i</sub>| ≤ 10<sup>9</sup>.</p>',
    '<p>k + 1 lines: the array after the build, then after each round.</p>',
    _rounds,
    samples=[a_text([5, 9, 3, 7, 1, 8, 2], '3')],
    edge=[a_text([1, 2], '1'), a_text([3, 3, 1], '2'), a_text(list(range(1, 51)), '49')],
    rand=_rounds_rand, n_rand=8,
    viz='heap-sort')


def _ksorted(s):
    d = ints(s)
    return fmt(sorted(d[2:2 + d[0]]))


def _ksorted_gen(n, k):
    a = sorted(rarr(n, -10**6, 10**6))
    out = []
    for i in range(0, n, k + 1):
        chunk = a[i:i + k + 1]
        random.shuffle(chunk)
        out += chunk
    return a_text(out, str(k))


add('heap-c-k-sorted', 'Sort a nearly sorted array', T_HEAP, 'heapsort', 1300, ['heap', 'sorting'],
    '<p>Every value of the array is at most k positions away from where it belongs in sorted order. Sort it in '
    'O(n log k): a heap of k + 1 values always holds the next smallest one.</p>',
    '<p>The first line holds n and k. The second line holds n integers.</p>'
    '<p>1 ≤ n ≤ 2·10<sup>5</sup>; 0 ≤ k &lt; n; |a<sub>i</sub>| ≤ 10<sup>9</sup>.</p>',
    '<p>The sorted array.</p>',
    _ksorted,
    samples=[a_text([3, 1, 2, 6, 4, 5, 9, 7, 8], '2')],
    edge=[a_text([1], '0'), a_text([1, 2, 3], '0'), a_text([2, 1], '1'), a_text([5, 5, 4, 4], '3')],
    rand=lambda: (lambda n: _ksorted_gen(n, random.randint(0, min(n - 1, 20))))(random.randint(1, SIZE)), n_rand=8,
    large=lambda: _ksorted_gen(BIG, 30))
