import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
for i in range(m):
    u, v = int(data[2 + 2 * i]), int(data[3 + 2 * i])
    adj[u].append(v)
    adj[v].append(u)
for a in adj:
    a.sort()
seen = [False] * (n + 1)
order = []
stack = [1]  # our own stack: no recursion limit on a long path
while stack:
    u = stack.pop()
    if seen[u]:
        continue  # pushed earlier by another parent, already entered
    seen[u] = True
    order.append(u)
    for v in reversed(adj[u]):  # largest first, so the smallest is on top
        if not seen[v]:
            stack.append(v)
print(' '.join(map(str, order)))
