import sys

def main():
    data = sys.stdin.buffer.read().split()
    n, q = int(data[0]), int(data[1])
    val = [0] + [int(x) for x in data[2:2 + n]]
    adj = [[] for _ in range(n + 1)]
    idx = 2 + n
    for _ in range(n - 1):
        a, b = int(data[idx]), int(data[idx + 1])
        idx += 2
        adj[a].append(b)
        adj[b].append(a)
    # heavy-light decomposition from root 1, without recursion
    par, depth, order = [0] * (n + 1), [0] * (n + 1), [1]
    par[1] = 1
    for v in order:                                  # BFS: parents before children
        for u in adj[v]:
            if u != par[v]:
                par[u], depth[u] = v, depth[v] + 1
                order.append(u)
    sz = [1] * (n + 1)
    for v in reversed(order[1:]):
        sz[par[v]] += sz[v]
    heavy = [0] * (n + 1)
    for v in order:                                  # heavy child = biggest subtree
        best = 0
        for u in adj[v]:
            if u != par[v] and sz[u] > best:
                best, heavy[v] = sz[u], u
    head, pos, cur, stack = [0] * (n + 1), [0] * (n + 1), 0, [1]
    while stack:                                     # each popped node starts a chain
        h = stack.pop()
        v = h
        while v:
            head[v], pos[v] = h, cur
            cur += 1
            for u in adj[v]:
                if u != par[v] and u != heavy[v]:
                    stack.append(u)
            v = heavy[v]

    def path_ranges(u, v):                           # O(log n) position ranges of the path u-v
        while head[u] != head[v]:
            if depth[head[u]] < depth[head[v]]:
                u, v = v, u
            yield pos[head[u]], pos[u]
            u = par[head[u]]
        if depth[u] > depth[v]:
            u, v = v, u
        yield pos[u], pos[v]

    size = 1
    while size < n:
        size *= 2
    seg = [-1] * (2 * size)                          # iterative max segment tree over positions
    for v in range(1, n + 1):
        seg[size + pos[v]] = val[v]
    for i in range(size - 1, 0, -1):
        seg[i] = max(seg[2 * i], seg[2 * i + 1])

    def range_max(l, r):
        best, l, r = -1, l + size, r + size + 1
        while l < r:
            if l & 1:
                best = max(best, seg[l]); l += 1
            if r & 1:
                r -= 1; best = max(best, seg[r])
            l >>= 1; r >>= 1
        return best

    out = []
    for _ in range(q):
        t, a, b = int(data[idx]), int(data[idx + 1]), int(data[idx + 2])
        idx += 3
        if t == 1:
            i = size + pos[a]
            seg[i] = b
            i >>= 1
            while i:
                seg[i] = max(seg[2 * i], seg[2 * i + 1])
                i >>= 1
        else:
            out.append(max(range_max(l, r) for l, r in path_ranges(a, b)))
    sys.stdout.write('\n'.join(map(str, out)) + '\n')

main()
