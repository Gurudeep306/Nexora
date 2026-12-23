# Lessons: bfs-distances, dijkstra.

# ───────────────────────── BFS distances ─────────────────────────


def sol_bfs_dist(s):
    n, edges, _ = read_graph(s)
    adj = adj_of(n, edges, directed=True)
    d = [-1] * (n + 1)
    d[1] = 0
    q = deque([1])
    while q:
        u = q.popleft()
        for v in adj[u]:
            if d[v] < 0:
                d[v] = d[u] + 1
                q.append(v)
    return fmt(d[1:])


add('sp-c-bfs-dist', 'Fewest flights', T, 'bfs-distances', 900, ['graphs', 'bfs', 'shortest paths'],
    '<p>There are n airports and m one-way flights. For every airport, what is the fewest number of flights needed to reach it from airport 1? Print -1 if it can\'t be reached.</p>',
    '<p>The first line has n and m. Each of the next m lines has <code>u v</code>: a flight from u to v. 1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>n integers: the answers for airports 1 … n.</p>', sol_bfs_dist,
    [graph_text(5, [(1, 2), (2, 3), (1, 3), (3, 4)])],
    [graph_text(1, []), graph_text(3, [(2, 1), (3, 2)]), graph_text(4, [(1, 2), (2, 1), (2, 3), (3, 4), (4, 1)])],
    lambda: (lambda n: graph_text(n, rand_graph(n, random.randint(n // 2, 3 * n), directed=True)))(random.randint(2, 300)),
    large=lambda: graph_text(20000, rand_graph(20000, 25000, directed=True)))


def sol_subdivide(s):
    n, e, _ = read_w(s)
    d = dijkstra(n, wadj(n, e), 1)
    return dist_fmt(d, n)


add('sp-c-subdivide', 'Roads of length 1, 2 or 3', T, 'bfs-distances', 1200, ['graphs', 'bfs', 'shortest paths'],
    '<p>Roads have length 1, 2 or 3. Find the shortest distance from town 1 to every town (-1 if unreachable).</p><p>Hint: a road of length 3 is the same as three roads of length 1 through two new towns. Then plain BFS works.</p>',
    WSPEC + '<p>1 ≤ w ≤ 3. 1 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 10<sup>5</sup>.</p>',
    '<p>n integers: the distances to towns 1 … n.</p>', sol_subdivide,
    [wtext(4, [(1, 2, 3), (1, 3, 1), (3, 2, 1), (2, 4, 2)])],
    [wtext(1, []), wtext(3, [(2, 3, 3)]), wtext(2, [(1, 2, 3), (1, 2, 1)])],
    lambda: (lambda n: wtext(n, rand_w(n, random.randint(n - 1, 3 * n), 1, 3, connected=random.random() < 0.8)))(random.randint(2, 300)),
    large=lambda: wtext(15000, rand_w(15000, 20000, 1, 3)), viz='sp-subdivide')


def sol_min_hops_cost(s):
    n, e, _ = read_w(s)
    adj = wadj(n, e)
    hop = [-1] * (n + 1)
    cost = [INF] * (n + 1)
    hop[1], cost[1] = 0, 0
    q = deque([1])
    while q:
        u = q.popleft()
        for v, w in adj[u]:
            if hop[v] < 0:
                hop[v] = hop[u] + 1
                q.append(v)
            if hop[v] == hop[u] + 1 and cost[u] + w < cost[v]:
                cost[v] = cost[u] + w
    return '-1' if hop[n] < 0 else f"{hop[n]} {cost[n]}"


add('sp-c-min-hops-cost', 'Fewest stops, then cheapest', T, 'bfs-distances', 1500, ['graphs', 'bfs', 'dp'],
    '<p>Bus rides join towns, each with a fare. You want to go from town 1 to town n using the <b>fewest rides</b>; among those routes, pay the <b>least</b>. Print both numbers, or -1 if town n can\'t be reached.</p>',
    WSPEC + '<p>1 ≤ w ≤ 10<sup>6</sup>. 2 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>Two integers (rides and fare), or -1.</p>', sol_min_hops_cost,
    [wtext(4, [(1, 2, 1), (2, 4, 1), (1, 3, 5), (3, 4, 1), (1, 4, 100)]), wtext(4, [(1, 2, 1), (2, 4, 1), (1, 3, 5), (3, 4, 1)])],
    [wtext(2, []), wtext(2, [(1, 2, 7), (1, 2, 3)]), wtext(3, [(1, 3, 9), (1, 2, 1), (2, 3, 1)])],
    lambda: (lambda n: wtext(n, rand_w(n, random.randint(n, 3 * n), 1, 20, connected=random.random() < 0.85)))(random.randint(2, 300)),
    large=lambda: wtext(15000, rand_w(15000, 25000, 1, 10 ** 6)))


def sol_portals(s):
    t = s.split()
    r, c = int(t[0]), int(t[1])
    g = t[2:2 + r]
    cells = {}
    for y in range(r):
        for x in range(c):
            ch = g[y][x]
            if ch == 'S':
                st = (y, x)
            if ch.islower():
                cells.setdefault(ch, []).append((y, x))
    d = [[-1] * c for _ in range(r)]
    d[st[0]][st[1]] = 0
    q = deque([st])
    while q:
        y, x = q.popleft()
        if g[y][x] == 'E':
            return str(d[y][x])
        nxt = [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]
        if g[y][x].islower():
            nxt += cells.pop(g[y][x], [])
        for ny, nx in nxt:
            if 0 <= ny < r and 0 <= nx < c and g[ny][nx] != '#' and d[ny][nx] < 0:
                d[ny][nx] = d[y][x] + 1
                q.append((ny, nx))
    return '-1'


def portal_text(r, c, p, letters, per):
    g = [['#' if random.random() < p else '.' for _ in range(c)] for _ in range(r)]
    cells = random.sample(range(r * c), min(r * c, 2 + letters * per))
    for i, k in enumerate(cells):
        y, x = divmod(k, c)
        g[y][x] = 'S' if i == 0 else 'E' if i == 1 else chr(97 + (i - 2) % letters)
    return f"{r} {c}\n" + '\n'.join(''.join(row) for row in g) + '\n'


add('sp-c-portals', 'Portals', T, 'bfs-distances', 1600, ['graphs', 'bfs', 'grids'],
    '<p>A maze has walls (#), open cells (.), a start S, an exit E and portals (lowercase letters). Each move goes one cell up, down, left or right, or, from a portal, jumps to any other cell with the same letter. Every move counts 1. What is the fewest moves from S to E? Print -1 if E can\'t be reached.</p><p>Hint: plain BFS, but once one cell of a letter has used its jumps, no other cell of that letter needs to try them again.</p>',
    '<p>The first line has r and c (1 ≤ r, c ≤ 300, r·c ≥ 2). Then r lines of c characters, with exactly one S and one E.</p>',
    '<p>One integer.</p>', sol_portals,
    ["3 5\nSa.#E\n##.#.\n...#a\n", "1 3\nS#E\n"],
    ["1 2\nSE\n", "2 3\nSab\nbaE\n", "1 4\nSaaE\n"],
    lambda: portal_text(random.randint(1, 20), random.randint(2, 20), random.choice([0.2, 0.35, 0.5]), random.randint(1, 5), random.randint(1, 4)),
    large=lambda: portal_text(300, 300, 0.3, 26, 40), viz='sp-portals')

# ───────────────────────── Dijkstra ─────────────────────────


def sol_dijkstra(s):
    n, e, _ = read_w(s)
    return dist_fmt(dijkstra(n, wadj(n, e), 1), n)


add('sp-c-dijkstra', 'Shortest roads from the capital', T, 'dijkstra', 1200, ['graphs', 'dijkstra', 'shortest paths'],
    '<p>Find the shortest distance from town 1 to every town over two-way roads of positive length. Print -1 for a town that can\'t be reached.</p>',
    WSPEC + '<p>1 ≤ w ≤ 10<sup>9</sup>. 1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>. Distances can exceed 32 bits.</p>',
    '<p>n integers.</p>', sol_dijkstra,
    [wtext(5, [(1, 2, 4), (1, 3, 1), (3, 2, 2), (2, 4, 5), (3, 4, 8)])],
    [wtext(1, []), wtext(3, [(1, 2, 10 ** 9), (2, 3, 10 ** 9)]), wtext(3, [(2, 3, 1)])],
    lambda: (lambda n: wtext(n, rand_w(n, random.randint(n - 1, 3 * n), 1, random.choice([10, 1000, 10 ** 9]), connected=random.random() < 0.85)))(random.randint(2, 300)),
    large=lambda: wtext(20000, rand_w(20000, 25000, 1, 10 ** 9)), viz='sp-dijkstra')


def sol_network_delay(s):
    n, e, rest = read_w(s)
    k = int(rest[0])
    d = dijkstra(n, wadj(n, e, directed=True), k)
    best = max(d[1:])
    return '-1' if best == INF else str(best)


add('sp-c-network-delay', 'When does everyone hear?', T, 'dijkstra', 1300, ['graphs', 'dijkstra'],
    '<p>A message starts at server k and travels along one-way links, each taking some milliseconds. How long until every server has it? Print -1 if some server never gets it.</p>',
    WDSPEC + '<p>1 ≤ w ≤ 10<sup>4</sup>. The last line has k. 1 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>One integer.</p>', sol_network_delay,
    [wtext(4, [(2, 1, 1), (2, 3, 1), (3, 4, 1)], '2'), wtext(2, [(1, 2, 1)], '2')],
    [wtext(1, [], '1'), wtext(3, [(1, 2, 5), (1, 3, 1), (3, 2, 1)], '1')],
    lambda: (lambda n: wtext(n, rand_w(n, random.randint(n - 1, 3 * n), 1, 100, directed=True, connected=random.random() < 0.8), '1'))(random.randint(2, 300)),
    large=lambda: wtext(20000, rand_w(20000, 25000, 1, 10 ** 4, directed=True), '1'))


def sol_route_smallest(s):
    n, e, _ = read_w(s)
    adj = wadj(n, e)
    dn = dijkstra(n, adj, n)
    if dn[1] == INF:
        return '-1'
    route = [1]
    u = 1
    while u != n:
        u = min(v for v, w in adj[u] if dn[v] + w == dn[u])
        route.append(u)
    return f"{dn[1]}\n{len(route)}\n{fmt(route)}"


add('sp-c-route', 'Print the shortest route', T, 'dijkstra', 1600, ['graphs', 'dijkstra', 'path reconstruction'],
    '<p>Find a shortest route from town 1 to town n and print it. If several routes are shortest, print the one that is smallest in dictionary order (compare the town lists from the start). Print -1 if town n can\'t be reached.</p><p>Hint: distances <b>to</b> n tell you which first steps still lie on a shortest route.</p>',
    WSPEC + '<p>1 ≤ w ≤ 10<sup>6</sup>. 2 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>The distance, then the number of towns on the route, then the route; or -1.</p>', sol_route_smallest,
    [wtext(5, [(1, 2, 2), (2, 5, 3), (1, 3, 1), (3, 4, 1), (4, 5, 3), (1, 5, 9)])],
    [wtext(2, []), wtext(2, [(1, 2, 4)]), wtext(4, [(1, 3, 1), (3, 4, 1), (1, 2, 1), (2, 4, 1)])],
    lambda: (lambda n: wtext(n, rand_w(n, random.randint(n, 3 * n), 1, random.choice([3, 20]), connected=random.random() < 0.9)))(random.randint(2, 300)),
    large=lambda: wtext(15000, rand_w(15000, 25000, 1, 5)), viz='sp-dijkstra-path')


def sol_investigation(s):
    n, e, _ = read_w(s)
    adj = wadj(n, e, directed=True)
    d = [INF] * (n + 1)
    cnt = [0] * (n + 1)
    mn = [0] * (n + 1)
    mx = [0] * (n + 1)
    d[1] = 0
    cnt[1] = 1
    pq = [(0, 1)]
    done = [False] * (n + 1)
    while pq:
        du, u = heapq.heappop(pq)
        if done[u]:
            continue
        done[u] = True
        for v, w in adj[u]:
            nd = du + w
            if nd < d[v]:
                d[v] = nd
                cnt[v] = cnt[u]
                mn[v] = mn[u] + 1
                mx[v] = mx[u] + 1
                heapq.heappush(pq, (nd, v))
            elif nd == d[v]:
                cnt[v] = (cnt[v] + cnt[u]) % (10 ** 9 + 7)
                mn[v] = min(mn[v], mn[u] + 1)
                mx[v] = max(mx[v], mx[u] + 1)
    return f"{d[n]} {cnt[n]} {mn[n]} {mx[n]}"


def gen_invest(n, m, hi):
    e = rand_w(n, m, 1, hi, directed=True)
    return wtext(n, e)


add('sp-c-count-shortest', 'All the shortest routes', T, 'dijkstra', 1800, ['graphs', 'dijkstra', 'counting', 'dp'],
    '<p>One-way flights join n cities, and city n can be reached from city 1. Find: the cheapest price from 1 to n; how many cheapest routes there are (modulo 10<sup>9</sup>+7); the fewest flights on a cheapest route; and the most flights on a cheapest route.</p><p>Hint: when Dijkstra finds a route that ties the best, merge it instead of ignoring it.</p>',
    WDSPEC + '<p>1 ≤ w ≤ 10<sup>9</sup>. 2 ≤ n ≤ 10<sup>5</sup>, 1 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>Four integers.</p>', sol_investigation,
    [wtext(4, [(1, 4, 5), (1, 2, 4), (2, 4, 5), (2, 3, 2), (3, 4, 3), (1, 3, 6)])],
    [wtext(2, [(1, 2, 3)]), wtext(2, [(1, 2, 3), (1, 2, 3)]), wtext(3, [(1, 2, 1), (2, 3, 1), (1, 3, 2)])],
    lambda: gen_invest(random.randint(2, 200), random.randint(300, 900), random.choice([2, 3, 5])),
    large=lambda: gen_invest(10000, 25000, 3), viz='sp-count-shortest')


def sol_multi_source(s):
    n, e, rest = read_w(s)
    k = int(rest[0])
    srcs = [int(x) for x in rest[1:1 + k]]
    return dist_fmt(dijkstra(n, wadj(n, e), srcs), n)


add('sp-c-nearest-hospital', 'Nearest hospital', T, 'dijkstra', 1400, ['graphs', 'dijkstra', 'multi-source'],
    '<p>Some towns have a hospital. For every town, how far is the nearest hospital along the roads? Print -1 if no hospital can be reached.</p><p>Hint: start Dijkstra with every hospital in the heap at distance 0.</p>',
    WSPEC + '<p>1 ≤ w ≤ 10<sup>6</sup>. Then a line with k (1 ≤ k ≤ n) and a line with the k hospital towns. 1 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>n integers.</p>', sol_multi_source,
    [wtext(6, [(1, 2, 3), (2, 3, 4), (3, 4, 2), (4, 5, 7), (5, 6, 1), (1, 6, 10)], '2\n1 4')],
    [wtext(1, [], '1\n1'), wtext(3, [(1, 2, 5)], '1\n3'), wtext(3, [(1, 2, 2), (2, 3, 2)], '3\n1 2 3')],
    lambda: (lambda n: wtext(n, rand_w(n, random.randint(n - 1, 3 * n), 1, 50, connected=random.random() < 0.8), (lambda k: f"{k}\n" + fmt(random.sample(range(1, n + 1), k)))(random.randint(1, max(1, n // 10)))))(random.randint(2, 300)),
    large=lambda: wtext(15000, rand_w(15000, 25000, 1, 10 ** 6), '30\n' + fmt(random.sample(range(1, 15001), 30))), viz='sp-multi-source')


def sol_via(s):
    n, e, rest = read_w(s)
    k = int(rest[0])
    adj = wadj(n, e)
    dk = dijkstra(n, adj, k)
    if dk[1] == INF or dk[n] == INF:
        return '-1'
    return str(dk[1] + dk[n])


add('sp-c-via', 'Pick up a parcel on the way', T, 'dijkstra', 1300, ['graphs', 'dijkstra'],
    '<p>Drive from town 1 to town n, but you must pass through town k to collect a parcel. What is the shortest total distance? Print -1 if it is impossible.</p><p>Hint: roads are two-way, so one Dijkstra from k gives both halves.</p>',
    WSPEC + '<p>1 ≤ w ≤ 10<sup>6</sup>. The last line has k. 2 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>One integer.</p>', sol_via,
    [wtext(5, [(1, 2, 1), (2, 5, 1), (1, 3, 4), (3, 5, 4), (2, 4, 3)], '4')],
    [wtext(2, [(1, 2, 5)], '1'), wtext(3, [(1, 3, 2)], '2'), wtext(3, [(1, 2, 1), (2, 3, 1)], '3')],
    lambda: (lambda n: wtext(n, rand_w(n, random.randint(n - 1, 3 * n), 1, 50, connected=random.random() < 0.85), str(random.randint(1, n))))(random.randint(2, 300)),
    large=lambda: wtext(15000, rand_w(15000, 25000, 1, 10 ** 6), str(random.randint(1, 15000))))


def sol_on_shortest(s):
    n, e, _ = read_w(s)
    adj = wadj(n, e)
    d1 = dijkstra(n, adj, 1)
    dn = dijkstra(n, adj, n)
    D = d1[n]
    if D == INF:
        return '0' * len(e)
    return ''.join('1' if d1[u] + w + dn[v] == D or d1[v] + w + dn[u] == D else '0' for u, v, w in e)


add('sp-c-edge-on-shortest', 'Which roads matter?', T, 'dijkstra', 1700, ['graphs', 'dijkstra'],
    '<p>For every road, is it used by <b>some</b> shortest route from town 1 to town n? Print a string of m characters, 1 for yes and 0 for no, in input order.</p><p>Hint: road u–v of length w lies on a shortest route exactly when d<sub>1</sub>(u) + w + d<sub>n</sub>(v) equals the shortest distance (or the same with u and v swapped).</p>',
    WSPEC + '<p>1 ≤ w ≤ 10<sup>6</sup>. 2 ≤ n ≤ 10<sup>5</sup>, 1 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>A string of m digits.</p>', sol_on_shortest,
    [wtext(4, [(1, 2, 1), (2, 4, 2), (1, 3, 2), (3, 4, 1), (1, 4, 5), (2, 3, 1)])],
    [wtext(2, [(1, 2, 1), (1, 2, 2)]), wtext(3, [(1, 2, 1)]), wtext(3, [(1, 2, 1), (2, 3, 1), (1, 3, 2)])],
    lambda: (lambda n: wtext(n, rand_w(n, random.randint(n, 3 * n), 1, random.choice([3, 10]), connected=True)))(random.randint(2, 300)),
    large=lambda: wtext(15000, rand_w(15000, 25000, 1, 4)))


def gen_both_ways(n, extra, hi, ok):
    """Arrows out from 1 along one random tree and back to 1 along another (unless not ok), plus extras."""
    e = rand_w(n, n - 1, 1, hi, directed=True)
    if ok:
        e += [(v, u, w) for u, v, w in rand_w(n, n - 1, 1, hi, directed=True)]
    e += rand_w(n, extra, 1, hi, directed=True, connected=False)
    random.shuffle(e)
    return e


def sol_round_trips(s):
    n, e, _ = read_w(s)
    d = dijkstra(n, wadj(n, e, directed=True), 1)
    r = dijkstra(n, wadj(n, [(v, u, w) for u, v, w in e], directed=True), 1)
    if any(d[i] == INF or r[i] == INF for i in range(1, n + 1)):
        return '-1'
    return str(sum(d[i] + r[i] for i in range(2, n + 1)))


add('sp-c-round-trips', 'Deliver and come back', T, 'dijkstra', 1500, ['graphs', 'dijkstra', 'reverse graph'],
    '<p>A depot at node 1 sends one courier to every other node and back, along one-way streets. Each courier takes a shortest route there and a shortest route back. What is the total distance driven by all couriers? Print -1 if some courier can\'t make the trip.</p><p>Hint: "shortest from every node back to 1" is one Dijkstra on the graph with every arrow reversed.</p>',
    WDSPEC + '<p>1 ≤ w ≤ 10<sup>6</sup>. 1 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>One integer.</p>', sol_round_trips,
    [wtext(3, [(1, 2, 2), (2, 3, 2), (3, 1, 2), (2, 1, 5)])],
    [wtext(1, []), wtext(2, [(1, 2, 3)]), wtext(2, [(1, 2, 3), (2, 1, 4)])],
    lambda: (lambda n: wtext(n, gen_both_ways(n, random.randint(0, n), 50, random.random() < 0.85)))(random.randint(2, 300)),
    large=lambda: wtext(10000, gen_both_ways(10000, 5000, 10 ** 6, True)))


def sol_dense(s):
    t = s.split()
    n = int(t[0])
    a = [[int(x) for x in t[1 + i * n:1 + (i + 1) * n]] for i in range(n)]
    d = [INF] * n
    d[0] = 0
    used = [False] * n
    for _ in range(n):
        u = -1
        for i in range(n):
            if not used[i] and (u < 0 or d[i] < d[u]):
                u = i
        if d[u] == INF:
            break
        used[u] = True
        for v in range(n):
            if a[u][v] >= 0 and d[u] + a[u][v] < d[v]:
                d[v] = d[u] + a[u][v]
    return fmt(['-1' if x == INF else x for x in d])


def dense_text(n, p, hi):
    a = [[-1] * n for _ in range(n)]
    for i in range(n):
        for j in range(n):
            if i != j and random.random() < p:
                a[i][j] = random.randint(0, hi)
    return f"{n}\n" + '\n'.join(' '.join(map(str, r)) for r in a) + '\n'


add('sp-c-dense', 'Dijkstra on a full table', T, 'dijkstra', 1500, ['graphs', 'dijkstra', 'adjacency matrix'],
    '<p>The road table gives, for every ordered pair of towns (i, j), the length of the one-way road from i to j, or -1 if there is none. Find the shortest distance from town 1 to every town (-1 if unreachable).</p><p>Hint: with up to n² roads, the O(n²) Dijkstra that scans for the closest unfinished town beats a heap.</p>',
    '<p>The first line has n (1 ≤ n ≤ 800). Then n lines of n integers; the j-th number of line i is the road from i to j (-1 for none, otherwise 0 … 10<sup>6</sup>; the diagonal is -1).</p>',
    '<p>n integers.</p>', sol_dense,
    ["4\n-1 5 1 -1\n-1 -1 -1 1\n-1 2 -1 7\n-1 -1 -1 -1\n"],
    ["1\n-1\n", "2\n-1 -1\n-1 -1\n", "3\n-1 0 -1\n-1 -1 0\n-1 -1 -1\n"],
    lambda: dense_text(random.randint(2, 40), random.choice([0.1, 0.4, 0.9]), random.choice([10, 10 ** 6])),
    large=lambda: dense_text(300, 0.5, 10 ** 6))


def sol_kth(s):
    n, e, rest = read_w(s)
    k = int(rest[0])
    adj = wadj(n, e, directed=True)
    cnt = [0] * (n + 1)
    pq = [(0, 1)]
    out = []
    while pq and len(out) < k:
        du, u = heapq.heappop(pq)
        if cnt[u] >= k:
            continue
        cnt[u] += 1
        if u == n:
            out.append(du)
        for v, w in adj[u]:
            if cnt[v] < k:
                heapq.heappush(pq, (du + w, v))
    return fmt(out)


def gen_kth(n, m, hi):
    e = [(i, i + 1, random.randint(1, hi)) for i in range(1, n)]
    e += rand_w(n, m, 1, hi, directed=True, connected=False)
    random.shuffle(e)
    return e


add('sp-c-k-cheapest', 'The k cheapest trips', T, 'dijkstra', 2000, ['graphs', 'dijkstra', 'k shortest'],
    '<p>Find the prices of the k cheapest flight routes from city 1 to city n. A route may visit a city more than once, and two routes are different if their flight lists differ. City n can be reached, and there are at least k routes. Print the k prices in increasing order.</p><p>Hint: let every city be popped from the heap up to k times.</p>',
    WDSPEC + '<p>1 ≤ w ≤ 10<sup>9</sup>. The last line has k (1 ≤ k ≤ 10). 2 ≤ n ≤ 10<sup>5</sup>, 1 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>k integers.</p>', sol_kth,
    [wtext(4, [(1, 2, 1), (1, 3, 3), (2, 3, 2), (2, 4, 6), (3, 2, 8), (3, 4, 1)], '3')],
    [wtext(2, [(1, 2, 5)] * 3, '3'), wtext(3, [(1, 2, 1), (2, 3, 1), (3, 1, 1)], '4')],
    lambda: (lambda n: wtext(n, gen_kth(n, random.randint(n, 3 * n), random.choice([3, 100])) + [(n, 1, 1)], str(random.randint(1, 10))))(random.randint(2, 200)),
    large=lambda: wtext(10000, gen_kth(10000, 15000, 10 ** 9) + [(10000, 1, 1)], '10'))
