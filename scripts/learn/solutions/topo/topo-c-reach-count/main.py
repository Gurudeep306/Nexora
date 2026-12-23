import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
ind = [0] * (n + 1)
for i in range(m):
    u, v = int(data[2 + 2 * i]), int(data[3 + 2 * i])
    adj[u].append(v)
    ind[v] += 1
order = [x for x in range(1, n + 1) if ind[x] == 0]
for u in order:
    for v in adj[u]:
        ind[v] -= 1
        if ind[v] == 0:
            order.append(v)
reach = [0] * (n + 1)  # a Python int is a bitset of any size
for u in reversed(order):  # everything u points to is already done
    b = 0
    for v in adj[u]:
        b |= reach[v] | (1 << v)
    reach[u] = b
print(' '.join(str(bin(reach[u]).count('1')) for u in range(1, n + 1)))
