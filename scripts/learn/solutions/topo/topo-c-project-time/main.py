import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
d = [0] + [int(x) for x in data[2:2 + n]]
adj = [[] for _ in range(n + 1)]
ind = [0] * (n + 1)
p = 2 + n
for i in range(m):
    u, v = int(data[p + 2 * i]), int(data[p + 2 * i + 1])
    adj[u].append(v)
    ind[v] += 1
start = [0] * (n + 1)
queue = [x for x in range(1, n + 1) if ind[x] == 0]
best = 0
for u in queue:
    f = start[u] + d[u]  # u finishes here
    best = max(best, f)
    for v in adj[u]:
        start[v] = max(start[v], f)  # v waits for its slowest requirement
        ind[v] -= 1
        if ind[v] == 0:
            queue.append(v)
print(best)
