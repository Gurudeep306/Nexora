import sys

data = sys.stdin.read().split()
R, C = int(data[0]), int(data[1])
g = ''.join(data[2:2 + R])  # cell (r, c) at index r * C + c
dist = [-1] * (R * C)
q = []
for i, ch in enumerate(g):
    if ch == '1':
        dist[i] = 0  # every 1 is a source, all at distance 0
        q.append(i)
for u in q:  # the list grows while we walk it: a BFS queue
    r, c = divmod(u, C)
    du = dist[u] + 1
    for ok, v in ((r > 0, u - C), (r < R - 1, u + C), (c > 0, u - 1), (c < C - 1, u + 1)):
        if ok and dist[v] == -1:
            dist[v] = du
            q.append(v)
print('\n'.join(' '.join(map(str, dist[r * C:(r + 1) * C])) for r in range(R)))
