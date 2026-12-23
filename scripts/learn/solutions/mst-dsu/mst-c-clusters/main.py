import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
k = int(data[2 + 3 * m])
edges = sorted((int(data[4 + 3 * i]), int(data[2 + 3 * i]), int(data[3 + 3 * i])) for i in range(m))
parent = list(range(n + 1))
size = [1] * (n + 1)


def find(x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]
        x = parent[x]
    return x


groups = n
for w, u, v in edges:
    a, b = find(u), find(v)
    if a == b:
        continue
    if groups == k:
        print(w)  # the cheapest edge still between two teams
        break
    if size[a] < size[b]:
        a, b = b, a
    parent[b] = a
    size[a] += size[b]
    groups -= 1
