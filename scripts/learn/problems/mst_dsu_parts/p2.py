# Lessons: kruskal, prim, mst-properties.

# ───────────────────────── Kruskal ─────────────────────────


def sol_kruskal(s):
    n, e, _ = read_w(s)
    tot, _ = kruskal(n, e)
    return str(-1 if tot is None else tot)


add('mst-c-kruskal', 'Cheapest road network', T, 'kruskal', 1300, ['mst', 'kruskal', 'union-find'],
    '<p>Each possible road joins two towns and has a building cost. Choose roads so that every town can reach every other, at the smallest total cost. Print -1 if it is impossible.</p>',
    WSPEC + '<p>1 ≤ w ≤ 10<sup>9</sup>. 1 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>One integer: the smallest total cost (it may not fit in 32 bits), or -1.</p>', sol_kruskal,
    [wtext(4, [(1, 2, 3), (2, 3, 1), (1, 3, 4), (3, 4, 2), (2, 4, 5)])],
    [wtext(1, []), wtext(3, [(1, 2, 5)]), wtext(2, [(1, 2, 7), (2, 1, 3), (1, 2, 3)])],
    lambda: (lambda n: wtext(n, rand_w(n, random.randint(n - 1, 3 * n), 1, 10 ** 9, connected=random.random() < 0.85)))(random.randint(2, 300)),
    large=lambda: wtext(15000, rand_w(15000, 30000, 1, 10 ** 9)), viz='mst-kruskal')


def sol_mst_edges(s):
    n, e, _ = read_w(s)
    tot, picked = kruskal(n, e)
    if tot is None:
        return '-1'
    return f'{tot}\n' + fmt(sorted(i + 1 for i in picked))


add('mst-c-mst-edges', 'Which roads to build', T, 'kruskal', 1400, ['mst', 'kruskal', 'union-find'],
    '<p>Build the cheapest road network that joins all n towns, and say which roads you used. Use Kruskal\'s rule: look at roads from cheapest to dearest, and among equal costs in input order; take a road whenever it joins two towns not yet connected. Print -1 if the towns can\'t all be joined.</p>',
    WSPEC + '<p>1 ≤ w ≤ 10<sup>9</sup>. 2 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>The total cost on the first line, then the numbers of the chosen roads (numbered from 1 in input order) in increasing order. Or just -1.</p>', sol_mst_edges,
    [wtext(4, [(1, 2, 2), (2, 3, 2), (1, 3, 2), (3, 4, 1), (1, 4, 9)])],
    [wtext(2, []), wtext(2, [(1, 2, 4), (1, 2, 4)]), wtext(3, [(1, 2, 1), (2, 3, 1), (1, 3, 1)])],
    lambda: (lambda n: wtext(n, rand_w(n, random.randint(n - 1, 3 * n), 1, random.choice([3, 10 ** 9]), connected=random.random() < 0.85)))(random.randint(2, 300)),
    large=lambda: wtext(15000, rand_w(15000, 30000, 1, 50)))


def sol_max_spanning(s):
    n, e, _ = read_w(s)
    tot, _ = kruskal(n, [(u, v, -w) for u, v, w in e])
    return str(-1 if tot is None else -tot)


add('mst-c-max-spanning', 'The most valuable network', T, 'kruskal', 1300, ['mst', 'kruskal', 'union-find'],
    '<p>Every possible link between two offices has a value. Keep links so that all offices stay connected and no link is wasted on a loop (exactly n − 1 links), with the <b>largest</b> total value. Print -1 if the offices can\'t all be connected.</p>',
    WSPEC + '<p>1 ≤ w ≤ 10<sup>9</sup>. 1 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>One integer: the largest total value, or -1.</p>', sol_max_spanning,
    [wtext(4, [(1, 2, 3), (2, 3, 1), (1, 3, 4), (3, 4, 2), (2, 4, 5)])],
    [wtext(1, []), wtext(3, [(1, 2, 5)]), wtext(2, [(1, 2, 7), (1, 2, 3)])],
    lambda: (lambda n: wtext(n, rand_w(n, random.randint(n - 1, 3 * n), 1, 10 ** 9, connected=random.random() < 0.85)))(random.randint(2, 300)),
    large=lambda: wtext(15000, rand_w(15000, 30000, 1, 10 ** 9)))


def sol_clusters(s):
    n, e, rest = read_w(s)
    k = int(rest[0])
    d = DSU(n)
    for u, v, w in sorted(e, key=lambda x: x[2]):
        if d.find(u) == d.find(v):
            continue
        if d.groups == k:
            return str(w)
        d.union(u, v)
    return '-1'


def gen_clusters(n, m, hi):
    e = rand_w(n, m, 1, hi)
    return wtext(n, e, str(random.randint(2, n)))


add('mst-c-clusters', 'Split into k teams', T, 'kruskal', 1700, ['mst', 'kruskal', 'clustering'],
    '<p>Students are nodes, and an edge u–v of weight w means u and v are w apart. Split all n students into exactly k non-empty teams. The <b>gap</b> of a split is the smallest weight of an edge whose ends are in different teams. Make the gap as large as possible and print it. The graph is connected, so some edge always crosses between teams.</p>',
    WSPEC + '<p>The last line has k (2 ≤ k ≤ n). The graph is connected. 1 ≤ w ≤ 10<sup>9</sup>; 2 ≤ n ≤ 10<sup>5</sup>, n − 1 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>One integer: the largest possible gap.</p>', sol_clusters,
    [wtext(5, [(1, 2, 1), (2, 3, 2), (3, 4, 7), (4, 5, 1), (1, 5, 9), (2, 4, 8)], '2')],
    [wtext(2, [(1, 2, 5)], '2'), wtext(3, [(1, 2, 4), (2, 3, 4), (1, 3, 4)], '3')],
    lambda: (lambda n: gen_clusters(n, random.randint(n - 1, 3 * n), random.choice([5, 10 ** 9])))(random.randint(2, 300)),
    large=lambda: gen_clusters(15000, 30000, 10 ** 9), viz='mst-clusters')


def sol_some_built(s):
    t = s.split()
    n, m = int(t[0]), int(t[1])
    d = DSU(n)
    rest = []
    for i in range(m):
        u, v, w, b = (int(x) for x in t[2 + 4 * i:6 + 4 * i])
        if b:
            d.union(u, v)
        else:
            rest.append((w, u, v))
    tot = 0
    for w, u, v in sorted(rest):
        if d.union(u, v):
            tot += w
    return str(tot if d.groups == 1 else -1)


def gen_some_built(n, m, p_built, connected=True):
    e = rand_w(n, m, 1, 10 ** 9, connected=connected)
    return f'{n} {len(e)}\n' + ''.join(f'{u} {v} {w} {int(random.random() < p_built)}\n' for u, v, w in e)


add('mst-c-some-built', 'Some roads already exist', T, 'kruskal', 1500, ['mst', 'kruskal', 'union-find'],
    '<p>Each road u–v has a cost w and a flag b. Roads with b = 1 already exist and cost nothing (you keep them all). Roads with b = 0 can be built for w. What is the least you must spend so every town can reach every other? Print -1 if impossible.</p>',
    '<p>The first line has n and m. Each of the next m lines has <code>u v w b</code>. 1 ≤ w ≤ 10<sup>9</sup>, b is 0 or 1. 1 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>One integer: the least cost, or -1.</p>', sol_some_built,
    ['4 5\n1 2 5 1\n2 3 4 0\n1 3 1 0\n3 4 6 0\n2 4 7 1\n'],
    ['1 0\n', '2 1\n1 2 9 1\n', '3 1\n1 2 3 0\n'],
    lambda: (lambda n: gen_some_built(n, random.randint(n - 1, 3 * n), random.random() * 0.5, random.random() < 0.85))(random.randint(2, 300)),
    large=lambda: gen_some_built(15000, 30000, 0.2))

# ───────────────────────── Prim ─────────────────────────


def sol_prim_table(s):
    t = s.split()
    n = int(t[0])
    a = [list(map(int, t[1 + i * n:1 + (i + 1) * n])) for i in range(n)]
    best = [INF] * n
    done = [False] * n
    best[0] = 0
    tot = 0
    for _ in range(n):
        u = -1
        for v in range(n):
            if not done[v] and (u < 0 or best[v] < best[u]):
                u = v
        done[u] = True
        tot += best[u]
        row = a[u]
        for v in range(n):
            if not done[v] and row[v] < best[v]:
                best[v] = row[v]
    return str(tot)


def gen_table(n, hi):
    a = [[0] * n for _ in range(n)]
    for i in range(n):
        for j in range(i + 1, n):
            a[i][j] = a[j][i] = random.randint(1, hi)
    return f'{n}\n' + ''.join(fmt(r) + '\n' for r in a)


add('mst-c-prim-table', 'Wiring every building', T, 'prim', 1500, ['mst', 'prim', 'dense graph'],
    '<p>Every pair of the n buildings can be joined by a cable; the table gives each cable\'s cost. Join all buildings at the smallest total cost. With n² cables, the O(n²) version of Prim\'s algorithm is the right tool.</p>',
    '<p>The first line has n. Then n lines of n integers: a<sub>ij</sub> is the cost of a cable between i and j (a<sub>ij</sub> = a<sub>ji</sub>, a<sub>ii</sub> = 0, otherwise 1 … 10<sup>6</sup>). 1 ≤ n ≤ 1000.</p>',
    '<p>One integer: the smallest total cost.</p>', sol_prim_table,
    ['4\n0 2 6 3\n2 0 4 5\n6 4 0 1\n3 5 1 0\n'],
    ['1\n0\n', '2\n0 9\n9 0\n'],
    lambda: gen_table(random.randint(1, 40), random.choice([3, 10 ** 6])),
    large=lambda: gen_table(350, 999), viz='mst-prim-dense')


def sol_points(s):
    t = s.split()
    n = int(t[0])
    xs = [int(t[1 + 2 * i]) for i in range(n)]
    ys = [int(t[2 + 2 * i]) for i in range(n)]
    best = [INF] * n
    done = [False] * n
    best[0] = 0
    tot = 0
    for _ in range(n):
        u = -1
        bu = INF
        for v in range(n):
            if not done[v] and best[v] < bu:
                u, bu = v, best[v]
        done[u] = True
        tot += bu
        x, y = xs[u], ys[u]
        for v in range(n):
            if not done[v]:
                c = abs(xs[v] - x) + abs(ys[v] - y)
                if c < best[v]:
                    best[v] = c
    return str(tot)


def gen_points(n, r):
    return f'{n}\n' + ''.join(f'{random.randint(-r, r)} {random.randint(-r, r)}\n' for _ in range(n))


add('mst-c-points', 'Connect all the points', T, 'prim', 1600, ['mst', 'prim', 'dense graph', 'geometry'],
    '<p>n points are given on a grid. Joining two points costs their Manhattan distance |x<sub>1</sub> − x<sub>2</sub>| + |y<sub>1</sub> − y<sub>2</sub>|. What is the least total cost to join all points (directly or through others)?</p>',
    '<p>The first line has n. Each of the next n lines has <code>x y</code> (|x|, |y| ≤ 10<sup>6</sup>; points may repeat). 1 ≤ n ≤ 1500.</p>',
    '<p>One integer: the least total cost.</p>', sol_points,
    ['5\n0 0\n2 2\n3 10\n5 2\n7 0\n'],
    ['1\n4 4\n', '3\n1 1\n1 1\n1 1\n', '2\n-1000000 -1000000\n1000000 1000000\n'],
    lambda: gen_points(random.randint(1, 80), random.choice([5, 10 ** 6])),
    large=lambda: gen_points(1000, 10 ** 6), viz='mst-prim')


def sol_wells(s):
    t = s.split()
    n, m = int(t[0]), int(t[1])
    e = [(0, i + 1, int(t[2 + i])) for i in range(n)]
    for i in range(m):
        u, v, w = (int(x) for x in t[2 + n + 3 * i:5 + n + 3 * i])
        e.append((u, v, w))
    d = DSU(n)
    tot = 0
    for u, v, w in sorted(e, key=lambda x: x[2]):
        if d.union(u, v):
            tot += w
    return str(tot)


def gen_wells(n, m):
    return f'{n} {m}\n' + fmt([random.randint(1, 10 ** 5) for _ in range(n)]) + '\n' + ''.join(f'{u} {v} {w}\n' for u, v, w in rand_w(n, m, 1, 10 ** 5, connected=False)) if n > 1 else f'{n} 0\n{random.randint(1, 10 ** 5)}\n'


add('mst-c-wells', 'Wells and pipes', T, 'prim', 1600, ['mst', 'kruskal', 'virtual node'],
    '<p>Every house needs water. House i can dig its own well for c<sub>i</sub>, or be joined by a pipe to a house that has water. Pipe u–v costs w. What is the least total cost so that every house has water?</p><p>Hint: add an imaginary node 0, the ground water, joined to house i by an edge of cost c<sub>i</sub>.</p>',
    '<p>The first line has n and m, the second line c<sub>1</sub> … c<sub>n</sub>. Each of the next m lines has <code>u v w</code>. All costs are 1 … 10<sup>5</sup>. 1 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 10<sup>5</sup>.</p>',
    '<p>One integer: the least total cost.</p>', sol_wells,
    ['3 2\n1 2 2\n1 2 1\n2 3 1\n', '4 3\n5 9 9 9\n1 2 3\n1 3 20\n3 4 1\n'],
    ['1 0\n7\n', '2 1\n1 1\n1 2 5\n'],
    lambda: (lambda n: gen_wells(n, random.randint(0, 3 * n)))(random.randint(1, 300)),
    large=lambda: gen_wells(15000, 30000))

# ───────────────────────── MST properties ─────────────────────────


def sol_cable(s):
    n, e, _ = read_w(s)
    tot, picked = kruskal(n, e)
    if tot is None:
        return '-1'
    return str(max((e[i][2] for i in picked), default=0))


add('mst-c-cable', 'The most expensive cable', T, 'mst-properties', 1300, ['mst', 'minimax', 'kruskal'],
    '<p>Connect all n computers using some of the m possible cables. You don\'t care about the total; you want the <b>most expensive single cable you use</b> to be as cheap as possible. Print that cost (0 if n = 1), or -1 if the computers can\'t all be connected.</p>',
    WSPEC + '<p>1 ≤ w ≤ 10<sup>9</sup>. 1 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>One integer.</p>', sol_cable,
    [wtext(4, [(1, 2, 3), (2, 3, 1), (1, 3, 4), (3, 4, 2), (2, 4, 5)])],
    [wtext(1, []), wtext(3, [(1, 2, 5)]), wtext(2, [(1, 2, 7), (1, 2, 3)])],
    lambda: (lambda n: wtext(n, rand_w(n, random.randint(n - 1, 3 * n), 1, 10 ** 9, connected=random.random() < 0.85)))(random.randint(2, 300)),
    large=lambda: wtext(15000, rand_w(15000, 30000, 1, 10 ** 9)))


def tree_of(n, e, picked):
    adj = [[] for _ in range(n + 1)]
    for i in picked:
        u, v, w = e[i]
        adj[u].append((v, w))
        adj[v].append((u, w))
    return adj


def sol_bottleneck(s):
    n, e, rest = read_w(s)
    q = int(rest[0])
    _, picked = kruskal(n, e)
    mx = path_max(n, tree_of(n, e, picked))
    out = []
    for i in range(q):
        a, b = int(rest[1 + 2 * i]), int(rest[2 + 2 * i])
        out.append(mx[a][b])
    return '\n'.join(map(str, out))


def gen_bottleneck(n, m, q, hi):
    e = rand_w(n, m, 1, hi)
    qs = ''.join(f'{random.randint(1, n)} {random.randint(1, n)}\n' for _ in range(q))
    return wtext(n, e, f'{q}\n{qs}')


add('mst-c-bottleneck', 'The gentlest route', T, 'mst-properties', 1600, ['mst', 'minimax', 'bottleneck'],
    '<p>Each road has a slope. For each question <code>a b</code>, find a route from a to b whose <b>steepest road</b> is as gentle as possible, and print that steepest slope (0 when a = b). The roads join all towns.</p><p>Hint: the path between a and b in a minimum spanning tree is such a route.</p>',
    WSPEC + '<p>Then a line with q, and q lines <code>a b</code>. The graph is connected. 1 ≤ w ≤ 10<sup>9</sup>; 1 ≤ n ≤ 1500, n − 1 ≤ m ≤ 10<sup>4</sup>, 1 ≤ q ≤ 10<sup>5</sup>.</p>',
    '<p>For each question, the answer on its own line.</p>', sol_bottleneck,
    [wtext(4, [(1, 2, 4), (2, 3, 2), (1, 3, 7), (3, 4, 5), (2, 4, 9)], '3\n1 4\n4 2\n3 3\n')],
    [wtext(1, [], '1\n1 1\n'), wtext(2, [(1, 2, 8), (1, 2, 3)], '1\n2 1\n')],
    lambda: (lambda n: gen_bottleneck(n, random.randint(n - 1, 3 * n), random.randint(1, 50), random.choice([9, 10 ** 9])))(random.randint(2, 120)),
    large=lambda: gen_bottleneck(700, 4000, 25000, 10 ** 9), viz='mst-path-max')


def sol_unique(s):
    n, e, _ = read_w(s)
    d = DSU(n)
    es = sorted(e, key=lambda x: x[2])
    tot, unique, i = 0, True, 0
    while i < len(es):
        j = i
        while j < len(es) and es[j][2] == es[i][2]:
            j += 1
        cand = sum(1 for u, v, w in es[i:j] if d.find(u) != d.find(v))
        used = 0
        for u, v, w in es[i:j]:
            if d.union(u, v):
                used += 1
                tot += w
        if cand > used:
            unique = False
        i = j
    return f'{tot}\n' + ('UNIQUE' if unique else 'NOT UNIQUE')


add('mst-c-unique', 'Only one best network?', T, 'mst-properties', 1800, ['mst', 'kruskal', 'uniqueness'],
    '<p>Find the cost of a minimum spanning tree of a connected graph, and say whether it is the only one: is there exactly one set of edges that reaches that cost?</p>',
    WSPEC + '<p>The graph is connected (there may be repeated edges, which count as different edges). 1 ≤ w ≤ 10<sup>9</sup>; 1 ≤ n ≤ 10<sup>5</sup>, n − 1 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>The cost on the first line, then UNIQUE or NOT UNIQUE.</p>', sol_unique,
    [wtext(3, [(1, 2, 1), (2, 3, 2), (1, 3, 2)]), wtext(4, [(1, 2, 1), (2, 3, 2), (3, 4, 3), (1, 4, 4)])],
    [wtext(1, []), wtext(2, [(1, 2, 5), (1, 2, 5)]), wtext(3, [(1, 2, 1), (2, 3, 1), (1, 3, 2)])],
    lambda: (lambda n: wtext(n, rand_w(n, random.randint(n - 1, 3 * n), 1, random.choice([3, 20, 10 ** 9]))))(random.randint(2, 300)),
    large=lambda: wtext(15000, rand_w(15000, 30000, 1, 10 ** 6)))


def path_max2(n, tree_adj):
    """For each pair: the largest edge on the tree path, and the largest edge strictly smaller than it (-1 if none)."""
    m1, m2 = [], []
    for s in range(n + 1):
        r1, r2 = [-1] * (n + 1), [-1] * (n + 1)
        if s:
            seen = [False] * (n + 1)
            seen[s] = True
            st = [s]
            while st:
                u = st.pop()
                for v, w in tree_adj[u]:
                    if not seen[v]:
                        seen[v] = True
                        vals = (r1[u], r2[u], w)
                        a = max(vals)
                        r1[v], r2[v] = a, max((x for x in vals if x < a), default=-1)
                        st.append(v)
        m1.append(r1)
        m2.append(r2)
    return m1, m2


def sol_second(s):
    n, e, _ = read_w(s)
    tot, picked = kruskal(n, e)
    inmst = set(picked)
    m1, m2 = path_max2(n, tree_of(n, e, picked))
    best = None
    for i, (u, v, w) in enumerate(e):
        if i in inmst or u == v:
            continue
        if w > m1[u][v]:
            c = tot - m1[u][v] + w
        elif m2[u][v] >= 0:
            c = tot - m2[u][v] + w
        else:
            continue
        if c > tot and (best is None or c < best):
            best = c
    return str(-1 if best is None else best)


def gen_second(n, m, hi):
    return wtext(n, rand_w(n, m, 1, hi))


add('mst-c-second', 'The second-best network', T, 'mst-properties', 2000, ['mst', 'second best', 'path maximum'],
    '<p>In a connected graph, find the smallest cost of a spanning tree that costs <b>strictly more</b> than the minimum spanning tree. Print -1 if every spanning tree costs the same.</p><p>Hint: the second-best tree differs from a minimum one by a single swap: add one non-tree edge and remove the largest tree edge on the loop it makes (or, if that one weighs the same, the largest that weighs less).</p>',
    WSPEC + '<p>The graph is connected. 1 ≤ w ≤ 10<sup>9</sup>; 1 ≤ n ≤ 1500, n − 1 ≤ m ≤ 10<sup>4</sup>.</p>',
    '<p>One integer.</p>', sol_second,
    [wtext(4, [(1, 2, 1), (2, 3, 2), (3, 4, 3), (1, 4, 4), (1, 3, 3)])],
    [wtext(1, []), wtext(2, [(1, 2, 5)]), wtext(2, [(1, 2, 5), (1, 2, 5)]), wtext(3, [(1, 2, 2), (2, 3, 2), (1, 3, 2)]), wtext(3, [(1, 2, 1), (2, 3, 3), (1, 3, 3), (1, 2, 5)])],
    lambda: (lambda n: gen_second(n, random.randint(n - 1, 3 * n), random.choice([3, 10, 10 ** 9])))(random.randint(2, 120)),
    large=lambda: gen_second(600, 6000, 10 ** 9), viz='mst-swap')


def sol_edge_queries(s):
    n, e, rest = read_w(s)
    q = int(rest[0])
    tot, picked = kruskal(n, e)
    mx = path_max(n, tree_of(n, e, picked))
    out = []
    for i in range(q):
        a, b, w = int(rest[1 + 3 * i]), int(rest[2 + 3 * i]), int(rest[3 + 3 * i])
        out.append(tot - mx[a][b] + w if w < mx[a][b] else tot)
    return '\n'.join(map(str, out))


def gen_edge_queries(n, m, q, hi):
    e = rand_w(n, m, 1, hi)
    qs = ''.join(f'{random.randint(1, n)} {random.randint(1, n)} {random.randint(1, hi)}\n' for _ in range(q))
    return wtext(n, e, f'{q}\n{qs}')


add('mst-c-edge-queries', 'What if we add this road?', T, 'mst-properties', 1700, ['mst', 'path maximum'],
    '<p>A connected graph is given. Each question proposes one new road <code>a b w</code>. If it were added (on its own; questions don\'t add up), what would the minimum spanning tree cost?</p><p>Hint: the new road helps only by replacing the largest edge on the tree path between a and b.</p>',
    WSPEC + '<p>Then q, and q lines <code>a b w</code>. The graph is connected. 1 ≤ w ≤ 10<sup>9</sup>; 1 ≤ n ≤ 1500, n − 1 ≤ m ≤ 10<sup>4</sup>, 1 ≤ q ≤ 10<sup>5</sup>.</p>',
    '<p>For each question, the new cost on its own line.</p>', sol_edge_queries,
    [wtext(4, [(1, 2, 4), (2, 3, 2), (1, 3, 7), (3, 4, 5), (2, 4, 9)], '3\n1 4 1\n2 3 5\n4 4 1\n')],
    [wtext(1, [], '1\n1 1 3\n'), wtext(2, [(1, 2, 8)], '2\n1 2 8\n2 1 3\n')],
    lambda: (lambda n: gen_edge_queries(n, random.randint(n - 1, 3 * n), random.randint(1, 50), random.choice([9, 10 ** 9])))(random.randint(2, 120)),
    large=lambda: gen_edge_queries(700, 4000, 20000, 10 ** 9))


def kruskal_skip(n, es, skip=-1, force=-1):
    d = DSU(n)
    tot = 0
    if force >= 0:
        u, v, w = es[force]
        d.union(u, v)
        tot += w
    for i in sorted(range(len(es)), key=lambda i: es[i][2]):
        if i == skip or i == force:
            continue
        u, v, w = es[i]
        if d.union(u, v):
            tot += w
    return tot if d.groups == 1 else None


def sol_critical(s):
    n, e, _ = read_w(s)
    best = kruskal_skip(n, e)
    out = []
    for i, (u, v, w) in enumerate(e):
        if u == v:
            out.append('N')
            continue
        without = kruskal_skip(n, e, skip=i)
        if without is None or without > best:
            out.append('C')
        elif kruskal_skip(n, e, force=i) == best:
            out.append('P')
        else:
            out.append('N')
    return ''.join(out)


add('mst-c-critical', 'Critical and optional edges', T, 'mst-properties', 1800, ['mst', 'kruskal', 'classification'],
    '<p>In a connected graph, classify every edge. <b>C</b> (critical): every minimum spanning tree uses it. <b>P</b> (possible): some minimum spanning trees use it, but not all. <b>N</b> (never): no minimum spanning tree uses it.</p><p>Hint: an edge is critical if leaving it out makes the best cost go up (or disconnects the graph). Otherwise it is possible if forcing it in still gives the best cost.</p>',
    WSPEC + '<p>The graph is connected (u = v may appear; such a loop is never used). 1 ≤ w ≤ 1000; 2 ≤ n ≤ 200, n − 1 ≤ m ≤ 600.</p>',
    '<p>A string of m letters, one per edge in input order.</p>', sol_critical,
    [wtext(4, [(1, 2, 1), (2, 3, 1), (3, 4, 2), (1, 4, 2), (1, 3, 3)])],
    [wtext(2, [(1, 2, 5)]), wtext(2, [(1, 2, 5), (1, 2, 5)]), wtext(2, [(1, 2, 3), (1, 2, 5), (1, 1, 1)])],
    lambda: (lambda n: wtext(n, rand_w(n, random.randint(n - 1, 3 * n), 1, random.choice([2, 5, 1000]))))(random.randint(2, 60)),
    large=lambda: wtext(200, rand_w(200, 600, 1, 30)), viz='mst-swap')
