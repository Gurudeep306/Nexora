# Lessons: connectivity, cheatsheet.

# ───────────────────────── Connectivity problems ─────────────────────────


def sol_destroy(s):
    n, edges, rest = read_graph(s)
    m = len(edges)
    order = [int(x) - 1 for x in rest[:m]]
    d = DSU(n)
    ans = [0] * m
    for k in range(m - 1, -1, -1):
        ans[k] = d.groups  # after removing roads order[0..k]
        u, v = edges[order[k]]
        d.union(u, v)
    return fmt(ans)


def gen_destroy(n, m):
    e = rand_graph(n, m, connected=random.random() < 0.7)
    order = list(range(1, len(e) + 1))
    random.shuffle(order)
    return graph_text(n, e, fmt(order))


add('mst-c-destroy', 'Roads closing one by one', T, 'connectivity', 1600, ['union-find', 'offline', 'reverse'],
    '<p>A country has n towns and m roads. The roads close one at a time, in the given order, until none is left. After each closure, how many groups of towns can still reach each other?</p><p>Hint: union-find can join but not split. Play the closures backwards: start with no roads and add them in reverse order.</p>',
    '<p>The first line has n and m. Each of the next m lines has <code>u v</code>. The last line is a permutation of 1 … m: the order in which roads close. 1 ≤ n ≤ 10<sup>5</sup>, 1 ≤ m ≤ 10<sup>5</sup>.</p>',
    '<p>m integers: the number of groups after each closure.</p>', sol_destroy,
    [graph_text(4, [(1, 2), (2, 3), (3, 1), (3, 4)], '4 1 2 3')],
    [graph_text(1, [(1, 1)], '1'), graph_text(2, [(1, 2), (1, 2)], '2 1')],
    lambda: (lambda n: gen_destroy(n, random.randint(1, 3 * n)))(random.randint(2, 300)),
    large=lambda: gen_destroy(15000, 25000), viz='dsu-reverse')


def sol_parity(s):
    t = s.split()
    n, m = int(t[0]), int(t[1])
    p = list(range(n + 1))
    x = [0] * (n + 1)  # parity of the node relative to its parent

    def find(a):
        path = []
        while p[a] != a:
            path.append(a)
            a = p[a]
        acc = 0
        for b in reversed(path):
            acc ^= x[b]
            x[b] = acc
            p[b] = a
        return a

    for i in range(m):
        a, b, w = int(t[2 + 3 * i]) - 1, int(t[3 + 3 * i]), 0 if t[4 + 3 * i] == 'even' else 1
        ra, rb = find(a), find(b)
        if ra == rb:
            if x[a] ^ x[b] != w:
                return str(i)
        else:
            p[ra] = rb
            x[ra] = x[a] ^ x[b] ^ w
    return str(m)


def gen_parity(n, m, lie):
    bits = [random.randint(0, 1) for _ in range(n + 1)]
    pre = [0] * (n + 1)
    for i in range(1, n + 1):
        pre[i] = pre[i - 1] ^ bits[i]
    rows = []
    for _ in range(m):
        a = random.randint(1, n)
        b = random.randint(a, min(n, a + random.choice([3, n])))
        w = pre[b] ^ pre[a - 1]
        rows.append((a, b, w))
    if lie and rows:
        k = random.randint(0, len(rows) - 1)
        a, b, w = rows[k]
        rows[k] = (a, b, 1 - w)
    return f'{n} {len(rows)}\n' + ''.join(f'{a} {b} {"odd" if w else "even"}\n' for a, b, w in rows)


add('mst-c-parity', 'Odd or even?', T, 'connectivity', 1800, ['union-find', 'parity', 'weighted dsu'],
    '<p>Somebody thinks of a row of n bits. You hear m statements, each <code>a b even</code> or <code>a b odd</code>: the number of 1s among bits a … b is even or odd. Statements arrive in order. How many of the first statements can all be true together? (Print m if all of them can.)</p><p>Hint: write p<sub>i</sub> for the parity of the first i bits. A statement says p<sub>a−1</sub> and p<sub>b</sub> are equal or different. Keep a union-find where each node also stores its parity relative to its parent.</p>',
    '<p>The first line has n and m. Each of the next m lines has <code>a b even</code> or <code>a b odd</code> (1 ≤ a ≤ b ≤ n). 1 ≤ n ≤ 10<sup>9</sup> in the original puzzle, here 1 ≤ n ≤ 10<sup>5</sup>; 1 ≤ m ≤ 10<sup>5</sup>.</p>',
    '<p>One integer: the largest k such that the first k statements are consistent.</p>', sol_parity,
    ['10 5\n1 2 even\n3 4 odd\n5 6 even\n1 6 even\n7 10 odd\n'],
    ['1 2\n1 1 odd\n1 1 even\n', '3 2\n1 3 odd\n2 2 even\n', '5 3\n1 2 odd\n3 5 even\n1 5 even\n'],
    lambda: (lambda n: gen_parity(n, random.randint(1, 2 * n), random.random() < 0.7))(random.randint(1, 200)),
    large=lambda: gen_parity(20000, 30000, True), viz='dsu-parity')


def sol_still_bipartite(s):
    n, edges = read_graph(s)[:2]
    p = list(range(n + 1))
    x = [0] * (n + 1)

    def find(a):
        path = []
        while p[a] != a:
            path.append(a)
            a = p[a]
        acc = 0
        for b in reversed(path):
            acc ^= x[b]
            x[b] = acc
            p[b] = a
        return a

    ok = True
    out = []
    for u, v in edges:
        if ok:
            ru, rv = find(u), find(v)
            if ru == rv:
                if x[u] == x[v]:
                    ok = False
            else:
                p[ru] = rv
                x[ru] = x[u] ^ x[v] ^ 1
        out.append('1' if ok else '0')
    return ''.join(out)


def gen_bip(n, m):
    side = [random.randint(0, 1) for _ in range(n + 1)]
    e = []
    for _ in range(m):
        u, v = random.sample(range(1, n + 1), 2)
        if side[u] != side[v] or random.random() < 0.02:
            e.append((u, v))
    if not e:
        e = [(1, 2)]
    return graph_text(n, e)


add('mst-c-still-bipartite', 'Still two teams?', T, 'connectivity', 1700, ['union-find', 'bipartite', 'parity'],
    '<p>n players, and rivalries arrive one at a time. After each rivalry u–v, can the players still be split into two teams so that every pair of rivals is on different teams?</p>',
    '<p>The first line has n and m. Each of the next m lines has <code>u v</code> (u ≠ v). 2 ≤ n ≤ 10<sup>5</sup>, 1 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>A string of m characters: 1 if a split is still possible after that rivalry, else 0.</p>', sol_still_bipartite,
    [graph_text(4, [(1, 2), (2, 3), (3, 4), (4, 1), (1, 3)])],
    [graph_text(2, [(1, 2), (2, 1)]), graph_text(3, [(1, 2), (2, 3), (3, 1), (1, 2)])],
    lambda: (lambda n: gen_bip(n, random.randint(1, 3 * n)))(random.randint(2, 300)),
    large=lambda: gen_bip(30000, 40000))


def sol_weights(s):
    t = s.split()
    n, q = int(t[0]), int(t[1])
    p = list(range(n + 1))
    off = [0] * (n + 1)  # weight[node] − weight[parent]

    def find(a):
        path = []
        while p[a] != a:
            path.append(a)
            a = p[a]
        acc = 0
        for b in reversed(path):
            acc += off[b]
            off[b] = acc
            p[b] = a
        return a

    out = []
    i = 2
    for _ in range(q):
        if t[i] == '!':
            a, b, w = int(t[i + 1]), int(t[i + 2]), int(t[i + 3])
            ra, rb = find(a), find(b)
            if ra != rb:  # weight[b] − weight[a] = w
                p[rb] = ra
                off[rb] = off[a] + w - off[b]
            i += 4
        else:
            a, b = int(t[i + 1]), int(t[i + 2])
            if find(a) != find(b):
                out.append('UNKNOWN')
            else:
                out.append(str(off[b] - off[a]))
            i += 3
    return '\n'.join(out)


def gen_weights(n, q):
    w = [0] + [random.randint(0, 10 ** 6) for _ in range(n)]
    rows = []
    for _ in range(q):
        a, b = random.randint(1, n), random.randint(1, n)
        if random.random() < 0.5:
            rows.append(f'! {a} {b} {w[b] - w[a]}')
        else:
            rows.append(f'? {a} {b}')
    rows.append(f'? {random.randint(1, n)} {random.randint(1, n)}')
    return f'{n} {len(rows)}\n' + '\n'.join(rows) + '\n'


add('mst-c-weights', 'Heavier by how much?', T, 'connectivity', 1800, ['union-find', 'weighted dsu', 'potentials'],
    '<p>n samples are weighed against each other. <code>! a b w</code> says sample b is w grams heavier than sample a (w may be negative). <code>? a b</code> asks how much heavier b is than a; answer UNKNOWN if the measurements so far don\'t tell. All measurements agree with each other.</p>',
    '<p>The first line has n and q, then q lines, each <code>! a b w</code> or <code>? a b</code>. |w| ≤ 10<sup>6</sup>. 1 ≤ n, q ≤ 2·10<sup>5</sup>. There is at least one question.</p>',
    '<p>For each question, the difference or UNKNOWN, on its own line.</p>', sol_weights,
    ['3 5\n! 1 2 5\n? 1 2\n? 2 3\n! 2 3 -2\n? 3 1\n'],
    ['1 1\n? 1 1\n', '4 4\n! 1 2 0\n! 3 4 7\n? 1 4\n? 4 3\n'],
    lambda: (lambda n: gen_weights(n, random.randint(1, 3 * n)))(random.randint(1, 300)),
    large=lambda: gen_weights(25000, 35000), viz='dsu-weights')


def sol_islands(s):
    t = s.split()
    R, C, k = int(t[0]), int(t[1]), int(t[2])
    d = DSU(R * C)
    land = [False] * (R * C)
    count = 0
    out = []
    for i in range(k):
        r, c = int(t[3 + 2 * i]) - 1, int(t[4 + 2 * i]) - 1
        x = r * C + c
        if not land[x]:
            land[x] = True
            count += 1
            for dr, dc in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                rr, cc = r + dr, c + dc
                if 0 <= rr < R and 0 <= cc < C and land[rr * C + cc] and d.union(x, rr * C + cc):
                    count -= 1
        out.append(count)
    return fmt(out)


def gen_islands(R, C, k):
    return f'{R} {C} {k}\n' + ''.join(f'{random.randint(1, R)} {random.randint(1, C)}\n' for _ in range(k))


add('mst-c-islands', 'Islands rising from the sea', T, 'connectivity', 1500, ['union-find', 'grid', 'online'],
    '<p>An R × C map starts as all water. One at a time, k cells turn into land (a cell may be named again; it just stays land). After each step, how many islands are there? An island is a group of land cells joined up, down, left or right.</p>',
    '<p>The first line has R, C and k. Each of the next k lines has <code>r c</code> (1-based). 1 ≤ R · C ≤ 2·10<sup>5</sup>, 1 ≤ k ≤ 2·10<sup>5</sup>.</p>',
    '<p>k integers: the number of islands after each step.</p>', sol_islands,
    ['3 3 6\n1 1\n1 2\n3 3\n2 3\n1 1\n2 1\n'],
    ['1 1 2\n1 1\n1 1\n', '1 5 5\n1 1\n1 3\n1 5\n1 2\n1 4\n'],
    lambda: (lambda R, C: gen_islands(R, C, random.randint(1, R * C + 5)))(random.randint(1, 20), random.randint(1, 20)),
    large=lambda: gen_islands(200, 200, 40000), viz='dsu-islands')


def sol_limits(s):
    n, e, rest = read_w(s)
    q = int(rest[0])
    qs = [(int(rest[1 + 3 * i]), int(rest[2 + 3 * i]), int(rest[3 + 3 * i]), i) for i in range(q)]
    es = sorted(e, key=lambda x: x[2])
    d = DSU(n)
    ans = ['0'] * q
    j = 0
    for a, b, L, i in sorted(qs, key=lambda x: x[2]):
        while j < len(es) and es[j][2] < L:
            d.union(es[j][0], es[j][1])
            j += 1
        if d.find(a) == d.find(b):
            ans[i] = '1'
    return ''.join(ans)


def gen_limits(n, m, q, hi):
    e = rand_w(n, m, 1, hi, connected=random.random() < 0.6)
    qs = ''.join(f'{random.randint(1, n)} {random.randint(1, n)} {random.randint(1, hi + 1)}\n' for _ in range(q))
    return wtext(n, e, f'{q}\n{qs}')


add('mst-c-limits', 'Under the weight limit', T, 'connectivity', 1800, ['union-find', 'offline', 'sorting'],
    '<p>Each road has a number w. Each question <code>a b L</code> asks: can you travel from a to b using only roads with w <b>strictly less</b> than L?</p><p>Hint: answer the questions sorted by L, adding roads to a union-find in order of w as L grows.</p>',
    WSPEC + '<p>Then q, and q lines <code>a b L</code>. 1 ≤ w, L ≤ 10<sup>9</sup>; 1 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 10<sup>5</sup>, 1 ≤ q ≤ 10<sup>5</sup>.</p>',
    '<p>A string of q characters, 1 for yes and 0 for no, in the order of the questions.</p>', sol_limits,
    [wtext(4, [(1, 2, 2), (2, 3, 5), (3, 4, 3), (1, 4, 9)], '4\n1 3 5\n1 3 6\n3 4 4\n2 2 1\n')],
    [wtext(1, [], '1\n1 1 1\n'), wtext(2, [(1, 2, 4)], '2\n1 2 4\n1 2 5\n')],
    lambda: (lambda n: gen_limits(n, random.randint(0, 3 * n), random.randint(1, 60), random.choice([5, 10 ** 9])))(random.randint(1, 300)),
    large=lambda: gen_limits(12000, 16000, 16000, 10 ** 9))

# ───────────────────────── Cheatsheet ─────────────────────────


def sol_swim(s):
    t = s.split()
    n = int(t[0])
    h = [int(x) for x in t[1:1 + n * n]]
    d = DSU(n * n)
    on = [False] * (n * n)
    for x in sorted(range(n * n), key=lambda i: h[i]):
        on[x] = True
        r, c = divmod(x, n)
        for dr, dc in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            rr, cc = r + dr, c + dc
            if 0 <= rr < n and 0 <= cc < n and on[rr * n + cc]:
                d.union(x, rr * n + cc)
        if on[0] and on[n * n - 1] and d.find(0) == d.find(n * n - 1):
            return str(h[x])
    return str(h[0])


def gen_swim(n, hi):
    return f'{n}\n' + ''.join(fmt([random.randint(0, hi) for _ in range(n)]) + '\n' for _ in range(n))


add('mst-c-swim', 'Swim when the water rises', T, 'cheatsheet', 1600, ['union-find', 'grid', 'minimax'],
    '<p>An n × n pool has a floor height in every cell. Rain raises the water level by 1 each minute, starting at 0. At level t you can swim between neighbouring cells (up, down, left, right) whose heights are both at most t. What is the smallest t at which you can swim from the top-left cell to the bottom-right cell?</p>',
    '<p>The first line has n, then n lines of n heights (0 … 10<sup>9</sup>). 1 ≤ n ≤ 300.</p>',
    '<p>One integer.</p>', sol_swim,
    ['3\n0 2 4\n1 8 3\n5 6 2\n'],
    ['1\n7\n', '2\n0 9\n9 1\n', '2\n5 1\n1 0\n'],
    lambda: gen_swim(random.randint(1, 15), random.choice([5, 10 ** 9])),
    large=lambda: gen_swim(200, 10 ** 9), viz='dsu-swim')


def sol_all_friends(s):
    t = s.split()
    n, m = int(t[0]), int(t[1])
    logs = sorted((int(t[2 + 3 * i]), int(t[3 + 3 * i]), int(t[4 + 3 * i])) for i in range(m))
    d = DSU(n)
    if n == 1:
        return '0'
    for tm, a, b in logs:
        d.union(a, b)
        if d.groups == 1:
            return str(tm)
    return '-1'


def gen_all_friends(n, m):
    rows = [(random.randint(0, 10 ** 9), random.randint(1, n), random.randint(1, n)) for _ in range(m)]
    return f'{n} {m}\n' + ''.join(f'{a} {b} {c}\n' for a, b, c in rows)


add('mst-c-all-friends', 'When is everyone connected?', T, 'cheatsheet', 1200, ['union-find', 'sorting'],
    '<p>A log records friendships: <code>t a b</code> means a and b became friends at time t. The log is not sorted. At what earliest time was everyone in one friend group (through friends of friends)? Print 0 if n = 1 and -1 if it never happens.</p>',
    '<p>The first line has n and m. Each of the next m lines has <code>t a b</code> (0 ≤ t ≤ 10<sup>9</sup>). 1 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>One integer.</p>', sol_all_friends,
    ['4 5\n20 1 2\n5 3 4\n9 2 3\n30 1 4\n7 1 1\n'],
    ['1 0\n', '2 0\n', '3 2\n4 1 2\n4 2 3\n'],
    lambda: (lambda n: gen_all_friends(n, random.randint(0, 3 * n)))(random.randint(1, 200)),
    large=lambda: gen_all_friends(15000, 30000))
