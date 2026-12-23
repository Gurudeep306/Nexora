import sys
from collections import Counter

v = list(map(int, sys.stdin.buffer.read().split()))
n, d = v[0], v[1]
cnt = Counter(v[2:2 + n])
if d == 0:
    ans = sum(c * (c - 1) // 2 for c in cnt.values())       # pairs inside one group
else:
    ans = sum(c * cnt.get(x + d, 0) for x, c in cnt.items())  # from each pair's smaller value
print(ans)
