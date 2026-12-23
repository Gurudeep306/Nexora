import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
for i in range(m):
    u = int(data[2 + 2 * i])
    v = int(data[3 + 2 * i])
    adj[u].append(v)  # undirected: the edge goes into both lists
    adj[v].append(u)
out = []
for u in range(1, n + 1):
    a = sorted(adj[u])
    out.append(' '.join(map(str, [len(a)] + a)))
print('\n'.join(out))
