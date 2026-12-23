import sys

MOD = 10 ** 9 + 7
data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
ind = [0] * (n + 1)
for i in range(m):
    u, v = int(data[2 + 2 * i]), int(data[3 + 2 * i])
    adj[u].append(v)
    ind[v] += 1
ways = [0] * (n + 1)
ways[1] = 1
queue = [x for x in range(1, n + 1) if ind[x] == 0]  # every source, not just node 1
for u in queue:
    w = ways[u]
    for v in adj[u]:
        ways[v] = (ways[v] + w) % MOD  # routes to v through the arrow u -> v
        ind[v] -= 1
        if ind[v] == 0:
            queue.append(v)
print(ways[n])
