import sys
import heapq

v = list(map(int, sys.stdin.buffer.read().split()))
h = v[1:1 + v[0]]
heapq.heapify(h)                   # min-heap
cost = 0
while len(h) > 1:
    a = heapq.heappop(h)
    b = heapq.heappop(h)           # the two shortest ropes
    cost += a + b
    heapq.heappush(h, a + b)
print(cost)
