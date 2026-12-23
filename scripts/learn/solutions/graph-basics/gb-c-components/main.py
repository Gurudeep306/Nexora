import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
for i in range(m):
    u, v = int(data[2 + 2 * i]), int(data[3 + 2 * i])
    adj[u].append(v)
    adj[v].append(u)
seen = [False] * (n + 1)
count = 0
for s in range(1, n + 1):
    if seen[s]:
        continue
    count += 1  # a fresh start = a new component
    seen[s] = True
    q = [s]
    for u in q:  # BFS paints the whole component
        for v in adj[u]:
            if not seen[v]:
                seen[v] = True
                q.append(v)
print(count)
