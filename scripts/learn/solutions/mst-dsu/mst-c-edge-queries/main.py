import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
edges = sorted((int(data[4 + 3 * i]), int(data[2 + 3 * i]), int(data[3 + 3 * i])) for i in range(m))
parent = list(range(n + 1))


def find(x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]
        x = parent[x]
    return x


tree = [[] for _ in range(n + 1)]
W = 0
for w, u, v in edges:
    a, b = find(u), find(v)
    if a != b:
        parent[a] = b
        W += w
        tree[u].append((v, w))
        tree[v].append((u, w))

mx = [None] * (n + 1)
for s in range(1, n + 1):
    row = [-1] * (n + 1)
    row[s] = 0
    st = [s]
    while st:
        u = st.pop()
        ru = row[u]
        for v, w in tree[u]:
            if row[v] < 0:
                row[v] = ru if ru > w else w
                st.append(v)
    mx[s] = row

q = int(data[2 + 3 * m])
out = []
p = 3 + 3 * m
for _ in range(q):
    a, b, w = int(data[p]), int(data[p + 1]), int(data[p + 2])
    p += 3
    big = mx[a][b]  # largest edge on the loop the new road would close
    out.append(W - big + w if w < big else W)
print('\n'.join(map(str, out)))
