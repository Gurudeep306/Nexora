# Shared helpers: the shortest-path chapter's helpers (which load the graph
# chapter's), plus a reference union-find and Kruskal.
with open(os.path.join(os.path.dirname(_PARTS), 'shortest_paths_parts', 'p0.py'), encoding='utf-8') as _f:
    exec(compile(_f.read(), 'shortest_paths_parts/p0.py', 'exec'), globals())

T = 'mst-dsu'


class DSU:
    def __init__(self, n):
        self.p = list(range(n + 1))
        self.sz = [1] * (n + 1)
        self.groups = n

    def find(self, x):
        r = x
        while self.p[r] != r:
            r = self.p[r]
        while self.p[x] != r:
            self.p[x], x = r, self.p[x]
        return r

    def union(self, a, b):
        a, b = self.find(a), self.find(b)
        if a == b:
            return False
        if self.sz[a] < self.sz[b]:
            a, b = b, a
        self.p[b] = a
        self.sz[a] += self.sz[b]
        self.groups -= 1
        return True


def kruskal(n, edges):
    """edges: (u, v, w). Returns (total, picked indices in Kruskal order) or (None, …) if disconnected."""
    order = sorted(range(len(edges)), key=lambda i: edges[i][2])
    d = DSU(n)
    tot, picked = 0, []
    for i in order:
        u, v, w = edges[i]
        if d.union(u, v):
            tot += w
            picked.append(i)
    return (tot if d.groups == 1 else None), picked


def path_max(n, tree_adj):
    """For a tree (adjacency of (v, w)), mx[s][v] = the largest edge on the path s–v. O(n²)."""
    mx = []
    for s in range(n + 1):
        row = [0] * (n + 1)
        if s:
            seen = [False] * (n + 1)
            seen[s] = True
            st = [s]
            while st:
                u = st.pop()
                for v, w in tree_adj[u]:
                    if not seen[v]:
                        seen[v] = True
                        row[v] = max(row[u], w)
                        st.append(v)
        mx.append(row)
    return mx


def ops_text(head, ops):
    return head + '\n' + ''.join(' '.join(map(str, o)) + '\n' for o in ops)
