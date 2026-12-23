import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
rev = [[] for _ in range(n + 1)]
out = [0] * (n + 1)
for i in range(m):
    u, v = int(data[2 + 2 * i]), int(data[3 + 2 * i])
    rev[v].append(u)  # who points to v
    out[u] += 1  # arrows of u not yet known to be safe
safe = [False] * (n + 1)
q = [x for x in range(1, n + 1) if out[x] == 0]  # dead ends are safe
for u in q:
    safe[u] = True
    for p in rev[u]:
        out[p] -= 1
        if out[p] == 0:  # every arrow of p leads to a safe node
            q.append(p)
res = [x for x in range(1, n + 1) if safe[x]]
if res:
    print(len(res))
    print(' '.join(map(str, res)))
else:
    print(0)
