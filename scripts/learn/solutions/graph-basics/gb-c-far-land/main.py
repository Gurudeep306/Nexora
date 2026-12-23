import sys

data = sys.stdin.read().split()
R, C = int(data[0]), int(data[1])
g = ''.join(data[2:2 + R])
land = g.count('1')
if land == 0 or land == R * C:
    print(-1)  # no land to measure from, or no water to measure
else:
    dist = [-1] * (R * C)
    q = [i for i in range(R * C) if g[i] == '1']  # all land cells start together
    for i in q:
        dist[i] = 0
    for u in q:
        r, c = divmod(u, C)
        for ok, v in ((r > 0, u - C), (r < R - 1, u + C), (c > 0, u - 1), (c < C - 1, u + 1)):
            if ok and dist[v] == -1:
                dist[v] = dist[u] + 1
                q.append(v)
    print(dist[q[-1]])  # the last cell reached is the farthest from land
