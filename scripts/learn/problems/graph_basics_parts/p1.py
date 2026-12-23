# Lessons: what-is-a-graph, storing-graphs, bfs.

# ───────────────────────── What a graph is ─────────────────────────


def sol_degrees(s):
    n, edges, _ = read_graph(s)
    deg = [0] * (n + 1)
    for u, v in edges:
        deg[u] += 1
        deg[v] += 1
    return fmt(deg[1:])


add('gb-c-degrees', 'Degree of every node', T, 'what-is-a-graph', 800, ['graphs', 'degree'],
    '<p>An undirected graph has n nodes and m edges. Print the degree of every node: how many edges touch it.</p>',
    GRAPH_SPEC + '<p>1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>Print n integers: the degrees of nodes 1, 2, …, n.</p>', sol_degrees,
    [graph_text(4, [(1, 2), (1, 3), (2, 3), (3, 4)])],
    [graph_text(1, []), graph_text(3, []), graph_text(2, [(2, 1)]), graph_text(5, [(1, 2), (1, 3), (1, 4), (1, 5)])],
    lambda: (lambda n: graph_text(n, rand_graph(n, random.randint(0, 3 * n))))(random.randint(2, 300)),
    large=lambda: graph_text(20000, rand_graph(20000, 20000)))


def sol_judge(s):
    n, edges, _ = read_graph(s)
    ind = [0] * (n + 1)
    out = [0] * (n + 1)
    for u, v in edges:
        out[u] += 1
        ind[v] += 1
    for x in range(1, n + 1):
        if ind[x] == n - 1 and out[x] == 0:
            return str(x)
    return '-1'


def gen_judge(n, has):
    j = random.randint(1, n)
    edges = set()
    if has:
        for x in range(1, n + 1):
            if x != j:
                edges.add((x, j))
    for _ in range(random.randint(0, n)):
        u, v = random.randint(1, n), random.randint(1, n)
        if u != v and u != j:
            edges.add((u, v))
    if not has and random.random() < 0.6 and n > 2:
        # almost a judge: everyone but one trusts j
        edges = {(u, v) for u, v in edges if u != j}
        for x in range(1, n + 1):
            if x != j:
                edges.add((x, j))
        drop = random.choice([x for x in range(1, n + 1) if x != j])
        edges.discard((drop, j))
    e = list(edges)
    random.shuffle(e)
    return graph_text(n, e)


add('gb-c-judge', 'The trusted one', T, 'what-is-a-graph', 900, ['graphs', 'degree', 'directed'],
    '<p>In a town of n people, a line <code>u v</code> means "person u trusts person v". The <b>trusted one</b> is a person whom every other person trusts and who trusts nobody. Print the trusted one, or <code>-1</code> if there is none.</p><p>There can be at most one: two such people would have to trust each other.</p>',
    '<p>The first line has n and m. Each of the next m lines has <code>u v</code> (1 ≤ u, v ≤ n, u ≠ v), each pair at most once. 1 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>One integer: the trusted person, or -1.</p>', sol_judge,
    [graph_text(3, [(1, 3), (2, 3)]), graph_text(3, [(1, 3), (2, 3), (3, 1)])],
    [graph_text(1, []), graph_text(2, [(1, 2)]), graph_text(2, [(1, 2), (2, 1)]), graph_text(2, []), graph_text(4, [(1, 3), (2, 3), (4, 3), (4, 1)])],
    lambda: gen_judge(random.randint(2, 200), random.random() < 0.5),
    large=lambda: gen_judge(20000, True))


def sol_star(s):
    n, edges, _ = read_graph(s)
    a, b = edges[0]
    c, d = edges[1]
    return str(a if a in (c, d) else b)


def gen_star(n):
    c = random.randint(1, n)
    e = [(c, x) if random.random() < 0.5 else (x, c) for x in range(1, n + 1) if x != c]
    random.shuffle(e)
    return graph_text(n, e)


add('gb-c-star-center', 'Centre of a star', T, 'what-is-a-graph', 800, ['graphs', 'degree'],
    '<p>A <b>star</b> on n nodes has one centre joined to every other node, and no other edges. Given its n − 1 edges, print the centre.</p><p>Can you do it by looking at only two edges?</p>',
    '<p>The first line has n and m = n − 1, then the m edges. 3 ≤ n ≤ 10<sup>5</sup>.</p>', '<p>The centre node.</p>', sol_star,
    [graph_text(4, [(1, 2), (2, 3), (4, 2)])],
    [graph_text(3, [(1, 2), (3, 1)]), graph_text(3, [(2, 3), (1, 3)]), gen_star(5)],
    lambda: gen_star(random.randint(3, 500)),
    large=lambda: gen_star(30000))


def sol_src_sink(s):
    n, edges, _ = read_graph(s)
    ind = [0] * (n + 1)
    out = [0] * (n + 1)
    for u, v in edges:
        out[u] += 1
        ind[v] += 1
    return f"{sum(1 for x in range(1, n + 1) if ind[x] == 0)} {sum(1 for x in range(1, n + 1) if out[x] == 0)}"


add('gb-c-sources-sinks', 'Sources and sinks', T, 'what-is-a-graph', 900, ['graphs', 'degree', 'directed'],
    '<p>A directed graph has n nodes and m arrows; a line <code>u v</code> is an arrow from u to v. A <b>source</b> has no arrow coming in; a <b>sink</b> has no arrow going out. Count both. (A node with no arrows at all is both.)</p>',
    '<p>The first line has n and m, then m lines <code>u v</code> (u ≠ v, no arrow repeated). 1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>Two integers: the number of sources and the number of sinks.</p>', sol_src_sink,
    [graph_text(4, [(1, 2), (2, 3), (1, 3)])],
    [graph_text(1, []), graph_text(2, [(1, 2), (2, 1)]), graph_text(3, [(1, 2)])],
    lambda: (lambda n: graph_text(n, rand_graph(n, random.randint(0, 2 * n), directed=True)))(random.randint(2, 300)),
    large=lambda: graph_text(20000, rand_graph(20000, 20000, directed=True)))

# ───────────────────────── Storing graphs ─────────────────────────


def sol_adj_list(s):
    n, edges, _ = read_graph(s)
    adj = adj_of(n, edges)
    return '\n'.join(f"{len(adj[u])}" + ''.join(f" {v}" for v in sorted(adj[u])) for u in range(1, n + 1))


add('gb-c-adj-list', 'Print the adjacency list', T, 'storing-graphs', 800, ['graphs', 'adjacency list'],
    '<p>Build the adjacency list of an undirected graph. For each node print how many neighbours it has, then the neighbours in increasing order.</p>',
    GRAPH_SPEC + '<p>1 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 10<sup>5</sup>.</p>',
    '<p>n lines. Line u: the degree d of node u, then its d neighbours in increasing order.</p>', sol_adj_list,
    [graph_text(4, [(1, 2), (3, 1), (2, 3), (3, 4)])],
    [graph_text(1, []), graph_text(3, [(3, 1)]), graph_text(5, [(5, 1), (4, 1), (3, 1), (2, 1)])],
    lambda: (lambda n: graph_text(n, rand_graph(n, random.randint(0, 3 * n))))(random.randint(2, 200)),
    large=lambda: graph_text(15000, rand_graph(15000, 15000)))


def sol_adj_matrix(s):
    n, edges, _ = read_graph(s)
    M = [[0] * n for _ in range(n)]
    for u, v in edges:
        M[u - 1][v - 1] = M[v - 1][u - 1] = 1
    return '\n'.join(''.join(map(str, row)) for row in M)


add('gb-c-adj-matrix', 'Print the adjacency matrix', T, 'storing-graphs', 800, ['graphs', 'adjacency matrix'],
    '<p>Build the adjacency matrix of an undirected graph: row u, column v is 1 if u and v are joined, else 0.</p>',
    GRAPH_SPEC + '<p>1 ≤ n ≤ 300.</p>',
    '<p>n lines, each a string of n digits (no spaces): row u of the matrix.</p>', sol_adj_matrix,
    [graph_text(3, [(1, 2), (2, 3)])],
    [graph_text(1, []), graph_text(2, [(1, 2)]), graph_text(4, [(1, 2), (1, 3), (1, 4), (2, 3), (2, 4), (3, 4)])],
    lambda: (lambda n: graph_text(n, rand_graph(n, random.randint(0, n * (n - 1) // 2))))(random.randint(2, 60)),
    large=lambda: graph_text(300, rand_graph(300, 3000)))


def sol_edge_q(s):
    n, edges, rest = read_graph(s)
    es = set()
    for u, v in edges:
        es.add((u, v))
        es.add((v, u))
    q = int(rest[0])
    return '\n'.join('YES' if (int(rest[1 + 2 * i]), int(rest[2 + 2 * i])) in es else 'NO' for i in range(q))


def gen_edge_q(n, m, q):
    e = rand_graph(n, m)
    qs = []
    for _ in range(q):
        if e and random.random() < 0.5:
            u, v = random.choice(e)
            if random.random() < 0.5:
                u, v = v, u
        else:
            u, v = random.randint(1, n), random.randint(1, n)
        qs.append(f"{u} {v}")
    return graph_text(n, e, f"{q}\n" + '\n'.join(qs))


add('gb-c-edge-queries', 'Is there a road?', T, 'storing-graphs', 1000, ['graphs', 'hashing'],
    '<p>An undirected graph has n nodes and m edges. Answer q questions: is there an edge between u and v?</p><p>Both n and q are large, so neither an n × n table nor scanning all edges per question is fast enough.</p>',
    GRAPH_SPEC + '<p>Then a line with q, and q lines <code>u v</code> (u may equal v; the answer is then NO). 1 ≤ n ≤ 10<sup>9</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>, 1 ≤ q ≤ 2·10<sup>5</sup>.</p>',
    '<p>For each question, YES or NO on its own line.</p>', sol_edge_q,
    [graph_text(4, [(1, 2), (2, 3)], "3\n2 1\n1 3\n3 2")],
    [graph_text(1, [], "1\n1 1"), graph_text(10**9, [(10**9, 1)], "2\n1 1000000000\n1 2")],
    lambda: gen_edge_q(random.randint(2, 100), random.randint(0, 200), random.randint(1, 200)),
    large=lambda: gen_edge_q(5000, 10000, 10000))


def sol_reverse(s):
    n, edges, _ = read_graph(s)
    inn = [[] for _ in range(n + 1)]
    for u, v in edges:
        inn[v].append(u)
    return '\n'.join(f"{len(inn[u])}" + ''.join(f" {x}" for x in sorted(inn[u])) for u in range(1, n + 1))


add('gb-c-reverse', 'Reverse every arrow', T, 'storing-graphs', 1000, ['graphs', 'directed', 'adjacency list'],
    '<p>Reverse every arrow of a directed graph (u → v becomes v → u) and print the adjacency list of the new graph. Equivalently: for every node, list who points <b>to</b> it in the original.</p>',
    '<p>The first line has n and m, then m arrows <code>u v</code> (u ≠ v, none repeated). 1 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 10<sup>5</sup>.</p>',
    '<p>n lines. Line u: the count, then the nodes v with an original arrow v → u, in increasing order.</p>', sol_reverse,
    [graph_text(3, [(1, 2), (1, 3), (3, 2)])],
    [graph_text(1, []), graph_text(2, [(1, 2), (2, 1)])],
    lambda: (lambda n: graph_text(n, rand_graph(n, random.randint(0, 3 * n), directed=True)))(random.randint(2, 200)),
    large=lambda: graph_text(15000, rand_graph(15000, 15000, directed=True)))

# ───────────────────────── BFS ─────────────────────────


def sol_bfs_dist(s):
    n, edges, _ = read_graph(s)
    return fmt(bfs_dist(n, adj_of(n, edges), [1])[1:])


add('gb-c-bfs-dist', 'Distances from node 1', T, 'bfs', 1000, ['graphs', 'bfs'],
    '<p>An undirected graph has n nodes and m edges, each of length 1. For every node, print the fewest edges on a path from node 1, or <code>-1</code> if node 1 cannot reach it.</p>',
    GRAPH_SPEC + '<p>1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>n integers: the distances of nodes 1 … n.</p>', sol_bfs_dist,
    [graph_text(6, [(1, 2), (1, 3), (2, 4), (3, 4), (4, 5)])],
    [graph_text(1, []), graph_text(3, [(2, 3)]), graph_text(5, [(1, 2), (2, 3), (3, 4), (4, 5)]), graph_text(4, [(1, 2), (1, 3), (1, 4), (2, 3), (3, 4)])],
    lambda: (lambda n: graph_text(n, rand_graph(n, random.randint(n // 2, 2 * n), connected=random.random() < 0.6)))(random.randint(2, 300)),
    large=lambda: graph_text(20000, rand_graph(20000, 20000, connected=True)))


def sol_bfs_order(s):
    n, edges, rest = read_graph(s)
    st = int(rest[0])
    adj = adj_of(n, edges)
    for a in adj:
        a.sort()
    seen = [False] * (n + 1)
    seen[st] = True
    q = deque([st])
    out = []
    while q:
        u = q.popleft()
        out.append(u)
        for v in adj[u]:
            if not seen[v]:
                seen[v] = True
                q.append(v)
    return fmt(out)


add('gb-c-bfs-order', 'BFS visiting order', T, 'bfs', 900, ['graphs', 'bfs'],
    '<p>Run BFS on an undirected graph from node s, looking at each node\'s neighbours in increasing order. Print the nodes in the order they leave the queue.</p><p>Nodes s cannot reach are not printed.</p>',
    GRAPH_SPEC + '<p>The last line has s. 1 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>The visiting order, separated by spaces.</p>', sol_bfs_order,
    [graph_text(6, [(1, 2), (1, 3), (2, 4), (3, 4), (3, 5)], "1")],
    [graph_text(1, [], "1"), graph_text(4, [(4, 1), (4, 2), (4, 3)], "4"), graph_text(5, [(1, 2), (3, 4)], "3")],
    lambda: (lambda n: graph_text(n, rand_graph(n, random.randint(n // 2, 2 * n)), str(random.randint(1, n))))(random.randint(2, 300)),
    large=lambda: graph_text(15000, rand_graph(15000, 20000, connected=True), "1"))


def sol_lex_path(s):
    n, edges, _ = read_graph(s)
    adj = adj_of(n, edges)
    d = bfs_dist(n, adj, [n])
    if d[1] == -1:
        return '-1'
    path = [1]
    u = 1
    while u != n:
        u = min(v for v in adj[u] if d[v] == d[u] - 1)
        path.append(u)
    return f"{len(path) - 1}\n" + fmt(path)


add('gb-c-shortest-path', 'Smallest shortest route', T, 'bfs', 1400, ['graphs', 'bfs', 'shortest path'],
    '<p>Find a path with the fewest edges from node 1 to node n in an undirected graph. Many such paths may exist: print the one that is smallest in dictionary order (compare the sequences of node numbers from the start).</p><p>If node n cannot be reached, print <code>-1</code>.</p>',
    GRAPH_SPEC + '<p>2 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>The number of edges k on the path, then on the next line the k + 1 nodes of the path. Or -1.</p>', sol_lex_path,
    [graph_text(5, [(1, 3), (1, 2), (3, 5), (2, 4), (4, 5), (2, 5)]), graph_text(4, [(1, 2), (3, 4)])],
    [graph_text(2, [(1, 2)]), graph_text(6, [(1, 3), (1, 2), (3, 6), (2, 5), (5, 6), (2, 4), (4, 6)]), graph_text(4, [(1, 4), (1, 2), (2, 4)])],
    lambda: (lambda n: graph_text(n, rand_graph(n, random.randint(n, 3 * n), connected=random.random() < 0.8)))(random.randint(2, 300)),
    large=lambda: graph_text(15000, rand_graph(15000, 25000, connected=True)))


def sol_knight(s):
    t = s.split()
    N = int(t[0])
    r1, c1, r2, c2 = map(int, t[1:5])
    dist = [[-1] * (N + 1) for _ in range(N + 1)]
    dist[r1][c1] = 0
    q = deque([(r1, c1)])
    while q:
        r, c = q.popleft()
        if (r, c) == (r2, c2):
            break
        for dr, dc in ((1, 2), (2, 1), (-1, 2), (-2, 1), (1, -2), (2, -1), (-1, -2), (-2, -1)):
            nr, nc = r + dr, c + dc
            if 1 <= nr <= N and 1 <= nc <= N and dist[nr][nc] == -1:
                dist[nr][nc] = dist[r][c] + 1
                q.append((nr, nc))
    return str(dist[r2][c2])


def gen_knight(N):
    return f"{N}\n{random.randint(1, N)} {random.randint(1, N)} {random.randint(1, N)} {random.randint(1, N)}\n"


add('gb-c-knight', 'Knight\'s shortest trip', T, 'bfs', 1200, ['graphs', 'bfs', 'grid'],
    '<p>A chess knight stands on an N × N board. In one move it jumps two squares in one direction and one square sideways (an L shape), staying on the board. What is the fewest number of moves to go from (r<sub>1</sub>, c<sub>1</sub>) to (r<sub>2</sub>, c<sub>2</sub>)? Print -1 if it is impossible.</p>',
    '<p>The first line has N (1 ≤ N ≤ 500). The second line has r<sub>1</sub> c<sub>1</sub> r<sub>2</sub> c<sub>2</sub> (rows and columns from 1 to N).</p>',
    '<p>One integer: the fewest moves, or -1.</p>', sol_knight,
    ["8\n1 1 8 8\n", "3\n1 1 2 2\n"],
    ["1\n1 1 1 1\n", "2\n1 1 2 2\n", "3\n2 2 1 1\n", "3\n1 1 3 3\n", "4\n1 1 1 2\n", "500\n1 1 500 500\n"],
    lambda: gen_knight(random.randint(1, 60)),
    large=lambda: "500\n1 1 499 500\n")


def sol_lock(s):
    t = s.split()
    target = t[0]
    dead = set(t[2:2 + int(t[1])])
    if '0000' in dead:
        return '-1'
    dist = {'0000': 0}
    q = deque(['0000'])
    while q:
        u = q.popleft()
        if u == target:
            return str(dist[u])
        for i in range(4):
            d = int(u[i])
            for nd in ((d + 1) % 10, (d + 9) % 10):
                v = u[:i] + str(nd) + u[i + 1:]
                if v not in dist and v not in dead:
                    dist[v] = dist[u] + 1
                    q.append(v)
    return '-1'


def gen_lock(k):
    target = ''.join(random.choice('0123456789') for _ in range(4))
    dead = set()
    while len(dead) < k:
        dead.add(''.join(random.choice('0123456789') for _ in range(4)))
    dead.discard(target)
    if random.random() < 0.3:
        # wall in the target
        for i in range(4):
            d = int(target[i])
            for nd in ((d + 1) % 10, (d + 9) % 10):
                dead.add(target[:i] + str(nd) + target[i + 1:])
    dead.discard(target)
    dl = sorted(dead)
    random.shuffle(dl)
    return f"{target}\n{len(dl)}\n" + ' '.join(dl) + "\n"


add('gb-c-lock', 'Open the lock', T, 'bfs', 1400, ['graphs', 'bfs', 'implicit graph'],
    '<p>A lock has 4 wheels, each showing a digit 0–9, and starts at <code>0000</code>. One move turns one wheel by one step up or down (9 wraps to 0 and 0 to 9). Some combinations are <b>dead</b>: if the lock ever shows one, it jams. What is the fewest number of moves to show the target? Print -1 if it cannot be done.</p>',
    '<p>The first line has the target (4 digits). The second line has k (0 ≤ k ≤ 5000), and the third line has the k dead combinations (it may be empty). The target is never dead. If <code>0000</code> itself is dead, the lock is jammed from the start.</p>',
    '<p>One integer: the fewest moves, or -1.</p>', sol_lock,
    ["0202\n5\n0201 0101 0102 1212 2002\n", "8888\n8\n8887 8889 8878 8898 8788 8988 7888 9888\n"],
    ["0000\n0\n\n", "0009\n1\n0001\n", "1234\n1\n0000\n", "5555\n0\n\n"],
    lambda: gen_lock(random.randint(0, 300)),
    large=lambda: gen_lock(4000))


def sol_ladder(s):
    t = s.split()
    begin, end = t[0], t[1]
    n = int(t[2])
    words = set(t[3:3 + n])
    if end not in words:
        return '0'
    dist = {begin: 1}
    q = deque([begin])
    while q:
        w = q.popleft()
        if w == end:
            return str(dist[w])
        for i in range(len(w)):
            for ch in 'abcdefghijklmnopqrstuvwxyz':
                x = w[:i] + ch + w[i + 1:]
                if x in words and x not in dist:
                    dist[x] = dist[w] + 1
                    q.append(x)
    return '0'


def gen_ladder(L, n, alpha):
    n = min(n, len(alpha) ** L // 2)
    words = set()
    while len(words) < n:
        words.add(''.join(random.choice(alpha) for _ in range(L)))
    wl = sorted(words)
    random.shuffle(wl)
    begin = ''.join(random.choice(alpha) for _ in range(L))
    end = random.choice(wl) if random.random() < 0.9 else ''.join(random.choice(alpha) for _ in range(L))
    while end == begin:
        end = random.choice(wl)
    return f"{begin} {end}\n{len(wl)}\n" + ' '.join(wl) + "\n"


add('gb-c-word-ladder', 'Word ladder', T, 'bfs', 1500, ['graphs', 'bfs', 'implicit graph', 'strings'],
    '<p>Change the word <code>begin</code> into <code>end</code> one letter at a time. Every word you pass through (after <code>begin</code>) must be in the dictionary. How many words are in the shortest such sequence, counting both <code>begin</code> and <code>end</code>? Print 0 if it is impossible.</p>',
    '<p>The first line has <code>begin</code> and <code>end</code> (different, same length L, 1 ≤ L ≤ 10, lowercase). The second line has n (1 ≤ n ≤ 5000), the third the n dictionary words (distinct, length L). <code>begin</code> need not be in the dictionary.</p>',
    '<p>One integer: the length of the shortest sequence, or 0.</p>', sol_ladder,
    ["hit cog\n6\nhot dot dog lot log cog\n", "hit cog\n5\nhot dot dog lot log\n"],
    ["a c\n3\na b c\n", "ab cd\n1\ncd\n", "abc abd\n1\nabd\n"],
    lambda: gen_ladder(random.randint(2, 4), random.randint(5, 300), 'abcde'),
    large=lambda: gen_ladder(5, 5000, 'abcdef'))


def sol_snakes(s):
    t = s.split()
    N = int(t[0])
    k = int(t[1])
    jump = list(range(N + 1))
    for i in range(k):
        a, b = int(t[2 + 2 * i]), int(t[3 + 2 * i])
        jump[a] = b
    dist = [-1] * (N + 1)
    dist[1] = 0
    q = deque([1])
    while q:
        u = q.popleft()
        for d in range(1, 7):
            if u + d > N:
                break
            v = jump[u + d]
            if dist[v] == -1:
                dist[v] = dist[u] + 1
                q.append(v)
    return str(dist[N])


def gen_snakes(N, k):
    used = {1, N}
    pairs = []
    k = min(k, max(0, (N - 2) // 3))
    while len(pairs) < k:
        a = random.randint(2, N - 1)
        b = random.randint(1, N)
        if a in used or b == a or b in used and b not in (1, N):
            continue
        if random.random() < 0.3 and b == N:
            pass
        used.add(a)
        pairs.append((a, b))
    # no chains: a jump never lands on another jump's start
    starts = {a for a, _ in pairs}
    pairs = [(a, b) for a, b in pairs if b not in starts]
    return f"{N} {len(pairs)}\n" + ''.join(f"{a} {b}\n" for a, b in pairs)


add('gb-c-snakes', 'Snakes and ladders', T, 'bfs', 1500, ['graphs', 'bfs', 'implicit graph'],
    '<p>A board has squares 1 to N. You start on square 1 and want square N. Each turn you roll a die and may choose the result (1 to 6), moving forward that many squares (you cannot move past N). If you land on the start of a ladder or snake, you are moved to its other end at once. What is the fewest turns to reach N? Print -1 if N cannot be reached.</p><p>No snake or ladder starts on square 1 or N, no two start on the same square, and no jump ends on the start of another jump.</p>',
    '<p>The first line has N and k (2 ≤ N ≤ 10<sup>5</sup>, 0 ≤ k ≤ N). Each of the next k lines has <code>a b</code>: landing on a moves you to b (b &gt; a is a ladder, b &lt; a a snake).</p>',
    '<p>One integer: the fewest turns, or -1.</p>', sol_snakes,
    ["30 4\n3 22\n5 8\n11 26\n20 29\n", "10 0\n"],
    ["2 0\n", "7 0\n", "12 6\n2 1\n3 1\n4 1\n5 1\n6 1\n7 1\n", "100 2\n2 100\n50 1\n"],
    lambda: gen_snakes(random.randint(10, 200), random.randint(0, 20)),
    large=lambda: gen_snakes(100000, 3000))


def sol_jump_zero(s):
    t = s.split()
    n = int(t[0])
    a = list(map(int, t[1:1 + n]))
    st = int(t[1 + n])
    seen = [False] * n
    seen[st] = True
    q = deque([st])
    while q:
        i = q.popleft()
        if a[i] == 0:
            return 'YES'
        for j in (i - a[i], i + a[i]):
            if 0 <= j < n and not seen[j]:
                seen[j] = True
                q.append(j)
    return 'NO'


def gen_jump(n):
    a = [random.randint(0, max(1, n // 3)) if random.random() < 0.9 else 0 for _ in range(n)]
    if random.random() < 0.3:
        a = [x if x else 1 for x in a]
    return arr_input(a, extra_after=str(random.randint(0, n - 1)))


add('gb-c-jump-zero', 'Jump to a zero', T, 'bfs', 1100, ['graphs', 'bfs', 'arrays'],
    '<p>You stand on index s of an array a of non-negative integers. From index i you may jump to i − a[i] or i + a[i], as long as you stay inside the array. Can you reach any index whose value is 0?</p>',
    '<p>The first line has n (1 ≤ n ≤ 2·10<sup>5</sup>), the second the n values (0 ≤ a<sub>i</sub> &lt; n), the third s (0-based).</p>',
    '<p>YES or NO.</p>', sol_jump_zero,
    [arr_input([4, 2, 3, 0, 3, 1, 2], extra_after='5'), arr_input([3, 0, 2, 1, 2], extra_after='2')],
    [arr_input([0], extra_after='0'), arr_input([1, 1, 1], extra_after='1'), arr_input([2, 1, 0], extra_after='0')],
    lambda: gen_jump(random.randint(1, 300)),
    large=lambda: gen_jump(40000))


def sol_count_sp(s):
    n, edges, _ = read_graph(s)
    adj = adj_of(n, edges)
    MOD = 10**9 + 7
    dist = [-1] * (n + 1)
    ways = [0] * (n + 1)
    dist[1] = 0
    ways[1] = 1
    q = deque([1])
    while q:
        u = q.popleft()
        for v in adj[u]:
            if dist[v] == -1:
                dist[v] = dist[u] + 1
                q.append(v)
            if dist[v] == dist[u] + 1:
                ways[v] = (ways[v] + ways[u]) % MOD
    return str(ways[n])


def gen_layers(L, w):
    # layered graph: many shortest paths
    nodes = [[1]]
    nxt = 2
    for _ in range(L):
        k = random.randint(1, w)
        nodes.append(list(range(nxt, nxt + k)))
        nxt += k
    n = nxt
    nodes.append([n])
    edges = set()
    for i in range(len(nodes) - 1):
        for v in nodes[i + 1]:
            for u in random.sample(nodes[i], random.randint(1, len(nodes[i]))):
                edges.add((u, v))
    e = list(edges)
    random.shuffle(e)
    return graph_text(n, e)


add('gb-c-count-shortest', 'How many shortest routes?', T, 'bfs', 1600, ['graphs', 'bfs', 'counting'],
    '<p>Count the paths with the fewest edges from node 1 to node n in an undirected graph. The count can be huge: print it modulo 10<sup>9</sup> + 7. If n cannot be reached, print 0.</p>',
    GRAPH_SPEC + '<p>2 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>One integer: the number of shortest paths modulo 1000000007.</p>', sol_count_sp,
    [graph_text(4, [(1, 2), (1, 3), (2, 4), (3, 4)])],
    [graph_text(2, [(1, 2)]), graph_text(3, [(1, 2)]), graph_text(5, [(1, 2), (1, 3), (2, 4), (3, 4), (4, 5), (1, 5)])],
    lambda: gen_layers(random.randint(1, 12), random.randint(1, 6)) if random.random() < 0.6 else (lambda n: graph_text(n, rand_graph(n, random.randint(n, 3 * n), connected=True)))(random.randint(2, 200)),
    large=lambda: gen_layers(200, 40))
