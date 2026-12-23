# Lessons: disjoint-sets, fast-dsu.

# ───────────────────────── Disjoint sets ─────────────────────────

OPS_SPEC = '<p>The first line has <code>n</code> and <code>q</code>. Each of the next q lines is an operation, described below.</p>'


def sol_friends(s):
    t = s.split()
    n, q = int(t[0]), int(t[1])
    d = DSU(n)
    out = []
    for i in range(q):
        k, a, b = int(t[2 + 3 * i]), int(t[3 + 3 * i]), int(t[4 + 3 * i])
        if k == 1:
            d.union(a, b)
        else:
            out.append('YES' if d.find(a) == d.find(b) else 'NO')
    return '\n'.join(out)


def gen_friends(n, q, p_ask=0.5):
    ops = []
    for _ in range(q):
        a, b = random.randint(1, n), random.randint(1, n)
        ops.append((2 if random.random() < p_ask else 1, a, b))
    if all(o[0] == 1 for o in ops):
        ops.append((2, 1, n))
    return ops_text(f'{n} {len(ops)}', ops)


add('mst-c-friends', 'Are they friends yet?', T, 'disjoint-sets', 1000, ['union-find', 'dsu'],
    '<p>n people start as strangers. Two kinds of events arrive one by one: <code>1 a b</code> means a and b become friends, and <code>2 a b</code> asks whether a and b are in the same friend group right now. Friends of friends are in the same group.</p>',
    OPS_SPEC + '<p>Each operation is <code>1 a b</code> or <code>2 a b</code> (1 ≤ a, b ≤ n). There is at least one question. 1 ≤ n, q ≤ 2·10<sup>5</sup>.</p>',
    '<p>For each question, YES or NO on its own line.</p>', sol_friends,
    [ops_text('5 6', [(1, 1, 2), (2, 1, 3), (1, 2, 3), (2, 1, 3), (2, 4, 5), (2, 3, 3)])],
    [ops_text('1 1', [(2, 1, 1)]), ops_text('3 3', [(1, 1, 2), (1, 2, 1), (2, 2, 3)])],
    lambda: (lambda n: gen_friends(n, random.randint(1, 3 * n)))(random.randint(2, 300)),
    large=lambda: gen_friends(30000, 40000))


def sol_count_groups(s):
    n, edges = read_graph(s)[:2]
    d = DSU(n)
    out = []
    for u, v in edges:
        d.union(u, v)
        out.append(d.groups)
    return fmt(out)


add('mst-c-count-groups', 'Groups after each road', T, 'disjoint-sets', 1100, ['union-find', 'dsu', 'components'],
    '<p>n villages have no roads. Roads are built one at a time. After each road, how many groups of villages are there, where a group is a set of villages joined by roads?</p>',
    '<p>The first line has n and m. Each of the next m lines has <code>u v</code>: the next road (u and v may already be joined, and u may equal v). 1 ≤ n, m ≤ 2·10<sup>5</sup>.</p>',
    '<p>m integers: the number of groups after each road.</p>', sol_count_groups,
    [graph_text(5, [(1, 2), (3, 4), (2, 1), (2, 3), (5, 5)])],
    [graph_text(1, [(1, 1)]), graph_text(4, [(1, 2), (3, 4), (1, 3), (2, 4)])],
    lambda: (lambda n: graph_text(n, [(random.randint(1, n), random.randint(1, n)) for _ in range(random.randint(1, 2 * n))]))(random.randint(1, 300)),
    large=lambda: graph_text(30000, [(random.randint(1, 30000), random.randint(1, 30000)) for _ in range(40000)]))


def sol_largest(s):
    n, edges = read_graph(s)[:2]
    d = DSU(n)
    best = 1
    out = []
    for u, v in edges:
        if d.union(u, v):
            best = max(best, d.sz[d.find(u)])
        out.append(best)
    return fmt(out)


add('mst-c-largest', 'The biggest group so far', T, 'disjoint-sets', 1200, ['union-find', 'dsu', 'components'],
    '<p>n users join a network with no links. Links are added one at a time. After each link, print the size of the largest group of users joined by links.</p>',
    '<p>The first line has n and m. Each of the next m lines has <code>u v</code>: the next link. 1 ≤ n, m ≤ 2·10<sup>5</sup>.</p>',
    '<p>m integers: the size of the largest group after each link.</p>', sol_largest,
    [graph_text(6, [(1, 2), (3, 4), (4, 5), (1, 2), (2, 5)])],
    [graph_text(1, [(1, 1)]), graph_text(3, [(2, 2), (1, 3)])],
    lambda: (lambda n: graph_text(n, [(random.randint(1, n), random.randint(1, n)) for _ in range(random.randint(1, 2 * n))]))(random.randint(1, 300)),
    large=lambda: graph_text(30000, [(random.randint(1, 30000), random.randint(1, 30000)) for _ in range(40000)]))


def sol_redundant(s):
    n, edges = read_graph(s)[:2]
    d = DSU(n)
    for i, (u, v) in enumerate(edges):
        if not d.union(u, v):
            return str(i + 1)
    return '0'


def gen_redundant(n, extra):
    e = rand_graph(n, n - 1, connected=True)
    random.shuffle(e)
    for _ in range(extra):
        e.insert(random.randint(0, len(e)), tuple(random.sample(range(1, n + 1), 2)))
    return graph_text(n, e)


add('mst-c-redundant', 'The cable that closes a loop', T, 'disjoint-sets', 1100, ['union-find', 'dsu', 'cycles'],
    '<p>Cables are laid between n computers one at a time, in the order given. Which cable is the first one whose two computers were already connected (so it closes a loop)? Print its number (cables are numbered from 1), or 0 if no cable closes a loop.</p>',
    '<p>The first line has n and m. Each of the next m lines has <code>u v</code> (u ≠ v). 2 ≤ n ≤ 2·10<sup>5</sup>, 1 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>One integer.</p>', sol_redundant,
    [graph_text(4, [(1, 2), (3, 4), (2, 3), (1, 4), (1, 3)])],
    [graph_text(2, [(1, 2)]), graph_text(2, [(1, 2), (2, 1)]), graph_text(3, [(1, 2), (2, 3)])],
    lambda: (lambda n: gen_redundant(n, random.randint(0, 3)))(random.randint(2, 300)),
    large=lambda: gen_redundant(40000, 1), viz='dsu-redundant')

# ───────────────────────── Union by size, path compression ─────────────────────────


def sol_group_size(s):
    t = s.split()
    n, q = int(t[0]), int(t[1])
    d = DSU(n)
    out = []
    i = 2
    for _ in range(q):
        if t[i] == '1':
            d.union(int(t[i + 1]), int(t[i + 2]))
            i += 3
        else:
            out.append(d.sz[d.find(int(t[i + 1]))])
            i += 2
    return '\n'.join(map(str, out))


def gen_group_size(n, q, chain=False):
    ops = []
    if chain:  # unions that build one long chain if the smaller tree is not hung under the bigger one
        for k in range(2, n + 1):
            ops.append((1, k, k - 1))
    while len(ops) < q:
        if random.random() < 0.5:
            ops.append((1, random.randint(1, n), random.randint(1, n)))
        else:
            ops.append((2, random.randint(1, n)))
    if all(o[0] == 1 for o in ops):
        ops.append((2, 1))
    return ops_text(f'{n} {len(ops)}', ops)


add('mst-c-group-size', 'How big is my group?', T, 'fast-dsu', 1200, ['union-find', 'dsu', 'union by size'],
    '<p>n people start alone. <code>1 a b</code> merges the groups of a and b. <code>2 a</code> asks for the number of people in a\'s group. Answer every question. The tests include long chains of merges, so a union-find without union by size or path compression is too slow.</p>',
    OPS_SPEC + '<p>Each operation is <code>1 a b</code> or <code>2 a</code>. There is at least one question. 1 ≤ n ≤ 10<sup>5</sup>, 1 ≤ q ≤ 2·10<sup>5</sup>.</p>',
    '<p>For each question, the size on its own line.</p>', sol_group_size,
    [ops_text('5 7', [(2, 1), (1, 1, 2), (1, 3, 2), (2, 3), (1, 4, 5), (2, 5), (2, 1)])],
    [ops_text('1 2', [(1, 1, 1), (2, 1)]), gen_group_size(6, 8, chain=True)],
    lambda: (lambda n: gen_group_size(n, random.randint(1, 3 * n), chain=random.random() < 0.3))(random.randint(1, 300)),
    large=lambda: gen_group_size(30000, 60000, chain=True), viz='dsu-by-size')


def sol_money(s):
    t = s.split()
    n, q = int(t[0]), int(t[1])
    d = DSU(n)
    tot = [0] + [int(x) for x in t[2:2 + n]]
    out = []
    i = 2 + n
    for _ in range(q):
        k = t[i]
        if k == '1':
            a, b = d.find(int(t[i + 1])), d.find(int(t[i + 2]))
            if a != b:
                sa = tot[a] + tot[b]
                d.union(a, b)
                tot[d.find(a)] = sa
            i += 3
        elif k == '2':
            out.append(tot[d.find(int(t[i + 1]))])
            i += 2
        else:
            tot[d.find(int(t[i + 1]))] += int(t[i + 2])
            i += 3
    return '\n'.join(map(str, out))


def gen_money(n, q):
    ops = []
    for _ in range(q):
        r = random.random()
        if r < 0.4:
            ops.append((1, random.randint(1, n), random.randint(1, n)))
        elif r < 0.75:
            ops.append((2, random.randint(1, n)))
        else:
            ops.append((3, random.randint(1, n), random.randint(0, 10 ** 9)))
    ops.append((2, random.randint(1, n)))
    return ops_text(f'{n} {len(ops)}\n' + fmt([random.randint(0, 10 ** 9) for _ in range(n)]), ops)


add('mst-c-group-money', 'Shared wallets', T, 'fast-dsu', 1300, ['union-find', 'dsu'],
    '<p>Each of n people has some money. <code>1 a b</code>: the groups of a and b merge and share one wallet. <code>2 a</code>: how much money does a\'s group have? <code>3 a x</code>: a earns x more, which goes into the group\'s wallet.</p>',
    '<p>The first line has n and q, the second line n integers: everyone\'s starting money (0 … 10<sup>9</sup>). Then q operations. 0 ≤ x ≤ 10<sup>9</sup>; 1 ≤ n, q ≤ 2·10<sup>5</sup>. There is at least one question.</p>',
    '<p>For each question, the amount on its own line (it may not fit in 32 bits).</p>', sol_money,
    [ops_text('4 6\n5 1 3 10', [(2, 1), (1, 1, 2), (2, 2), (3, 2, 4), (1, 2, 3), (2, 1)])],
    [ops_text('1 3\n7', [(1, 1, 1), (3, 1, 0), (2, 1)]), gen_money(3, 10)],
    lambda: (lambda n: gen_money(n, random.randint(1, 3 * n)))(random.randint(1, 300)),
    large=lambda: gen_money(15000, 30000))


def sol_equations(s):
    t = s.split()
    n, m = int(t[0]), int(t[1])
    d = DSU(n)
    ne = []
    for i in range(m):
        a, op, b = int(t[2 + 3 * i]), t[3 + 3 * i], int(t[4 + 3 * i])
        if op == '==':
            d.union(a, b)
        else:
            ne.append((a, b))
    return 'NO' if any(d.find(a) == d.find(b) for a, b in ne) else 'YES'


def gen_equations(n, m, ok):
    groups = [random.randint(1, max(1, n // 3)) for _ in range(n + 1)]
    rows = []
    for _ in range(m):
        a, b = random.randint(1, n), random.randint(1, n)
        if groups[a] == groups[b]:
            rows.append((a, '==', b))
        else:
            rows.append((a, '!=', b))
    if not ok and rows:
        a = random.randint(1, n)
        same = [b for b in range(1, n + 1) if groups[b] == groups[a]]
        rows.insert(random.randint(0, len(rows)), (a, '!=', random.choice(same)))
    random.shuffle(rows)
    return f'{n} {len(rows)}\n' + ''.join(f'{a} {op} {b}\n' for a, op, b in rows)


add('mst-c-equations', 'Equal or not equal?', T, 'fast-dsu', 1300, ['union-find', 'dsu'],
    '<p>There are n variables x<sub>1</sub> … x<sub>n</sub> and m statements, each <code>a == b</code> (x<sub>a</sub> equals x<sub>b</sub>) or <code>a != b</code>. Can all statements be true at once?</p>',
    '<p>The first line has n and m. Each of the next m lines has <code>a op b</code>, where op is <code>==</code> or <code>!=</code>. 1 ≤ n ≤ 10<sup>5</sup>, 1 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>YES or NO.</p>', sol_equations,
    ['3 3\n1 == 2\n2 == 3\n1 != 3\n', '3 2\n1 == 2\n2 != 3\n'],
    ['1 1\n1 != 1\n', '1 1\n1 == 1\n', '4 3\n1 != 2\n3 == 4\n2 != 3\n'],
    lambda: (lambda n: gen_equations(n, random.randint(1, 3 * n), random.random() < 0.5))(random.randint(1, 200)),
    large=lambda: gen_equations(30000, 50000, False))


def sol_shared_ids(s):
    t = s.split()
    n = int(t[0])
    d = DSU(n)
    owner = {}
    i = 1
    for p in range(1, n + 1):
        k = int(t[i])
        for x in t[i + 1:i + 1 + k]:
            if x in owner:
                d.union(owner[x], p)
            else:
                owner[x] = p
        i += 1 + k
    sizes = sorted((d.sz[r] for r in range(1, n + 1) if d.find(r) == r), reverse=True)
    return f'{len(sizes)}\n' + fmt(sizes)


def gen_shared_ids(n, pool):
    rows = []
    for _ in range(n):
        k = random.randint(1, 4)
        rows.append([random.randint(1, pool) for _ in range(k)])
    return f'{n}\n' + ''.join(f'{len(r)} {fmt(r)}\n' for r in rows)


add('mst-c-shared-ids', 'Same person, many accounts', T, 'fast-dsu', 1400, ['union-find', 'dsu', 'hashing'],
    '<p>A site has n accounts. Each lists some phone numbers. Two accounts that share a phone number belong to the same person, and so does any chain of such links. How many different people are there, and how many accounts does each have?</p>',
    '<p>The first line has n. Each of the next n lines starts with k (1 ≤ k ≤ 5), followed by k phone numbers (whole numbers up to 10<sup>9</sup>). 1 ≤ n ≤ 10<sup>5</sup>.</p>',
    '<p>The first line: the number of people. The second line: their account counts, largest first.</p>', sol_shared_ids,
    ['4\n2 111 222\n1 333\n1 222\n2 444 333\n'],
    ['1\n1 5\n', '3\n1 7\n1 7\n1 7\n', '3\n2 1 1\n1 2\n1 3\n'],
    lambda: (lambda n: gen_shared_ids(n, random.randint(1, 3 * n)))(random.randint(1, 300)),
    large=lambda: gen_shared_ids(30000, 60000))
