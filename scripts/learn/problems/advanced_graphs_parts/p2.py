# Lessons: bridges, euler.

# ───────────────────────── Bridges and cut points ─────────────────────────

ROADS_G = [(1, 2), (2, 3), (3, 1), (3, 4), (4, 5), (5, 6), (6, 4), (6, 7)]
LOW_LIMITS = '1 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>'


def rand_roads(lo=1, hi=300, connected=False):
    n = random.randint(lo, hi)
    if connected or random.random() < 0.6:
        return graph_text(n, bridgy(n, random.randint(0, n // 2)))
    return graph_text(n, rand_graph(n, random.randint(0, n + n // 2)))


def sol_bridges(s):
    n, e, _ = read_graph(s)
    br = lowlink_ref(n, e)[0]
    out = sorted((min(u, v), max(u, v)) for i, (u, v) in enumerate(e) if br[i])
    return '\n'.join([str(len(out))] + [f'{u} {v}' for u, v in out])


add('ag-c-bridges', 'Roads with no detour', T, 'bridges', 1400, ['bridges', 'low-link', 'dfs'],
    '<p>A district has n towns and m two-way roads. A road is <b>critical</b> if closing it leaves some two towns that could reach each other before unable to do so. List every critical road.</p>',
    ROAD_SPEC + f'<p>{LOW_LIMITS}.</p>',
    '<p>The first line has k, the number of critical roads. Then k lines <code>u v</code> with u &lt; v, sorted by u, then by v.</p>', sol_bridges,
    [graph_text(7, ROADS_G), graph_text(4, [(1, 2), (2, 3), (3, 4), (4, 1)])],
    [graph_text(1, []), graph_text(2, [(2, 1)]), graph_text(6, [(1, 2), (3, 4), (5, 6), (4, 5)])],
    rand_roads, large=lambda: graph_text(20000, bridgy(20000, 4000)), viz='ag-bridges')


def sol_cut_points(s):
    n, e, _ = read_graph(s)
    cut = lowlink_ref(n, e)[1]
    out = [v for v in range(1, n + 1) if cut[v]]
    return f'{len(out)}\n{fmt(out)}' if out else '0'


add('ag-c-cut-points', 'Towns that hold the map together', T, 'bridges', 1500, ['articulation points', 'low-link', 'dfs'],
    '<p>A district has n towns and m two-way roads. A town is <b>critical</b> if removing it (with its roads) leaves some two other towns that could reach each other before unable to do so. List every critical town.</p>',
    ROAD_SPEC + f'<p>{LOW_LIMITS}.</p>',
    '<p>The first line has k, the number of critical towns. If k &gt; 0, the second line has them in increasing order.</p>', sol_cut_points,
    [graph_text(7, ROADS_G), graph_text(4, [(1, 2), (1, 3), (1, 4)])],
    [graph_text(1, []), graph_text(2, [(1, 2)]), graph_text(3, [(1, 2), (2, 3)]), graph_text(5, [(1, 2), (2, 3), (3, 1), (3, 4), (4, 5), (5, 3)])],
    rand_roads, large=lambda: graph_text(20000, bridgy(20000, 4000)), viz='ag-articulation')


def sol_closures(s):
    n, e, rest = read_graph(s)
    br, cut, sub, root = lowlink_ref(n, e)
    # the child end of a tree edge has the larger entry time; recompute parent edges cheaply
    adj = [[] for _ in range(n + 1)]
    for i, (u, v) in enumerate(e):
        adj[u].append((v, i))
        adj[v].append((u, i))
    pe = [-1] * (n + 1)
    seen = [False] * (n + 1)
    seen[1] = True
    st = [1]
    it = [0] * (n + 1)
    while st:
        u = st[-1]
        if it[u] < len(adj[u]):
            v, i = adj[u][it[u]]
            it[u] += 1
            if not seen[v]:
                seen[v] = True
                pe[v] = i
                st.append(v)
        else:
            st.pop()
    child = {pe[v]: v for v in range(2, n + 1)}
    q = int(rest[0])
    out = []
    for j in range(q):
        i = int(rest[1 + j]) - 1
        if br[i]:
            c = child[i]
            out.append(sub[c] * (n - sub[c]))
        else:
            out.append(0)
    return '\n'.join(map(str, out))


def gen_closures(n, cycles, q):
    e = bridgy(n, cycles)
    qs = [random.randint(1, len(e)) for _ in range(q)] if e else []
    return graph_text(n, e, f'{len(qs)}\n' + ''.join(f'{x}\n' for x in qs))


add('ag-c-road-closures', 'How bad is this closure?', T, 'bridges', 1700, ['bridges', 'low-link', 'subtree sizes'],
    '<p>n towns are joined by m two-way roads, and every town can reach every other. For each planned closure of one road (only that road closes; each question is separate), how many pairs of towns would no longer be able to reach each other?</p>',
    ROAD_SPEC + '<p>The roads are numbered 1 … m in input order, and all towns are connected. The next line has q, then q lines with a road number. 2 ≤ n ≤ 10<sup>5</sup>, n − 1 ≤ m ≤ 2·10<sup>5</sup>, 1 ≤ q ≤ 10<sup>5</sup>.</p>',
    '<p>For each closure, one integer on its own line (it may need 64 bits).</p>', sol_closures,
    [graph_text(7, ROADS_G, '4\n1\n4\n8\n6\n')],
    [graph_text(2, [(1, 2)], '1\n1\n'), graph_text(3, [(1, 2), (2, 3), (3, 1)], '2\n1\n3\n')],
    lambda: (lambda n: gen_closures(n, random.randint(0, n // 2), random.randint(1, 40)))(random.randint(2, 300)),
    large=lambda: gen_closures(20000, 3000, 10000), viz='ag-bridges')


def sol_two_edge(s):
    n, e, _ = read_graph(s)
    br = lowlink_ref(n, e)[0]
    adj = adj_of(n, [x for i, x in enumerate(e) if not br[i]])
    return str(comp_labels(n, adj)[1])


add('ag-c-two-edge-groups', 'Storm-proof districts', T, 'bridges', 1600, ['bridges', 'two-edge-connected', 'components'],
    '<p>n towns are joined by m two-way roads. A <b>storm-proof district</b> is a largest group of towns that stays joined, inside the group, whichever single road closes. Every town is in exactly one district (possibly alone). How many districts are there?</p>',
    ROAD_SPEC + f'<p>{LOW_LIMITS}.</p>',
    '<p>One integer.</p>', sol_two_edge,
    [graph_text(7, ROADS_G), graph_text(5, [(1, 2), (2, 3), (3, 1), (4, 5)])],
    [graph_text(1, []), graph_text(3, []), graph_text(2, [(1, 2)]), graph_text(4, [(1, 2), (2, 3), (3, 4), (4, 1)])],
    rand_roads, large=lambda: graph_text(20000, bridgy(20000, 4000)), viz='ag-bridges')

# ───────────────────────── Euler paths ─────────────────────────


def odd_and_joined(n, e):
    deg = [0] * (n + 1)
    for u, v in e:
        deg[u] += 1
        deg[v] += 1
    adj = adj_of(n, e)
    lab = comp_labels(n, adj)[0]
    used = set(lab[v] for v in range(1, n + 1) if deg[v])
    return sum(d % 2 for d in deg), len(used) <= 1, deg, lab


def sol_euler_kind(s):
    n, e, _ = read_graph(s)
    odd, joined, _, _ = odd_and_joined(n, e)
    if not joined:
        return 'none'
    return 'circuit' if odd == 0 else 'path' if odd == 2 else 'none'


def gen_euler(n, m_extra, fix):
    e = rand_graph(n, n - 1 + m_extra, connected=random.random() < 0.85)
    if fix:  # pair up odd towns with new roads where possible, to make circuits and paths common
        deg = [0] * (n + 1)
        for u, v in e:
            deg[u] += 1
            deg[v] += 1
        odd = [v for v in range(1, n + 1) if deg[v] % 2]
        random.shuffle(odd)
        keep = random.choice((0, 2))
        have = set((min(u, v), max(u, v)) for u, v in e)
        while len(odd) > keep:
            a, b = odd.pop(), odd.pop()
            if (min(a, b), max(a, b)) in have:
                e = [x for x in e if (min(x), max(x)) != (min(a, b), max(a, b))]
                have.discard((min(a, b), max(a, b)))
            else:
                e.append((a, b))
                have.add((min(a, b), max(a, b)))
    return graph_text(n, e)


add('ag-c-euler-kind', 'One stroke or not?', T, 'euler', 1200, ['euler path', 'degrees'],
    '<p>A drawing has n dots and m lines, each line joining two dots. Can you draw every line exactly once without lifting the pen? Print <code>circuit</code> if you can and end where you started, <code>path</code> if you can but must end somewhere else, and <code>none</code> if you cannot. Dots with no lines do not matter.</p>',
    ROAD_SPEC.replace('towns', 'dots').replace('roads', 'lines').replace('a two-way road', 'a line') + '<p>2 ≤ n ≤ 10<sup>5</sup>, 1 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>One word: circuit, path or none.</p>', sol_euler_kind,
    [graph_text(5, [(1, 2), (1, 3), (2, 3), (2, 4), (3, 4), (3, 5), (4, 5)]), graph_text(3, [(1, 2), (2, 3), (3, 1)])],
    [graph_text(2, [(1, 2)]), graph_text(4, [(1, 2), (3, 4)]), graph_text(4, [(1, 2), (1, 3), (1, 4)]), graph_text(5, [(1, 2), (2, 3), (3, 1)])],
    lambda: gen_euler(random.randint(2, 200), random.randint(0, 60), random.random() < 0.7),
    large=lambda: gen_euler(20000, 10000, True), viz='ag-euler-degrees')


def sol_strokes(s):
    n, e, _ = read_graph(s)
    _, _, deg, lab = odd_and_joined(n, e)
    odd = {}
    for v in range(1, n + 1):
        if deg[v]:
            odd[lab[v]] = odd.get(lab[v], 0) + deg[v] % 2
    return str(sum(max(1, k // 2) for k in odd.values()))


add('ag-c-strokes', 'Fewest pen strokes', T, 'euler', 1500, ['euler path', 'degrees', 'components'],
    '<p>A drawing has n dots and m lines. A <b>stroke</b> draws a sequence of lines without lifting the pen, each line joining where the previous one ended. Every line must be drawn exactly once, in some stroke. What is the fewest number of strokes?</p>',
    ROAD_SPEC.replace('towns', 'dots').replace('roads', 'lines').replace('a two-way road', 'a line') + '<p>1 ≤ n ≤ 10<sup>5</sup>, 1 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>One integer.</p>', sol_strokes,
    [graph_text(5, [(1, 2), (1, 3), (2, 3), (2, 4), (3, 4), (3, 5), (4, 5)]), graph_text(7, [(1, 2), (1, 3), (1, 4), (5, 6), (6, 7), (7, 5)])],
    [graph_text(2, [(1, 2)]), graph_text(8, [(1, 2), (3, 4), (5, 6), (7, 8)]), graph_text(7, [(1, 2), (1, 3), (1, 4), (1, 5), (1, 6), (1, 7)])],
    lambda: (lambda n: graph_text(n, rand_graph(n, random.randint(1, 2 * n))))(random.randint(2, 200)),
    large=lambda: graph_text(20000, rand_graph(20000, 25000)), viz='ag-euler-degrees')


def sol_itinerary(s):
    n, e, _ = read_graph(s)
    outd, ind = [0] * (n + 1), [0] * (n + 1)
    adj = [[] for _ in range(n + 1)]
    for u, v in e:
        outd[u] += 1
        ind[v] += 1
        adj[u].append(v)
    plus = [v for v in range(1, n + 1) if outd[v] - ind[v] == 1]
    minus = [v for v in range(1, n + 1) if ind[v] - outd[v] == 1]
    if any(abs(outd[v] - ind[v]) > 1 for v in range(1, n + 1)) or len(plus) > 1 or len(plus) != len(minus):
        return 'IMPOSSIBLE'
    start = plus[0] if plus else min(u for u, v in e)
    for a in adj:
        a.sort(reverse=True)
    st, path = [start], []
    while st:
        u = st[-1]
        if adj[u]:
            st.append(adj[u].pop())
        else:
            path.append(st.pop())
    if len(path) != len(e) + 1:
        return 'IMPOSSIBLE'
    return fmt(path[::-1])


def gen_route(n, length, extra):
    """A random walk of `length` arrows (so an Euler path exists), sometimes spoiled by extra arrows."""
    u = random.randint(1, n)
    e = []
    for _ in range(length):
        v = random.randint(1, n)
        e.append((u, v))
        u = v
    e += arrows(n, extra, loops=True)
    random.shuffle(e)
    return graph_text(n, e)


add('ag-c-itinerary', 'Use every ticket once', T, 'euler', 1700, ['euler path', 'hierholzer', 'directed'],
    '<p>You found m one-way bus tickets between n stops. Plan one trip that uses every ticket exactly once, each ticket starting where the previous one ended. If there is a stop with one more ticket leaving it than arriving, the trip must start there; otherwise it starts at the smallest stop that has a ticket leaving it. Among all such trips, print the one whose list of stops is smallest when compared stop by stop. If no trip uses every ticket, print IMPOSSIBLE.</p>',
    ARROW_SPEC.replace('arrows', 'tickets').replace('an arrow', 'a ticket') + '<p>1 ≤ n ≤ 10<sup>5</sup>, 1 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>m + 1 stops on one line, or IMPOSSIBLE.</p>', sol_itinerary,
    [graph_text(5, [(1, 2), (2, 3), (2, 4), (4, 5), (5, 2)]), graph_text(3, [(1, 2), (2, 3), (3, 1), (1, 3)])],
    [graph_text(1, [(1, 1)]), graph_text(2, [(1, 2), (1, 2)]), graph_text(4, [(1, 2), (3, 4)]), graph_text(3, [(2, 1), (1, 3), (3, 2), (2, 3), (3, 2)])],
    lambda: gen_route(random.randint(1, 30), random.randint(1, 80), random.choice((0, 0, 0, 1, 2))),
    large=lambda: gen_route(5000, 30000, 0), viz='ag-hierholzer')


def sol_dominoes(s):
    t = s.split()
    k = int(t[0])
    e = [(int(t[1 + 2 * i]) + 1, int(t[2 + 2 * i]) + 1) for i in range(k)]
    odd, joined, _, _ = odd_and_joined(7, e)
    return 'YES' if joined and odd in (0, 2) else 'NO'


def gen_dominoes(k, chain):
    if chain:
        cur = random.randint(0, 6)
        out = []
        for _ in range(k):
            nxt = random.randint(0, 6)
            out.append((cur, nxt) if random.random() < 0.5 else (nxt, cur))
            cur = nxt
        random.shuffle(out)
    else:
        out = [(random.randint(0, 6), random.randint(0, 6)) for _ in range(k)]
    return f'{k}\n' + ''.join(f'{a} {b}\n' for a, b in out)


add('ag-c-dominoes', 'One line of dominoes', T, 'euler', 1400, ['euler path', 'degrees', 'multigraph'],
    '<p>You have k dominoes; each shows two numbers from 0 to 6. Can you lay all of them in one line so that touching halves of neighbouring dominoes show the same number? You may turn any domino around.</p>',
    '<p>The first line has k. Each of the next k lines has two numbers <code>a b</code> (0 ≤ a, b ≤ 6). The same domino may appear several times. 1 ≤ k ≤ 10<sup>5</sup>.</p>',
    '<p>YES or NO.</p>', sol_dominoes,
    ['4\n1 2\n2 3\n3 1\n1 4\n', '3\n0 1\n2 3\n1 2\n', '4\n1 2\n1 3\n1 4\n1 5\n'],
    ['1\n5 5\n', '2\n0 0\n1 1\n', '3\n6 6\n6 0\n0 6\n'],
    lambda: gen_dominoes(random.randint(1, 30), random.random() < 0.6),
    large=lambda: gen_dominoes(60000, True), viz='ag-euler-degrees')
