# Shared helpers: the graph chapter's helpers (graph_basics_parts/p0.py), plus
# weighted graphs and reference shortest-path routines.
import heapq
from collections import deque

with open(os.path.join(os.path.dirname(_PARTS), 'graph_basics_parts', 'p0.py'), encoding='utf-8') as _f:
    exec(compile(_f.read(), 'graph_basics_parts/p0.py', 'exec'), globals())

T = 'shortest-paths'
INF = float('inf')

WSPEC = ('<p>The first line has <code>n</code> and <code>m</code>: the number of nodes and edges. '
         'Each of the next m lines has <code>u v w</code>: an edge between u and v of length w (1 ≤ u, v ≤ n, u ≠ v). '
         'There may be several edges between the same two nodes.</p>')
WDSPEC = ('<p>The first line has <code>n</code> and <code>m</code>: the number of nodes and arrows. '
          'Each of the next m lines has <code>u v w</code>: an arrow from u to v of length w (1 ≤ u, v ≤ n, u ≠ v). '
          'There may be several arrows between the same two nodes.</p>')


def wtext(n, edges, extra=''):
    s = f"{n} {len(edges)}\n" + ''.join(f"{u} {v} {w}\n" for u, v, w in edges)
    if extra:
        s += extra if extra.endswith('\n') else extra + '\n'
    return s


def read_w(s):
    t = s.split()
    n, m = int(t[0]), int(t[1])
    e = [(int(t[2 + 3 * i]), int(t[3 + 3 * i]), int(t[4 + 3 * i])) for i in range(m)]
    return n, e, t[2 + 3 * m:]


def rand_w(n, m, lo, hi, connected=True, directed=False, multi=True):
    """m weighted edges on 1..n; connected adds a random spanning tree first (pointing away from node 1 when directed)."""
    e = []
    if connected and n > 1:
        perm = list(range(2, n + 1))
        random.shuffle(perm)
        perm = [1] + perm
        for i in range(1, n):
            e.append((perm[random.randint(0, i - 1)], perm[i], random.randint(lo, hi)))
    if not multi:
        m = min(m, n * (n - 1) // (1 if directed else 2))
    seen = {(u, v) for u, v, _ in e}
    while len(e) < m and n > 1:
        u, v = random.sample(range(1, n + 1), 2)
        if not multi and ((u, v) in seen or (not directed and (v, u) in seen)):
            continue
        seen.add((u, v))
        e.append((u, v, random.randint(lo, hi)))
    random.shuffle(e)
    return e


def wadj(n, edges, directed=False):
    adj = [[] for _ in range(n + 1)]
    for u, v, w in edges:
        adj[u].append((v, w))
        if not directed:
            adj[v].append((u, w))
    return adj


def dijkstra(n, adj, srcs):
    """srcs: a node or a list of nodes. Returns distances (INF when unreachable)."""
    d = [INF] * (n + 1)
    pq = []
    for s in ([srcs] if isinstance(srcs, int) else srcs):
        d[s] = 0
        pq.append((0, s))
    heapq.heapify(pq)
    while pq:
        du, u = heapq.heappop(pq)
        if du > d[u]:
            continue
        for v, w in adj[u]:
            nd = du + w
            if nd < d[v]:
                d[v] = nd
                heapq.heappush(pq, (nd, v))
    return d


def dist_fmt(d, n):
    return fmt(['-1' if d[i] == INF else d[i] for i in range(1, n + 1)])

DIGRAPH_SPEC = ('<p>The first line has two integers <code>n</code> and <code>m</code>: the number of nodes and arrows. '
                'Each of the next m lines has two integers <code>u v</code>, an arrow from u to v (1 ≤ u, v ≤ n, u ≠ v). '
                'No arrow is listed twice.</p>')
