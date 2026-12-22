import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
for i in range(m):
    adj[int(data[2 + 2 * i])].append(int(data[3 + 2 * i]))  # one-way: only u -> v
a, b = int(data[2 + 2 * m]), int(data[3 + 2 * m])
seen = [False] * (n + 1)
seen[a] = True
stack = [a]
while stack:
    u = stack.pop()
    for v in adj[u]:
        if not seen[v]:
            seen[v] = True
            stack.append(v)
print('YES' if seen[b] else 'NO')
