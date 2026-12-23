import sys
from collections import deque

t = sys.stdin.read().split()
target = int(t[0])
k = int(t[1])
dead = [False] * 10000
for i in range(k):
    dead[int(t[2 + i])] = True
PLACE = (1, 10, 100, 1000)


def solve():
    if dead[0]:
        return -1
    dist = [-1] * 10000
    dist[0] = 0
    q = deque([0])
    while q:
        u = q.popleft()
        if u == target:
            return dist[u]
        for p in PLACE:
            d = (u // p) % 10
            for nd in ((d + 1) % 10, (d + 9) % 10):  # one step up or down, wrapping
                v = u + (nd - d) * p
                if dist[v] == -1 and not dead[v]:
                    dist[v] = dist[u] + 1
                    q.append(v)
    return -1


print(solve())
