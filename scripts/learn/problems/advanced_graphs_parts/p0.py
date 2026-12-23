# Shared helpers: the graph chapter's helpers (graph_basics_parts/p0.py), plus
# reference SCC, low-link, matching and max-flow routines.
from collections import deque

with open(os.path.join(os.path.dirname(_PARTS), 'graph_basics_parts', 'p0.py'), encoding='utf-8') as _f:
    exec(compile(_f.read(), 'graph_basics_parts/p0.py', 'exec'), globals())

T = 'advanced-graphs'

ARROW_SPEC = ('<p>The first line has <code>n</code> and <code>m</code>: the number of nodes and arrows. '
              'Each of the next m lines has <code>u v</code>: an arrow from u to v (1 ≤ u, v ≤ n). '
              'An arrow may repeat, and u may equal v.</p>')
ROAD_SPEC = ('<p>The first line has <code>n</code> and <code>m</code>: the number of towns and roads. '
             'Each of the next m lines has <code>u v</code>: a two-way road (1 ≤ u, v ≤ n, u ≠ v). '
             'No road is listed twice.</p>')


def scc_ref(n, adj):
    """Iterative Tarjan on 1..n. Returns (k, comp) with comp numbered 0.. in the order groups close."""
    disc = [0] * (n + 1)
    low = [0] * (n + 1)
    it = [0] * (n + 1)
    on = [False] * (n + 1)
    comp = [-1] * (n + 1)
    st, timer, k = [], 0, 0
    for s in range(1, n + 1):
        if disc[s]:
            continue
        timer += 1
        disc[s] = low[s] = timer
        st.append(s)
        on[s] = True
        cs = [s]
        while cs:
            u = cs[-1]
            if it[u] < len(adj[u]):
                v = adj[u][it[u]]
                it[u] += 1
                if not disc[v]:
                    timer += 1
                    disc[v] = low[v] = timer
                    st.append(v)
                    on[v] = True
                    cs.append(v)
                elif on[v]:
                    low[u] = min(low[u], disc[v])
            else:
                cs.pop()
                if cs:
                    low[cs[-1]] = min(low[cs[-1]], low[u])
                if low[u] == disc[u]:
                    while True:
                        x = st.pop()
                        on[x] = False
                        comp[x] = k
                        if x == u:
                            break
                    k += 1
    return k, comp


def lowlink_ref(n, edges):
    """Undirected low-links on 1..n. Returns (bridge[i] per edge, cut[v], sub[v] subtree sizes, root[v])."""
    adj = [[] for _ in range(n + 1)]
    for i, (u, v) in enumerate(edges):
        adj[u].append((v, i))
        adj[v].append((u, i))
    tin = [0] * (n + 1)
    low = [0] * (n + 1)
    it = [0] * (n + 1)
    pe = [-1] * (n + 1)
    sub = [1] * (n + 1)
    kids = [0] * (n + 1)
    root = [0] * (n + 1)
    bridge = [False] * len(edges)
    cut = [False] * (n + 1)
    timer = 0
    for s in range(1, n + 1):
        if tin[s]:
            continue
        timer += 1
        tin[s] = low[s] = timer
        root[s] = s
        cs = [s]
        while cs:
            u = cs[-1]
            if it[u] < len(adj[u]):
                v, i = adj[u][it[u]]
                it[u] += 1
                if i == pe[u]:
                    continue
                if tin[v]:
                    low[u] = min(low[u], tin[v])
                else:
                    timer += 1
                    tin[v] = low[v] = timer
                    pe[v] = i
                    root[v] = s
                    cs.append(v)
            else:
                cs.pop()
                if cs:
                    p = cs[-1]
                    low[p] = min(low[p], low[u])
                    sub[p] += sub[u]
                    kids[p] += 1
                    if low[u] > tin[p]:
                        bridge[pe[u]] = True
                    if low[u] >= tin[p] and pe[p] != -1:
                        cut[p] = True
        if kids[s] >= 2:
            cut[s] = True
    return bridge, cut, sub, root


def kuhn_ref(nl, adj):
    """Maximum matching size; adj[u] lists right nodes (0-based both sides)."""
    owner = {}

    def go(u, seen):
        for v in adj[u]:
            if v in seen:
                continue
            seen.add(v)
            if v not in owner or go(owner[v], seen):
                owner[v] = u
                return True
        return False
    return sum(1 for u in range(nl) if go(u, set()))


class Flow:
    """Dinic on nodes 0..n-1 (reference; iterative DFS)."""

    def __init__(self, n):
        self.n = n
        self.g = [[] for _ in range(n)]
        self.to = []
        self.cap = []

    def add(self, u, v, c, rc=0):
        self.g[u].append(len(self.to))
        self.to.append(v)
        self.cap.append(c)
        self.g[v].append(len(self.to))
        self.to.append(u)
        self.cap.append(rc)

    def maxflow(self, s, t):
        flow = 0
        n, g, to, cap = self.n, self.g, self.to, self.cap
        while True:
            level = [-1] * n
            level[s] = 0
            q = deque([s])
            while q:
                u = q.popleft()
                for i in g[u]:
                    if cap[i] > 0 and level[to[i]] < 0:
                        level[to[i]] = level[u] + 1
                        q.append(to[i])
            if level[t] < 0:
                return flow
            it = [0] * n
            while True:
                # one augmenting path, iteratively
                path = []
                u = s
                while u != t:
                    while it[u] < len(g[u]):
                        i = g[u][it[u]]
                        if cap[i] > 0 and level[to[i]] == level[u] + 1:
                            break
                        it[u] += 1
                    if it[u] == len(g[u]):
                        if u == s:
                            break
                        level[u] = -1
                        i = path.pop()
                        u = to[i ^ 1]
                        it[u] += 1
                        continue
                    i = g[u][it[u]]
                    path.append(i)
                    u = to[i]
                if u != t:
                    break
                d = min(cap[i] for i in path)
                for i in path:
                    cap[i] -= d
                    cap[i ^ 1] += d
                flow += d

    def side(self, s):
        seen = [False] * self.n
        seen[s] = True
        q = deque([s])
        while q:
            u = q.popleft()
            for i in self.g[u]:
                if self.cap[i] > 0 and not seen[self.to[i]]:
                    seen[self.to[i]] = True
                    q.append(self.to[i])
        return seen


def arrows(n, m, loops=False):
    """m random arrows on 1..n (repeats allowed; self-loops only if loops)."""
    out = []
    while len(out) < m:
        u, v = random.randint(1, n), random.randint(1, n)
        if u != v or loops:
            out.append((u, v))
    return out


def clustered_arrows(n, groups, extra):
    """Arrows made of `groups` random loops over a shuffled 1..n, plus `extra` random arrows."""
    perm = list(range(1, n + 1))
    random.shuffle(perm)
    cuts = sorted(random.sample(range(1, n), min(groups - 1, n - 1))) if n > 1 else []
    bounds = [0] + cuts + [n]
    out = []
    for a, b in zip(bounds, bounds[1:]):
        g = perm[a:b]
        if len(g) > 1:
            for i in range(len(g)):
                out.append((g[i], g[(i + 1) % len(g)]))
    out += arrows(n, extra) if n > 1 else []
    random.shuffle(out)
    return out


def bridgy(n, extra_cycles):
    """A connected road map on 1..n: a random tree plus a few short cycles (no repeated roads)."""
    perm = list(range(1, n + 1))
    random.shuffle(perm)
    seen = set()
    out = []

    def put(u, v):
        if u == v or (min(u, v), max(u, v)) in seen:
            return
        seen.add((min(u, v), max(u, v)))
        out.append((u, v))
    for i in range(1, n):
        put(perm[random.randint(max(0, i - 3), i - 1)], perm[i])
    for _ in range(extra_cycles):
        i = random.randint(0, n - 1)
        j = min(n - 1, i + random.randint(2, 4))
        put(perm[i], perm[j])
    random.shuffle(out)
    return out
