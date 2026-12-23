# Lessons: dfs, connected-components, cycles.

# ───────────────────────── DFS ─────────────────────────


def sol_dfs_order(s):
    n, edges, _ = read_graph(s)
    adj = adj_of(n, edges)
    for a in adj:
        a.sort()
    seen = [False] * (n + 1)
    out = []
    st = [1]
    while st:
        u = st.pop()
        if seen[u]:
            continue
        seen[u] = True
        out.append(u)
        for v in reversed(adj[u]):
            if not seen[v]:
                st.append(v)
    return fmt(out)


def long_path_graph(n):
    perm = list(range(2, n + 1))
    random.shuffle(perm)
    order = [1] + perm
    e = [(order[i], order[i + 1]) for i in range(n - 1)]
    e += rand_graph(n, n // 10)
    seen = set()
    out = []
    for u, v in e:
        k = (min(u, v), max(u, v))
        if k not in seen:
            seen.add(k)
            out.append((u, v))
    random.shuffle(out)
    return graph_text(n, out)


add('gb-c-dfs-order', 'DFS visiting order', T, 'dfs', 1000, ['graphs', 'dfs'],
    '<p>Run depth-first search on an undirected graph from node 1, trying each node\'s neighbours in increasing order. Print the nodes in the order DFS first enters them. Nodes node 1 cannot reach are not printed.</p><p>The graph can be one long path, so a deep recursion may overflow: think about the stack.</p>',
    GRAPH_SPEC + '<p>1 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>The DFS order, separated by spaces.</p>', sol_dfs_order,
    [graph_text(5, [(1, 2), (1, 3), (2, 4), (3, 4), (4, 5)])],
    [graph_text(1, []), graph_text(4, [(1, 4), (1, 3), (1, 2)]), graph_text(4, [(2, 3), (3, 4)])],
    lambda: (lambda n: graph_text(n, rand_graph(n, random.randint(n // 2, 2 * n))))(random.randint(2, 300)),
    large=lambda: long_path_graph(20000))


def sol_reach(s):
    n, edges, rest = read_graph(s)
    a, b = int(rest[0]), int(rest[1])
    adj = adj_of(n, edges, directed=True)
    seen = [False] * (n + 1)
    seen[a] = True
    st = [a]
    while st:
        u = st.pop()
        for v in adj[u]:
            if not seen[v]:
                seen[v] = True
                st.append(v)
    return 'YES' if seen[b] else 'NO'


add('gb-c-reach', 'Can you get there?', T, 'dfs', 900, ['graphs', 'dfs', 'directed'],
    '<p>A city has n junctions and m one-way streets; <code>u v</code> is a street from u to v. Can you drive from junction a to junction b?</p>',
    '<p>The first line has n and m, then m lines <code>u v</code> (u ≠ v, none repeated), then a line with a and b. 1 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>YES or NO.</p>', sol_reach,
    [graph_text(4, [(1, 2), (2, 3), (4, 3)], "1 3"), graph_text(4, [(1, 2), (2, 3), (4, 3)], "3 1")],
    [graph_text(1, [], "1 1"), graph_text(2, [(2, 1)], "1 2"), graph_text(3, [(1, 2), (2, 1)], "2 1")],
    lambda: (lambda n: graph_text(n, rand_graph(n, random.randint(0, 2 * n), directed=True), f"{random.randint(1, n)} {random.randint(1, n)}"))(random.randint(2, 300)),
    large=lambda: graph_text(15000, rand_graph(15000, 20000, directed=True), "1 15000"))


def sol_reach_count(s):
    n, edges, rest = read_graph(s)
    a = int(rest[0])
    adj = adj_of(n, edges, directed=True)
    seen = [False] * (n + 1)
    seen[a] = True
    st = [a]
    c = 1
    while st:
        u = st.pop()
        for v in adj[u]:
            if not seen[v]:
                seen[v] = True
                c += 1
                st.append(v)
    return str(c)


add('gb-c-reach-count', 'How far does the news spread?', T, 'dfs', 1000, ['graphs', 'dfs', 'directed'],
    '<p>On a social app, <code>u v</code> means v follows u, so whatever u posts reaches v, who reposts it to everyone following them, and so on. Person s posts. How many people (including s) end up seeing it?</p>',
    '<p>The first line has n and m, then m lines <code>u v</code> (u ≠ v, none repeated), then a line with s. 1 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>One integer.</p>', sol_reach_count,
    [graph_text(5, [(1, 2), (2, 3), (3, 1), (4, 5)], "2")],
    [graph_text(1, [], "1"), graph_text(3, [(2, 1), (3, 1)], "1"), graph_text(3, [(1, 2), (2, 3)], "1")],
    lambda: (lambda n: graph_text(n, rand_graph(n, random.randint(0, 2 * n), directed=True), str(random.randint(1, n))))(random.randint(2, 300)),
    large=lambda: graph_text(15000, rand_graph(15000, 22000, directed=True), "1"))


def sol_rooms(s):
    t = s.split()
    n = int(t[0])
    p = 1
    keys = []
    for _ in range(n):
        k = int(t[p])
        keys.append([int(x) for x in t[p + 1:p + 1 + k]])
        p += 1 + k
    seen = [False] * n
    seen[0] = True
    st = [0]
    while st:
        u = st.pop()
        for v in keys[u]:
            if not seen[v]:
                seen[v] = True
                st.append(v)
    return 'YES' if all(seen) else 'NO'


def gen_rooms(n, total):
    rooms = [[] for _ in range(n)]
    for _ in range(total):
        rooms[random.randint(0, n - 1)].append(random.randint(0, n - 1))
    if random.random() < 0.5:
        order = list(range(1, n))
        random.shuffle(order)
        chain = [0] + order
        for i in range(n - 1):
            rooms[chain[i]].append(chain[i + 1])
    for r in rooms:
        random.shuffle(r)
    return f"{n}\n" + '\n'.join(f"{len(r)}" + ''.join(f" {x}" for x in r) for r in rooms) + "\n"


add('gb-c-rooms', 'Keys and rooms', T, 'dfs', 1100, ['graphs', 'dfs'],
    '<p>There are n locked rooms numbered 0 to n − 1; only room 0 is open. Each room holds some keys, and a key with number v opens room v. You may walk into any room you can open and pick up its keys. Can you enter every room?</p>',
    '<p>The first line has n (1 ≤ n ≤ 10<sup>5</sup>). Line i of the next n has k<sub>i</sub>, then the k<sub>i</sub> key numbers found in room i − 1. The total number of keys is at most 2·10<sup>5</sup>.</p>',
    '<p>YES or NO.</p>', sol_rooms,
    ["4\n1 1\n1 2\n1 3\n0\n", "4\n2 1 3\n3 3 0 1\n1 2\n1 0\n"],
    ["1\n0\n", "2\n0\n1 0\n", "2\n1 0\n1 1\n"],
    lambda: gen_rooms(random.randint(2, 200), random.randint(0, 400)),
    large=lambda: gen_rooms(20000, 20000))


def sol_ancestor(s):
    n, edges, rest = read_graph(s)
    adj = adj_of(n, edges)
    tin = [0] * (n + 1)
    tout = [0] * (n + 1)
    timer = 0
    st = [(1, 0, 0)]
    while st:
        u, p, i = st.pop()
        if i == 0:
            timer += 1
            tin[u] = timer
        if i < len(adj[u]):
            st.append((u, p, i + 1))
            v = adj[u][i]
            if v != p:
                st.append((v, u, 0))
        else:
            timer += 1
            tout[u] = timer
    q = int(rest[0])
    out = []
    for k in range(q):
        a, b = int(rest[1 + 2 * k]), int(rest[2 + 2 * k])
        out.append('YES' if tin[a] <= tin[b] and tout[b] <= tout[a] else 'NO')
    return '\n'.join(out)


def gen_tree_q(n, q):
    e = rand_graph(n, n - 1, connected=True)
    qs = '\n'.join(f"{random.randint(1, n)} {random.randint(1, n)}" for _ in range(q))
    return graph_text(n, e, f"{q}\n{qs}")


def gen_deep_tree_q(n, q):
    e = [(i, i + 1) for i in range(1, n)]
    random.shuffle(e)
    qs = '\n'.join(f"{random.randint(1, n)} {random.randint(1, n)}" for _ in range(q))
    return graph_text(n, e, f"{q}\n{qs}")


add('gb-c-ancestor', 'Above or not?', T, 'dfs', 1500, ['graphs', 'dfs', 'trees', 'entry and exit times'],
    '<p>A tree has n nodes and is rooted at node 1. Answer q questions: is node a an <b>ancestor</b> of node b, that is, does a lie on the path from the root to b? (Every node counts as its own ancestor.)</p><p>Each question must be answered in O(1) after one pass over the tree.</p>',
    '<p>The first line has n and m = n − 1, then the n − 1 tree edges <code>u v</code>, then q and q lines <code>a b</code>. 1 ≤ n, q ≤ 10<sup>5</sup>. The tree can be one long path.</p>',
    '<p>For each question, YES or NO.</p>', sol_ancestor,
    [graph_text(5, [(1, 2), (1, 3), (3, 4), (3, 5)], "4\n1 4\n3 5\n2 4\n4 3")],
    [graph_text(1, [], "1\n1 1"), graph_text(2, [(2, 1)], "2\n2 1\n1 2")],
    lambda: gen_tree_q(random.randint(2, 200), random.randint(1, 200)),
    large=lambda: gen_deep_tree_q(15000, 10000))

# ───────────────────────── Connected components ─────────────────────────


def sol_components(s):
    n, edges, _ = read_graph(s)
    return str(comp_labels(n, adj_of(n, edges))[1])


def gen_clusters(n, k, extra):
    groups = [[] for _ in range(k)]
    for x in range(1, n + 1):
        groups[random.randint(0, k - 1)].append(x)
    e = []
    for g in groups:
        for i in range(1, len(g)):
            e.append((g[random.randint(0, i - 1)], g[i]))
    seen = {(min(u, v), max(u, v)) for u, v in e}
    for _ in range(extra):
        g = random.choice(groups)
        if len(g) < 2:
            continue
        u, v = random.sample(g, 2)
        if (min(u, v), max(u, v)) not in seen:
            seen.add((min(u, v), max(u, v)))
            e.append((u, v))
    random.shuffle(e)
    return graph_text(n, e)


add('gb-c-components', 'Count the groups', T, 'connected-components', 900, ['graphs', 'components'],
    '<p>An undirected graph has n nodes and m edges. How many connected components does it have?</p>',
    GRAPH_SPEC + '<p>1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>One integer.</p>', sol_components,
    [graph_text(6, [(1, 2), (2, 3), (4, 5)])],
    [graph_text(1, []), graph_text(5, []), graph_text(3, [(1, 2), (2, 3), (3, 1)])],
    lambda: gen_clusters(random.randint(2, 300), random.randint(1, 20), random.randint(0, 100)),
    large=lambda: gen_clusters(20000, 500, 5000))


def sol_largest(s):
    n, edges, _ = read_graph(s)
    comp, c = comp_labels(n, adj_of(n, edges))
    cnt = [0] * (c + 1)
    for x in range(1, n + 1):
        cnt[comp[x]] += 1
    return str(max(cnt))


add('gb-c-largest', 'Biggest group', T, 'connected-components', 1000, ['graphs', 'components'],
    '<p>Print the number of nodes in the largest connected component of an undirected graph.</p>',
    GRAPH_SPEC + '<p>1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>One integer.</p>', sol_largest,
    [graph_text(7, [(1, 2), (2, 3), (4, 5), (5, 6), (6, 7)])],
    [graph_text(1, []), graph_text(4, []), graph_text(4, [(1, 2), (3, 4)])],
    lambda: gen_clusters(random.randint(2, 300), random.randint(1, 20), random.randint(0, 100)),
    large=lambda: gen_clusters(20000, 50, 5000))


def sol_connect(s):
    n, edges, _ = read_graph(s)
    comp, c = comp_labels(n, adj_of(n, edges))
    reps = []
    seen = set()
    for x in range(1, n + 1):
        if comp[x] not in seen:
            seen.add(comp[x])
            reps.append(x)
    out = [str(len(reps) - 1)] + [f"{reps[i]} {reps[i + 1]}" for i in range(len(reps) - 1)]
    return '\n'.join(out)


add('gb-c-connect', 'Build the missing roads', T, 'connected-components', 1200, ['graphs', 'components', 'constructive'],
    '<p>A country has n cities and m two-way roads. Build the fewest new roads so that every city can reach every other.</p><p>To make the answer unique: let r<sub>1</sub> &lt; r<sub>2</sub> &lt; … &lt; r<sub>k</sub> be the smallest city of each component. Build the roads r<sub>1</sub>–r<sub>2</sub>, r<sub>2</sub>–r<sub>3</sub>, …, r<sub>k−1</sub>–r<sub>k</sub>.</p>',
    GRAPH_SPEC + '<p>1 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>The number of new roads, then one road per line.</p>', sol_connect,
    [graph_text(4, [(1, 2), (3, 4)])],
    [graph_text(1, []), graph_text(3, []), graph_text(3, [(1, 3), (3, 2)]), graph_text(5, [(5, 4), (2, 3)])],
    lambda: gen_clusters(random.randint(2, 300), random.randint(1, 30), random.randint(0, 100)),
    large=lambda: gen_clusters(15000, 2000, 2000))


def sol_provinces(s):
    t = s.split()
    n = int(t[0])
    rows = t[1:1 + n]
    seen = [False] * n
    c = 0
    for s0 in range(n):
        if seen[s0]:
            continue
        c += 1
        seen[s0] = True
        st = [s0]
        while st:
            u = st.pop()
            row = rows[u]
            for v in range(n):
                if row[v] == '1' and not seen[v]:
                    seen[v] = True
                    st.append(v)
    return str(c)


def gen_provinces(n, k):
    grp = [random.randint(0, k - 1) for _ in range(n)]
    M = [['0'] * n for _ in range(n)]
    for i in range(n):
        M[i][i] = '1'
    for _ in range(n * 2):
        i, j = random.randint(0, n - 1), random.randint(0, n - 1)
        if grp[i] == grp[j]:
            M[i][j] = M[j][i] = '1'
    return f"{n}\n" + '\n'.join(''.join(r) for r in M) + "\n"


add('gb-c-provinces', 'Provinces from a table', T, 'connected-components', 1000, ['graphs', 'components', 'adjacency matrix'],
    '<p>There are n cities. You are given an n × n table: the j-th character of row i is 1 if cities i and j are directly connected. A <b>province</b> is a group of cities connected directly or through other cities, with no connection outside the group. How many provinces are there?</p>',
    '<p>The first line has n (1 ≤ n ≤ 400). The next n lines each have n characters 0 or 1. The table is symmetric and its diagonal is all 1.</p>',
    '<p>One integer.</p>', sol_provinces,
    ["3\n110\n110\n001\n", "3\n100\n010\n001\n"],
    ["1\n1\n", "2\n11\n11\n"],
    lambda: gen_provinces(random.randint(2, 60), random.randint(1, 10)),
    large=lambda: gen_provinces(400, 30))


def sol_unreach_pairs(s):
    n, edges, _ = read_graph(s)
    comp, c = comp_labels(n, adj_of(n, edges))
    cnt = [0] * (c + 1)
    for x in range(1, n + 1):
        cnt[comp[x]] += 1
    return str(n * (n - 1) // 2 - sum(k * (k - 1) // 2 for k in cnt))


add('gb-c-unreachable-pairs', 'Pairs that can never meet', T, 'connected-components', 1300, ['graphs', 'components', 'counting'],
    '<p>Count the unordered pairs of different nodes {u, v} with <b>no</b> path between them in an undirected graph.</p><p>The answer can exceed 2<sup>31</sup>: use 64-bit integers.</p>',
    GRAPH_SPEC + '<p>1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>One integer.</p>', sol_unreach_pairs,
    [graph_text(7, [(1, 3), (1, 6), (3, 6), (2, 5), (4, 7)])],
    [graph_text(1, []), graph_text(3, [(1, 2), (2, 3)]), graph_text(200000, [])],
    lambda: gen_clusters(random.randint(2, 300), random.randint(1, 20), random.randint(0, 100)),
    large=lambda: gen_clusters(20000, 30, 5000))


def sol_same_comp(s):
    n, edges, rest = read_graph(s)
    comp, _ = comp_labels(n, adj_of(n, edges))
    q = int(rest[0])
    return '\n'.join('YES' if comp[int(rest[1 + 2 * i])] == comp[int(rest[2 + 2 * i])] else 'NO' for i in range(q))


def gen_same(n, k, q):
    g = gen_clusters(n, k, n // 4)
    qs = '\n'.join(f"{random.randint(1, n)} {random.randint(1, n)}" for _ in range(q))
    return g + f"{q}\n{qs}\n"


add('gb-c-same-comp', 'Same group?', T, 'connected-components', 1100, ['graphs', 'components'],
    '<p>An undirected graph is fixed. Answer q questions: is there a path between u and v?</p><p>There are many questions, so a fresh search per question is too slow.</p>',
    GRAPH_SPEC + '<p>Then q and q lines <code>u v</code>. 1 ≤ n, q ≤ 10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>For each question, YES or NO.</p>', sol_same_comp,
    [graph_text(5, [(1, 2), (2, 3), (4, 5)], "3\n1 3\n3 4\n5 5")],
    [graph_text(1, [], "1\n1 1"), graph_text(2, [], "1\n1 2")],
    lambda: gen_same(random.randint(2, 200), random.randint(1, 15), random.randint(1, 200)),
    large=lambda: gen_same(15000, 100, 10000))

# ───────────────────────── Cycles ─────────────────────────


def has_cycle_und(n, edges):
    parent = list(range(n + 1))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    for u, v in edges:
        a, b = find(u), find(v)
        if a == b:
            return True
        parent[a] = b
    return False


def sol_cycle_und(s):
    n, edges, _ = read_graph(s)
    return 'YES' if has_cycle_und(n, edges) else 'NO'


def gen_forest_maybe(n, cyc):
    e = gen_clusters(n, random.randint(1, 5), 0)
    nn, edges, _ = read_graph(e)
    if cyc:
        for _ in range(50):
            u, v = random.randint(1, n), random.randint(1, n)
            if u != v and (u, v) not in edges and (v, u) not in edges:
                comp, _c = comp_labels(n, adj_of(n, edges))
                if comp[u] == comp[v]:
                    edges.append((u, v))
                    break
    random.shuffle(edges)
    return graph_text(n, edges)


add('gb-c-cycle-und', 'Is there a loop? (two-way roads)', T, 'cycles', 1100, ['graphs', 'dfs', 'cycles'],
    '<p>Does an undirected graph contain a cycle?</p>',
    GRAPH_SPEC + '<p>1 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>YES or NO.</p>', sol_cycle_und,
    [graph_text(4, [(1, 2), (2, 3), (3, 1), (3, 4)]), graph_text(4, [(1, 2), (2, 3), (3, 4)])],
    [graph_text(1, []), graph_text(2, [(1, 2)]), graph_text(6, [(1, 2), (3, 4), (4, 5), (5, 6), (6, 3)])],
    lambda: gen_forest_maybe(random.randint(3, 200), random.random() < 0.5),
    large=lambda: gen_forest_maybe(15000, True))


def has_cycle_dir(n, edges):
    adj = adj_of(n, edges, directed=True)
    ind = [0] * (n + 1)
    for _, v in edges:
        ind[v] += 1
    q = [x for x in range(1, n + 1) if ind[x] == 0]
    seen = 0
    for u in q:
        seen += 1
        for v in adj[u]:
            ind[v] -= 1
            if ind[v] == 0:
                q.append(v)
    return seen < n


def sol_cycle_dir(s):
    n, edges, _ = read_graph(s)
    return 'YES' if has_cycle_dir(n, edges) else 'NO'


def gen_dag_maybe(n, m, cyc):
    e = rand_graph(n, m, dag=True)
    perm = list(range(1, n + 1))
    random.shuffle(perm)
    e = [(perm[u - 1], perm[v - 1]) for u, v in e]
    if cyc and e:
        u, v = random.choice(e)
        if (v, u) not in e:
            e.append((v, u))
    random.shuffle(e)
    return graph_text(n, e)


add('gb-c-cycle-dir', 'Is there a loop? (one-way roads)', T, 'cycles', 1200, ['graphs', 'dfs', 'cycles', 'directed'],
    '<p>Does a directed graph contain a cycle (a route along the arrows that returns to where it started)?</p>',
    '<p>The first line has n and m, then m arrows <code>u v</code> (u ≠ v, none repeated). 1 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>YES or NO.</p>', sol_cycle_dir,
    [graph_text(3, [(1, 2), (1, 3), (3, 2)]), graph_text(3, [(1, 2), (2, 3), (3, 1)])],
    [graph_text(1, []), graph_text(2, [(1, 2), (2, 1)]), graph_text(4, [(1, 2), (3, 4), (4, 3)])],
    lambda: gen_dag_maybe(random.randint(2, 200), random.randint(1, 400), random.random() < 0.5),
    large=lambda: gen_dag_maybe(15000, 20000, True))


def sol_is_tree(s):
    n, edges, _ = read_graph(s)
    if len(edges) != n - 1:
        return 'NO'
    return 'YES' if comp_labels(n, adj_of(n, edges))[1] == 1 else 'NO'


def gen_tree_maybe(n):
    r = random.random()
    e = rand_graph(n, n - 1, connected=True)
    if r < 0.33 and len(e) > 1:
        e.pop(random.randrange(len(e)))
    elif r < 0.66:
        extra = rand_graph(n, n + 2)
        es = {(min(u, v), max(u, v)) for u, v in e}
        for u, v in extra:
            if (min(u, v), max(u, v)) not in es:
                e.append((u, v))
                break
    elif r < 0.8 and n >= 4:
        # n-1 edges but a cycle and a lonely node
        e = [(1, 2), (2, 3), (3, 1)] + [(i, i + 1) for i in range(3, n - 1)]
    random.shuffle(e)
    return graph_text(n, e)


add('gb-c-is-tree', 'Is it a tree?', T, 'cycles', 1000, ['graphs', 'trees', 'components'],
    '<p>An undirected graph is a <b>tree</b> when it is connected and has no cycle. Decide whether the given graph is a tree.</p>',
    GRAPH_SPEC + '<p>1 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>YES or NO.</p>', sol_is_tree,
    [graph_text(4, [(1, 2), (2, 3), (2, 4)]), graph_text(4, [(1, 2), (2, 3), (3, 1)])],
    [graph_text(1, []), graph_text(2, []), graph_text(5, [(1, 2), (2, 3), (3, 1), (4, 5)]), graph_text(3, [(1, 2), (2, 3), (1, 3)])],
    lambda: gen_tree_maybe(random.randint(2, 200)),
    large=lambda: gen_tree_maybe(20000))


def sol_redundant(s):
    n, edges, _ = read_graph(s)
    parent = list(range(n + 1))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    ans = None
    for u, v in edges:
        a, b = find(u), find(v)
        if a == b:
            ans = (u, v)
        else:
            parent[a] = b
    return f"{ans[0]} {ans[1]}"


def gen_redundant(n):
    e = rand_graph(n, n - 1, connected=True)
    es = {(min(u, v), max(u, v)) for u, v in e}
    while True:
        u, v = random.randint(1, n), random.randint(1, n)
        if u != v and (min(u, v), max(u, v)) not in es:
            break
    e.append((u, v))
    random.shuffle(e)
    return graph_text(n, e)


add('gb-c-redundant', 'The extra wire', T, 'cycles', 1500, ['graphs', 'cycles', 'dfs'],
    '<p>n computers were wired as a tree (n − 1 cables, all connected), and then one more cable was added, so the network now has exactly one cycle. Removing any cable on that cycle gives a tree again. Print the cable on the cycle that appears <b>last</b> in the input.</p>',
    '<p>The first line has n and m = n, then the n cables <code>u v</code> (u ≠ v, no cable repeated). 3 ≤ n ≤ 10<sup>5</sup>.</p>',
    '<p>The chosen cable, written exactly as in the input.</p>', sol_redundant,
    [graph_text(3, [(1, 2), (1, 3), (2, 3)]), graph_text(5, [(1, 2), (2, 3), (3, 4), (1, 4), (1, 5)])],
    [graph_text(3, [(3, 2), (2, 1), (1, 3)]), graph_text(4, [(1, 2), (2, 3), (3, 1), (1, 4)])],
    lambda: gen_redundant(random.randint(3, 200)),
    large=lambda: gen_redundant(20000))


def sol_safe(s):
    n, edges, _ = read_graph(s)
    rev = [[] for _ in range(n + 1)]
    outd = [0] * (n + 1)
    for u, v in edges:
        rev[v].append(u)
        outd[u] += 1
    q = [x for x in range(1, n + 1) if outd[x] == 0]
    safe = [False] * (n + 1)
    for u in q:
        safe[u] = True
        for p in rev[u]:
            outd[p] -= 1
            if outd[p] == 0:
                q.append(p)
    res = [x for x in range(1, n + 1) if safe[x]]
    return f"{len(res)}\n" + fmt(res) if res else "0"


def gen_safe(n, m):
    e = rand_graph(n, m, dag=True)
    perm = list(range(1, n + 1))
    random.shuffle(perm)
    e = [(perm[u - 1], perm[v - 1]) for u, v in e]
    es = set(e)
    for _ in range(random.randint(1, max(1, n // 10))):
        u, v = random.choice(e) if e else (1, 2)
        if (v, u) not in es and u != v:
            es.add((v, u))
            e.append((v, u))
    random.shuffle(e)
    return graph_text(n, e)


add('gb-c-safe-nodes', 'Safe starting points', T, 'cycles', 1700, ['graphs', 'cycles', 'directed'],
    '<p>In a directed graph, a node is <b>safe</b> if every route that starts there, whichever arrows you follow, ends at a node with no outgoing arrows. Equivalently, no route from it can reach a cycle. Print every safe node in increasing order.</p>',
    '<p>The first line has n and m, then m arrows <code>u v</code> (u ≠ v, none repeated). 1 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>The number of safe nodes k, then (if k &gt; 0) on the next line the k safe nodes in increasing order.</p>', sol_safe,
    [graph_text(7, [(1, 2), (1, 3), (2, 3), (2, 4), (3, 6), (4, 1), (5, 6)])],
    [graph_text(1, []), graph_text(2, [(1, 2), (2, 1)]), graph_text(3, [(1, 2), (2, 3)])],
    lambda: gen_safe(random.randint(2, 200), random.randint(1, 300)),
    large=lambda: gen_safe(15000, 20000))


def sol_girth(s):
    n, edges, _ = read_graph(s)
    adj = adj_of(n, edges)
    best = 10**9
    for src in range(1, n + 1):
        dist = [-1] * (n + 1)
        par = [0] * (n + 1)
        dist[src] = 0
        q = deque([src])
        while q:
            u = q.popleft()
            if 2 * dist[u] + 1 >= best:
                break
            for v in adj[u]:
                if dist[v] == -1:
                    dist[v] = dist[u] + 1
                    par[v] = u
                    q.append(v)
                elif par[u] != v:
                    best = min(best, dist[u] + dist[v] + 1)
    return str(best if best < 10**9 else -1)


add('gb-c-girth', 'Shortest loop', T, 'cycles', 1900, ['graphs', 'bfs', 'cycles'],
    '<p>Find the length (number of edges) of the shortest cycle in an undirected graph, or print -1 if it has no cycle.</p><p>Hint: a BFS from one node finds the shortest cycle <i>through that node</i> when two search waves meet.</p>',
    GRAPH_SPEC + '<p>1 ≤ n ≤ 1000, 0 ≤ m ≤ 2000.</p>',
    '<p>One integer.</p>', sol_girth,
    [graph_text(5, [(1, 2), (1, 3), (2, 4), (3, 4), (4, 5), (5, 1)]), graph_text(4, [(1, 2), (2, 3), (3, 4)])],
    [graph_text(1, []), graph_text(3, [(1, 2), (2, 3), (3, 1)]), graph_text(6, [(1, 2), (2, 3), (3, 4), (4, 5), (5, 6), (6, 1)]),
     graph_text(8, [(1, 2), (2, 3), (3, 4), (4, 5), (5, 1), (5, 6), (6, 7), (7, 8), (8, 5)])],
    lambda: (lambda n: graph_text(n, rand_graph(n, random.randint(n - 1, n + 10), connected=True)))(random.randint(3, 120)),
    large=lambda: graph_text(1000, rand_graph(1000, 1100, connected=True)))
