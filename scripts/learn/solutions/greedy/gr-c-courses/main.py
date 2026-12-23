import sys
import heapq

v = list(map(int, sys.stdin.buffer.read().split()))
n = v[0]
cs = sorted((v[2 + 2 * i], v[1 + 2 * i]) for i in range(n))   # (last day, duration)
pq = []                        # negated chosen durations
t = 0
for last, d in cs:
    t += d
    heapq.heappush(pq, -d)
    if t > last:
        t += heapq.heappop(pq)  # drop the longest course
print(len(pq))
