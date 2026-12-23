import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
edges = data[2:2 + 2 * m]
pos = [0] * (n + 1)
for i in range(n):
    pos[int(data[2 + 2 * m + i])] = i  # where task x sits in the order
ok = all(pos[int(edges[2 * i])] < pos[int(edges[2 * i + 1])] for i in range(m))
print('YES' if ok else 'NO')
