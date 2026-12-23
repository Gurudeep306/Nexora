# Lessons: longest-path, cheatsheet (mixed practice).

MOD = 10 ** 9 + 7


def wdag_text(n, edges, lo, hi, extra=''):
    s = f"{n} {len(edges)}\n" + ''.join(f"{u} {v} {random.randint(lo, hi)}\n" for u, v in edges)
    return s + (extra + '\n' if extra else '')


def read_wgraph(s):
    t = s.split()
    n, m = int(t[0]), int(t[1])
    e = [(int(t[2 + 3 * i]), int(t[3 + 3 * i]), int(t[4 + 3 * i])) for i in range(m)]
    return n, e, t[2 + 3 * m:]


WDAG_SPEC = ('<p>The first line has n and m. Each of the next m lines has three integers <code>u v w</code>: an arrow from u to v '
             'of weight w (1 ≤ u, v ≤ n, u ≠ v). The graph has no cycle and no arrow is listed twice.</p>')


def sol_longest(s):
    n, edges, _ = read_graph(s)
    adj = adj_of(n, edges, directed=True)
    d = [0] * (n + 1)
    for u in kahn(n, edges):
        for v in adj[u]:
            d[v] = max(d[v], d[u] + 1)
    return str(max(d))


add('topo-c-longest-path', 'Longest chain of arrows', T, 'longest-path', 1300, ['graphs', 'topological sort', 'dp'],
    '<p>Find the largest number of arrows on any path in a DAG.</p>',
    DIGRAPH_SPEC + '<p>The graph has no cycle. 1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>One integer.</p>', sol_longest,
    [graph_text(5, [(1, 2), (2, 3), (1, 4), (4, 3), (3, 5), (1, 5)])],
    [graph_text(1, []), graph_text(3, []), graph_text(4, [(4, 3), (3, 2), (2, 1)])],
    lambda: (lambda n: graph_text(n, rand_dag(n, random.randint(0, 3 * n))))(random.randint(2, 300)),
    large=lambda: graph_text(20000, rand_dag(20000, 25000)))


def sol_count_paths(s):
    n, edges, _ = read_graph(s)
    adj = adj_of(n, edges, directed=True)
    w = [0] * (n + 1)
    w[1] = 1
    for u in kahn(n, edges):
        for v in adj[u]:
            w[v] = (w[v] + w[u]) % MOD
    return str(w[n])


def gen_layered(n, m):
    e = rand_graph(n, m, dag=True)
    return graph_text(n, e)


add('topo-c-count-paths', 'Count the routes', T, 'longest-path', 1300, ['graphs', 'topological sort', 'dp', 'counting'],
    '<p>How many different paths go from node 1 to node n in a DAG? Print the count modulo 10<sup>9</sup>+7.</p>',
    DIGRAPH_SPEC + '<p>The graph has no cycle. 2 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>One integer.</p>', sol_count_paths,
    [graph_text(4, [(1, 2), (2, 4), (1, 3), (3, 4), (1, 4)])],
    [graph_text(2, []), graph_text(2, [(1, 2)]), graph_text(3, [(3, 1), (1, 2)]),
     graph_text(60, [(i, i + 1) for i in range(1, 60)] + [(i, i + 2) for i in range(1, 59)])],
    lambda: gen_layered(random.randint(2, 300), random.randint(300, 1500)),
    large=lambda: graph_text(20000, [(i, j) for i in range(1, 20000) for j in (i + 1, i + 2, i + 3) if j <= 20000][:25000]))


def sol_best_route(s):
    n, edges, rest = read_wgraph(s)
    a, b = int(rest[0]), int(rest[1])
    adj = [[] for _ in range(n + 1)]
    for u, v, w in edges:
        adj[u].append((v, w))
    NEG = None
    d = [NEG] * (n + 1)
    d[a] = 0
    for u in kahn(n, [(u, v) for u, v, _ in edges]):
        if d[u] is None:
            continue
        for v, w in adj[u]:
            if d[v] is None or d[u] + w > d[v]:
                d[v] = d[u] + w
    return 'UNREACHABLE' if d[b] is None else str(d[b])


def gen_route(n, m, lo, hi):
    e = rand_graph(n, m, dag=True)
    a = random.randint(1, max(1, n // 3))
    b = random.randint(a, n) if random.random() < 0.9 else random.randint(1, n)
    return wdag_text(n, e, lo, hi, f"{a} {b}")


add('topo-c-best-route', 'Most valuable route', T, 'longest-path', 1500, ['graphs', 'topological sort', 'dp'],
    '<p>Each arrow of a DAG carries a value, which may be negative. Find the largest total value of a path from node a to node b. Print <code>UNREACHABLE</code> if there is no path.</p>',
    WDAG_SPEC + '<p>−10<sup>9</sup> ≤ w ≤ 10<sup>9</sup>. The last line has a and b. 1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>One integer (it may need 64 bits), or UNREACHABLE.</p>', sol_best_route,
    ["4 4\n1 2 5\n2 4 -1\n1 3 2\n3 4 3\n1 4\n", "3 1\n1 2 4\n2 3\n"],
    ["1 0\n1 1\n", "2 1\n1 2 -7\n1 2\n", "2 1\n1 2 5\n2 1\n"],
    lambda: gen_route(random.randint(2, 300), random.randint(0, 900), -10 ** 9, 10 ** 9),
    large=lambda: wdag_text(20000, [(i, i + 1) for i in range(1, 20000)] + rand_graph(20000, 5000, dag=True), 10 ** 8, 10 ** 9, "1 20000"))


def sol_dag_shortest(s):
    n, edges, rest = read_wgraph(s)
    src = int(rest[0])
    adj = [[] for _ in range(n + 1)]
    for u, v, w in edges:
        adj[u].append((v, w))
    d = [None] * (n + 1)
    d[src] = 0
    for u in kahn(n, [(u, v) for u, v, _ in edges]):
        if d[u] is None:
            continue
        for v, w in adj[u]:
            if d[v] is None or d[u] + w < d[v]:
                d[v] = d[u] + w
    return fmt(['INF' if x is None else x for x in d[1:]])


add('topo-c-dag-shortest', 'Shortest paths with negative arrows', T, 'longest-path', 1500, ['graphs', 'topological sort', 'shortest paths'],
    '<p>Arrows of a DAG have weights, some negative. Find the length of the shortest path from node s to every node. A DAG can do this in one pass in topological order, even with negative weights.</p>',
    WDAG_SPEC + '<p>−10<sup>9</sup> ≤ w ≤ 10<sup>9</sup>. The last line has s. 1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>n values for nodes 1 … n: the distance, or INF if the node can\'t be reached.</p>', sol_dag_shortest,
    ["5 6\n1 2 4\n1 3 2\n3 2 -3\n2 4 1\n3 4 5\n4 5 -2\n1\n"],
    ["1 0\n1\n", "3 1\n2 3 -5\n1\n", "3 2\n1 2 -1000000000\n2 3 -1000000000\n1\n"],
    lambda: (lambda n: wdag_text(n, rand_dag(n, random.randint(0, 3 * n)), -10 ** 9, 10 ** 9, str(random.randint(1, n))))(random.randint(2, 300)),
    large=lambda: wdag_text(15000, rand_graph(15000, 22000, dag=True), -10 ** 6, 10 ** 6, "1"))


def sol_grid_climb(s):
    t = s.split()
    r, c = int(t[0]), int(t[1])
    a = [int(x) for x in t[2:2 + r * c]]
    idx = sorted(range(r * c), key=lambda i: -a[i])
    best = [1] * (r * c)
    for i in idx:
        y, x = divmod(i, c)
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < r and 0 <= nx < c and a[ny * c + nx] > a[i]:
                best[i] = max(best[i], best[ny * c + nx] + 1)
    return str(max(best))


def grid_nums(r, c, hi):
    return f"{r} {c}\n" + '\n'.join(' '.join(str(random.randint(0, hi)) for _ in range(c)) for _ in range(r)) + '\n'


add('topo-c-grid-climb', 'Longest climb on a grid', T, 'longest-path', 1600, ['graphs', 'topological sort', 'dp', 'grids'],
    '<p>A grid holds a number in each cell. From a cell you may step up, down, left or right to a cell with a <b>strictly larger</b> number. How many cells does the longest such walk visit?</p><p>The steps form a DAG: a step always goes to a larger number, so no walk can come back.</p>',
    '<p>The first line has r and c (1 ≤ r, c ≤ 400). Then r lines of c integers between 0 and 10<sup>9</sup>.</p>',
    '<p>One integer.</p>', sol_grid_climb,
    ["3 3\n9 9 4\n6 6 8\n2 1 1\n"],
    ["1 1\n5\n", "2 2\n7 7\n7 7\n", "1 5\n1 2 3 4 5\n"],
    lambda: grid_nums(random.randint(1, 30), random.randint(1, 30), random.choice([5, 100, 10 ** 9])),
    large=lambda: f"200 200\n" + '\n'.join(' '.join(str(y * 200 + (x if y % 2 == 0 else 199 - x)) for x in range(200)) for y in range(200)) + '\n')


def sol_route_print(s):
    n, edges, _ = read_graph(s)
    adj = adj_of(n, edges, directed=True)
    for a in adj:
        a.sort()
    order = kahn(n, edges)
    best = [-1] * (n + 1)
    best[n] = 0
    for u in reversed(order):
        if u == n:
            continue
        for v in adj[u]:
            if best[v] >= 0:
                best[u] = max(best[u], best[v] + 1)
    if best[1] < 0:
        return 'IMPOSSIBLE'
    route = [1]
    u = 1
    while u != n:
        u = next(v for v in adj[u] if best[v] == best[u] - 1)
        route.append(u)
    return f"{len(route)}\n{fmt(route)}"


add('topo-c-route-print', 'Longest flight route', T, 'longest-path', 1700, ['graphs', 'topological sort', 'dp', 'path reconstruction'],
    '<p>Flights go one way between n cities and never form a loop. You want to fly from city 1 to city n visiting as many cities as possible. Print the route. If several routes are longest, print the one that is smallest in dictionary order. Print <code>IMPOSSIBLE</code> if city n can\'t be reached.</p>',
    DIGRAPH_SPEC + '<p>The graph has no cycle. 2 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>The number of cities on the route, then the route.</p>', sol_route_print,
    [graph_text(5, [(1, 2), (2, 5), (1, 3), (3, 4), (4, 5), (2, 4)]), graph_text(3, [(1, 2)])],
    [graph_text(2, [(1, 2)]), graph_text(2, []), graph_text(4, [(1, 3), (1, 2), (2, 4), (3, 4)])],
    lambda: (lambda n: graph_text(n, rand_graph(n, random.randint(n, 3 * n), dag=True)))(random.randint(2, 300)),
    large=lambda: graph_text(20000, rand_graph(20000, 25000, dag=True)))

# ───────────────────────── Mixed practice ─────────────────────────


def sol_token_game(s):
    n, edges, _ = read_graph(s)
    adj = adj_of(n, edges, directed=True)
    win = [False] * (n + 1)
    for u in reversed(kahn(n, edges)):
        win[u] = any(not win[v] for v in adj[u])
    return ''.join('W' if win[u] else 'L' for u in range(1, n + 1))


add('topo-c-token-game', 'Who wins the token game?', T, 'cheatsheet', 1500, ['graphs', 'topological sort', 'games'],
    '<p>A token sits on a node of a DAG. Two players take turns moving it along one arrow. The player who cannot move loses. For each starting node, does the player who moves first win (W) or lose (L), if both play perfectly?</p><p>Hint: a node is W when some arrow leads to an L node. Settle the nodes in reverse topological order.</p>',
    DIGRAPH_SPEC + '<p>The graph has no cycle. 1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>A string of n letters, W or L, for nodes 1 … n.</p>', sol_token_game,
    [graph_text(4, [(1, 2), (2, 3), (1, 3), (3, 4)])],
    [graph_text(1, []), graph_text(2, [(1, 2)]), graph_text(3, [(1, 2), (2, 3)])],
    lambda: (lambda n: graph_text(n, rand_dag(n, random.randint(0, 2 * n))))(random.randint(2, 300)),
    large=lambda: graph_text(20000, rand_dag(20000, 25000)))


def sol_score_path(s):
    t = s.split()
    n, m = int(t[0]), int(t[1])
    sc = [0] + [int(x) for x in t[2:2 + n]]
    p = 2 + n
    edges = [(int(t[p + 2 * i]), int(t[p + 2 * i + 1])) for i in range(m)]
    adj = adj_of(n, edges, directed=True)
    best = sc[:]
    for u in kahn(n, edges):
        for v in adj[u]:
            best[v] = max(best[v], best[u] + sc[v])
    return str(max(best[1:]))


add('topo-c-score-path', 'Collect the most points', T, 'cheatsheet', 1400, ['graphs', 'topological sort', 'dp'],
    '<p>Each node of a DAG holds some points (possibly negative). Choose any path (it may start and end anywhere, and may be a single node) and collect the points of every node on it. What is the most you can collect?</p>',
    '<p>The first line has n and m. The second line has the n scores (−10<sup>9</sup> ≤ score ≤ 10<sup>9</sup>). Then m lines <code>u v</code>. The graph has no cycle. 1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>One integer (it may need 64 bits).</p>', sol_score_path,
    ["5 5\n3 -2 4 -1 6\n1 2\n2 3\n1 4\n4 5\n3 5\n"],
    ["1 0\n-5\n", "3 2\n-1 -2 -3\n1 2\n2 3\n", "3 2\n1000000000 1000000000 1000000000\n1 2\n2 3\n"],
    lambda: (lambda n: project_text(n, rand_dag(n, random.randint(0, 2 * n)), -10 ** 9, 10 ** 9))(random.randint(2, 300)),
    large=lambda: project_text(20000, rand_dag(20000, 25000), -10 ** 9, 10 ** 9))
