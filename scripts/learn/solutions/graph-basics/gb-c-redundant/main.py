import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
edges = [(int(data[2 + 2 * i]), int(data[3 + 2 * i])) for i in range(m)]
adj = [[] for _ in range(n + 1)]
deg = [0] * (n + 1)
for u, v in edges:
    adj[u].append(v)
    adj[v].append(u)
    deg[u] += 1
    deg[v] += 1
removed = [False] * (n + 1)
q = [x for x in range(1, n + 1) if deg[x] == 1]  # leaves are never on a cycle
for u in q:
    removed[u] = True
    for v in adj[u]:
        if not removed[v]:
            deg[v] -= 1
            if deg[v] == 1:
                q.append(v)
for u, v in reversed(edges):  # the last cable with both ends on the cycle
    if not removed[u] and not removed[v]:
        print(u, v)
        break
