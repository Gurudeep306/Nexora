import sys
from collections import deque

t = sys.stdin.read().split()
N = int(t[0])
r1, c1, r2, c2 = map(int, t[1:5])
# square (r, c) -> index r * W + c, with a border of width 2 so jumps never leave the array
W = N + 4
INF = -1
dist = [INF] * (W * W)
for r in range(2, N + 2):
    for c in range(2, N + 2):
        dist[r * W + c] = -2  # -2 = on the board, not yet seen; -1 = off the board
src = (r1 + 1) * W + (c1 + 1)
dst = (r2 + 1) * W + (c2 + 1)
moves = [dr * W + dc for dr, dc in ((1, 2), (2, 1), (-1, 2), (-2, 1), (1, -2), (2, -1), (-1, -2), (-2, -1))]
dist[src] = 0
q = deque([src])
while q and dist[dst] < 0:
    u = q.popleft()
    du = dist[u] + 1
    for mv in moves:
        v = u + mv
        if dist[v] == -2:
            dist[v] = du
            q.append(v)
print(dist[dst] if dist[dst] >= 0 else -1)
