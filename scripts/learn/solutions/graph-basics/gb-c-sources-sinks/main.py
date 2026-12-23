import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
ind = [0] * (n + 1)
out = [0] * (n + 1)
for i in range(m):
    out[int(data[2 + 2 * i])] += 1
    ind[int(data[3 + 2 * i])] += 1
sources = sum(1 for x in range(1, n + 1) if ind[x] == 0)
sinks = sum(1 for x in range(1, n + 1) if out[x] == 0)
print(sources, sinks)
