import sys
import heapq

v = list(map(int, sys.stdin.buffer.read().split()))
n, k, w = v[0], v[1], v[2]
pr = sorted((v[3 + 2 * i], v[4 + 2 * i]) for i in range(n))   # (capital needed, profit)
pq = []                        # negated profits we can afford
i = 0
for _ in range(k):
    while i < n and pr[i][0] <= w:
        heapq.heappush(pq, -pr[i][1])
        i += 1
    if not pq:                 # nothing affordable
        break
    w -= heapq.heappop(pq)     # the biggest profit
print(w)
