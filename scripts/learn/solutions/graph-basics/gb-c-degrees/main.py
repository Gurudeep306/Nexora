import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
deg = [0] * (n + 1)
for i in range(m):
    # each edge adds one to both of its ends
    deg[int(data[2 + 2 * i])] += 1
    deg[int(data[3 + 2 * i])] += 1
print(' '.join(map(str, deg[1:])))
