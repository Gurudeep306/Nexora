import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
ind = [0] * (n + 1)
for i in range(m):
    u, v = int(data[2 + 2 * i]), int(data[3 + 2 * i])
    adj[u].append(v)
    ind[v] += 1
queue = [x for x in range(1, n + 1) if ind[x] == 0]
for u in queue:  # the list grows while we walk it: a queue
    for v in adj[u]:
        ind[v] -= 1
        if ind[v] == 0:  # every requirement of v is done
            queue.append(v)
print('YES' if len(queue) == n else 'NO')
