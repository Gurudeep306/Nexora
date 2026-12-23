import sys
import heapq

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
for i in range(m):
    adj[int(data[2 + 3 * i])].append((int(data[3 + 3 * i]), int(data[4 + 3 * i])))
INF = float('inf')
# state = (city, coupon used?); stored as 2 * city + used
d = [INF] * (2 * n + 2)
d[2] = 0
pq = [(0, 2)]
while pq:
    du, s = heapq.heappop(pq)
    if du > d[s]:
        continue
    u, used = divmod(s, 2)
    for v, w in adj[u]:
        t = 2 * v + used  # pay full price
        if du + w < d[t]:
            d[t] = du + w
            heapq.heappush(pq, (du + w, t))
        if not used:  # spend the coupon here
            t = 2 * v + 1
            if du + w // 2 < d[t]:
                d[t] = du + w // 2
                heapq.heappush(pq, (du + w // 2, t))
print(min(d[2 * n], d[2 * n + 1]))
