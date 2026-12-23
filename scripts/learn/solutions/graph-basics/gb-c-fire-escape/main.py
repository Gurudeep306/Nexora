import sys

data = sys.stdin.read().split()
R, C = int(data[0]), int(data[1])
g = ''.join(data[2:2 + R])  # cell (r, c) at index r * C + c
N = R * C
INF = 1 << 30


def nbrs(u):
    r, c = divmod(u, C)
    if r > 0:
        yield u - C
    if r < R - 1:
        yield u + C
    if c > 0:
        yield u - 1
    if c < C - 1:
        yield u + 1


fire = [INF] * N
q = [i for i in range(N) if g[i] == 'F']  # every fire starts together
for i in q:
    fire[i] = 0
for u in q:
    for v in nbrs(u):
        if g[v] != '#' and fire[v] == INF:
            fire[v] = fire[u] + 1
            q.append(v)
a = g.index('A')
me = [-1] * N
me[a] = 0
q = [a]
ans = -1
for u in q:
    r, c = divmod(u, C)
    if r == 0 or r == R - 1 or c == 0 or c == C - 1:
        ans = me[u] + 1  # step off the map: one more minute
        break
    for v in nbrs(u):
        if g[v] != '#' and me[v] == -1 and me[u] + 1 < fire[v]:  # strictly before the fire
            me[v] = me[u] + 1
            q.append(v)
print(ans)
