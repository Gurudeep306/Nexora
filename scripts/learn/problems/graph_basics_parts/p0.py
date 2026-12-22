# Shared helpers for the graph chapters' judged problems (exec'd into the
# topic module before the problem parts).
from collections import deque

T = 'graph-basics'

GRAPH_SPEC = ('<p>The first line has two integers <code>n</code> and <code>m</code>: the number of nodes and edges. '
              'Each of the next m lines has two integers <code>u v</code> (1 ≤ u, v ≤ n, u ≠ v). Nodes are numbered 1 to n. '
              'No edge is listed twice.</p>')


def graph_text(n, edges, extra=''):
    s = f"{n} {len(edges)}\n" + ''.join(f"{u} {v}\n" for u, v in edges)
    if extra:
        s += extra if extra.endswith('\n') else extra + '\n'
    return s


def read_graph(s):
    """Returns (n, edges, rest_tokens) for the standard 'n m' + m lines format."""
    t = s.split()
    n, m = int(t[0]), int(t[1])
    edges = [(int(t[2 + 2 * i]), int(t[3 + 2 * i])) for i in range(m)]
    return n, edges, t[2 + 2 * m:]


def adj_of(n, edges, directed=False):
    adj = [[] for _ in range(n + 1)]
    for u, v in edges:
        adj[u].append(v)
        if not directed:
            adj[v].append(u)
    return adj


def rand_graph(n, m, connected=False, directed=False, dag=False):
    """A simple graph on 1..n with m edges (no self-loops, no repeats; undirected pairs unique either way)."""
    seen = set()
    edges = []

    def put(u, v):
        if u == v:
            return False
        if dag and u > v:
            u, v = v, u
        key = (u, v) if (directed or dag) else (min(u, v), max(u, v))
        if key in seen:
            return False
        seen.add(key)
        edges.append((u, v))
        return True
    if connected:
        perm = list(range(1, n + 1))
        random.shuffle(perm)
        for i in range(1, n):
            put(perm[random.randint(0, i - 1)], perm[i])
    limit = n * (n - 1) // (1 if (directed and not dag) else 2)
    m = min(m, limit)
    tries = 0
    while len(edges) < m and tries < 50 * m + 100:
        tries += 1
        put(random.randint(1, n), random.randint(1, n))
    random.shuffle(edges)
    if not directed and not dag:
        edges = [(u, v) if random.random() < 0.5 else (v, u) for u, v in edges]
    return edges


def bfs_dist(n, adj, sources):
    dist = [-1] * (n + 1)
    q = deque()
    for s in sources:
        if dist[s] == -1:
            dist[s] = 0
            q.append(s)
    while q:
        u = q.popleft()
        for v in adj[u]:
            if dist[v] == -1:
                dist[v] = dist[u] + 1
                q.append(v)
    return dist


def comp_labels(n, adj):
    comp = [0] * (n + 1)
    c = 0
    for s in range(1, n + 1):
        if comp[s]:
            continue
        c += 1
        comp[s] = c
        q = [s]
        for u in q:
            for v in adj[u]:
                if not comp[v]:
                    comp[v] = c
                    q.append(v)
    return comp, c


def grid_text(rows, head=None):
    R, C = len(rows), len(rows[0])
    return (head if head is not None else f"{R} {C}") + "\n" + '\n'.join(rows) + "\n"


def read_grid(s):
    lines = s.split('\n')
    R, C = map(int, lines[0].split()[:2])
    return R, C, [list(lines[1 + i][:C]) for i in range(R)], lines[0].split()[2:], lines[1 + R:]


def rand_rows(R, C, pick):
    return [''.join(pick() for _ in range(C)) for _ in range(R)]


DIR4 = ((-1, 0), (0, 1), (1, 0), (0, -1))

GRID_SPEC = ('<p>The first line has two integers <code>R</code> and <code>C</code>, the number of rows and columns. '
             'Each of the next R lines is a string of C characters.</p>')
