import sys

def main():
    data = sys.stdin.buffer.read().split()
    n, q = int(data[0]), int(data[1])
    par = [0, 1] + [int(x) for x in data[2:n + 1]]       # the root points to itself
    depth = [0] * (n + 1)
    for v in range(2, n + 1):
        depth[v] = depth[par[v]] + 1
    up = [par]
    for _ in range(1, max(1, n.bit_length())):
        p = up[-1]
        up.append([p[p[v]] for v in range(n + 1)])
    out = []
    idx = n + 1
    for _ in range(q):
        v, k = int(data[idx]), int(data[idx + 1])
        idx += 2
        if k > depth[v]:
            out.append(-1)
            continue
        b = 0
        while k:
            if k & 1:
                v = up[b][v]
            k >>= 1
            b += 1
        out.append(v)
    sys.stdout.write('\n'.join(map(str, out)) + '\n')

main()
