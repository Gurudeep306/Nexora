import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
for i in range(m):
    u, v = int(data[2 + 2 * i]), int(data[3 + 2 * i])
    adj[u].append(v)
    adj[v].append(u)
tin = [0] * (n + 1)
tout = [0] * (n + 1)
parent = [0] * (n + 1)
nxt = [0] * (n + 1)  # how far u has got through its neighbour list
timer = 1
tin[1] = 1
stack = [1]
while stack:
    u = stack[-1]
    if nxt[u] < len(adj[u]):
        v = adj[u][nxt[u]]
        nxt[u] += 1
        if v != parent[u]:
            parent[v] = u
            timer += 1
            tin[v] = timer  # enter v
            stack.append(v)
    else:
        timer += 1
        tout[u] = timer  # leave u: its whole subtree is done
        stack.pop()
p = 2 + 2 * m
q = int(data[p])
out = []
for k in range(q):
    a, b = int(data[p + 1 + 2 * k]), int(data[p + 2 + 2 * k])
    out.append('YES' if tin[a] <= tin[b] and tout[b] <= tout[a] else 'NO')
print('\n'.join(out))
