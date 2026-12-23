import sys

data = sys.stdin.read().split()
R, C = int(data[0]), int(data[1])
g = ''.join(data[2:2 + R])  # cell (r, c) at index r * C + c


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


dist = [-1] * (R * C)
first = g.index('1')
dist[first] = 0
q = [first]
stack = [first]
while stack:  # phase 1: flood the first island; all of it starts the BFS at distance 0
    u = stack.pop()
    for v in nbrs(u):
        if g[v] == '1' and dist[v] == -1:
            dist[v] = 0
            q.append(v)
            stack.append(v)
ans = -1
for u in q:  # phase 2: multi-source BFS through the water
    for v in nbrs(u):
        if dist[v] != -1:
            continue
        if g[v] == '1':  # land not in the first island: the second island
            ans = dist[u]
            break
        dist[v] = dist[u] + 1
        q.append(v)
    if ans != -1:
        break
print(ans)
