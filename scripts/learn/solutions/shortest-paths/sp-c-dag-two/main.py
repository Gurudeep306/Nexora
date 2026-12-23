import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
indeg = [0] * (n + 1)
for i in range(m):
    u, v, w = int(data[2 + 3 * i]), int(data[3 + 3 * i]), int(data[4 + 3 * i])
    adj[u].append((v, w))
    indeg[v] += 1
order = [v for v in range(1, n + 1) if indeg[v] == 0]
for u in order:
    for v, w in adj[u]:
        indeg[v] -= 1
        if indeg[v] == 0:
            order.append(v)
best = [None] * (n + 1)
best[1] = (0, 0)
for u in order:
    if best[u] is None:
        continue
    cu, au = best[u]
    for v, w in adj[u]:
        cand = (cu + w, au + 1)  # tuples compare weight first, then arrows
        if best[v] is None or cand < best[v]:
            best[v] = cand
print(-1 if best[n] is None else f"{best[n][0]} {best[n][1]}")
