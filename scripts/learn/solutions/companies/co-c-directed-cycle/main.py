import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n, m = v[0], v[1]
adj = [[] for _ in range(n + 1)]
indeg = [0] * (n + 1)
for i in range(m):
    a, b = v[2 + 2 * i], v[3 + 2 * i]
    adj[a].append(b)
    indeg[b] += 1
q = [u for u in range(1, n + 1) if indeg[u] == 0]   # free to go first
for u in q:
    for w in adj[u]:
        indeg[w] -= 1
        if indeg[w] == 0:
            q.append(w)
print('YES' if len(q) < n else 'NO')                # stuck tasks mean a cycle
