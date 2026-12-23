import sys
import heapq

v = list(map(int, sys.stdin.buffer.read().split()))
n, k = v[0], v[1]
h, out = [], []                    # h holds the k largest so far
for x in v[2:2 + n]:
    if len(h) < k:
        heapq.heappush(h, x)
    elif x > h[0]:
        heapq.heapreplace(h, x)    # the new score replaces the smallest
    out.append(h[0] if len(h) == k else -1)
print('\n'.join(map(str, out)))
