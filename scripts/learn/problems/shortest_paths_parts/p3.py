# Lessons: dag-paths, state-graphs, cheatsheet (mixed practice).

MOD = 10 ** 9 + 7


def topo_order(n, e):
    adj = [[] for _ in range(n + 1)]
    ind = [0] * (n + 1)
    for u, v, w in e:
        adj[u].append((v, w))
        ind[v] += 1
    q = [x for x in range(1, n + 1) if ind[x] == 0]
    for u in q:
        for v, w in adj[u]:
            ind[v] -= 1
            if ind[v] == 0:
                q.append(v)
    return q, adj


def wdag(n, m, lo, hi):
    """A weighted DAG with a path 1 → … → n likely; labels shuffled except 1 first and n last."""
    mid = list(range(2, n))
    random.shuffle(mid)
    order = [1] + mid + [n]
    e = []
    for i in range(1, n):
        e.append((order[random.randint(max(0, i - 3), i - 1)], order[i], random.randint(lo, hi)))
    while len(e) < m:
        i, j = sorted(random.sample(range(n), 2))
        e.append((order[i], order[j], random.randint(lo, hi)))
    random.shuffle(e)
    return e

# ───────────────────────── Paths in DAGs ─────────────────────────


def sol_dag_count(s):
    n, e, _ = read_w(s)
    order, adj = topo_order(n, e)
    d = [INF] * (n + 1)
    c = [0] * (n + 1)
    d[1], c[1] = 0, 1
    for u in order:
        if d[u] == INF:
            continue
        for v, w in adj[u]:
            if d[u] + w < d[v]:
                d[v], c[v] = d[u] + w, c[u]
            elif d[u] + w == d[v]:
                c[v] = (c[v] + c[u]) % MOD
    return '-1' if d[n] == INF else f"{d[n]} {c[n]}"


add('sp-c-dag-count', 'Cheapest routes in a DAG', T, 'dag-paths', 1500, ['graphs', 'dag', 'shortest paths', 'counting'],
    '<p>Arrows of a DAG have weights, possibly negative. Find the smallest total weight of a path from node 1 to node n, and how many paths reach that weight (modulo 10<sup>9</sup>+7). Print -1 if node n can\'t be reached.</p>',
    WDSPEC + '<p>The graph has no cycle. −10<sup>6</sup> ≤ w ≤ 10<sup>6</sup>. 2 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>Two integers, or -1.</p>', sol_dag_count,
    [wtext(4, [(1, 2, 1), (1, 3, 2), (2, 4, 2), (3, 4, 1), (2, 3, 1), (1, 4, 4)])],
    [wtext(2, []), wtext(2, [(1, 2, -5), (1, 2, -5)]), wtext(3, [(1, 3, 0), (1, 2, -1), (2, 3, 1)])],
    lambda: (lambda n: wtext(n, wdag(n, random.randint(n, 3 * n), random.choice([-2, 1]), 3)))(random.randint(2, 300)),
    large=lambda: wtext(20000, wdag(20000, 25000, -1, 2)), viz='sp-dag')


def sol_dag_two(s):
    n, e, _ = read_w(s)
    order, adj = topo_order(n, e)
    best = [None] * (n + 1)
    best[1] = (0, 0)
    for u in order:
        if best[u] is None:
            continue
        cu, ku = best[u]
        for v, w in adj[u]:
            cand = (cu + w, ku + 1)
            if best[v] is None or cand < best[v]:
                best[v] = cand
    return '-1' if best[n] is None else f"{best[n][0]} {best[n][1]}"


add('sp-c-dag-two', 'Cheapest, then fewest steps', T, 'dag-paths', 1500, ['graphs', 'dag', 'shortest paths'],
    '<p>In a weighted DAG (negative weights allowed), find a path from node 1 to node n with the smallest total weight; among those, the fewest arrows. Print the weight and the number of arrows, or -1 if n can\'t be reached.</p><p>Hint: compare (weight, arrows) pairs; the same one-pass relaxation still works.</p>',
    WDSPEC + '<p>The graph has no cycle. −10<sup>6</sup> ≤ w ≤ 10<sup>6</sup>. 2 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>Two integers, or -1.</p>', sol_dag_two,
    [wtext(4, [(1, 2, 1), (2, 3, 1), (3, 4, 0), (1, 4, 2), (1, 3, 3)])],
    [wtext(2, []), wtext(2, [(1, 2, 3)]), wtext(3, [(1, 2, 0), (2, 3, 0), (1, 3, 0)])],
    lambda: (lambda n: wtext(n, wdag(n, random.randint(n, 3 * n), -2, 3)))(random.randint(2, 300)),
    large=lambda: wtext(20000, wdag(20000, 25000, -1, 2)))

# ───────────────────────── State graphs ─────────────────────────


def sol_discount(s):
    n, e, _ = read_w(s)
    adj = wadj(n, e, directed=True)
    d = [[INF, INF] for _ in range(n + 1)]
    d[1][0] = 0
    pq = [(0, 1, 0)]
    while pq:
        du, u, k = heapq.heappop(pq)
        if du > d[u][k]:
            continue
        for v, w in adj[u]:
            if du + w < d[v][k]:
                d[v][k] = du + w
                heapq.heappush(pq, (du + w, v, k))
            if k == 0 and du + w // 2 < d[v][1]:
                d[v][1] = du + w // 2
                heapq.heappush(pq, (du + w // 2, v, 1))
    return str(min(d[n]))


add('sp-c-coupon', 'One half-price ticket', T, 'state-graphs', 1700, ['graphs', 'dijkstra', 'state graph'],
    '<p>You have one coupon that halves the price of a single flight (rounded down). What is the cheapest way from city 1 to city n? City n can be reached.</p><p>Hint: a state is (city, coupon used?). Each flight is two arrows in the state graph: pay full and keep the coupon, or pay half and use it.</p>',
    WDSPEC + '<p>1 ≤ w ≤ 10<sup>9</sup>. 2 ≤ n ≤ 10<sup>5</sup>, 1 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>One integer.</p>', sol_discount,
    [wtext(3, [(1, 2, 3), (2, 3, 1), (1, 3, 7), (2, 1, 5)])],
    [wtext(2, [(1, 2, 1)]), wtext(2, [(1, 2, 9), (1, 2, 5)]), wtext(3, [(1, 2, 10), (2, 3, 10), (1, 3, 30)])],
    lambda: (lambda n: wtext(n, rand_w(n, random.randint(n - 1, 3 * n), 1, random.choice([20, 10 ** 9]), directed=True)))(random.randint(2, 300)),
    large=lambda: wtext(15000, rand_w(15000, 25000, 1, 10 ** 9, directed=True)), viz='sp-coupon')


def sol_fuel(s):
    t = s.split()
    n, m, cap = int(t[0]), int(t[1]), int(t[2])
    price = [0] + [int(x) for x in t[3:3 + n]]
    p = 3 + n
    adj = [[] for _ in range(n + 1)]
    for i in range(m):
        u, v, w = int(t[p + 3 * i]), int(t[p + 3 * i + 1]), int(t[p + 3 * i + 2])
        adj[u].append((v, w))
        adj[v].append((u, w))
    d = [[INF] * (cap + 1) for _ in range(n + 1)]
    d[1][0] = 0
    pq = [(0, 1, 0)]
    while pq:
        c, u, f = heapq.heappop(pq)
        if c > d[u][f]:
            continue
        if u == n:
            return str(c)
        if f < cap and c + price[u] < d[u][f + 1]:
            d[u][f + 1] = c + price[u]
            heapq.heappush(pq, (c + price[u], u, f + 1))
        for v, w in adj[u]:
            if f >= w and c < d[v][f - w]:
                d[v][f - w] = c
                heapq.heappush(pq, (c, v, f - w))
    return '-1'


def fuel_text(n, m, cap):
    e = rand_w(n, m, 1, max(1, cap // 2), connected=random.random() < 0.9, multi=False)
    pr = [random.randint(1, 20) for _ in range(n)]
    return f"{n} {len(e)} {cap}\n" + fmt(pr) + '\n' + ''.join(f"{u} {v} {w}\n" for u, v, w in e)


add('sp-c-fuel', 'Cheapest road trip', T, 'state-graphs', 2000, ['graphs', 'dijkstra', 'state graph'],
    '<p>A car with a tank of C litres starts empty in town 1 and must reach town n. Fuel in town i costs p<sub>i</sub> per litre; a road of length w uses w litres. You can buy any whole number of litres in any town, but never more than the tank holds. What is the cheapest trip? Print -1 if it is impossible.</p><p>Hint: a state is (town, litres in the tank). Buying one litre and driving a road are the two kinds of move.</p>',
    '<p>The first line has n, m and C. The second line has p<sub>1</sub> … p<sub>n</sub> (1 ≤ p<sub>i</sub> ≤ 100). Then m lines <code>u v w</code>: two-way roads (1 ≤ w ≤ C). 2 ≤ n ≤ 100, 0 ≤ m ≤ 1000, 1 ≤ C ≤ 100.</p>',
    '<p>One integer.</p>', sol_fuel,
    ["4 4 10\n10 1 20 5\n1 2 2\n2 3 5\n3 4 4\n2 4 9\n"],
    ["2 1 5\n3 3\n1 2 5\n", "2 0 5\n1 1\n", "3 2 4\n5 1 9\n1 2 1\n2 3 4\n"],
    lambda: fuel_text(random.randint(2, 40), random.randint(1, 80), random.randint(1, 30)),
    large=lambda: fuel_text(100, 600, 100))


def sol_keys(s):
    t = s.split()
    r, c = int(t[0]), int(t[1])
    g = t[2:2 + r]
    start = next((y, x) for y in range(r) for x in range(c) if g[y][x] == '@')
    keys = sum(1 for row in g for ch in row if ch.islower())
    full = (1 << keys) - 1
    seen = set([(start[0], start[1], 0)])
    q = deque([(start[0], start[1], 0, 0)])
    while q:
        y, x, mask, d = q.popleft()
        if mask == full:
            return str(d)
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if not (0 <= ny < r and 0 <= nx < c):
                continue
            ch = g[ny][nx]
            if ch == '#':
                continue
            nm = mask
            if ch.isupper() and not (mask >> (ord(ch) - 65)) & 1:
                continue
            if ch.islower():
                nm |= 1 << (ord(ch) - 97)
            if (ny, nx, nm) not in seen:
                seen.add((ny, nx, nm))
                q.append((ny, nx, nm, d + 1))
    return '-1'


def keys_text(r, c, k, p):
    g = [['#' if random.random() < p else '.' for _ in range(c)] for _ in range(r)]
    cells = random.sample(range(r * c), 1 + 2 * k)
    y, x = divmod(cells[0], c)
    g[y][x] = '@'
    for i in range(k):
        y, x = divmod(cells[1 + i], c)
        g[y][x] = chr(97 + i)
        y, x = divmod(cells[1 + k + i], c)
        g[y][x] = chr(65 + i)
    return f"{r} {c}\n" + '\n'.join(''.join(row) for row in g) + '\n'


add('sp-c-keys', 'Collect every key', T, 'state-graphs', 2000, ['graphs', 'bfs', 'state graph', 'bitmask'],
    '<p>A maze has walls (#), open cells (.), your start (@), keys (lowercase letters) and locked doors (the matching uppercase letters). You can pass a door only after picking up its key. What is the fewest steps to collect <b>all</b> the keys? Print -1 if it can\'t be done.</p><p>Hint: BFS where a state is (cell, set of keys held), with the set as a bitmask.</p>',
    '<p>The first line has r and c (1 ≤ r, c ≤ 30). Then r lines of c characters. There are k keys a, b, … (1 ≤ k ≤ 6) and each door matches one of them.</p>',
    '<p>One integer.</p>', sol_keys,
    ["3 5\n@.a..\n###.#\nb.A.B\n", "1 3\n@Aa\n"],
    ["1 2\n@a\n", "3 3\n@#a\n###\n...\n"],
    lambda: keys_text(random.randint(2, 15), random.randint(2, 15), random.randint(1, 4), random.choice([0.1, 0.25])),
    large=lambda: keys_text(30, 30, 6, 0.2), viz='sp-keys')


def sol_obstacles(s):
    t = s.split()
    r, c, k = int(t[0]), int(t[1]), int(t[2])
    g = t[3:3 + r]
    best = [[-1] * c for _ in range(r)]
    best[0][0] = k
    q = deque([(0, 0, k, 0)])
    while q:
        y, x, left, d = q.popleft()
        if (y, x) == (r - 1, c - 1):
            return str(d)
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < r and 0 <= nx < c:
                nl = left - (g[ny][nx] == '1')
                if nl >= 0 and nl > best[ny][nx]:
                    best[ny][nx] = nl
                    q.append((ny, nx, nl, d + 1))
    return '-1'


def obst_text(r, c, k, p):
    g = [['1' if random.random() < p else '0' for _ in range(c)] for _ in range(r)]
    g[0][0] = g[r - 1][c - 1] = '0'
    return f"{r} {c} {k}\n" + '\n'.join(''.join(row) for row in g) + '\n'


add('sp-c-obstacles', 'Remove at most k rocks', T, 'state-graphs', 1700, ['graphs', 'bfs', 'state graph', 'grids'],
    '<p>A grid of 0 (free) and 1 (rock). You walk from the top-left to the bottom-right cell, one step up, down, left or right, and may blast through at most k rocks. What is the fewest steps? Print -1 if impossible.</p><p>Hint: BFS over (cell, blasts left). Arriving at a cell with more blasts left than before is the only arrival worth keeping.</p>',
    '<p>The first line has r, c and k (1 ≤ r, c ≤ 100, 0 ≤ k ≤ r·c). Then r lines of c digits. The corners are 0.</p>',
    '<p>One integer.</p>', sol_obstacles,
    ["5 3 1\n000\n110\n000\n011\n000\n", "3 3 1\n011\n111\n100\n"],
    ["1 1 0\n0\n", "2 2 0\n01\n10\n", "2 2 1\n01\n10\n"],
    lambda: (lambda r, c: obst_text(r, c, random.randint(0, 6), random.choice([0.2, 0.4, 0.6])))(random.randint(1, 25), random.randint(1, 25)),
    large=lambda: obst_text(100, 100, 30, 0.45))


def sol_even(s):
    n, e, _ = read_w(s)
    adj = wadj(n, e)
    d = [[INF, INF] for _ in range(n + 1)]
    d[1][0] = 0
    pq = [(0, 1, 0)]
    while pq:
        du, u, p = heapq.heappop(pq)
        if du > d[u][p]:
            continue
        for v, w in adj[u]:
            if du + w < d[v][1 - p]:
                d[v][1 - p] = du + w
                heapq.heappush(pq, (du + w, v, 1 - p))
    return '-1' if d[n][0] == INF else str(d[n][0])


add('sp-c-even-roads', 'An even number of roads', T, 'state-graphs', 1600, ['graphs', 'dijkstra', 'state graph'],
    '<p>Find the shortest walk from town 1 to town n that uses an <b>even</b> number of roads. Roads may be used more than once. Print -1 if no such walk exists.</p><p>Hint: a state is (town, parity of roads so far); every road flips the parity.</p>',
    WSPEC + '<p>1 ≤ w ≤ 10<sup>6</sup>. 2 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>One integer.</p>', sol_even,
    [wtext(4, [(1, 2, 1), (2, 4, 1), (1, 3, 5), (3, 4, 1), (1, 4, 1)]), wtext(2, [(1, 2, 3)])],
    [wtext(2, []), wtext(3, [(1, 2, 1), (2, 3, 2)]), wtext(3, [(1, 2, 1), (2, 3, 1), (1, 3, 5)])],
    lambda: (lambda n: wtext(n, rand_w(n, random.randint(n - 1, 3 * n), 1, 30, connected=random.random() < 0.9)))(random.randint(2, 300)),
    large=lambda: wtext(15000, rand_w(15000, 25000, 1, 10 ** 6)))


def sol_metro(s):
    t = s.split()
    n, m = int(t[0]), int(t[1])
    e = [(int(t[2 + 3 * i]), int(t[3 + 3 * i]), int(t[4 + 3 * i])) for i in range(m)]
    # state: (station, line). Riding along the same line is free; boarding a line costs 1.
    by = {}
    for u, v, c in e:
        by.setdefault((u, c), []).append(v)
        by.setdefault((v, c), []).append(u)
    lines_at = {}
    for (u, c) in by:
        lines_at.setdefault(u, []).append(c)
    if n == 1:
        return '0'
    dist = {}
    dq = deque()
    for c in lines_at.get(1, []):
        dist[(1, c)] = 1
        dq.append((1, c))
    while dq:
        u, c = dq.popleft()
        d = dist[(u, c)]
        if u == n:
            return str(d)
        for v in by[(u, c)]:
            if dist.get((v, c), INF) > d:
                dist[(v, c)] = d
                dq.appendleft((v, c))
        for c2 in lines_at[u]:
            if dist.get((u, c2), INF) > d + 1:
                dist[(u, c2)] = d + 1
                dq.append((u, c2))
    return '-1'


def metro_text(n, m, lines):
    e = []
    seen = set()
    for _ in range(lines):
        k = random.randint(2, min(n, 8))
        stops = random.sample(range(1, n + 1), k)
        c = random.randint(1, 10 ** 6)
        for a, b in zip(stops, stops[1:]):
            if (a, b, c) not in seen:
                seen.add((a, b, c))
                e.append((a, b, c))
    while len(e) < m:
        a, b = random.sample(range(1, n + 1), 2)
        e.append((a, b, random.randint(1, 10 ** 6)))
    random.shuffle(e)
    return f"{n} {len(e)}\n" + ''.join(f"{a} {b} {c}\n" for a, b, c in e)


add('sp-c-metro', 'Fewest lines', T, 'state-graphs', 1800, ['graphs', '0-1 bfs', 'state graph'],
    '<p>A metro has n stations. Each track joins two stations and belongs to one line (its colour). Riding along a line is free; every time you board a line, including the first, you buy a ticket. What is the fewest tickets to get from station 1 to station n? Print 0 if n = 1 and -1 if impossible.</p><p>Hint: a state is (station, line). Moving along the line costs 0; switching line at a station costs 1. That is 0-1 BFS.</p>',
    '<p>The first line has n and m. Each of the next m lines has <code>u v c</code>: a two-way track between u and v on line c (1 ≤ c ≤ 10<sup>6</sup>). 1 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>One integer.</p>', sol_metro,
    ["5 5\n1 2 7\n2 3 7\n3 5 7\n1 4 2\n4 5 3\n"],
    ["1 0\n", "2 0\n", "3 2\n1 2 1\n2 3 2\n", "3 3\n1 2 1\n2 3 2\n1 3 3\n"],
    lambda: (lambda n: metro_text(n, random.randint(0, n), random.randint(1, max(1, n // 3))))(random.randint(2, 200)),
    large=lambda: metro_text(15000, 18000, 2500))


def sol_trains(s):
    t = s.split()
    n, m = int(t[0]), int(t[1])
    adj = [[] for _ in range(n + 1)]
    for i in range(m):
        a, b, c, k = (int(x) for x in t[2 + 4 * i:6 + 4 * i])
        adj[a].append((b, c, k))
        adj[b].append((a, c, k))
    d = [INF] * (n + 1)
    d[1] = 0
    pq = [(0, 1)]
    while pq:
        du, u = heapq.heappop(pq)
        if du > d[u]:
            continue
        for v, c, k in adj[u]:
            dep = (du + k - 1) // k * k
            if dep + c < d[v]:
                d[v] = dep + c
                heapq.heappush(pq, (dep + c, v))
    return '-1' if d[n] == INF else str(d[n])


def trains_text(n, m, hi):
    e = rand_w(n, m, 1, hi, connected=random.random() < 0.9)
    return f"{n} {len(e)}\n" + ''.join(f"{u} {v} {w} {random.randint(1, hi)}\n" for u, v, w in e)


add('sp-c-trains', 'Trains on a timetable', T, 'state-graphs', 1700, ['graphs', 'dijkstra', 'time-dependent'],
    '<p>Each line between two stations runs trains in both directions at times 0, k, 2k, … and the ride takes c minutes. You start at station 1 at time 0. When is the earliest you can arrive at station n? Print -1 if never.</p><p>Hint: Dijkstra still works, because waiting never helps you arrive earlier: if you reach a station sooner, you catch the same or an earlier train. The departure time is the next multiple of k.</p>',
    '<p>The first line has n and m. Each of the next m lines has <code>a b c k</code> (1 ≤ c, k ≤ 10<sup>9</sup>). 2 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 10<sup>5</sup>.</p>',
    '<p>One integer.</p>', sol_trains,
    ["3 2\n1 2 2 3\n2 3 4 5\n", "3 2\n1 2 2 3\n2 3 4 1\n"],
    ["2 0\n", "2 1\n1 2 5 1000000000\n", "2 2\n1 2 100 1\n1 2 1 10\n"],
    lambda: trains_text(random.randint(2, 300), random.randint(1, 900), random.choice([10, 10 ** 9])),
    large=lambda: trains_text(15000, 20000, 10 ** 9))

# ───────────────────────── Mixed practice ─────────────────────────


def sol_effort(s):
    t = s.split()
    r, c = int(t[0]), int(t[1])
    h = [int(x) for x in t[2:2 + r * c]]
    d = [INF] * (r * c)
    d[0] = 0
    pq = [(0, 0)]
    while pq:
        e, i = heapq.heappop(pq)
        if e > d[i]:
            continue
        y, x = divmod(i, c)
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < r and 0 <= nx < c:
                j = ny * c + nx
                ne = max(e, abs(h[j] - h[i]))
                if ne < d[j]:
                    d[j] = ne
                    heapq.heappush(pq, (ne, j))
    return str(d[r * c - 1])


def heights(r, c, hi):
    return f"{r} {c}\n" + '\n'.join(' '.join(str(random.randint(0, hi)) for _ in range(c)) for _ in range(r)) + '\n'


add('sp-c-min-effort', 'The gentlest hike', T, 'cheatsheet', 1600, ['graphs', 'dijkstra', 'minimax', 'grids'],
    '<p>A grid of heights. Walk from the top-left to the bottom-right cell, stepping up, down, left or right. The effort of a route is its <b>largest</b> height difference between two consecutive cells. What is the smallest possible effort?</p><p>Hint: Dijkstra where a route\'s cost is the max of its steps instead of the sum. It still works because the cost never decreases along a route.</p>',
    '<p>The first line has r and c (1 ≤ r, c ≤ 300). Then r lines of c heights (0 … 10<sup>6</sup>).</p>',
    '<p>One integer.</p>', sol_effort,
    ["3 3\n1 2 2\n3 8 2\n5 3 5\n"],
    ["1 1\n7\n", "1 3\n1 10 1\n", "2 2\n1 100\n2 3\n"],
    lambda: heights(random.randint(1, 30), random.randint(1, 30), random.choice([10, 10 ** 6])),
    large=lambda: heights(200, 200, 10 ** 6), viz='sp-min-effort')


def sol_widest(s):
    n, e, _ = read_w(s)
    adj = wadj(n, e)
    b = [-1] * (n + 1)
    b[1] = 10 ** 18
    pq = [(-b[1], 1)]
    while pq:
        nb, u = heapq.heappop(pq)
        if -nb < b[u]:
            continue
        for v, w in adj[u]:
            c = min(-nb, w)
            if c > b[v]:
                b[v] = c
                heapq.heappush(pq, (-c, v))
    return '-1' if b[n] < 0 else str(b[n])


add('sp-c-widest', 'The heaviest truck', T, 'cheatsheet', 1500, ['graphs', 'dijkstra', 'maximin'],
    '<p>Each bridge has a weight limit. What is the heaviest truck that can drive from town 1 to town n? A route allows the smallest limit on it, and you want the route whose smallest limit is largest. Print -1 if n can\'t be reached.</p><p>Hint: Dijkstra with a max-heap, where a route\'s value is the min of its limits.</p>',
    WSPEC + '<p>1 ≤ w ≤ 10<sup>9</sup>. 2 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>One integer.</p>', sol_widest,
    [wtext(4, [(1, 2, 5), (2, 4, 3), (1, 3, 4), (3, 4, 4)])],
    [wtext(2, []), wtext(2, [(1, 2, 7), (1, 2, 9)]), wtext(3, [(1, 2, 10), (2, 3, 1), (1, 3, 2)])],
    lambda: (lambda n: wtext(n, rand_w(n, random.randint(n - 1, 3 * n), 1, random.choice([20, 10 ** 9]), connected=random.random() < 0.9)))(random.randint(2, 300)),
    large=lambda: wtext(15000, rand_w(15000, 25000, 1, 10 ** 9)))


def sol_meet(s):
    n, e, rest = read_w(s)
    a, b = int(rest[0]), int(rest[1])
    adj = wadj(n, e)
    da = dijkstra(n, adj, a)
    db = dijkstra(n, adj, b)
    best = min(max(da[v], db[v]) for v in range(1, n + 1))
    return '-1' if best == INF else str(best)


add('sp-c-meet', 'Meet as soon as possible', T, 'cheatsheet', 1400, ['graphs', 'dijkstra'],
    '<p>Two friends start in towns a and b and drive at the same speed along the roads. They want to meet in some town as soon as possible; the first to arrive waits. What is the earliest meeting time? Print -1 if they can never meet.</p><p>Hint: one Dijkstra from each friend; the answer is the smallest max(d<sub>a</sub>(v), d<sub>b</sub>(v)) over all towns v.</p>',
    WSPEC + '<p>1 ≤ w ≤ 10<sup>6</sup>. The last line has a and b. 1 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>One integer.</p>', sol_meet,
    [wtext(5, [(1, 2, 2), (2, 3, 3), (3, 4, 2), (4, 5, 4), (1, 5, 9)], '1 4')],
    [wtext(1, [], '1 1'), wtext(2, [], '1 2'), wtext(2, [(1, 2, 6)], '1 2')],
    lambda: (lambda n: wtext(n, rand_w(n, random.randint(n - 1, 3 * n), 1, 50, connected=random.random() < 0.85), f"{random.randint(1, n)} {random.randint(1, n)}"))(random.randint(2, 300)),
    large=lambda: wtext(15000, rand_w(15000, 25000, 1, 10 ** 6), '1 15000'))
