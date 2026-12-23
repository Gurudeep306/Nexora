import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
ind = [0] * (n + 1)
for i in range(m):
    u, v = int(data[2 + 2 * i]), int(data[3 + 2 * i])
    adj[u].append(v)
    ind[v] += 1
cur = [x for x in range(1, n + 1) if ind[x] == 0]
terms = done = 0
while cur:
    terms += 1  # one semester takes every free course
    done += len(cur)
    nxt = []
    for u in cur:
        for v in adj[u]:
            ind[v] -= 1
            if ind[v] == 0:
                nxt.append(v)  # free from next semester on
    cur = nxt
print(terms if done == n else -1)
