import sys


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    L = [0] * (n + 1)
    R = [0] * (n + 1)
    for i in range(1, n + 1):
        L[i] = int(data[2 * i - 1])
        R[i] = int(data[2 * i])
    pos = 2 * n + 1
    LOG = 17  # 2^17 > 10^5
    par = [1] * (n + 1)
    depth = [0] * (n + 1)
    q = [1]
    for x in q:  # the list grows while we walk it: a queue
        for c in (L[x], R[x]):
            if c:
                par[c] = x
                depth[c] = depth[x] + 1
                q.append(c)
    up = [par]
    for j in range(1, LOG):
        prev = up[-1]
        up.append([prev[prev[x]] for x in range(n + 1)])
    qn = int(data[pos])
    pos += 1
    out = []
    for _ in range(qn):
        a, b = int(data[pos]), int(data[pos + 1])
        pos += 2
        if depth[a] < depth[b]:
            a, b = b, a
        diff = depth[a] - depth[b]
        j = 0
        while diff:
            if diff & 1:
                a = up[j][a]
            diff >>= 1
            j += 1
        if a != b:
            for j in range(LOG - 1, -1, -1):
                if up[j][a] != up[j][b]:
                    a = up[j][a]
                    b = up[j][b]
            a = par[a]
        out.append(a)
    print('\n'.join(map(str, out)))


main()
