import sys
import heapq

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
for i in range(m):
    u, v, w = int(data[2 + 3 * i]), int(data[3 + 3 * i]), int(data[4 + 3 * i])
    adj[u].append((v, w))
    adj[v].append((u, w))
b = [-1] * (n + 1)  # heaviest truck that reaches each town so far
b[1] = float('inf')
pq = [(-b[1], 1)]  # heapq is a min-heap, so store negated values
while pq:
    neg, u = heapq.heappop(pq)
    cur = -neg
    if cur < b[u]:
        continue
    for v, w in adj[u]:
        cand = min(cur, w)  # the weakest bridge decides
        if cand > b[v]:
            b[v] = cand
            heapq.heappush(pq, (-cand, v))
print(b[n])
