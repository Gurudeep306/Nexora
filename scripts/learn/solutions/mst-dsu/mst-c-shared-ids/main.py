import sys

data = sys.stdin.buffer.read().split()
n = int(data[0])
parent = list(range(n + 1))
size = [1] * (n + 1)


def find(x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]
        x = parent[x]
    return x


owner = {}
i = 1
for p in range(1, n + 1):
    k = int(data[i])
    for x in data[i + 1:i + 1 + k]:
        if x in owner:
            a, b = find(owner[x]), find(p)
            if a != b:
                if size[a] < size[b]:
                    a, b = b, a
                parent[b] = a
                size[a] += size[b]
        else:
            owner[x] = p
    i += 1 + k
sizes = sorted((size[r] for r in range(1, n + 1) if find(r) == r), reverse=True)
print(len(sizes))
print(' '.join(map(str, sizes)))
