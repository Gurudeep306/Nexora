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

    b1, b2 = [0] * (n + 2), [0] * (n + 2)            # two Fenwick trees: range add, range sum

    def upd(b, i, d):
        i += 1
        while i <= n + 1:
            b[i] += d
            i += i & -i

    def qry(b, i):
        s, i = 0, i + 1
        while i > 0:
            s += b[i]
            i -= i & -i
        return s

    def range_add(l, r, x):
        upd(b1, l, x); upd(b1, r + 1, -x)
        upd(b2, l, x * l); upd(b2, r + 1, -x * (r + 1))

    def prefix(i):                                   # sum of positions 0..i
        return qry(b1, i) * (i + 1) - qry(b2, i)

    for v in range(1, n + 1):
        range_add(pos[v], pos[v], val[v])
    out = []
    for _ in range(q):
        t, a, b = int(data[idx]), int(data[idx + 1]), int(data[idx + 2])
        idx += 3
        if t == 1:
            range_add(pos[a], pos[a] + sz[a] - 1, b)   # the subtree is one range
        else:
            out.append(sum(prefix(r) - (prefix(l - 1) if l else 0) for l, r in path_ranges(a, b)))
    sys.stdout.write('\n'.join(map(str, out)) + '\n')

main()
