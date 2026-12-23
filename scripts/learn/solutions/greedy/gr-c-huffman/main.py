import sys
import heapq
from collections import Counter

s = sys.stdin.readline().strip()
h = list(Counter(s).values())
if len(h) == 1:
    print(len(s))              # one letter: 1 bit each
else:
    heapq.heapify(h)
    bits = 0
    while len(h) > 1:
        x = heapq.heappop(h)
        y = heapq.heappop(h)   # the two rarest groups
        bits += x + y
        heapq.heappush(h, x + y)
    print(bits)
