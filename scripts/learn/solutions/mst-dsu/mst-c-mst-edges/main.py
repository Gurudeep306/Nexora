import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
U = [int(data[2 + 3 * i]) for i in range(m)]
V = [int(data[3 + 3 * i]) for i in range(m)]
W = [int(data[4 + 3 * i]) for i in range(m)]
parent = list(range(n + 1))
size = [1] * (n + 1)


def find(x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]
        x = parent[x]
    return x


total, picked = 0, []
for i in sorted(range(m), key=lambda i: W[i]):  # Python's sort is stable: ties keep input order
    a, b = find(U[i]), find(V[i])
    if a != b:
        if size[a] < size[b]:
            a, b = b, a
        parent[b] = a
        size[a] += size[b]
        total += W[i]
        picked.append(i + 1)
if len(picked) != n - 1:
    print(-1)
else:
    print(total)
    print(' '.join(map(str, sorted(picked))))
