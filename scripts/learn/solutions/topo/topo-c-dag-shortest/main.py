import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
ind = [0] * (n + 1)
for i in range(m):
    u, v, w = int(data[2 + 3 * i]), int(data[3 + 3 * i]), int(data[4 + 3 * i])
    adj[u].append((v, w))
    ind[v] += 1
s = int(data[2 + 3 * m])
dist = [None] * (n + 1)  # None: not reached
dist[s] = 0
queue = [x for x in range(1, n + 1) if ind[x] == 0]
for u in queue:
    du = dist[u]
    for v, w in adj[u]:
        if du is not None and (dist[v] is None or du + w < dist[v]):
            dist[v] = du + w  # relax each arrow once, in topological order
        ind[v] -= 1
        if ind[v] == 0:
            queue.append(v)
print(' '.join('INF' if x is None else str(x) for x in dist[1:]))
