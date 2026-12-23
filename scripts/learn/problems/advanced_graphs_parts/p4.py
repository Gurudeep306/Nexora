# Lessons: max-flow, min-cut, cheatsheet.

# ───────────────────────── Maximum flow ─────────────────────────

EK_NET = [(1, 2, 10), (1, 4, 10), (2, 3, 4), (2, 4, 2), (2, 5, 8), (4, 5, 9), (5, 3, 6), (3, 6, 10), (5, 6, 10)]
CUT_NET = [(1, 2, 8), (1, 3, 7), (2, 3, 3), (2, 4, 4), (3, 4, 2), (3, 5, 5), (4, 6, 3), (5, 6, 4), (4, 5, 2)]


def wgraph_text(n, edges):
    return f'{n} {len(edges)}\n' + ''.join(f'{u} {v} {c}\n' for u, v, c in edges)


def read_wgraph(s):
    t = s.split()
    n, m = int(t[0]), int(t[1])
    return n, [(int(t[2 + 3 * i]), int(t[3 + 3 * i]), int(t[4 + 3 * i])) for i in range(m)], t[2 + 3 * m:]


def layered_pairs(n, m, directed=True):
    """m distinct pairs on 1..n, mostly going 'forward' so routes from 1 to n exist."""
    seen = set()
    out = []
    tries = 0
    while len(out) < m and tries < 50 * m + 100:
        tries += 1
        u = random.randint(1, n)
        v = min(n, u + random.randint(1, max(1, n // 4))) if random.random() < 0.8 else random.randint(1, n)
        if u == v:
            continue
        key = (u, v) if directed else (min(u, v), max(u, v))
        if key in seen or (directed and (v, u) in seen and False):
            continue
        seen.add(key)
        out.append((u, v))
    return out


def sol_max_flow(s):
    n, e, _ = read_wgraph(s)
    f = Flow(n + 1)
    for u, v, c in e:
        f.add(u, v, c)
    return str(f.maxflow(1, n))


def gen_flow(n, m, cmax):
    return wgraph_text(n, [(u, v, random.randint(1, cmax)) for u, v in layered_pairs(n, m)])


add('ag-c-max-flow', 'Water to the city', T, 'max-flow', 1500, ['max flow', 'dinic', 'edmonds-karp'],
    '<p>A water network has n stations joined by m one-way pipes. Pipe i carries at most c litres a second from u to v. Water enters at station 1 (the reservoir) and leaves at station n (the city). How many litres a second can reach the city?</p>',
    '<p>The first line has n and m. Each of the next m lines has <code>u v c</code> (u ≠ v). 2 ≤ n ≤ 300, 0 ≤ m ≤ 3000, 1 ≤ c ≤ 10<sup>9</sup>. Two pipes may join the same stations.</p>',
    '<p>One integer (it may need 64 bits).</p>', sol_max_flow,
    [wgraph_text(6, EK_NET), wgraph_text(4, [(1, 2, 3), (2, 4, 2), (1, 3, 1), (3, 4, 5), (2, 3, 4)])],
    [wgraph_text(2, []), wgraph_text(2, [(2, 1, 9)]), wgraph_text(3, [(1, 2, 10 ** 9), (1, 2, 10 ** 9), (2, 3, 10 ** 9), (2, 3, 10 ** 9), (1, 3, 10 ** 9)])],
    lambda: gen_flow(random.randint(2, 30), random.randint(0, 80), random.choice((5, 100, 10 ** 9))),
    large=lambda: gen_flow(300, 3000, 10 ** 9), viz='ag-edmonds-karp')


def sol_disjoint_roads(s):
    n, e, _ = read_graph(s)
    f = Flow(n + 1)
    for u, v in e:
        f.add(u, v, 1, 1)
    return str(f.maxflow(1, n))


def gen_roads(n, m):
    return graph_text(n, layered_pairs(n, m, directed=False))


add('ag-c-disjoint-roads', 'Trips that share no road', T, 'max-flow', 1500, ['max flow', 'edge-disjoint paths', 'menger'],
    '<p>n towns are joined by m two-way roads. Plan as many trips from town 1 to town n as you can so that no road is used by two trips (or twice by one trip). Trips may pass through the same towns. How many trips?</p>',
    ROAD_SPEC + '<p>2 ≤ n ≤ 500, 0 ≤ m ≤ 5000.</p>',
    '<p>One integer.</p>', sol_disjoint_roads,
    [graph_text(6, [(1, 2), (1, 3), (2, 4), (3, 4), (4, 5), (4, 6), (5, 6), (2, 3)]), graph_text(4, [(1, 2), (2, 3), (3, 4)])],
    [graph_text(2, []), graph_text(2, [(1, 2)]), graph_text(5, [(1, 3), (2, 3), (3, 4), (3, 5), (1, 2), (4, 5)])],
    lambda: gen_roads(random.randint(2, 30), random.randint(0, 70)),
    large=lambda: gen_roads(500, 5000))


def sol_disjoint_towns(s):
    n, e, _ = read_graph(s)
    f = Flow(2 * n + 2)
    for v in range(1, n + 1):
        f.add(2 * v, 2 * v + 1, n if v in (1, n) else 1)
    for u, v in e:
        f.add(2 * u + 1, 2 * v, 1)
        f.add(2 * v + 1, 2 * u, 1)
    return str(f.maxflow(2, 2 * n + 1))


add('ag-c-disjoint-towns', 'Escorts that never meet', T, 'max-flow', 1700, ['max flow', 'vertex-disjoint paths', 'node splitting'],
    '<p>n towns are joined by m two-way roads. Escorts drive from town 1 to town n at the same time, and for safety no two escorts may pass through the same town on the way (towns 1 and n excepted) or use the same road. How many escorts can go?</p>',
    ROAD_SPEC + '<p>2 ≤ n ≤ 500, 0 ≤ m ≤ 5000.</p>',
    '<p>One integer.</p>', sol_disjoint_towns,
    [graph_text(6, [(1, 2), (1, 3), (2, 4), (3, 4), (4, 6), (2, 5), (5, 6)]), graph_text(5, [(1, 2), (1, 3), (2, 4), (3, 4), (4, 5)])],
    [graph_text(2, []), graph_text(2, [(1, 2)]), graph_text(4, [(1, 4), (1, 2), (2, 4), (1, 3), (3, 4)])],
    lambda: gen_roads(random.randint(2, 30), random.randint(0, 70)),
    large=lambda: gen_roads(500, 5000))


def read_workers(s):
    t = s.split()
    w, j, m = int(t[0]), int(t[1]), int(t[2])
    caps = [int(x) for x in t[3:3 + w]]
    p = 3 + w
    return w, j, caps, [(int(t[p + 2 * i]), int(t[p + 1 + 2 * i])) for i in range(m)]


def workers_text(w, j, caps, pairs):
    return f'{w} {j} {len(pairs)}\n{fmt(caps)}\n' + ''.join(f'{a} {b}\n' for a, b in pairs)


def sol_workers(s):
    w, j, caps, pairs = read_workers(s)
    f = Flow(w + j + 2)
    src, snk = w + j, w + j + 1
    for i in range(w):
        f.add(src, i, caps[i])
    for b in range(j):
        f.add(w + b, snk, 1)
    for a, b in pairs:
        f.add(a - 1, w + b - 1, 1)
    return str(f.maxflow(src, snk))


def gen_workers(w, j, m, cmax):
    return workers_text(w, j, [random.randint(0, cmax) for _ in range(w)], rand_pairs(w, j, m))


add('ag-c-worker-limits', 'Workers with limits', T, 'max-flow', 1600, ['max flow', 'assignment', 'capacities'],
    '<p>W workers and J jobs. Worker i can take at most c<sub>i</sub> jobs, each job needs exactly one worker, and each pair below is a worker who is able to do a job. What is the largest number of jobs that can be done?</p>',
    '<p>The first line has <code>W J m</code>. The second line has c<sub>1</sub> … c<sub>W</sub>. Each of the next m lines has <code>a b</code>: worker a can do job b. No pair repeats. 1 ≤ W, J ≤ 200, 0 ≤ c<sub>i</sub> ≤ 200, 0 ≤ m ≤ 4000.</p>',
    '<p>One integer.</p>', sol_workers,
    [workers_text(2, 4, [3, 1], [(1, 1), (1, 2), (1, 3), (2, 3), (2, 4)]), workers_text(3, 2, [1, 1, 1], [(1, 1), (2, 1), (3, 1)])],
    [workers_text(1, 1, [0], [(1, 1)]), workers_text(1, 3, [5], [(1, 1), (1, 2), (1, 3)]), workers_text(2, 2, [1, 1], [])],
    lambda: gen_workers(random.randint(1, 25), random.randint(1, 25), random.randint(0, 120), random.choice((1, 3, 10))),
    large=lambda: gen_workers(200, 200, 4000, 4))


# ───────────────────────── Minimum cut ─────────────────────────

def sol_cut_roads(s):
    n, e, _ = read_wgraph(s)
    f = Flow(n + 1)
    for u, v, c in e:
        f.add(u, v, c, c)
    return str(f.maxflow(1, n))


def gen_wroads(n, m, cmax):
    return wgraph_text(n, [(u, v, random.randint(1, cmax)) for u, v in layered_pairs(n, m, directed=False)])


add('ag-c-cut-roads', 'Stop the convoy', T, 'min-cut', 1500, ['min cut', 'max flow', 'undirected'],
    '<p>n towns are joined by m two-way roads, and closing road i costs c. A convoy will drive from town 1 to town n. Close roads so that no route from town 1 to town n stays open, as cheaply as possible. What is the smallest total cost?</p>',
    '<p>The first line has n and m. Each of the next m lines has <code>u v c</code>: a two-way road (u ≠ v, no road listed twice). 2 ≤ n ≤ 300, 0 ≤ m ≤ 3000, 1 ≤ c ≤ 10<sup>6</sup>.</p>',
    '<p>One integer (it may need 64 bits).</p>', sol_cut_roads,
    [wgraph_text(6, CUT_NET), wgraph_text(4, [(1, 2, 5), (2, 3, 1), (3, 4, 5), (1, 3, 2)])],
    [wgraph_text(2, []), wgraph_text(2, [(1, 2, 7)]), wgraph_text(3, [(1, 2, 4), (2, 3, 4), (1, 3, 1)])],
    lambda: gen_wroads(random.randint(2, 30), random.randint(0, 70), random.choice((3, 100, 10 ** 6))),
    large=lambda: gen_wroads(300, 3000, 10 ** 6), viz='ag-min-cut')


def read_towns(s):
    t = s.split()
    n, m = int(t[0]), int(t[1])
    w = [0] + [int(x) for x in t[2:2 + n]]
    p = 2 + n
    return n, w, [(int(t[p + 2 * i]), int(t[p + 1 + 2 * i])) for i in range(m)]


def towns_text(n, w, roads):
    return f'{n} {len(roads)}\n{fmt(w)}\n' + ''.join(f'{u} {v}\n' for u, v in roads)


def sol_cut_towns(s):
    n, w, e = read_towns(s)
    if any({u, v} == {1, n} for u, v in e):
        return '-1'
    inf = 10 ** 15
    f = Flow(2 * n + 2)
    for v in range(1, n + 1):
        f.add(2 * v, 2 * v + 1, inf if v in (1, n) else w[v])
    for u, v in e:
        f.add(2 * u + 1, 2 * v, inf)
        f.add(2 * v + 1, 2 * u, inf)
    return str(f.maxflow(2, 2 * n + 1))


def gen_towns(n, m, cmax):
    return towns_text(n, [random.randint(1, cmax) for _ in range(n)], layered_pairs(n, m, directed=False))


add('ag-c-cut-towns', 'Guard the towns', T, 'min-cut', 1800, ['min cut', 'node splitting', 'vertex cut'],
    '<p>n towns are joined by m two-way roads. Guarding town v costs w<sub>v</sub>, and nobody can pass through a guarded town. Guard some towns other than 1 and n so that nobody can travel from town 1 to town n, as cheaply as possible. If that is impossible (towns 1 and n share a road), print −1.</p>',
    '<p>The first line has n and m. The second line has w<sub>1</sub> … w<sub>n</sub> (w<sub>1</sub> and w<sub>n</sub> are never used). Each of the next m lines has <code>u v</code>: a two-way road (u ≠ v, no road listed twice). 2 ≤ n ≤ 300, 0 ≤ m ≤ 3000, 1 ≤ w<sub>v</sub> ≤ 10<sup>6</sup>.</p>',
    '<p>One integer: the smallest cost, or −1.</p>', sol_cut_towns,
    [towns_text(6, [1, 4, 2, 3, 5, 1], [(1, 2), (1, 3), (2, 4), (3, 4), (3, 5), (4, 6), (5, 6)]), towns_text(3, [9, 9, 9], [(1, 2), (2, 3), (1, 3)])],
    [towns_text(2, [1, 1], []), towns_text(3, [1, 5, 1], [(1, 2), (2, 3)]), towns_text(4, [1, 2, 2, 1], [(1, 2), (1, 3), (2, 4), (3, 4), (2, 3)])],
    lambda: gen_towns(random.randint(2, 30), random.randint(0, 60), random.choice((3, 50, 10 ** 6))),
    large=lambda: gen_towns(300, 3000, 10 ** 6))


def read_projects(s):
    t = s.split()
    n, m = int(t[0]), int(t[1])
    p = [int(x) for x in t[2:2 + n]]
    q = 2 + n
    return n, p, [(int(t[q + 2 * i]), int(t[q + 1 + 2 * i])) for i in range(m)]


def projects_text(n, p, deps):
    return f'{n} {len(deps)}\n{fmt(p)}\n' + ''.join(f'{a} {b}\n' for a, b in deps)


def sol_projects(s):
    n, p, deps = read_projects(s)
    inf = 10 ** 15
    f = Flow(n + 2)
    src, snk = n, n + 1
    gain = 0
    for i, x in enumerate(p):
        if x > 0:
            gain += x
            f.add(src, i, x)
        elif x < 0:
            f.add(i, snk, -x)
    for a, b in deps:
        f.add(a - 1, b - 1, inf)
    return str(gain - f.maxflow(src, snk))


def gen_projects(n, m, pmax):
    return projects_text(n, [random.randint(-pmax, pmax) for _ in range(n)], [(a, b) for a, b in rand_pairs(n, n, m) if a != b])


add('ag-c-projects', 'Pick the profitable projects', T, 'min-cut', 2000, ['min cut', 'project selection', 'closure'],
    '<p>A company can run any of n projects. Project i brings profit p<sub>i</sub> (negative means it costs money: a tool or a licence that others need). Some projects need others: "a b" means project a can run only if project b runs too. Choose projects so that every chosen project has everything it needs chosen as well, with the largest total profit. Choosing nothing gives 0.</p>',
    '<p>The first line has n and m. The second line has p<sub>1</sub> … p<sub>n</sub>. Each of the next m lines has <code>a b</code> (a ≠ b, no pair repeats). 1 ≤ n ≤ 200, 0 ≤ m ≤ 3000, |p<sub>i</sub>| ≤ 10<sup>6</sup>.</p>',
    '<p>One integer: the largest total profit.</p>', sol_projects,
    [projects_text(4, [10, 6, -7, -5], [(1, 3), (2, 3), (2, 4)]), projects_text(3, [4, -5, -1], [(1, 2), (1, 3)])],
    [projects_text(1, [-3], []), projects_text(1, [3], []), projects_text(3, [5, 5, -9], [(1, 3), (2, 3)]), projects_text(3, [5, -2, -2], [(1, 2), (2, 3), (3, 2)])],
    lambda: gen_projects(random.randint(1, 30), random.randint(0, 60), random.choice((10, 1000, 10 ** 6))),
    large=lambda: gen_projects(200, 3000, 10 ** 6))


def read_labels(s):
    t = s.split()
    n, m = int(t[0]), int(t[1])
    a = [int(x) for x in t[2:2 + n]]
    b = [int(x) for x in t[2 + n:2 + 2 * n]]
    q = 2 + 2 * n
    return n, a, b, [(int(t[q + 3 * i]), int(t[q + 1 + 3 * i]), int(t[q + 2 + 3 * i])) for i in range(m)]


def labels_text(n, a, b, pairs):
    return f'{n} {len(pairs)}\n{fmt(a)}\n{fmt(b)}\n' + ''.join(f'{u} {v} {c}\n' for u, v, c in pairs)


def sol_labels(s):
    n, a, b, pairs = read_labels(s)
    f = Flow(n + 2)
    src, snk = n, n + 1
    for i in range(n):
        f.add(src, i, b[i])   # cut when i is on the far side: labelled B
        f.add(i, snk, a[i])   # cut when i stays with the source: labelled A
    for u, v, c in pairs:
        f.add(u - 1, v - 1, c, c)
    return str(f.maxflow(src, snk))


def gen_labels(n, m, cmax):
    pairs = [(u, v, random.randint(1, cmax)) for u, v in rand_graph(n, min(m, n * (n - 1) // 2))] if n > 1 else []
    return labels_text(n, [random.randint(0, cmax) for _ in range(n)], [random.randint(0, cmax) for _ in range(n)], pairs)


add('ag-c-two-labels', 'Sky or ground?', T, 'min-cut', 1900, ['min cut', 'labelling', 'segmentation'],
    '<p>A photo has n patches. Each patch must be labelled <b>sky</b> or <b>ground</b>: labelling patch i sky costs a<sub>i</sub> and ground costs b<sub>i</sub>. Some patches touch, and touching patches with different labels cost an extra c (the border looks wrong). Choose the labels with the smallest total cost.</p>',
    '<p>The first line has n and m. The second line has a<sub>1</sub> … a<sub>n</sub>, the third b<sub>1</sub> … b<sub>n</sub>. Each of the next m lines has <code>u v c</code>: patches u and v touch (u ≠ v, no pair listed twice). 1 ≤ n ≤ 300, 0 ≤ m ≤ 3000, 0 ≤ a<sub>i</sub>, b<sub>i</sub> ≤ 10<sup>6</sup>, 1 ≤ c ≤ 10<sup>6</sup>.</p>',
    '<p>One integer: the smallest total cost.</p>', sol_labels,
    [labels_text(3, [1, 5, 9], [9, 5, 1], [(1, 2, 2), (2, 3, 2)]), labels_text(2, [0, 10], [10, 0], [(1, 2, 100)])],
    [labels_text(1, [4], [3], []), labels_text(2, [1, 1], [1, 1], [(1, 2, 1)]), labels_text(3, [0, 7, 0], [5, 0, 5], [(1, 2, 3), (2, 3, 3), (1, 3, 1)])],
    lambda: gen_labels(random.randint(1, 30), random.randint(0, 60), random.choice((5, 100, 10 ** 6))),
    large=lambda: gen_labels(300, 3000, 10 ** 6))


# ───────────────────────── Cheatsheet: mixed ─────────────────────────

def read_grid(s):
    t = s.split()
    r, c = int(t[0]), int(t[1])
    return r, c, t[2:2 + r]


def sol_blocking(s):
    r, c, g = read_grid(s)
    inf = 10 ** 9
    f = Flow(2 * r * c)
    src = snk = -1
    for i in range(r):
        for j in range(c):
            v = i * c + j
            if g[i][j] == '#':
                continue
            if g[i][j] == 'S':
                src = 2 * v + 1
            if g[i][j] == 'E':
                snk = 2 * v
            f.add(2 * v, 2 * v + 1, 1 if g[i][j] == '.' else inf)
            for di, dj in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                ii, jj = i + di, j + dj
                if 0 <= ii < r and 0 <= jj < c and g[ii][jj] != '#':
                    if {g[i][j], g[ii][jj]} == {'S', 'E'}:
                        return '-1'
                    f.add(2 * v + 1, 2 * (ii * c + jj), inf)
    return str(f.maxflow(src, snk))


def grid_text(r, c, wall):
    g = [['#' if random.random() < wall else '.' for _ in range(c)] for _ in range(r)]
    cells = random.sample(range(r * c), 2)
    g[cells[0] // c][cells[0] % c] = 'S'
    g[cells[1] // c][cells[1] % c] = 'E'
    return f'{r} {c}\n' + '\n'.join(''.join(row) for row in g) + '\n'


add('ag-c-blocking-grid', 'Trap the thief', T, 'cheatsheet', 1800, ['min cut', 'node splitting', 'grid'],
    '<p>A museum floor is a grid. <code>S</code> is the thief, <code>E</code> the exit, <code>#</code> a wall and <code>.</code> an open square. The thief moves up, down, left or right through open squares. Guards can stand on open squares, and the thief cannot pass a guard. What is the fewest guards that keep the thief from the exit? If the thief stands right next to the exit, print −1.</p>',
    '<p>The first line has r and c. Then r lines of c characters. There is exactly one S and one E. 1 ≤ r, c ≤ 30, r · c ≥ 2.</p>',
    '<p>One integer: the fewest guards, or −1.</p>', sol_blocking,
    ['4 5\nS....\n.##..\n..#..\n...#E\n', '3 3\nS.#\n.#.\n#.E\n'],
    ['1 2\nSE\n', '1 3\nS.E\n', '3 3\nS..\n...\n..E\n', '2 2\nS#\n#E\n'],
    lambda: grid_text(random.randint(1, 10), random.randint(2, 10), random.choice((0.0, 0.2, 0.35))),
    large=lambda: grid_text(30, 30, 0.2))
