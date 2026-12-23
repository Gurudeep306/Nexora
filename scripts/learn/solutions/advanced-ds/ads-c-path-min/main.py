import sys

def main():
    data = sys.stdin.buffer.read().split()
    n, q = int(data[0]), int(data[1])
    INF = 1 << 62
    par, w, depth = [0, 1] + [0] * (n - 1), [INF] * (n + 1), [0] * (n + 1)
    idx = 2
    for v in range(2, n + 1):
        par[v], w[v] = int(data[idx]), int(data[idx + 1])
        idx += 2
        depth[v] = depth[par[v]] + 1
    LOG = max(1, n.bit_length())
    up, mn = [par], [w]                    # mn[b][v]: weakest bridge on the jump up[b][v]
    for b in range(1, LOG):
        p, m = up[-1], mn[-1]
        up.append([p[p[v]] for v in range(n + 1)])
        mn.append([min(m[v], m[p[v]]) for v in range(n + 1)])
    out = []
    for _ in range(q):
        u, v = int(data[idx]), int(data[idx + 1])
        idx += 2
        best = INF
        if depth[u] < depth[v]:
            u, v = v, u
        k, b = depth[u] - depth[v], 0
        while k:
            if k & 1:
                best = min(best, mn[b][u])
                u = up[b][u]
            k >>= 1
            b += 1
        if u != v:
            for b in range(LOG - 1, -1, -1):
                if up[b][u] != up[b][v]:
                    best = min(best, mn[b][u], mn[b][v])
                    u, v = up[b][u], up[b][v]
            best = min(best, mn[0][u], mn[0][v])       # the last two bridges
        out.append(best)
    sys.stdout.write('\n'.join(map(str, out)) + '\n')

main()
