# Tries judged problems, part 4: binary tries for XOR.


def _max_pair(vals, bits):
    """Largest x ^ y over pairs from vals (the classic prefix-set method)."""
    ans = 0
    for b in range(bits - 1, -1, -1):
        cand = ans | (1 << b)
        pre = {v >> b for v in vals}
        if any((cand >> b) ^ p in pre for p in pre):
            ans = cand
    return ans


def _nums_text(a, head=None):
    return (head if head is not None else str(len(a))) + '\n' + ' '.join(map(str, a)) + '\n'


# ═══════════════ xor-trie ═══════════════

def _maxxor(s):
    d = ints(s)
    return str(_max_pair(d[1:1 + d[0]], 31))


add('trie-c-max-xor', 'Maximum XOR of two numbers', T_TRIE, 'xor-trie', 1400, ['trie', 'bits', 'greedy'],
    '<p>Choose two entries a<sub>i</sub> and a<sub>j</sub> (i may equal j) to make a<sub>i</sub> XOR a<sub>j</sub> as '
    'large as possible. Print that value.</p>',
    '<p>The first line holds n. The second line holds n integers.</p>'
    '<p>1 ≤ n ≤ 2·10<sup>5</sup>; 0 ≤ a<sub>i</sub> &lt; 2<sup>31</sup>.</p>',
    '<p>The maximum XOR.</p>',
    _maxxor,
    samples=[_nums_text([3, 10, 5, 25, 2, 8]), _nums_text([14, 70, 53, 83, 49, 91, 36, 80, 92, 51, 66, 70])],
    edge=[_nums_text([0]), _nums_text([7]), _nums_text([0, 2 ** 31 - 1]), _nums_text([5, 5, 5]),
          _nums_text([2 ** k for k in range(31)])],
    rand=lambda: _nums_text([random.randint(0, random.choice([31, 1000, 2 ** 31 - 1])) for _ in range(random.randint(1, 30))]),
    n_rand=8,
    large=lambda: _nums_text([random.randint(0, 2 ** 31 - 1) for _ in range(BIG)]),
    viz='xor-trie-max')


def _subxor(s):
    d = ints(s)
    p, pre = 0, [0]
    for v in d[1:1 + d[0]]:
        p ^= v
        pre.append(p)
    return str(_max_pair(pre, 30))


add('trie-c-max-xor-subarray', 'Subarray with the largest XOR', T_TRIE, 'xor-trie', 1500, ['trie', 'bits', 'prefix-sums'],
    '<p>Find a non-empty contiguous subarray whose XOR (of all its entries) is as large as possible, and print that '
    'XOR.</p>',
    '<p>The first line holds n. The second line holds n integers.</p>'
    '<p>1 ≤ n ≤ 2·10<sup>5</sup>; 0 ≤ a<sub>i</sub> &lt; 2<sup>30</sup>.</p>',
    '<p>The largest XOR of a subarray.</p>',
    _subxor,
    samples=[_nums_text([1, 2, 3, 4]), _nums_text([8, 1, 2, 12, 7, 6])],
    edge=[_nums_text([0]), _nums_text([5]), _nums_text([0, 0, 0]), _nums_text([1, 1]), _nums_text([2 ** 30 - 1] * 4)],
    rand=lambda: _nums_text([random.randint(0, random.choice([15, 1000, 2 ** 30 - 1])) for _ in range(random.randint(1, 30))]),
    n_rand=8,
    large=lambda: _nums_text([random.randint(0, 2 ** 30 - 1) for _ in range(BIG)]),
    viz='xor-trie-max', viz_input={'a': '0 1 3 0 4'})


def _xq(s):
    t = toks(s)
    B = 30
    nxt = [[0, 0]]
    cnt = [0]

    def change(x, d):
        cur = 0
        cnt[0] += d
        for b in range(B - 1, -1, -1):
            bit = x >> b & 1
            if not nxt[cur][bit]:
                nxt[cur][bit] = len(nxt)
                nxt.append([0, 0])
                cnt.append(0)
            cur = nxt[cur][bit]
            cnt[cur] += d

    change(0, 1)
    out = []
    for i in range(1, 1 + 2 * int(t[0]), 2):
        op, x = t[i], int(t[i + 1])
        if op == '+':
            change(x, 1)
        elif op == '-':
            change(x, -1)
        else:
            cur, r = 0, 0
            for b in range(B - 1, -1, -1):
                want = 1 - (x >> b & 1)
                c = nxt[cur][want]
                if c and cnt[c] > 0:
                    cur, r = c, r | 1 << b
                else:
                    cur = nxt[cur][1 - want]
            out.append(str(r))
    return '\n'.join(out)


def _xq_ops(m, hi=63):
    bag, ops = [], []
    for _ in range(m):
        r = random.random()
        if r < 0.4:
            x = random.randint(0, hi)
            bag.append(x)
            ops.append(('+', x))
        elif r < 0.6 and bag:
            x = bag.pop(random.randrange(len(bag)))
            ops.append(('-', x))
        else:
            ops.append(('?', random.randint(0, hi)))
    if not any(o == '?' for o, _ in ops):
        ops.append(('?', random.randint(0, hi)))
    return _ops_text(ops)


add('trie-c-xor-multiset', 'XOR queries on a changing set', T_TRIE, 'xor-trie', 1700, ['trie', 'bits', 'design'],
    '<p>A multiset starts with one number, 0. Process q operations:</p><ul>'
    '<li><code>+ x</code>: add one copy of x;</li>'
    '<li><code>- x</code>: remove one copy of x (it is guaranteed to be there);</li>'
    '<li><code>? x</code>: print the largest x XOR y over all y in the multiset.</li></ul>'
    '<p>A <code>- x</code> never removes the 0 placed at the start, so the multiset is never empty.</p>',
    '<p>The first line holds q. Each of the next q lines holds one operation.</p>'
    '<p>1 ≤ q ≤ 2·10<sup>5</sup>; 0 ≤ x ≤ 10<sup>9</sup>.</p>',
    '<p>One line for every <code>?</code>.</p>',
    _xq,
    samples=[_ops_text([('+', 8), ('+', 9), ('+', 11), ('+', 6), ('+', 1), ('?', 3), ('-', 8), ('?', 3), ('?', 8), ('?', 11)])],
    edge=[_ops_text([('?', 0)]), _ops_text([('?', 10 ** 9)]), _ops_text([('+', 5), ('-', 5), ('?', 2)]),
          _ops_text([('+', 7), ('+', 7), ('-', 7), ('?', 0)])],
    rand=lambda: _xq_ops(random.randint(1, 40)), n_rand=8,
    large=lambda: _xq_ops(BIG, 10 ** 9),
    viz='xor-trie-build')


def _less(s):
    d = ints(s)
    n, K = d[0], d[1]
    B = 30
    nxt, cnt = [[0, 0]], [0]
    total = 0
    for x in d[2:2 + n]:
        cur = 0
        for b in range(B - 1, -1, -1):
            xb, kb = x >> b & 1, K >> b & 1
            if kb:
                same = nxt[cur][xb]
                if same:
                    total += cnt[same]
                cur = nxt[cur][1 - xb]
            else:
                cur = nxt[cur][xb]
            if not cur:
                break
        cur = 0
        for b in range(B - 1, -1, -1):
            bit = x >> b & 1
            if not nxt[cur][bit]:
                nxt[cur][bit] = len(nxt)
                nxt.append([0, 0])
                cnt.append(0)
            cur = nxt[cur][bit]
            cnt[cur] += 1
    return str(total)


def _less_text(a, K):
    return f'{len(a)} {K}\n' + ' '.join(map(str, a)) + '\n'


add('trie-c-xor-less', 'Pairs with a small XOR', T_TRIE, 'xor-trie', 1900, ['trie', 'bits', 'counting'],
    '<p>Count the pairs i &lt; j with a<sub>i</sub> XOR a<sub>j</sub> &lt; K.</p>',
    '<p>The first line holds n and K. The second line holds n integers.</p>'
    '<p>1 ≤ n ≤ 10<sup>5</sup>; 0 ≤ a<sub>i</sub>, K &lt; 2<sup>30</sup>.</p>',
    '<p>The number of pairs.</p>',
    _less,
    samples=[_less_text([3, 10, 5, 25, 2, 8], 10), _less_text([1, 1, 1], 1)],
    edge=[_less_text([5], 3), _less_text([0, 0], 0), _less_text([0, 0], 1), _less_text([1, 2, 3, 4], 2 ** 30 - 1),
          _less_text(list(range(64)), 8)],
    rand=lambda: _less_text([random.randint(0, 31) for _ in range(random.randint(1, 25))], random.randint(0, 32)), n_rand=8,
    large=lambda: _less_text([random.randint(0, 2 ** 30 - 1) for _ in range(BIG)], random.randint(0, 2 ** 30 - 1)),
    viz='xor-trie-build', viz_input={'a': '3 10 5 25 2 8'})


def _limit(s):
    d = ints(s)
    n, q = d[0], d[1]
    a = sorted(d[2:2 + n])
    qs = [(d[2 + n + 2 * i], d[3 + n + 2 * i], i) for i in range(q)]
    B = 30
    nxt = [[0, 0]]
    ans = [-1] * q
    k = 0
    for x, m, i in sorted(qs, key=lambda z: z[1]):
        while k < n and a[k] <= m:
            cur = 0
            for b in range(B - 1, -1, -1):
                bit = a[k] >> b & 1
                if not nxt[cur][bit]:
                    nxt[cur][bit] = len(nxt)
                    nxt.append([0, 0])
                cur = nxt[cur][bit]
            k += 1
        if k == 0:
            continue
        cur, r = 0, 0
        for b in range(B - 1, -1, -1):
            want = 1 - (x >> b & 1)
            if nxt[cur][want]:
                cur, r = nxt[cur][want], r | 1 << b
            else:
                cur = nxt[cur][1 - want]
        ans[i] = r
    return '\n'.join(map(str, ans))


def _limit_text(a, qs):
    return f'{len(a)} {len(qs)}\n' + ' '.join(map(str, a)) + '\n' + '\n'.join(f'{x} {m}' for x, m in qs) + '\n'


def _limit_rand(n=None, q=None, hi=63):
    n, q = n or random.randint(1, 20), q or random.randint(1, 15)
    return _limit_text([random.randint(0, hi) for _ in range(n)], [(random.randint(0, hi), random.randint(0, hi)) for _ in range(q)])


add('trie-c-xor-limit', 'Maximum XOR under a limit', T_TRIE, 'xor-trie', 2000, ['trie', 'bits', 'offline'],
    '<p>For each query (x, m), print the largest x XOR a<sub>i</sub> over the entries with a<sub>i</sub> ≤ m, or −1 if '
    'no entry is at most m. Hint: answer the queries in increasing m, inserting entries into the trie as m grows.</p>',
    '<p>The first line holds n and q. The second line holds n integers. Each of the next q lines holds x and m.</p>'
    '<p>1 ≤ n, q ≤ 10<sup>5</sup>; 0 ≤ a<sub>i</sub>, x, m ≤ 10<sup>9</sup>.</p>',
    '<p>q lines, one answer per query, in input order.</p>',
    _limit,
    samples=[_limit_text([0, 1, 2, 3, 4], [(3, 1), (1, 3), (5, 6)]), _limit_text([5, 2, 4, 6, 6, 3], [(12, 4), (8, 1), (6, 3)])],
    edge=[_limit_text([5], [(1, 4), (1, 5)]), _limit_text([0], [(0, 0), (10 ** 9, 10 ** 9)]),
          _limit_text([10 ** 9] * 3, [(0, 10 ** 9 - 1), (0, 10 ** 9)])],
    rand=_limit_rand, n_rand=8,
    large=lambda: _limit_rand(BIG // 2, BIG // 2, 10 ** 9),
    viz='xor-trie-max', viz_input={'a': '0 1 2 3 4'})
