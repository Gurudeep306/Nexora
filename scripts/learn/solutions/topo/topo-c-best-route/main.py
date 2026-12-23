import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
ind = [0] * (n + 1)
for i in range(m):
    u, v, w = int(data[2 + 3 * i]), int(data[3 + 3 * i]), int(data[4 + 3 * i])
    adj[u].append((v, w))
    ind[v] += 1
a, b = int(data[2 + 3 * m]), int(data[3 + 3 * m])
best = [None] * (n + 1)  # None: not reachable from a (yet)
best[a] = 0
queue = [x for x in range(1, n + 1) if ind[x] == 0]
for u in queue:
    bu = best[u]
    for v, w in adj[u]:
        if bu is not None and (best[v] is None or bu + w > best[v]):
            best[v] = bu + w
        ind[v] -= 1
        if ind[v] == 0:
            queue.append(v)
print('UNREACHABLE' if best[b] is None else best[b])
