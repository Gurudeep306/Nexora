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
for w, u, v in edges:  # Kruskal
    a, b = find(u), find(v)
    if a != b:
        parent[a] = b
        tree[u].append((v, w))
        tree[v].append((u, w))

# mx[s][v] = largest edge on the tree path s–v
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
for i in range(q):
    out.append(mx[int(data[3 + 3 * m + 2 * i])][int(data[4 + 3 * m + 2 * i])])
print('\n'.join(map(str, out)))
