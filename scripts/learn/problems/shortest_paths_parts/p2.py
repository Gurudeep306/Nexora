# Lessons: zero-one-bfs, bellman-ford, floyd-warshall.

# ───────────────────────── 0-1 BFS ─────────────────────────


def zero_one(n, adj, s):
    d = [INF] * (n + 1)
    d[s] = 0
    dq = deque([s])
    while dq:
        u = dq.popleft()
        for v, w in adj[u]:
            if d[u] + w < d[v]:
                d[v] = d[u] + w
                (dq.appendleft if w == 0 else dq.append)(v)
    return d


def sol_01(s):
    n, e, _ = read_w(s)
    return dist_fmt(zero_one(n, wadj(n, e, directed=True), 1), n)


add('sp-c-01-bfs', 'Free and paid roads', T, 'zero-one-bfs', 1400, ['graphs', '0-1 bfs', 'deque'],
    '<p>Every one-way road is either free (cost 0) or costs 1 coin. Find the fewest coins needed to reach every town from town 1 (-1 if unreachable).</p><p>Hint: a deque. Push a node reached by a free road to the front, by a paid road to the back.</p>',
    WDSPEC + '<p>w is 0 or 1. 1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>n integers.</p>', sol_01,
    [wtext(5, [(1, 2, 1), (1, 3, 0), (3, 2, 0), (2, 4, 1), (3, 5, 1), (5, 4, 0)])],
    [wtext(1, []), wtext(3, [(1, 2, 0), (2, 3, 0)]), wtext(3, [(2, 1, 0)])],
    lambda: (lambda n: wtext(n, rand_w(n, random.randint(n - 1, 3 * n), 0, 1, directed=True, connected=random.random() < 0.85)))(random.randint(2, 300)),
    large=lambda: wtext(20000, rand_w(20000, 25000, 0, 1, directed=True)), viz='sp-01-bfs')


def sol_reverse(s):
    n, edges, _ = read_graph(s)
    adj = [[] for _ in range(n + 1)]
    for u, v in edges:
        adj[u].append((v, 0))
        adj[v].append((u, 1))
    d = zero_one(n, adj, 1)
    return '-1' if d[n] == INF else str(d[n])


add('sp-c-reverse-arrows', 'Turn the fewest arrows', T, 'zero-one-bfs', 1500, ['graphs', '0-1 bfs', 'modelling'],
    '<p>A directed graph has n nodes and m arrows. You may turn arrows around. What is the fewest number of arrows to turn so that a path from node 1 to node n exists? Print -1 if even turning arrows can\'t connect them.</p><p>Hint: follow an arrow for free, or go against it for cost 1.</p>',
    DIGRAPH_SPEC + '<p>2 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>One integer.</p>', sol_reverse,
    [graph_text(7, [(1, 2), (3, 2), (3, 4), (7, 4), (6, 2), (5, 6), (7, 5)])],
    [graph_text(2, []), graph_text(2, [(2, 1)]), graph_text(3, [(1, 2), (2, 3)])],
    lambda: (lambda n: graph_text(n, rand_graph(n, random.randint(n - 1, 2 * n), connected=random.random() < 0.9, directed=True)))(random.randint(2, 300)),
    large=lambda: graph_text(20000, rand_graph(20000, 25000, connected=True, directed=True)))


def sol_arrows(s):
    t = s.split()
    r, c = int(t[0]), int(t[1])
    g = t[2:2 + r]
    D = {'R': (0, 1), 'L': (0, -1), 'D': (1, 0), 'U': (-1, 0)}
    d = [INF] * (r * c)
    d[0] = 0
    dq = deque([0])
    while dq:
        i = dq.popleft()
        y, x = divmod(i, c)
        for ch, (dy, dx) in D.items():
            ny, nx = y + dy, x + dx
            if 0 <= ny < r and 0 <= nx < c:
                w = 0 if g[y][x] == ch else 1
                j = ny * c + nx
                if d[i] + w < d[j]:
                    d[j] = d[i] + w
                    (dq.appendleft if w == 0 else dq.append)(j)
    return str(d[r * c - 1])


def arrow_grid(r, c):
    return f"{r} {c}\n" + '\n'.join(''.join(random.choice('RLDU') for _ in range(c)) for _ in range(r)) + '\n'


add('sp-c-arrow-grid', 'Fix the signposts', T, 'zero-one-bfs', 1700, ['graphs', '0-1 bfs', 'grids'],
    '<p>Every cell of a grid has a signpost pointing R, L, D or U. You start in the top-left cell and follow the signs. Changing one sign costs 1. What is the fewest signs to change so that you can walk to the bottom-right cell? (Walking off the grid is not allowed.)</p>',
    '<p>The first line has r and c (1 ≤ r, c ≤ 300). Then r lines of c letters from R, L, D, U.</p>',
    '<p>One integer.</p>', sol_arrows,
    ["3 4\nRRRR\nLLLL\nRRRR\n", "3 3\nRRD\nDLL\nRRU\n"],
    ["1 1\nU\n", "1 4\nLLLL\n", "2 2\nRD\nUL\n"],
    lambda: arrow_grid(random.randint(1, 30), random.randint(1, 30)),
    large=lambda: arrow_grid(250, 250))


def sol_walls(s):
    t = s.split()
    r, c = int(t[0]), int(t[1])
    g = t[2:2 + r]
    src = next(y * c + x for y in range(r) for x in range(c) if g[y][x] == 'S')
    dst = next(y * c + x for y in range(r) for x in range(c) if g[y][x] == 'T')
    d = [INF] * (r * c)
    d[src] = 0
    dq = deque([src])
    while dq:
        i = dq.popleft()
        y, x = divmod(i, c)
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < r and 0 <= nx < c:
                j = ny * c + nx
                w = 1 if g[ny][nx] == '#' else 0
                if d[i] + w < d[j]:
                    d[j] = d[i] + w
                    (dq.appendleft if w == 0 else dq.append)(j)
    return str(d[dst])


def wall_grid(r, c, p):
    cells = [['#' if random.random() < p else '.' for _ in range(c)] for _ in range(r)]
    a, b = random.sample(range(r * c), 2)
    cells[a // c][a % c] = 'S'
    cells[b // c][b % c] = 'T'
    return f"{r} {c}\n" + '\n'.join(''.join(row) for row in cells) + '\n'


add('sp-c-break-walls', 'Break the fewest walls', T, 'zero-one-bfs', 1500, ['graphs', '0-1 bfs', 'grids'],
    '<p>A maze has open cells (.), walls (#), a start S and a target T. You move up, down, left or right. Stepping into a wall breaks it, which costs 1. What is the fewest walls you must break to reach T?</p>',
    '<p>The first line has r and c (1 ≤ r, c ≤ 400, r·c ≥ 2). Then r lines of c characters from <code>. # S T</code>, with exactly one S and one T.</p>',
    '<p>One integer.</p>', sol_walls,
    ["4 5\nS.#..\n##.#.\n..#.#\n.#.#T\n"],
    ["1 2\nST\n", "1 3\nS#T\n", "3 3\nS##\n###\n##T\n"],
    lambda: wall_grid(random.randint(1, 30), random.randint(2, 30), random.choice([0.2, 0.45, 0.7])),
    large=lambda: wall_grid(300, 300, 0.5), viz='sp-01-grid')

# ───────────────────────── Bellman-Ford ─────────────────────────


def bellman(n, e, s):
    """Returns (dist, neg) where neg[v] means v's distance can be made arbitrarily small."""
    d = [INF] * (n + 1)
    d[s] = 0
    for _ in range(n - 1):
        ch = False
        for u, v, w in e:
            if d[u] != INF and d[u] + w < d[v]:
                d[v] = d[u] + w
                ch = True
        if not ch:
            break
    neg = [False] * (n + 1)
    adj = [[] for _ in range(n + 1)]
    for u, v, w in e:
        adj[u].append(v)
    st = [v for u, v, w in e if d[u] != INF and d[u] + w < d[v]]
    for v in st:
        neg[v] = True
    while st:
        u = st.pop()
        for v in adj[u]:
            if not neg[v]:
                neg[v] = True
                st.append(v)
    return d, neg


def sol_bellman(s):
    n, e, _ = read_w(s)
    d, neg = bellman(n, e, 1)
    return fmt(['-INF' if neg[v] else 'INF' if d[v] == INF else d[v] for v in range(1, n + 1)])


def gen_negw(n, m, p_cycle):
    """Mostly DAG-like arrows with some negative weights; maybe one negative cycle."""
    order = list(range(1, n + 1))
    random.shuffle(order)
    order.remove(1)
    order = [1] + order
    pos = {x: i for i, x in enumerate(order)}
    e = []
    for i in range(1, n):
        e.append((order[random.randint(0, i - 1)], order[i], random.randint(-20, 50)))
    while len(e) < m:
        u, v = random.sample(range(1, n + 1), 2)
        if pos[u] > pos[v]:
            u, v = v, u
        e.append((u, v, random.randint(-20, 50)))
    # a few backward arrows with large positive weight keep things cycle-free in sign
    for _ in range(n // 5):
        u, v = random.sample(range(1, n + 1), 2)
        if pos[u] < pos[v]:
            u, v = v, u
        e.append((u, v, random.randint(1500, 2000)))
    if random.random() < p_cycle and n >= 3:
        a, b, c = random.sample(range(1, n + 1), 3)
        e += [(a, b, -5), (b, c, -5), (c, a, 3)]
    random.shuffle(e)
    return e


add('sp-c-bellman-ford', 'Debts can be negative', T, 'bellman-ford', 1800, ['graphs', 'bellman-ford', 'negative cycles'],
    '<p>Arrows have weights, some negative. For every node print its shortest distance from node 1: <code>INF</code> if it can\'t be reached, <code>-INF</code> if a negative cycle on the way lets the distance drop without limit, or the distance otherwise.</p><p>Hint: after n − 1 rounds, any arrow that still improves leads into a node affected by a negative cycle, and so is everything reachable from it.</p>',
    WDSPEC + '<p>−10<sup>4</sup> ≤ w ≤ 10<sup>4</sup>. 1 ≤ n ≤ 1000, 0 ≤ m ≤ 5000.</p>',
    '<p>n values for nodes 1 … n.</p>', sol_bellman,
    [wtext(5, [(1, 2, 4), (1, 3, 5), (3, 2, -3), (2, 4, 2), (4, 5, 1), (5, 4, -2)])],
    [wtext(1, []), wtext(3, [(2, 3, -5)]), wtext(3, [(1, 2, -1), (2, 3, -1), (3, 1, 5)]), wtext(2, [(1, 2, -3), (2, 1, 2)])],
    lambda: (lambda n: wtext(n, gen_negw(n, random.randint(n, 3 * n), 0.5)))(random.randint(3, 200)),
    large=lambda: wtext(1000, gen_negw(1000, 4500, 1.0)), viz='sp-bellman-ford')


def sol_any_neg(s):
    n, e, _ = read_w(s)
    d = [0] * (n + 1)  # a virtual source joined to every node by weight 0
    for _ in range(n):
        ch = False
        for u, v, w in e:
            if d[u] + w < d[v]:
                d[v] = d[u] + w
                ch = True
        if not ch:
            return 'NO'
    return 'YES'


add('sp-c-neg-cycle', 'Is there a money machine?', T, 'bellman-ford', 1500, ['graphs', 'bellman-ford', 'negative cycles'],
    '<p>Does the directed graph contain a cycle whose weights add up to less than 0, anywhere (not only near node 1)?</p><p>Hint: start every distance at 0, as if a new node pointed to every node with weight 0, and run Bellman-Ford. If round n still improves something, there is a negative cycle.</p>',
    WDSPEC + '<p>−10<sup>4</sup> ≤ w ≤ 10<sup>4</sup>. 1 ≤ n ≤ 1000, 0 ≤ m ≤ 5000.</p>',
    '<p>YES or NO.</p>', sol_any_neg,
    [wtext(3, [(1, 2, 2), (2, 3, -1), (3, 1, -2)]), wtext(3, [(1, 2, 2), (2, 3, -1), (3, 1, 0)])],
    [wtext(1, []), wtext(4, [(3, 4, -1), (4, 3, 0)]), wtext(2, [(1, 2, -5)])],
    lambda: (lambda n: wtext(n, gen_negw(n, random.randint(n, 3 * n), 0.5)))(random.randint(3, 200)),
    large=lambda: wtext(1000, gen_negw(1000, 4500, 0.0)), viz='sp-neg-cycle')


def sol_k_stops(s):
    n, e, rest = read_w(s)
    k = int(rest[0])
    d = [INF] * (n + 1)
    d[1] = 0
    for _ in range(k + 1):
        nd = d[:]
        for u, v, w in e:
            if d[u] + w < nd[v]:
                nd[v] = d[u] + w
        d = nd
    return '-1' if d[n] == INF else str(d[n])


add('sp-c-k-stops', 'Cheapest with at most k stops', T, 'bellman-ford', 1600, ['graphs', 'bellman-ford', 'dp'],
    '<p>Find the cheapest price from city 1 to city n using at most k stops in between (so at most k + 1 flights). Print -1 if there is no such route.</p><p>Hint: Bellman-Ford with exactly k + 1 rounds, where each round reads only last round\'s prices.</p>',
    WDSPEC + '<p>1 ≤ w ≤ 10<sup>4</sup>. The last line has k (0 ≤ k ≤ n). 2 ≤ n ≤ 500, 0 ≤ m ≤ 5000.</p>',
    '<p>One integer.</p>', sol_k_stops,
    [wtext(4, [(1, 2, 100), (2, 3, 100), (3, 4, 100), (1, 3, 500), (2, 4, 600)], '1')],
    [wtext(2, [(1, 2, 7)], '0'), wtext(3, [(1, 2, 1), (2, 3, 1)], '0'), wtext(3, [(1, 2, 1), (2, 3, 1), (1, 3, 5)], '1')],
    lambda: (lambda n: wtext(n, rand_w(n, random.randint(n, 4 * n), 1, 100, directed=True), str(random.randint(0, 4))))(random.randint(2, 150)),
    large=lambda: wtext(500, rand_w(500, 5000, 1, 10 ** 4, directed=True), '6'), viz='sp-k-stops')


def sol_high_score(s):
    n, e, _ = read_w(s)
    neg = [(u, v, -w) for u, v, w in e]
    d, bad = bellman(n, neg, 1)
    # bad[v]: reachable from 1 through a positive cycle; it matters only if n is reachable from v
    radj = [[] for _ in range(n + 1)]
    for u, v, w in e:
        radj[v].append(u)
    toN = [False] * (n + 1)
    toN[n] = True
    st = [n]
    while st:
        u = st.pop()
        for v in radj[u]:
            if not toN[v]:
                toN[v] = True
                st.append(v)
    if any(bad[v] and toN[v] for v in range(1, n + 1)):
        return '-1'
    return str(-d[n])


def gen_score(n, m, p_cycle):
    e = [(u, v, -w) for u, v, w in gen_negw(n, m, 0)]
    if random.random() < p_cycle and n >= 3:
        a, b, c = random.sample(range(1, n + 1), 3)
        e += [(a, b, 5), (b, c, 5), (c, a, -3)]
    e += [(i, n, random.randint(-50, 50)) for i in random.sample(range(1, n), min(3, n - 1))]
    random.shuffle(e)
    return e


add('sp-c-high-score', 'Highest score', T, 'bellman-ford', 1800, ['graphs', 'bellman-ford', 'positive cycles'],
    '<p>A game has n rooms and m one-way tunnels; going through a tunnel adds its value (maybe negative) to your score. You start in room 1 with score 0 and must end in room n. Room n can be reached from room 1. What is the highest possible score? If it can be made as large as you like, print -1.</p><p>Hint: negate the values and look for shortest paths. A negative cycle only matters if you can reach it from 1 and still reach n from it.</p>',
    WDSPEC + '<p>−10<sup>4</sup> ≤ w ≤ 10<sup>4</sup>. 2 ≤ n ≤ 1000, 1 ≤ m ≤ 5000.</p>',
    '<p>One integer.</p>', sol_high_score,
    [wtext(4, [(1, 2, 3), (2, 4, -1), (1, 3, -2), (3, 4, 7)]), wtext(4, [(1, 2, 1), (2, 3, 1), (3, 2, 1), (2, 4, 1)])],
    [wtext(2, [(1, 2, -5)]), wtext(4, [(1, 4, 1), (2, 3, 1), (3, 2, 1)]), wtext(3, [(1, 3, 1), (3, 2, 1), (2, 3, 1)])],
    lambda: (lambda n: wtext(n, gen_score(n, random.randint(n, 3 * n), 0.5)))(random.randint(3, 200)),
    large=lambda: wtext(1000, gen_score(1000, 4000, 0.5)))


def sol_constraints(s):
    t = s.split()
    n, m = int(t[0]), int(t[1])
    e = []
    for i in range(m):
        a, b, c = int(t[2 + 3 * i]), int(t[3 + 3 * i]), int(t[4 + 3 * i])
        e.append((b, a, c))  # x_a − x_b ≤ c  is an arrow b → a of weight c
    d = [0] * (n + 1)
    for _ in range(n):
        ch = False
        for u, v, w in e:
            if d[u] + w < d[v]:
                d[v] = d[u] + w
                ch = True
        if not ch:
            return 'YES\n' + fmt([x - min(d[1:]) for x in d[1:]])
    return 'NO'


def gen_constraints(n, m, ok):
    x = [0] + [random.randint(0, 30) for _ in range(n)]
    cs = []
    for _ in range(m):
        a, b = random.sample(range(1, n + 1), 2)
        slack = random.randint(0, 5)
        cs.append((a, b, x[a] - x[b] + slack))
    if not ok and n >= 2:
        a, b = random.sample(range(1, n + 1), 2)
        cs += [(a, b, -1), (b, a, 0)]
    random.shuffle(cs)
    return f"{n} {len(cs)}\n" + ''.join(f"{a} {b} {c}\n" for a, b, c in cs)


add('sp-c-constraints', 'Fit the schedule', T, 'bellman-ford', 1900, ['graphs', 'bellman-ford', 'difference constraints'],
    '<p>Choose whole-number times x<sub>1</sub> … x<sub>n</sub> that satisfy m rules of the form x<sub>a</sub> − x<sub>b</sub> ≤ c. If it is impossible, print NO. Otherwise print YES and the solution found this way: build an arrow b → a of weight c for each rule, start every distance at 0, run Bellman-Ford, and shift the distances so the smallest is 0.</p><p>Why it works: d<sub>a</sub> ≤ d<sub>b</sub> + c is exactly the rule. A negative cycle means the rules contradict each other.</p>',
    '<p>The first line has n and m. Each of the next m lines has <code>a b c</code> (a ≠ b, −10<sup>4</sup> ≤ c ≤ 10<sup>4</sup>). 1 ≤ n ≤ 500, 0 ≤ m ≤ 3000. Process the arrows in input order, round after round, and stop at the first round with no change.</p>',
    '<p>NO, or YES and n integers.</p>', sol_constraints,
    ["3 3\n1 2 3\n2 3 -2\n3 1 1\n", "2 2\n1 2 -1\n2 1 0\n"],
    ["1 0\n", "2 1\n2 1 5\n", "3 2\n1 2 0\n2 1 0\n"],
    lambda: gen_constraints(random.randint(2, 100), random.randint(1, 300), random.random() < 0.6),
    large=lambda: gen_constraints(500, 3000, True))

# ───────────────────────── Floyd–Warshall ─────────────────────────


def floyd(n, e, directed=False):
    d = [[INF] * (n + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        d[i][i] = 0
    for u, v, w in e:
        if w < d[u][v]:
            d[u][v] = w
        if not directed and w < d[v][u]:
            d[v][u] = w
    for k in range(1, n + 1):
        dk = d[k]
        for i in range(1, n + 1):
            dik = d[i][k]
            if dik == INF:
                continue
            di = d[i]
            for j in range(1, n + 1):
                if dik + dk[j] < di[j]:
                    di[j] = dik + dk[j]
    return d


def sol_floyd(s):
    n, e, rest = read_w(s)
    d = floyd(n, e)
    q = int(rest[0])
    out = []
    for i in range(q):
        a, b = int(rest[1 + 2 * i]), int(rest[2 + 2 * i])
        out.append(-1 if d[a][b] == INF else d[a][b])
    return '\n'.join(map(str, out))


def floyd_text(n, m, q, hi, conn=True):
    e = rand_w(n, m, 1, hi, connected=conn)
    qs = [(random.randint(1, n), random.randint(1, n)) for _ in range(q)]
    return wtext(n, e, f"{q}\n" + ''.join(f"{a} {b}\n" for a, b in qs))


add('sp-c-floyd', 'Distance between any two towns', T, 'floyd-warshall', 1400, ['graphs', 'floyd-warshall', 'all pairs'],
    '<p>Answer q questions "how far is town a from town b?" over two-way roads. Print -1 if there is no route.</p><p>Hint: with n ≤ 300, compute every pair once with Floyd–Warshall, then answer each question by looking it up.</p>',
    WSPEC + '<p>1 ≤ w ≤ 10<sup>9</sup>. Then q, and q lines <code>a b</code>. 1 ≤ n ≤ 300, 0 ≤ m ≤ n², 1 ≤ q ≤ 10<sup>5</sup>.</p>',
    '<p>q lines, one answer each.</p>', sol_floyd,
    [wtext(4, [(1, 2, 5), (1, 3, 9), (2, 3, 3)], "5\n1 2\n2 1\n1 3\n1 4\n3 3\n")],
    [wtext(1, [], "1\n1 1\n"), wtext(2, [(1, 2, 4), (1, 2, 2)], "2\n1 2\n2 1\n")],
    lambda: (lambda n: floyd_text(n, random.randint(0, 3 * n), random.randint(1, 60), random.choice([10, 10 ** 9]), random.random() < 0.7))(random.randint(2, 60)),
    large=lambda: floyd_text(150, 1500, 3000, 10 ** 9), viz='sp-floyd')


def sol_city(s):
    n, e, rest = read_w(s)
    lim = int(rest[0])
    d = floyd(n, e)
    best, who = INF, -1
    for i in range(1, n + 1):
        c = sum(1 for j in range(1, n + 1) if j != i and d[i][j] <= lim)
        if c <= best:
            best, who = c, i
    return str(who)


add('sp-c-quiet-city', 'The quietest city', T, 'floyd-warshall', 1500, ['graphs', 'floyd-warshall'],
    '<p>For each city, count the other cities within distance at most L. Print the city with the <b>smallest</b> count; if several tie, print the largest-numbered one.</p>',
    WSPEC + '<p>1 ≤ w ≤ 10<sup>4</sup>. The last line has L (1 ≤ L ≤ 10<sup>4</sup>). 2 ≤ n ≤ 200, 0 ≤ m ≤ n(n−1)/2.</p>',
    '<p>One integer.</p>', sol_city,
    [wtext(4, [(1, 2, 3), (2, 3, 1), (2, 4, 4), (3, 4, 1)], '4')],
    [wtext(2, [], '5'), wtext(3, [(1, 2, 1), (2, 3, 1)], '1'), wtext(3, [(1, 2, 9)], '3')],
    lambda: (lambda n: wtext(n, rand_w(n, random.randint(n - 1, 3 * n), 1, 20, connected=random.random() < 0.8, multi=False), str(random.randint(1, 40))))(random.randint(2, 60)),
    large=lambda: wtext(200, rand_w(200, 1500, 1, 100, multi=False), '150'))


def sol_closure(s):
    n, edges, _ = read_graph(s)
    r = [[0] * n for _ in range(n)]
    for i in range(n):
        r[i][i] = 1
    for u, v in edges:
        r[u - 1][v - 1] = 1
    for k in range(n):
        rk = r[k]
        for i in range(n):
            if r[i][k]:
                ri = r[i]
                for j in range(n):
                    if rk[j]:
                        ri[j] = 1
    return '\n'.join(''.join(map(str, row)) for row in r)


add('sp-c-closure', 'Who can reach whom?', T, 'floyd-warshall', 1200, ['graphs', 'floyd-warshall', 'transitive closure'],
    '<p>Print the reachability table of a directed graph: row i, column j is 1 if j can be reached from i by following arrows (every node reaches itself), else 0.</p><p>Hint: Floyd–Warshall with "or" and "and" instead of "min" and "+".</p>',
    DIGRAPH_SPEC + '<p>1 ≤ n ≤ 200, 0 ≤ m ≤ n(n−1).</p>',
    '<p>n lines of n digits.</p>', sol_closure,
    [graph_text(4, [(1, 2), (2, 3), (4, 1)])],
    [graph_text(1, []), graph_text(2, [(1, 2), (2, 1)])],
    lambda: (lambda n: graph_text(n, rand_graph(n, random.randint(0, 2 * n), directed=True)))(random.randint(2, 50)),
    large=lambda: graph_text(150, rand_graph(150, 200, directed=True)), viz='sp-closure')


def sol_new_roads(s):
    t = s.split()
    n = int(t[0])
    d = [[int(x) for x in t[1 + i * n:1 + (i + 1) * n]] for i in range(n)]
    p = 1 + n * n
    k = int(t[p])
    out = []
    for q in range(k):
        a, b, c = int(t[p + 1 + 3 * q]) - 1, int(t[p + 2 + 3 * q]) - 1, int(t[p + 3 + 3 * q])
        if c < d[a][b]:
            for i in range(n):
                di = d[i]
                via1 = di[a] + c
                via2 = di[b] + c
                for j in range(n):
                    best = via1 + d[b][j]
                    alt = via2 + d[a][j]
                    if alt < best:
                        best = alt
                    if best < di[j]:
                        di[j] = best
        out.append(sum(sum(row) for row in d) // 2)
    return fmt(out)


def new_roads_text(n, k, hi):
    e = rand_w(n, n + random.randint(0, n), 1, hi, connected=True)
    d = floyd(n, e)
    rows = '\n'.join(' '.join(str(d[i][j]) for j in range(1, n + 1)) for i in range(1, n + 1))
    qs = ''.join(f"{a} {b} {random.randint(1, hi)}\n" for a, b in (random.sample(range(1, n + 1), 2) for _ in range(k)))
    return f"{n}\n{rows}\n{k}\n{qs}"


add('sp-c-new-roads', 'New roads, new distances', T, 'floyd-warshall', 1900, ['graphs', 'floyd-warshall', 'incremental'],
    '<p>You are given the table of shortest distances between all pairs of n towns. Then k new two-way roads are built, one at a time. After each one, print the sum of the shortest distances over all unordered pairs of towns.</p><p>Hint: a new road a–b of length c can only help by being used once: every pair (i, j) tries i → a → b → j and i → b → a → j. That is O(n²) per road.</p>',
    '<p>The first line has n (2 ≤ n ≤ 300). Then n lines of n integers: the distance table (symmetric, 0 on the diagonal, entries up to 10<sup>6</sup>). Then k (1 ≤ k ≤ 300) and k lines <code>a b c</code> (1 ≤ c ≤ 10<sup>6</sup>).</p>',
    '<p>k integers.</p>', sol_new_roads,
    ["3\n0 4 5\n4 0 9\n5 9 0\n2\n2 3 8\n1 2 1\n"],
    ["2\n0 5\n5 0\n1\n1 2 3\n", "2\n0 5\n5 0\n1\n1 2 9\n"],
    lambda: new_roads_text(random.randint(2, 40), random.randint(1, 20), random.choice([10, 1000])),
    large=lambda: new_roads_text(100, 60, 10 ** 6))


def sol_min_cycle(s):
    n, e, _ = read_w(s)
    w0 = [[INF] * (n + 1) for _ in range(n + 1)]
    for u, v, w in e:
        if w < w0[u][v]:
            w0[u][v] = w0[v][u] = w
    d = [row[:] for row in w0]
    for i in range(1, n + 1):
        d[i][i] = 0
    best = INF
    for k in range(1, n + 1):
        for i in range(1, k):
            if w0[k][i] == INF:
                continue
            for j in range(i + 1, k):
                c = d[i][j] + w0[j][k] + w0[k][i]
                if c < best:
                    best = c
        for i in range(1, n + 1):
            for j in range(1, n + 1):
                if d[i][k] + d[k][j] < d[i][j]:
                    d[i][j] = d[i][k] + d[k][j]
    return '-1' if best == INF else str(best)


add('sp-c-min-cycle', 'The shortest loop', T, 'floyd-warshall', 2000, ['graphs', 'floyd-warshall', 'cycles'],
    '<p>Find the smallest total length of a cycle in an undirected weighted graph (a cycle visits at least 3 different nodes and no node twice). Print -1 if there is none.</p><p>Hint: in Floyd–Warshall, just before node k is allowed as a middle node, d[i][j] uses only nodes below k. A cycle whose largest node is k is then d[i][j] + w(j, k) + w(k, i) for some i, j &lt; k.</p>',
    WSPEC + '<p>1 ≤ w ≤ 10<sup>5</sup>. 1 ≤ n ≤ 100, 0 ≤ m ≤ 5000.</p>',
    '<p>One integer.</p>', sol_min_cycle,
    [wtext(5, [(1, 2, 3), (2, 3, 4), (3, 1, 10), (3, 4, 1), (4, 5, 1), (5, 3, 1), (1, 4, 20)])],
    [wtext(1, []), wtext(2, [(1, 2, 1), (1, 2, 2)]), wtext(3, [(1, 2, 1), (2, 3, 1)])],
    lambda: (lambda n: wtext(n, rand_w(n, random.randint(n - 1, 2 * n), 1, 50, multi=False)))(random.randint(3, 50)),
    large=lambda: wtext(100, rand_w(100, 400, 1, 10 ** 5, multi=False)))
