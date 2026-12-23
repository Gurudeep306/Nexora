import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
nxt = [0] * (n + 1)
for i in range(m):
    u, v = int(data[2 + 2 * i]), int(data[3 + 2 * i])
    if nxt[u] == 0 or v < nxt[u]:
        nxt[u] = v  # keep the smallest way out of u
u = int(data[2 + 2 * m])
steps = 0
while nxt[u]:  # no cycle, so this stops within n - 1 steps
    u = nxt[u]
    steps += 1
print(u, steps)
