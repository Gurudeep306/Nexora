import sys
import heapq

v = list(map(int, sys.stdin.buffer.read().split()))
n, k = v[0], v[1]
h = v[2:2 + n]
while (len(h) - 1) % (k - 1):
    h.append(0)                # empty files make the tree full
heapq.heapify(h)
cost = 0
while len(h) > 1:
    t = sum(heapq.heappop(h) for _ in range(k))   # the k smallest
    cost += t
    heapq.heappush(h, t)
print(cost)
