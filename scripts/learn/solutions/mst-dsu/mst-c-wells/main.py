import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
edges = [(int(data[2 + i]), 0, i + 1) for i in range(n)]  # node 0 is the ground water
for i in range(m):
    u, v, w = int(data[2 + n + 3 * i]), int(data[3 + n + 3 * i]), int(data[4 + n + 3 * i])
    edges.append((w, u, v))
edges.sort()
parent = list(range(n + 1))
size = [1] * (n + 1)


def find(x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]
        x = parent[x]
    return x


total = 0
for w, u, v in edges:
    a, b = find(u), find(v)
    if a != b:
        if size[a] < size[b]:
            a, b = b, a
        parent[b] = a
        size[a] += size[b]
        total += w
print(total)
