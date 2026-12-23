import sys

def main():
    data = sys.stdin.buffer.read().split()
    n, q = int(data[0]), int(data[1])
    par = [0, 1] + [int(x) for x in data[2:n + 1]]       # the root points to itself
    depth = [0] * (n + 1)
    for v in range(2, n + 1):
        depth[v] = depth[par[v]] + 1
    LOG = max(1, n.bit_length())
    up = [par]
    for _ in range(1, LOG):
        p = up[-1]
        up.append([p[p[v]] for v in range(n + 1)])
    out = []
    idx = n + 1
    for _ in range(q):
        u, v = int(data[idx]), int(data[idx + 1])
        idx += 2
        if depth[u] < depth[v]:
            u, v = v, u
        k, b = depth[u] - depth[v], 0
        while k:                                       # level the depths
            if k & 1:
                u = up[b][u]
            k >>= 1
            b += 1
        if u != v:
            for b in range(LOG - 1, -1, -1):           # biggest jumps first
                if up[b][u] != up[b][v]:
                    u, v = up[b][u], up[b][v]
            u = up[0][u]
        out.append(u)
    sys.stdout.write('\n'.join(map(str, out)) + '\n')

main()
