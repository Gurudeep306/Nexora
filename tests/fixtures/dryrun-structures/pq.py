import heapq
h = []
for x in [5, 9, 1, 7]:
    heapq.heappush(h, x)
small = heapq.heappop(h)
print(small)
