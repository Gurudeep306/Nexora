import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
for i in range(m):
    u, v = int(data[2 + 2 * i]), int(data[3 + 2 * i])
    adj[u].append(v)
    adj[v].append(u)
comp = [0] * (n + 1)
c = 0
for s in range(1, n + 1):
    if comp[s]:
        continue
    c += 1
    comp[s] = c  # label every node with its component number
    q = [s]
    for u in q:
        for v in adj[u]:
            if not comp[v]:
                comp[v] = c
                q.append(v)
p = 2 + 2 * m
qn = int(data[p])
out = []
for i in range(qn):
    a, b = int(data[p + 1 + 2 * i]), int(data[p + 2 + 2 * i])
    out.append('YES' if comp[a] == comp[b] else 'NO')
print('\n'.join(out))
