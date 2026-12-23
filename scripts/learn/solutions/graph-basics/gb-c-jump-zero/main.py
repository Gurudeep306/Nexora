import sys
from collections import deque

t = sys.stdin.buffer.read().split()
n = int(t[0])
a = [int(x) for x in t[1:1 + n]]
s = int(t[1 + n])
seen = [False] * n
seen[s] = True
q = deque([s])
ans = 'NO'
while q:
    i = q.popleft()
    if a[i] == 0:
        ans = 'YES'
        break
    for j in (i - a[i], i + a[i]):  # the only two moves from i
        if 0 <= j < n and not seen[j]:
            seen[j] = True
            q.append(j)
print(ans)
