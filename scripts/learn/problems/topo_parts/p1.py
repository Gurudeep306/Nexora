# Lessons: dags, kahn.

# ───────────────────────── DAGs and orders ─────────────────────────


def sol_valid_order(s):
    n, edges, rest = read_graph(s)
    pos = [0] * (n + 1)
    for i, x in enumerate(rest[:n]):
        pos[int(x)] = i
    return 'YES' if all(pos[u] < pos[v] for u, v in edges) else 'NO'


def gen_valid_order(n, m, good):
    e = rand_dag(n, m)
    order = kahn(n, e)
    if not good and n >= 2 and e:
        # swap the two ends of one arrow so exactly that arrow points backwards
        pos = {x: i for i, x in enumerate(order)}
        u, v = random.choice(e)
        i, j = pos[u], pos[v]
        order[i], order[j] = order[j], order[i]
    return graph_text(n, e, ' '.join(map(str, order)))


add('topo-c-valid-order', 'Is this order valid?', T, 'dags', 900, ['graphs', 'topological sort', 'dag'],
    '<p>A list of tasks has n tasks and m rules; a rule <code>u v</code> says task u must be done before task v. You are given an order of all n tasks. Does it obey every rule?</p>',
    DIGRAPH_SPEC + '<p>The last line has a permutation of 1 … n: the proposed order, first task first. 1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>YES if every arrow points forward in the order, otherwise NO.</p>', sol_valid_order,
    [graph_text(4, [(1, 2), (1, 3), (3, 4)], '1 3 2 4'), graph_text(4, [(1, 2), (1, 3), (3, 4)], '1 4 3 2')],
    [graph_text(1, [], '1'), graph_text(2, [(2, 1)], '1 2'), graph_text(2, [(2, 1)], '2 1'), graph_text(3, [], '3 1 2')],
    lambda: gen_valid_order(random.randint(2, 300), random.randint(0, 600), random.random() < 0.5),
    large=lambda: gen_valid_order(20000, 25000, random.random() < 0.5))


def sol_first_tasks(s):
    n, edges, _ = read_graph(s)
    ind = [0] * (n + 1)
    for _, v in edges:
        ind[v] += 1
    res = [x for x in range(1, n + 1) if ind[x] == 0]
    return f"{len(res)}\n" + fmt(res) if res else '0'


add('topo-c-first-tasks', 'Where can you start?', T, 'dags', 800, ['graphs', 'topological sort', 'degree'],
    '<p>With the rules "u before v" as arrows, which tasks can be done first, before anything else? They are the tasks no rule points into. Print them all.</p><p>(If the rules have a cycle there may be none.)</p>',
    DIGRAPH_SPEC + '<p>1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>The count k, then (if k &gt; 0) on the next line the k tasks in increasing order.</p>', sol_first_tasks,
    [graph_text(5, [(1, 3), (2, 3), (3, 4)])],
    [graph_text(1, []), graph_text(3, [(1, 2), (2, 3), (3, 1)]), graph_text(3, [])],
    lambda: (lambda n: graph_text(n, maybe_dag(n, random.randint(0, 2 * n), 0.2)))(random.randint(2, 300)),
    large=lambda: graph_text(20000, rand_dag(20000, 25000)))


def sol_sink_walk(s):
    n, edges, rest = read_graph(s)
    nxt = [0] * (n + 1)
    for u, v in edges:
        if nxt[u] == 0 or v < nxt[u]:
            nxt[u] = v
    u = int(rest[0])
    steps = 0
    while nxt[u]:
        u = nxt[u]
        steps += 1
    return f"{u} {steps}"


add('topo-c-sink-walk', 'Every walk ends', T, 'dags', 900, ['graphs', 'dag'],
    '<p>A DAG has no cycle, so a walk along its arrows can never go on forever. Start at node s, and as long as the current node has an outgoing arrow, follow the one to the <b>smallest-numbered</b> node. Print the node where the walk stops and the number of arrows followed.</p>',
    DIGRAPH_SPEC + '<p>The graph has no cycle. The last line has s. 1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>Two integers: the last node and the number of steps.</p>', sol_sink_walk,
    [graph_text(5, [(1, 4), (1, 2), (2, 3), (4, 5)], '1')],
    [graph_text(1, [], '1'), graph_text(3, [(1, 2), (2, 3)], '3'), graph_text(3, [(3, 1), (3, 2), (2, 1)], '3')],
    lambda: (lambda n: graph_text(n, rand_dag(n, random.randint(n // 2, 3 * n)), str(random.randint(1, n))))(random.randint(2, 300)),
    large=lambda: graph_text(20000, [(i, i + 1) for i in range(1, 20000)], '1'))

# ───────────────────────── Kahn's algorithm ─────────────────────────


def sol_can_finish(s):
    n, edges, _ = read_graph(s)
    return 'YES' if len(kahn(n, edges)) == n else 'NO'


add('topo-c-can-finish', 'Can every course be finished?', T, 'kahn', 1000, ['graphs', 'topological sort', 'cycles'],
    '<p>There are n courses. A line <code>u v</code> means course u must be passed before course v. Is it possible to pass every course?</p>',
    DIGRAPH_SPEC + '<p>1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>YES or NO.</p>', sol_can_finish,
    [graph_text(3, [(1, 2), (2, 3)]), graph_text(3, [(1, 2), (2, 3), (3, 1)])],
    [graph_text(1, []), graph_text(2, [(1, 2), (2, 1)]), graph_text(5, [(1, 2), (3, 4), (4, 5), (5, 3)])],
    lambda: (lambda n: graph_text(n, maybe_dag(n, random.randint(0, 2 * n), 0.5)))(random.randint(2, 300)),
    large=lambda: graph_text(20000, maybe_dag(20000, 25000, 0.5)))


def sol_count_done(s):
    n, edges, _ = read_graph(s)
    return str(len(kahn(n, edges)))


add('topo-c-count-done', 'How many can you pass?', T, 'kahn', 1100, ['graphs', 'topological sort', 'cycles'],
    '<p>Same rules as before, but now some courses may be stuck behind a cycle of requirements. A course can be passed once every course it needs has been passed. How many courses can you pass in the end?</p>',
    DIGRAPH_SPEC + '<p>1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>One integer.</p>', sol_count_done,
    [graph_text(6, [(1, 2), (2, 3), (3, 4), (4, 2), (1, 5), (4, 6)])],
    [graph_text(1, []), graph_text(2, [(1, 2), (2, 1)]), graph_text(3, [(1, 2), (2, 3)])],
    lambda: (lambda n: graph_text(n, maybe_dag(n, random.randint(0, 2 * n), 0.7)))(random.randint(2, 300)),
    large=lambda: graph_text(20000, maybe_dag(20000, 25000, 0.8)))


def sol_course_order(s):
    n, edges, _ = read_graph(s)
    order = kahn(n, edges, smallest=True)
    return fmt(order) if len(order) == n else 'IMPOSSIBLE'


add('topo-c-course-order', 'Smallest course order', T, 'kahn', 1300, ['graphs', 'topological sort', 'heap'],
    '<p>Print an order of all n courses that respects every rule "u before v". Many orders may work: print the one that is smallest in dictionary order (compare the sequences from the first course). Print <code>IMPOSSIBLE</code> if no order exists.</p><p>Hint: Kahn\'s algorithm with a min-heap instead of a queue.</p>',
    DIGRAPH_SPEC + '<p>1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>The order, or IMPOSSIBLE.</p>', sol_course_order,
    [graph_text(5, [(3, 1), (4, 2), (1, 2)]), graph_text(2, [(1, 2), (2, 1)])],
    [graph_text(1, []), graph_text(3, []), graph_text(3, [(3, 2), (2, 1)]), graph_text(4, [(4, 1), (3, 1), (2, 4)])],
    lambda: (lambda n: graph_text(n, maybe_dag(n, random.randint(0, 2 * n), 0.15)))(random.randint(2, 300)),
    large=lambda: graph_text(20000, rand_dag(20000, 25000)))


def sol_unique(s):
    n, edges, _ = read_graph(s)
    adj = adj_of(n, edges, directed=True)
    ind = [0] * (n + 1)
    for _, v in edges:
        ind[v] += 1
    q = [x for x in range(1, n + 1) if ind[x] == 0]
    unique = True
    done = 0
    while q:
        if len(q) > 1:
            unique = False
        u = q.pop()
        done += 1
        for v in adj[u]:
            ind[v] -= 1
            if ind[v] == 0:
                q.append(v)
    if done < n:
        return 'IMPOSSIBLE'
    return 'UNIQUE' if unique else 'MANY'


def gen_unique(n, kind):
    order = list(range(1, n + 1))
    random.shuffle(order)
    e = set()
    if kind != 'many':
        for i in range(n - 1):
            e.add((order[i], order[i + 1]))
    for _ in range(random.randint(0, 2 * n)):
        i, j = sorted(random.sample(range(n), 2)) if n >= 2 else (0, 0)
        if i != j:
            e.add((order[i], order[j]))
    if kind == 'many' and n >= 3 and random.random() < 0.5:
        # a chain with one missing link: almost unique
        e = {(order[i], order[i + 1]) for i in range(n - 1)}
        k = random.randrange(n - 1)
        e.discard((order[k], order[k + 1]))
        for _ in range(n // 2):
            i, j = sorted(random.sample(range(n), 2))
            if not (i == k and j == k + 1):
                e.add((order[i], order[j]))
    e = list(e)
    if kind == 'cycle' and n >= 2:
        e = add_cycle(n, e)
    random.shuffle(e)
    return graph_text(n, e)


add('topo-c-unique-order', 'Only one way?', T, 'kahn', 1400, ['graphs', 'topological sort'],
    '<p>Does the set of rules "u before v" allow exactly one order of all n tasks? Print <code>UNIQUE</code> if there is exactly one, <code>MANY</code> if there are several, and <code>IMPOSSIBLE</code> if there is none.</p>',
    DIGRAPH_SPEC + '<p>1 ≤ n ≤ 2·10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>UNIQUE, MANY or IMPOSSIBLE.</p>', sol_unique,
    [graph_text(3, [(1, 2), (2, 3), (1, 3)]), graph_text(3, [(1, 2), (1, 3)])],
    [graph_text(1, []), graph_text(2, []), graph_text(2, [(1, 2), (2, 1)]), graph_text(4, [(2, 1), (1, 4), (4, 3)])],
    lambda: gen_unique(random.randint(2, 200), random.choice(['unique', 'many', 'cycle'])),
    large=lambda: gen_unique(20000, 'unique'))
