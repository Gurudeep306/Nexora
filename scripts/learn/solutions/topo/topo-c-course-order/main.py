import sys
import heapq

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
ind = [0] * (n + 1)
for i in range(m):
    u, v = int(data[2 + 2 * i]), int(data[3 + 2 * i])
    adj[u].append(v)
    ind[v] += 1
heap = [x for x in range(1, n + 1) if ind[x] == 0]
heapq.heapify(heap)
order = []
while heap:
    u = heapq.heappop(heap)  # the smallest free course goes next
    order.append(u)
    for v in adj[u]:
        ind[v] -= 1
        if ind[v] == 0:
            heapq.heappush(heap, v)
print(' '.join(map(str, order)) if len(order) == n else 'IMPOSSIBLE')
