import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
es = sorted((int(data[4 + 3 * i]), int(data[2 + 3 * i]), int(data[3 + 3 * i])) for i in range(m))
q = int(data[2 + 3 * m])
base = 3 + 3 * m
qs = sorted(range(q), key=lambda i: int(data[base + 3 * i + 2]))
parent = list(range(n + 1))


def find(x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]
        x = parent[x]
    return x


ans = ['0'] * q
j = 0
for i in qs:  # smallest limit first
    a, b, L = int(data[base + 3 * i]), int(data[base + 3 * i + 1]), int(data[base + 3 * i + 2])
    while j < m and es[j][0] < L:  # add every road lighter than L
        x, y = find(es[j][1]), find(es[j][2])
        if x != y:
            parent[x] = y
        j += 1
    if find(a) == find(b):
        ans[i] = '1'
print(''.join(ans))
