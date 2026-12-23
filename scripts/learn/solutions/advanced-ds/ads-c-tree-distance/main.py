import sys

def main():
    data = sys.stdin.buffer.read().split()
    n, q = int(data[0]), int(data[1])
    par, dist, depth = [0, 1] + [0] * (n - 1), [0] * (n + 1), [0] * (n + 1)
    idx = 2
    for v in range(2, n + 1):
        par[v], w = int(data[idx]), int(data[idx + 1])
        idx += 2
        depth[v] = depth[par[v]] + 1
        dist[v] = dist[par[v]] + w                     # length from the capital
    LOG = max(1, n.bit_length())
    up = [par]
    for _ in range(1, LOG):
        p = up[-1]
        up.append([p[p[v]] for v in range(n + 1)])

    def lca(u, v):
        if depth[u] < depth[v]:
            u, v = v, u
        k, b = depth[u] - depth[v], 0
        while k:
            if k & 1:
                u = up[b][u]
            k >>= 1
            b += 1
        if u == v:
            return u
        for b in range(LOG - 1, -1, -1):
            if up[b][u] != up[b][v]:
                u, v = up[b][u], up[b][v]
        return up[0][u]

    out = []
    for _ in range(q):
        u, v = int(data[idx]), int(data[idx + 1])
        idx += 2
        out.append(dist[u] + dist[v] - 2 * dist[lca(u, v)])
    sys.stdout.write('\n'.join(map(str, out)) + '\n')

main()
