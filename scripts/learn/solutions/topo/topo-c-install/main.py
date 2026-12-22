import sys
import heapq

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
radj = [[] for _ in range(n + 1)]
ind = [0] * (n + 1)
for i in range(m):
    u, v = int(data[2 + 2 * i]), int(data[3 + 2 * i])
    adj[u].append(v)
    radj[v].append(u)
    ind[v] += 1
t = int(data[2 + 2 * m])
need = [False] * (n + 1)
need[t] = True
stack = [t]
while stack:  # walk arrows backwards: everything t depends on
    u = stack.pop()
    for v in radj[u]:
        if not need[v]:
            need[v] = True
            stack.append(v)
heap = [x for x in range(1, n + 1) if need[x] and ind[x] == 0]
heapq.heapify(heap)
order = []
while heap:
    u = heapq.heappop(heap)
    order.append(u)
    for v in adj[u]:
        if need[v]:  # packages outside the set are never installed
            ind[v] -= 1
            if ind[v] == 0:
                heapq.heappush(heap, v)
print(len(order))
print(' '.join(map(str, order)))
