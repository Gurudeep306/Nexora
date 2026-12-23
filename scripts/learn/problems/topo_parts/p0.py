# Shared helpers: the graph chapter's helpers (graph_basics_parts/p0.py), plus
# DAG generators and Kahn's algorithm for the reference solutions.
import heapq

with open(os.path.join(os.path.dirname(_PARTS), 'graph_basics_parts', 'p0.py'), encoding='utf-8') as _f:
    exec(compile(_f.read(), 'graph_basics_parts/p0.py', 'exec'), globals())

T = 'topo'

DIGRAPH_SPEC = ('<p>The first line has two integers <code>n</code> and <code>m</code>: the number of nodes and arrows. '
                'Each of the next m lines has two integers <code>u v</code>, an arrow from u to v (1 ≤ u, v ≤ n, u ≠ v). '
                'No arrow is listed twice.</p>')


def rand_dag(n, m):
    """A DAG on 1..n with m arrows, its labels shuffled so the order is hidden."""
    e = rand_graph(n, m, dag=True)
    perm = list(range(1, n + 1))
    random.shuffle(perm)
    e = [(perm[u - 1], perm[v - 1]) for u, v in e]
    random.shuffle(e)
    return e


def add_cycle(n, e, k=None):
    """Adds arrows closing a directed cycle through k random nodes (k ≥ 2)."""
    es = set(e)
    k = k or random.randint(2, min(n, 6))
    nodes = random.sample(range(1, n + 1), k)
    for i in range(k):
        a, b = nodes[i], nodes[(i + 1) % k]
        if (a, b) not in es:
            es.add((a, b))
            e.append((a, b))
    random.shuffle(e)
    return e


def maybe_dag(n, m, p_cycle):
    e = rand_dag(n, m)
    return add_cycle(n, e) if n >= 2 and random.random() < p_cycle else e


def kahn(n, edges, smallest=False):
    """Returns the order Kahn's algorithm removes (smallest available first if asked); shorter than n on a cycle."""
    adj = [[] for _ in range(n + 1)]
    ind = [0] * (n + 1)
    for u, v in edges:
        adj[u].append(v)
        ind[v] += 1
    if smallest:
        h = [x for x in range(1, n + 1) if ind[x] == 0]
        heapq.heapify(h)
        out = []
        while h:
            u = heapq.heappop(h)
            out.append(u)
            for v in adj[u]:
                ind[v] -= 1
                if ind[v] == 0:
                    heapq.heappush(h, v)
        return out
    q = [x for x in range(1, n + 1) if ind[x] == 0]
    for u in q:
        for v in adj[u]:
            ind[v] -= 1
            if ind[v] == 0:
                q.append(v)
    return q
