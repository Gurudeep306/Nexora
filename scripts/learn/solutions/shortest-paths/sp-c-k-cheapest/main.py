import sys
import heapq

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
for i in range(m):
    adj[int(data[2 + 3 * i])].append((int(data[3 + 3 * i]), int(data[4 + 3 * i])))
k = int(data[2 + 3 * m])
pops = [0] * (n + 1)
pq = [(0, 1)]
out = []
while pq and len(out) < k:
    c, u = heapq.heappop(pq)
    if pops[u] >= k:
        continue  # u already has its k cheapest routes
    pops[u] += 1
    if u == n:
        out.append(c)
    for v, w in adj[u]:
        if pops[v] < k:
            heapq.heappush(pq, (c + w, v))
print(' '.join(map(str, out)))
