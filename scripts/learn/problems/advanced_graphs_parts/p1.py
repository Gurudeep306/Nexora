# Lessons: scc, scc-uses.

# ───────────────────────── Strongly connected components ─────────────────────────

LESSON_G = [(1, 2), (2, 3), (3, 1), (2, 4), (4, 5), (5, 6), (6, 4), (7, 6), (7, 8), (8, 7)]
SCC_LIMITS = 'n ≤ 10<sup>5</sup>, m ≤ 2·10<sup>5</sup>'


def comp_of(s):
    n, e, rest = read_graph(s)
    adj = adj_of(n, e, directed=True)
    k, comp = scc_ref(n, adj)
    return n, e, adj, k, comp, rest


def sol_scc_count(s):
    return str(comp_of(s)[3])


def rand_scc(lo=1, hi=300):
    n = random.randint(lo, hi)
    return graph_text(n, clustered_arrows(n, random.randint(1, max(1, n // 3)), random.randint(0, n)))


add('ag-c-scc-count', 'How many one-way neighbourhoods?', T, 'scc', 1100, ['scc', 'tarjan', 'kosaraju'],
    '<p>A city has n junctions joined by one-way streets. A <b>neighbourhood</b> is a largest set of junctions where every junction can drive to every other one, following the streets. How many neighbourhoods are there?</p>',
    ARROW_SPEC + f'<p>1 ≤ {SCC_LIMITS}, m ≥ 0.</p>',
    '<p>One integer: the number of strongly connected components.</p>', sol_scc_count,
    [graph_text(8, LESSON_G), graph_text(4, [(1, 2), (2, 3), (3, 4)])],
    [graph_text(1, []), graph_text(2, [(1, 1), (1, 2), (2, 1), (2, 1)]), graph_text(5, [(1, 2), (2, 3), (3, 4), (4, 5), (5, 1)])],
    rand_scc, large=lambda: graph_text(15000, clustered_arrows(15000, 150, 10000)), viz='ag-kosaraju')


def sol_same_group(s):
    n, e, adj, k, comp, rest = comp_of(s)
    q = int(rest[0])
    return '\n'.join('YES' if comp[int(rest[1 + 2 * i])] == comp[int(rest[2 + 2 * i])] else 'NO' for i in range(q))


def gen_same_group(n, groups, extra, q):
    e = clustered_arrows(n, groups, extra)
    qs = [(random.randint(1, n), random.randint(1, n)) for _ in range(q)]
    return graph_text(n, e, f'{q}\n' + ''.join(f'{a} {b}\n' for a, b in qs))


add('ag-c-same-group', 'There and back again', T, 'scc', 1200, ['scc', 'tarjan'],
    '<p>n junctions are joined by one-way streets. For each question <code>a b</code>, answer YES if you can drive from a to b <b>and</b> back from b to a, and NO otherwise. (A junction can always reach itself.)</p>',
    ARROW_SPEC + '<p>The next line has q, followed by q lines <code>a b</code>. ' + f'1 ≤ {SCC_LIMITS}, 1 ≤ q ≤ 10<sup>5</sup>.</p>',
    '<p>For each question, YES or NO on its own line.</p>', sol_same_group,
    [graph_text(8, LESSON_G, '4\n1 3\n2 4\n7 8\n5 5\n')],
    [graph_text(1, [], '1\n1 1\n'), graph_text(3, [(1, 2), (2, 3)], '2\n1 3\n3 1\n')],
    lambda: (lambda n: gen_same_group(n, random.randint(1, max(1, n // 3)), random.randint(0, n), random.randint(1, 50)))(random.randint(1, 300)),
    large=lambda: gen_same_group(10000, 300, 5000, 10000), viz='ag-tarjan')


def sol_kingdoms(s):
    n, e, adj, k, comp, rest = comp_of(s)
    label = {}
    out = []
    for v in range(1, n + 1):
        if comp[v] not in label:
            label[comp[v]] = len(label) + 1
        out.append(label[comp[v]])
    return f'{k}\n{fmt(out)}'


add('ag-c-kingdoms', 'Name the kingdoms', T, 'scc', 1400, ['scc', 'tarjan'],
    '<p>A land has n planets and one-way teleporters. Two planets belong to the same kingdom when each can reach the other through teleporters. Number the kingdoms in this order: planet 1\'s kingdom is kingdom 1; then, going through planets 2, 3, …, n, each planet in a kingdom not numbered yet gives it the next number. Print every planet\'s kingdom.</p>',
    ARROW_SPEC + f'<p>1 ≤ {SCC_LIMITS}.</p>',
    '<p>The first line has k, the number of kingdoms. The second line has n integers: the kingdom of planets 1 … n.</p>', sol_kingdoms,
    [graph_text(8, LESSON_G), graph_text(5, [(1, 2), (2, 1), (3, 4), (5, 3)])],
    [graph_text(1, []), graph_text(3, [(3, 2), (2, 3)])],
    rand_scc, large=lambda: graph_text(15000, clustered_arrows(15000, 1000, 8000)), viz='ag-tarjan')


def sol_on_cycle(s):
    n, e, adj, k, comp, rest = comp_of(s)
    size = [0] * k
    for v in range(1, n + 1):
        size[comp[v]] += 1
    loop = set(u for u, v in e if u == v)
    return str(sum(1 for v in range(1, n + 1) if size[comp[v]] > 1 or v in loop))


def rand_on_cycle():
    n = random.randint(1, 300)
    e = clustered_arrows(n, random.randint(1, max(1, n // 2)), random.randint(0, n // 2))
    e += [(v, v) for v in random.sample(range(1, n + 1), random.randint(0, min(3, n)))]
    random.shuffle(e)
    return graph_text(n, e)


add('ag-c-on-cycle', 'Who is on a loop?', T, 'scc', 1300, ['scc', 'cycles'],
    '<p>A network has n servers and one-way links. A server is <b>on a loop</b> if a message it sends along links can come back to it (a link from a server to itself counts). How many servers are on a loop?</p>',
    ARROW_SPEC + f'<p>1 ≤ {SCC_LIMITS}.</p>',
    '<p>One integer.</p>', sol_on_cycle,
    [graph_text(8, LESSON_G + [(4, 4)]), graph_text(4, [(1, 2), (2, 3), (3, 3)])],
    [graph_text(1, []), graph_text(1, [(1, 1)]), graph_text(3, [(1, 2), (2, 3), (3, 1)])],
    rand_on_cycle, large=lambda: graph_text(15000, clustered_arrows(15000, 3000, 5000)), viz='ag-tarjan')

# ───────────────────────── Using SCCs ─────────────────────────


def sol_add_arrows(s):
    n, e, adj, k, comp, rest = comp_of(s)
    if k == 1:
        return '0'
    has_in, has_out = [False] * k, [False] * k
    for u, v in e:
        if comp[u] != comp[v]:
            has_out[comp[u]] = has_in[comp[v]] = True
    return str(max(has_in.count(False), has_out.count(False)))


add('ag-c-add-arrows', 'Make every town reachable', T, 'scc-uses', 1600, ['scc', 'condensation'],
    '<p>n towns are joined by one-way flights. What is the fewest number of new one-way flights so that every town can reach every other town?</p>',
    ARROW_SPEC + f'<p>1 ≤ {SCC_LIMITS}.</p>',
    '<p>One integer.</p>', sol_add_arrows,
    [graph_text(8, LESSON_G), graph_text(3, [(1, 2), (1, 3)])],
    [graph_text(1, []), graph_text(2, []), graph_text(4, [(1, 2), (2, 1), (3, 4), (4, 3)]), graph_text(3, [(1, 2), (2, 3), (3, 1)])],
    rand_scc, large=lambda: graph_text(15000, clustered_arrows(15000, 1500, 3000)), viz='ag-condense')


def sol_coins(s):
    t = s.split()
    n, m = int(t[0]), int(t[1])
    coins = [0] + [int(x) for x in t[2:2 + n]]
    e = [(int(t[2 + n + 2 * i]), int(t[3 + n + 2 * i])) for i in range(m)]
    adj = adj_of(n, e, directed=True)
    k, comp = scc_ref(n, adj)
    total = [0] * k
    for v in range(1, n + 1):
        total[comp[v]] += coins[v]
    # Tarjan closes groups in reverse topological order: group c only points to groups < c.
    best = [0] * k
    out = [[] for _ in range(k)]
    for u, v in e:
        if comp[u] != comp[v]:
            out[comp[u]].append(comp[v])
    for c in range(k):
        best[c] = total[c] + max((best[d] for d in out[c]), default=0)
    return str(max(best))


def coins_text(n, e, lo=1, hi=10 ** 6):
    return f'{n} {len(e)}\n' + fmt([random.randint(lo, hi) for _ in range(n)]) + '\n' + ''.join(f'{u} {v}\n' for u, v in e)


add('ag-c-coins', 'Collect the coins', T, 'scc-uses', 1800, ['scc', 'condensation', 'dp on dag'],
    '<p>A cave has n rooms joined by one-way tunnels, and room i holds c<sub>i</sub> coins. You start in any room and walk through tunnels as long as you like, visiting rooms again if you want. The coins of a room are picked up the first time you enter it. What is the most coins you can collect?</p>',
    '<p>The first line has n and m. The second line has c<sub>1</sub> … c<sub>n</sub> (1 ≤ c<sub>i</sub> ≤ 10<sup>9</sup>). Each of the next m lines has <code>u v</code>: a tunnel from u to v. ' + f'1 ≤ {SCC_LIMITS}.</p>',
    '<p>One integer (it may need 64 bits).</p>', sol_coins,
    ['4 4\n1 5 3 2\n1 2\n2 1\n2 3\n4 3\n', '8 10\n4 1 2 9 3 5 6 7\n' + ''.join(f'{u} {v}\n' for u, v in LESSON_G)],
    ['1 0\n1000000000\n', '3 0\n5 7 6\n', '3 3\n1000000000 1000000000 1000000000\n1 2\n2 3\n3 1\n'],
    lambda: (lambda n: coins_text(n, clustered_arrows(n, random.randint(1, max(1, n // 3)), random.randint(0, 2 * n))))(random.randint(1, 300)),
    large=lambda: coins_text(12000, clustered_arrows(12000, 1500, 8000), 1, 10 ** 9), viz='ag-condense')


def sol_two_sat(s):
    t = s.split()
    n, m = int(t[0]), int(t[1])
    node = lambda x: 2 * x - 1 if x > 0 else 2 * (-x)  # x → 2x−1, ¬x → 2x (1-based)
    neg = lambda a: a + 1 if a % 2 else a - 1
    adj = [[] for _ in range(2 * n + 1)]
    for i in range(m):
        a, b = node(int(t[2 + 2 * i])), node(int(t[3 + 2 * i]))
        adj[neg(a)].append(b)
        adj[neg(b)].append(a)
    k, comp = scc_ref(2 * n, adj)
    return 'NO' if any(comp[2 * x - 1] == comp[2 * x] for x in range(1, n + 1)) else 'YES'


def gen_two_sat(n, m):
    cl = []
    for _ in range(m):
        a = random.randint(1, n) * random.choice((1, -1))
        b = random.randint(1, n) * random.choice((1, -1))
        cl.append((a, b))
    return f'{n} {m}\n' + ''.join(f'{a} {b}\n' for a, b in cl)


add('ag-c-two-sat', 'Toppings everyone can live with', T, 'scc-uses', 1800, ['2-sat', 'scc'],
    '<p>A pizza has n possible toppings; each is either on or off. Each of m friends makes one wish of two parts, and is happy if at least one part comes true. A part <code>x</code> (positive) means "topping x is on"; <code>-x</code> means "topping x is off". Can every friend be happy at once?</p>',
    '<p>The first line has n and m. Each of the next m lines has two non-zero integers <code>a b</code> with |a|, |b| ≤ n (a and b may be the same or opposite). 1 ≤ n ≤ 5·10<sup>4</sup>, 1 ≤ m ≤ 10<sup>5</sup>.</p>',
    '<p>YES or NO.</p>', sol_two_sat,
    ['3 4\n1 2\n-1 3\n-2 -3\n2 3\n', '2 4\n1 2\n-1 2\n1 -2\n-1 -2\n'],
    ['1 1\n1 1\n', '1 2\n1 1\n-1 -1\n', '1 1\n1 -1\n', '2 2\n1 2\n-1 -2\n'],
    lambda: (lambda n: gen_two_sat(n, random.randint(1, 3 * n)))(random.randint(1, 60)),
    large=lambda: gen_two_sat(15000, 22000), viz='ag-two-sat')


def sol_min_sources(s):
    n, e, adj, k, comp, rest = comp_of(s)
    has_in = [False] * k
    for u, v in e:
        if comp[u] != comp[v]:
            has_in[comp[v]] = True
    return str(has_in.count(False))


add('ag-c-min-sources', 'Fewest rumour starters', T, 'scc-uses', 1500, ['scc', 'condensation'],
    '<p>n students pass rumours along one-way "tells" links: if u tells v, everything u knows reaches v, and so on along the links. What is the fewest number of students who must hear a rumour first so that it reaches every student?</p>',
    ARROW_SPEC + f'<p>1 ≤ {SCC_LIMITS}.</p>',
    '<p>One integer.</p>', sol_min_sources,
    [graph_text(8, LESSON_G), graph_text(5, [(1, 2), (3, 2), (4, 5), (5, 4)])],
    [graph_text(1, []), graph_text(3, []), graph_text(3, [(1, 2), (2, 3), (3, 1)])],
    rand_scc, large=lambda: graph_text(15000, clustered_arrows(15000, 1500, 3000)), viz='ag-condense')
