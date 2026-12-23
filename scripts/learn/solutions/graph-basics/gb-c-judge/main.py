import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
ind = [0] * (n + 1)
out = [0] * (n + 1)
for i in range(m):
    u = int(data[2 + 2 * i])
    v = int(data[3 + 2 * i])
    out[u] += 1  # u trusts someone
    ind[v] += 1  # v is trusted by one more person
ans = -1
for x in range(1, n + 1):
    if ind[x] == n - 1 and out[x] == 0:
        ans = x
        break
print(ans)
