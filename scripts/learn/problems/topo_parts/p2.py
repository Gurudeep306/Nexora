# Lessons: kahn (counting orders), dfs-order, schedule.


def sol_count_orders(s):
    n, edges, _ = read_graph(s)
    need = [0] * n
    for u, v in edges:
        need[v - 1] |= 1 << (u - 1)
    full = (1 << n) - 1
    dp = [0] * (1 << n)
    dp[0] = 1
    for mask in range(1 << n):
        if not dp[mask]:
            continue
        for x in range(n):
            if not mask >> x & 1 and need[x] & mask == need[x]:
                dp[mask | 1 << x] += dp[mask]
    return str(dp[full])


add('topo-c-count-orders', 'How many orders?', T, 'kahn', 1800, ['graphs', 'topological sort', 'bitmask dp'],
    '<p>Count the orders of all n tasks that obey every rule "u before v". The answer fits in a 64-bit signed integer.</p>',
    DIGRAPH_SPEC + '<p>1 ≤ n ≤ 16, 0 ≤ m ≤ 120.</p>',
    '<p>One integer: the number of valid orders (0 if the rules have a cycle).</p>', sol_count_orders,
    [graph_text(4, [(1, 2), (1, 3), (3, 4)])],
    [graph_text(1, []), graph_text(16, []), graph_text(3, [(1, 2), (2, 3), (3, 1)]), graph_text(5, [(1, 2), (2, 3), (3, 4), (4, 5)])],
    lambda: (lambda n: graph_text(n, maybe_dag(n, random.randint(0, 2 * n), 0.1)))(random.randint(2, 16)),
    large=lambda: graph_text(16, rand_dag(16, 10)))

# ───────────────────────── DFS finish order ─────────────────────────


def dfs_run(n, edges):
    """DFS from 1..n, neighbours ascending. Returns (postorder, back-edge count)."""
    adj = adj_of(n, edges, directed=True)
    for a in adj:
        a.sort()
    color = [0] * (n + 1)
    post = []
    back = 0
    for r in range(1, n + 1):
        if color[r]:
            continue
        color[r] = 1
        st = [(r, 0)]
        while st:
            u, i = st[-1]
            if i < len(adj[u]):
                st[-1] = (u, i + 1)
                v = adj[u][i]
                if color[v] == 0:
                    color[v] = 1
                    st.append((v, 0))
                elif color[v] == 1:
                    back += 1
            else:
                color[u] = 2
                post.append(u)
                st.pop()
    return post, back


def sol_dfs_finish(s):
    n, edges, _ = read_graph(s)
    post, _ = dfs_run(n, edges)
    return fmt(post[::-1])


add('topo-c-dfs-finish', 'Reverse finish order', T, 'dfs-order', 1100, ['graphs', 'topological sort', 'dfs'],
    '<p>Run a depth-first search on a DAG: start from node 1, then from every node not yet visited in increasing order, and always try neighbours in increasing order. Write each node down when it <b>finishes</b> (all its neighbours are done). Print the list reversed: it is a topological order.</p>',
    DIGRAPH_SPEC + '<p>The graph has no cycle. 1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>n integers: the reversed finish order.</p>', sol_dfs_finish,
    [graph_text(5, [(1, 2), (1, 3), (3, 2), (4, 5)])],
    [graph_text(1, []), graph_text(3, []), graph_text(4, [(4, 3), (3, 2), (2, 1)])],
    lambda: (lambda n: graph_text(n, rand_dag(n, random.randint(0, 2 * n))))(random.randint(2, 300)),
    large=lambda: graph_text(20000, rand_dag(20000, 25000)))


def sol_back_edges(s):
    n, edges, _ = read_graph(s)
    return str(dfs_run(n, edges)[1])


add('topo-c-back-edges', 'Count the back arrows', T, 'dfs-order', 1300, ['graphs', 'dfs', 'cycles'],
    '<p>Run the same depth-first search as before (roots 1, 2, … in order, neighbours in increasing order), colouring nodes white (unseen), grey (on the current path) and black (finished). An arrow that reaches a <b>grey</b> node is a back arrow: it closes a cycle. Count the back arrows. The graph has a cycle exactly when the count is above 0.</p>',
    DIGRAPH_SPEC + '<p>1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>One integer.</p>', sol_back_edges,
    [graph_text(4, [(1, 2), (2, 3), (3, 1), (3, 4), (4, 2)])],
    [graph_text(1, []), graph_text(2, [(1, 2), (2, 1)]), graph_text(3, [(1, 2), (1, 3), (2, 3)])],
    lambda: (lambda n: graph_text(n, maybe_dag(n, random.randint(0, 2 * n), 0.7)))(random.randint(2, 300)),
    large=lambda: graph_text(20000, add_cycle(20000, rand_dag(20000, 25000), 6)))


def sol_reach(s):
    n, edges, _ = read_graph(s)
    adj = adj_of(n, edges, directed=True)
    order = kahn(n, edges)
    reach = [0] * (n + 1)
    for u in reversed(order):
        b = 0
        for v in adj[u]:
            b |= reach[v] | (1 << v)
        reach[u] = b
    return fmt([bin(reach[u]).count('1') for u in range(1, n + 1)])


add('topo-c-reach-count', 'How far does each task reach?', T, 'dfs-order', 1800, ['graphs', 'topological sort', 'bitset', 'dp'],
    '<p>In a DAG of tasks, for every node count how many <b>other</b> nodes can be reached from it by following arrows.</p><p>Hint: in reverse topological order, a node\'s reach is the union of its neighbours\' reaches plus the neighbours themselves. Keep each set as a bitset.</p>',
    DIGRAPH_SPEC + '<p>The graph has no cycle. 1 ≤ n ≤ 3000, 0 ≤ m ≤ 10<sup>4</sup>.</p>',
    '<p>n integers: the counts for nodes 1 … n.</p>', sol_reach,
    [graph_text(5, [(1, 2), (1, 3), (2, 4), (3, 4), (4, 5)])],
    [graph_text(1, []), graph_text(4, []), graph_text(4, [(1, 2), (2, 3), (3, 4)])],
    lambda: (lambda n: graph_text(n, rand_dag(n, random.randint(0, 3 * n))))(random.randint(2, 300)),
    large=lambda: graph_text(3000, rand_dag(3000, 9000)))

# ───────────────────────── Course schedule ─────────────────────────


def layers(n, edges):
    """Kahn in rounds: returns (rounds, finished count)."""
    adj = adj_of(n, edges, directed=True)
    ind = [0] * (n + 1)
    for _, v in edges:
        ind[v] += 1
    cur = [x for x in range(1, n + 1) if ind[x] == 0]
    rounds = done = 0
    while cur:
        rounds += 1
        done += len(cur)
        nxt = []
        for u in cur:
            for v in adj[u]:
                ind[v] -= 1
                if ind[v] == 0:
                    nxt.append(v)
        cur = nxt
    return rounds, done


def sol_semesters(s):
    n, edges, _ = read_graph(s)
    r, done = layers(n, edges)
    return str(r) if done == n else '-1'


add('topo-c-semesters', 'Fewest semesters', T, 'schedule', 1300, ['graphs', 'topological sort', 'bfs'],
    '<p>There are n courses and rules "u before v". Each semester you may take any number of courses, as long as you passed all their required courses in <b>earlier</b> semesters. What is the fewest number of semesters to pass everything? Print -1 if it is impossible.</p>',
    DIGRAPH_SPEC + '<p>1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>One integer.</p>', sol_semesters,
    [graph_text(4, [(1, 3), (2, 3), (3, 4)]), graph_text(3, [(1, 2), (2, 3), (3, 1)])],
    [graph_text(1, []), graph_text(5, []), graph_text(5, [(5, 4), (4, 3), (3, 2), (2, 1)])],
    lambda: (lambda n: graph_text(n, maybe_dag(n, random.randint(0, 2 * n), 0.2)))(random.randint(2, 300)),
    large=lambda: graph_text(20000, rand_dag(20000, 25000)))


def sol_project(s):
    t = s.split()
    n, m = int(t[0]), int(t[1])
    dur = [0] + [int(x) for x in t[2:2 + n]]
    p = 2 + n
    edges = [(int(t[p + 2 * i]), int(t[p + 2 * i + 1])) for i in range(m)]
    adj = adj_of(n, edges, directed=True)
    start = [0] * (n + 1)
    best = 0
    for u in kahn(n, edges):
        f = start[u] + dur[u]
        best = max(best, f)
        for v in adj[u]:
            start[v] = max(start[v], f)
    return str(best)


def project_text(n, edges, lo=1, hi=10 ** 4):
    return f"{n} {len(edges)}\n" + ' '.join(str(random.randint(lo, hi)) for _ in range(n)) + '\n' + ''.join(f"{u} {v}\n" for u, v in edges)


add('topo-c-project-time', 'Finish the project', T, 'schedule', 1500, ['graphs', 'topological sort', 'dp', 'critical path'],
    '<p>A project has n tasks; task i takes d<sub>i</sub> days. A rule <code>u v</code> means v may start only after u has finished. You have as many workers as you like, so tasks with no pending rules can run at the same time. What is the fewest number of days to finish every task?</p>',
    '<p>The first line has n and m. The second line has d<sub>1</sub> … d<sub>n</sub> (1 ≤ d<sub>i</sub> ≤ 10<sup>4</sup>). Then m lines <code>u v</code>. The rules have no cycle. 1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>One integer: the finish day of the last task.</p>', sol_project,
    ["5 4\n3 2 5 4 1\n1 3\n2 3\n3 5\n4 5\n"],
    ["1 0\n7\n", "3 0\n5 9 2\n", "3 2\n1 1 1\n1 2\n2 3\n"],
    lambda: (lambda n: project_text(n, rand_dag(n, random.randint(0, 2 * n))))(random.randint(2, 300)),
    large=lambda: project_text(20000, rand_dag(20000, 25000)))


def sol_first_stuck(s):
    n, edges, _ = read_graph(s)
    if len(kahn(n, edges)) == n:
        return '0'
    lo, hi = 1, len(edges)
    while lo < hi:
        mid = (lo + hi) // 2
        if len(kahn(n, edges[:mid])) == n:
            lo = mid + 1
        else:
            hi = mid
    return str(lo)


add('topo-c-first-stuck', 'The rule that breaks the plan', T, 'schedule', 1700, ['graphs', 'topological sort', 'binary search'],
    '<p>Rules "u before v" arrive one at a time, in the order given. After which rule does the plan first become impossible (the rules so far contain a cycle)? Print its number (rules are numbered from 1), or 0 if all the rules together still allow an order.</p><p>Hint: once impossible, always impossible.</p>',
    DIGRAPH_SPEC + '<p>1 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 10<sup>5</sup>.</p>',
    '<p>One integer.</p>', sol_first_stuck,
    [graph_text(4, [(1, 2), (2, 3), (3, 4), (4, 2), (3, 1)])],
    [graph_text(1, []), graph_text(2, [(1, 2), (2, 1)]), graph_text(3, [(1, 2), (2, 3), (1, 3)])],
    lambda: (lambda n: graph_text(n, maybe_dag(n, random.randint(0, 2 * n), 0.8)))(random.randint(2, 300)),
    large=lambda: graph_text(20000, maybe_dag(20000, 25000, 1.0)))


def sol_alien(s):
    t = s.split()
    k = int(t[0])
    words = t[1:1 + k]
    letters = sorted(set(''.join(words)))
    adj = {c: set() for c in letters}
    for a, b in zip(words, words[1:]):
        for x, y in zip(a, b):
            if x != y:
                adj[x].add(y)
                break
        else:
            if len(a) > len(b):
                return 'IMPOSSIBLE'
    ind = {c: 0 for c in letters}
    for c in letters:
        for d in adj[c]:
            ind[d] += 1
    h = [c for c in letters if ind[c] == 0]
    heapq.heapify(h)
    out = []
    while h:
        c = heapq.heappop(h)
        out.append(c)
        for d in adj[c]:
            ind[d] -= 1
            if ind[d] == 0:
                heapq.heappush(h, d)
    return ''.join(out) if len(out) == len(letters) else 'IMPOSSIBLE'


def gen_alien(k, alpha, maxlen, broken):
    letters = random.sample('abcdefghijklmnopqrstuvwxyz', alpha)
    rank = {c: i for i, c in enumerate(letters)}
    k = min(k, sum(alpha ** L for L in range(1, maxlen + 1)) // 2 + 1)
    words = set()
    while len(words) < k:
        words.add(''.join(random.choice(letters) for _ in range(random.randint(1, maxlen))))
    words = sorted(words, key=lambda w: [rank[c] for c in w])
    if broken and k >= 2:
        if random.random() < 0.5:
            i = random.randrange(k - 1)
            words[i], words[i + 1] = words[i + 1], words[i]
        else:
            i = random.randrange(k)
            words.insert(i, words[i] + random.choice(letters))
            words[i], words[i + 1] = words[i + 1], words[i]
    return f"{len(words)}\n" + '\n'.join(words) + '\n'


add('topo-c-alien-order', 'The alien alphabet', T, 'schedule', 1600, ['graphs', 'topological sort', 'strings'],
    '<p>A dictionary in an alien language uses some lowercase letters, in an unknown order. You get its words, already sorted in that alphabet. Find an order of the letters that appear in the words which makes the list sorted. If several work, print the one that is smallest in normal (English) dictionary order. If none works, print <code>IMPOSSIBLE</code>.</p><p>Remember that a word comes before any longer word that starts with it.</p>',
    '<p>The first line has k (1 ≤ k ≤ 2·10<sup>4</sup>), then k lines with one word each (lowercase, total length ≤ 2·10<sup>5</sup>).</p>',
    '<p>The letters in order, as one string, or IMPOSSIBLE.</p>', sol_alien,
    ["5\nwrt\nwrf\ner\nett\nrftt\n", "2\nabc\nab\n"],
    ["1\nz\n", "3\nz\nx\nz\n", "2\nba\nab\n", "3\nca\ncb\nb\n"],
    lambda: gen_alien(random.randint(2, 60), random.randint(2, 10), random.randint(1, 5), random.random() < 0.35),
    large=lambda: gen_alien(15000, 26, 8, False))


def sol_install(s):
    n, edges, rest = read_graph(s)
    target = int(rest[0])
    radj = adj_of(n, [(v, u) for u, v in edges], directed=True)
    need = {target}
    st = [target]
    while st:
        u = st.pop()
        for v in radj[u]:
            if v not in need:
                need.add(v)
                st.append(v)
    sub = [(u, v) for u, v in edges if u in need and v in need]
    ids = sorted(need)
    ind = {x: 0 for x in ids}
    adj = {x: [] for x in ids}
    for u, v in sub:
        adj[u].append(v)
        ind[v] += 1
    h = [x for x in ids if ind[x] == 0]
    heapq.heapify(h)
    out = []
    while h:
        u = heapq.heappop(h)
        out.append(u)
        for v in adj[u]:
            ind[v] -= 1
            if ind[v] == 0:
                heapq.heappush(h, v)
    return f"{len(out)}\n{fmt(out)}"


add('topo-c-install', 'Install one package', T, 'schedule', 1500, ['graphs', 'topological sort', 'dfs'],
    '<p>A package manager knows n packages. A line <code>u v</code> means package v depends on u, so u must be installed before v. To install package t you need t and everything it depends on, directly or not, and nothing else. Print how many packages get installed, then an install order: among valid orders of just those packages, the smallest in dictionary order.</p>',
    DIGRAPH_SPEC + '<p>The dependencies have no cycle. The last line has t. 1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>The count, then the order.</p>', sol_install,
    [graph_text(6, [(1, 3), (2, 3), (3, 5), (4, 5), (6, 4)], '3')],
    [graph_text(1, [], '1'), graph_text(3, [(1, 2), (2, 3)], '1'), graph_text(3, [(1, 2), (2, 3)], '3')],
    lambda: (lambda n: graph_text(n, rand_dag(n, random.randint(0, 2 * n)), str(random.randint(1, n))))(random.randint(2, 300)),
    large=lambda: (lambda e: graph_text(20000, e, str(max(v for _, v in e))))(rand_graph(20000, 25000, dag=True)))


def sol_k_per_term(s):
    n, edges, rest = read_graph(s)
    k = int(rest[0])
    need = [0] * n
    for u, v in edges:
        need[v - 1] |= 1 << (u - 1)
    full = (1 << n) - 1
    INF = 99
    dp = [INF] * (1 << n)
    dp[0] = 0
    for mask in range(1 << n):
        if dp[mask] == INF:
            continue
        avail = 0
        for x in range(n):
            if not mask >> x & 1 and need[x] & mask == need[x]:
                avail |= 1 << x
        if bin(avail).count('1') <= k:
            nm = mask | avail
            dp[nm] = min(dp[nm], dp[mask] + 1)
            continue
        sub = avail
        while sub:
            if bin(sub).count('1') == k:
                nm = mask | sub
                dp[nm] = min(dp[nm], dp[mask] + 1)
            sub = (sub - 1) & avail
    return str(dp[full])


add('topo-c-k-per-term', 'At most k per semester', T, 'schedule', 2100, ['graphs', 'topological sort', 'bitmask dp'],
    '<p>Like "Fewest semesters", but now you may take <b>at most k</b> courses in one semester. The rules have no cycle. What is the fewest number of semesters?</p><p>Careful: taking any k available courses greedily is not always best.</p>',
    DIGRAPH_SPEC + '<p>The last line has k. 1 ≤ n ≤ 15, 1 ≤ k ≤ n, 0 ≤ m ≤ 105.</p>',
    '<p>One integer.</p>', sol_k_per_term,
    [graph_text(4, [(2, 1), (3, 1), (1, 4)], '2'), graph_text(6, [(1, 2), (2, 3), (3, 4), (5, 6)], '2')],
    [graph_text(1, [], '1'), graph_text(15, [], '1'), graph_text(15, [], '15'), graph_text(5, [(1, 2), (1, 3), (1, 4), (1, 5)], '2')],
    lambda: (lambda n: graph_text(n, rand_dag(n, random.randint(0, 2 * n)), str(random.randint(1, max(1, n // 2)))))(random.randint(2, 15)),
    large=lambda: graph_text(15, rand_dag(15, 12), '3'))
