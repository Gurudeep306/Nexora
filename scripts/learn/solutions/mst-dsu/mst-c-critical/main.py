import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
E = [(int(data[2 + 3 * i]), int(data[3 + 3 * i]), int(data[4 + 3 * i])) for i in range(m)]
order = sorted(range(m), key=lambda i: E[i][2])


def kruskal(skip=-1, force=-1):
    parent = list(range(n + 1))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    total, taken = 0, 0
    if force >= 0:
        u, v, w = E[force]
        parent[find(u)] = find(v)
        total, taken = w, 1
    for i in order:
        if i == skip or i == force:
            continue
        u, v, w = E[i]
        a, b = find(u), find(v)
        if a != b:
            parent[a] = b
            total += w
            taken += 1
    return total if taken == n - 1 else None


best = kruskal()
out = []
for i, (u, v, w) in enumerate(E):
    if u == v:
        out.append('N')
        continue
    without = kruskal(skip=i)
    if without is None or without > best:
        out.append('C')
    elif kruskal(force=i) == best:
        out.append('P')
    else:
        out.append('N')
print(''.join(out))
