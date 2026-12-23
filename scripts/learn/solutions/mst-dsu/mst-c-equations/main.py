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


ne = []
for i in range(m):
    a, op, b = int(data[2 + 3 * i]), data[3 + 3 * i], int(data[4 + 3 * i])
    if op == b'==':
        a, b = find(a), find(b)
        if a != b:
            if size[a] < size[b]:
                a, b = b, a
            parent[b] = a
            size[a] += size[b]
    else:
        ne.append((a, b))
print('NO' if any(find(a) == find(b) for a, b in ne) else 'YES')
