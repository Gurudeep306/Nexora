import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
for i in range(m):
    u, v = int(data[2 + 2 * i]), int(data[3 + 2 * i])
    adj[u].append(v)
    adj[v].append(u)
seen = [False] * (n + 1)
ans = n * (n - 1) // 2  # all pairs ...
for s in range(1, n + 1):
    if seen[s]:
        continue
    seen[s] = True
    q = [s]
    for u in q:
        for v in adj[u]:
            if not seen[v]:
                seen[v] = True
                q.append(v)
    k = len(q)
    ans -= k * (k - 1) // 2  # ... minus the pairs that share a component
print(ans)
