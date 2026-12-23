import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
eu = [int(x) for x in data[2:2 + 2 * m:2]]
ev = [int(x) for x in data[3:3 + 2 * m:2]]
order = [int(x) - 1 for x in data[2 + 2 * m:2 + 3 * m]]
parent = list(range(n + 1))
size = [1] * (n + 1)


def find(x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]
        x = parent[x]
    return x


groups = n
ans = [0] * m
for k in range(m - 1, -1, -1):  # play the closures backwards
    ans[k] = groups  # state after roads order[0..k] have closed
    a, b = find(eu[order[k]]), find(ev[order[k]])
    if a != b:
        if size[a] < size[b]:
            a, b = b, a
        parent[b] = a
        size[a] += size[b]
        groups -= 1
print(' '.join(map(str, ans)))
