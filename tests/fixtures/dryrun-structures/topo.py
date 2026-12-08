from collections import deque
n = 4
adj = [[1, 2], [3], [3], []]
indeg = [0] * n
for u in range(n):
    for v in adj[u]:
        indeg[v] += 1
q = deque(i for i in range(n) if indeg[i] == 0)
order = []
while q:
    u = q.popleft()
    order.append(u)
    for v in adj[u]:
        indeg[v] -= 1
        if indeg[v] == 0:
            q.append(v)
print(order)
