import sys

data = sys.stdin.buffer.read().split()
n, q = int(data[0]), int(data[1])
p = list(range(n + 1))
off = [0] * (n + 1)  # weight[v] − weight[parent] (− weight[root] after find)


def find(a):
    r, acc = a, 0
    while p[r] != r:
        acc += off[r]
        r = p[r]
    while p[a] != a:
        nxt, old = p[a], off[a]
        off[a], p[a] = acc, r
        acc -= old
        a = nxt
    return r


out = []
i = 2
for _ in range(q):
    if data[i] == b'!':
        a, b, w = int(data[i + 1]), int(data[i + 2]), int(data[i + 3])
        i += 4
        ra, rb = find(a), find(b)
        if ra != rb:  # weight[b] − weight[a] = w
            p[rb] = ra
            off[rb] = off[a] + w - off[b]
    else:
        a, b = int(data[i + 1]), int(data[i + 2])
        i += 3
        out.append(str(off[b] - off[a]) if find(a) == find(b) else 'UNKNOWN')
print('\n'.join(out))
