import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
ind = [0] * (n + 1)
for i in range(m):
    u, v = int(data[2 + 2 * i]), int(data[3 + 2 * i])
    adj[u].append(v)
    ind[v] += 1
order = [x for x in range(1, n + 1) if ind[x] == 0]
for u in order:
    for v in adj[u]:
        ind[v] -= 1
        if ind[v] == 0:
            order.append(v)
best = [-1] * (n + 1)  # most flights from u to n; -1: n can't be reached
best[n] = 0
for u in reversed(order):
    if u != n:
        for v in adj[u]:
            if best[v] >= 0 and best[v] + 1 > best[u]:
                best[u] = best[v] + 1
if best[1] < 0:
    print('IMPOSSIBLE')
else:
    route = [1]
    u = 1
    while u != n:  # the smallest next city that keeps the route longest
        u = min(v for v in adj[u] if best[v] == best[u] - 1)
        route.append(u)
    print(len(route))
    print(' '.join(map(str, route)))
