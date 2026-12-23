import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
e = [(int(data[2 + 3 * i]), int(data[3 + 3 * i]), int(data[4 + 3 * i])) for i in range(m)]
k = int(data[2 + 3 * m])
INF = float('inf')
d = [INF] * (n + 1)
d[1] = 0
for _ in range(k + 1):  # k + 1 flights at most
    nd = d[:]  # read only last round's prices
    for u, v, w in e:
        if d[u] + w < nd[v]:
            nd[v] = d[u] + w
    d = nd
print(-1 if d[n] == INF else d[n])
