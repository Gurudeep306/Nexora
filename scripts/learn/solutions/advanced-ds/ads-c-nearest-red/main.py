import sys

def main():
    data = sys.stdin.buffer.read().split()
    n, k = int(data[0]), int(data[1])
    adj = [[] for _ in range(n + 1)]
    idx = 2
    for _ in range(n - 1):
        a, b = int(data[idx]), int(data[idx + 1])
        idx += 2
        adj[a].append(b)
        adj[b].append(a)
    removed = [False] * (n + 1)
    sz, bpar = [0] * (n + 1), [0] * (n + 1)

    def centroid_of(start):                       # iterative: BFS, sizes, then walk
        order = [start]
        bpar[start] = 0
        for v in order:
            for u in adj[v]:
                if u != bpar[v] and not removed[u]:
                    bpar[u] = v
                    order.append(u)
        for v in reversed(order):
            s = 1
            for u in adj[v]:
                if u != bpar[v] and not removed[u]:
                    s += sz[u]
            sz[v] = s
        total, c = len(order), start
        while True:                               # towards a part bigger than half
            nxt = 0
            for u in adj[c]:
                if u != bpar[c] and not removed[u] and sz[u] > total // 2:
                    nxt = u
            if not nxt:
                return c
            c = nxt

    def branch_depths(c, u):                      # distances from c in the branch through u
        out, st = [], [(u, c, 1)]
        for v, p, d in st:
            out.append(d)
            for w in adj[v]:
                if w != p and not removed[w]:
                    st.append((w, v, d + 1))
        return out

    m = k                                         # the first line is n and m here
    anc = [[] for _ in range(n + 1)]              # (centroid ancestor, distance)
    pieces = [1]
    while pieces:
        c = centroid_of(pieces.pop())
        st = [(c, 0, 0)]                          # BFS from c over its piece
        for v, p, d in st:
            anc[v].append((c, d))
            for w in adj[v]:
                if w != p and not removed[w]:
                    st.append((w, v, d + 1))
        removed[c] = True
        pieces.extend(u for u in adj[c] if not removed[u])
    INF = 1 << 30
    best = [INF] * (n + 1)                        # best[c]: nearest red node to centroid c

    def paint(v):
        for c, d in anc[v]:
            if d < best[c]:
                best[c] = d

    paint(1)
    out = []
    for _ in range(m):
        t, v = int(data[idx]), int(data[idx + 1])
        idx += 2
        if t == 1:
            paint(v)
        else:
            out.append(min(best[c] + d for c, d in anc[v]))
    sys.stdout.write('\n'.join(map(str, out)) + ('\n' if out else ''))

main()
