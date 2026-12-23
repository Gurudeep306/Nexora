import sys
import heapq

lines = sys.stdin.read().split('\n')
k = int(lines[0])
L = [list(map(int, lines[1 + i].split()))[1:] for i in range(k)]
h = [(L[i][0], i, 0) for i in range(k)]   # (value, list, position): every head
heapq.heapify(h)
out = []
while h:
    v, i, p = heapq.heappop(h)           # the smallest head
    out.append(v)
    if p + 1 < len(L[i]):
        heapq.heappush(h, (L[i][p + 1], i, p + 1))   # its list's next value
print(' '.join(map(str, out)))
