import sys
from collections import Counter

s, c = sys.stdin.read().split()
c = int(c)
cnt = Counter(s).values()
m = max(cnt)
k = sum(1 for x in cnt if x == m)
frames = (m - 1) * (c + 1) + k   # shape set by the top letter
print(max(len(s), frames))
