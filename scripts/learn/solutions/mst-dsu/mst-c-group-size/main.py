import sys

data = sys.stdin.buffer.read().split()
n, q = int(data[0]), int(data[1])
parent = list(range(n + 1))
size = [1] * (n + 1)


def find(x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]
        x = parent[x]
    return x


out = []
i = 2
for _ in range(q):
    if data[i] == b'1':
        a, b = find(int(data[i + 1])), find(int(data[i + 2]))
        i += 3
        if a != b:
            if size[a] < size[b]:
                a, b = b, a
            parent[b] = a
            size[a] += size[b]
    else:
        out.append(size[find(int(data[i + 1]))])
        i += 2
print('\n'.join(map(str, out)))
