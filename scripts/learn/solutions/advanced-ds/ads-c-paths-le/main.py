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

    def pairs_within(ds):                         # pairs i < j with ds[i] + ds[j] <= k
        ds.sort()
        i, j, t = 0, len(ds) - 1, 0
        while i < j:
            if ds[i] + ds[j] <= k:
                t += j - i
                i += 1
            else:
                j -= 1
        return t

    total, pieces = 0, [1]
    while pieces:
        c = centroid_of(pieces.pop())
        alld = [0]                                # the centroid itself, depth 0
        for u in adj[c]:
            if removed[u]:
                continue
            ds = branch_depths(c, u)
            alld.extend(ds)
            total -= pairs_within(ds)             # both ends in one branch: not through c
        total += pairs_within(alld)
        removed[c] = True
        pieces.extend(u for u in adj[c] if not removed[u])
    print(total)

main()
