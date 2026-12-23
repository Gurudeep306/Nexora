import sys
import heapq

v = list(map(int, sys.stdin.buffer.read().split()))
h = v[1:1 + v[0]]
heapq.heapify(h)
cost = 0
while len(h) > 1:
    x = heapq.heappop(h)
    y = heapq.heappop(h)       # the two shortest ropes
    cost += x + y
    heapq.heappush(h, x + y)
print(cost)
