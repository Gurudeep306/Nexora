import sys
import heapq

data = sys.stdin.buffer.read().split()
r, c = int(data[0]), int(data[1])
h = [int(x) for x in data[2:2 + r * c]]
INF = float('inf')
e = [INF] * (r * c)
e[0] = 0
pq = [(0, 0)]
while pq:
    cur, i = heapq.heappop(pq)
    if cur > e[i]:
        continue
    y, x = divmod(i, c)
    for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
        if 0 <= ny < r and 0 <= nx < c:
            j = ny * c + nx
            cand = max(cur, abs(h[j] - h[i]))  # a route costs its largest step
            if cand < e[j]:
                e[j] = cand
                heapq.heappush(pq, (cand, j))
print(e[r * c - 1])
