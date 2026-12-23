import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
parent = list(range(n + 1))
size = [1] * (n + 1)


def find(x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]
        x = parent[x]
    return x


groups = n


def unite(a, b):
    global groups
    a, b = find(a), find(b)
    if a == b:
        return False
    if size[a] < size[b]:
        a, b = b, a
    parent[b] = a
    size[a] += size[b]
    groups -= 1
    return True


rest = []
for i in range(m):
    u, v, w, b = (int(x) for x in data[2 + 4 * i:6 + 4 * i])
    if b:
        unite(u, v)  # already built: free
    else:
        rest.append((w, u, v))
total = 0
for w, u, v in sorted(rest):
    if unite(u, v):
        total += w
print(total if groups == 1 else -1)
