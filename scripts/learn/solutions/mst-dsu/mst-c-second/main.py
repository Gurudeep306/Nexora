import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
E = [(int(data[2 + 3 * i]), int(data[3 + 3 * i]), int(data[4 + 3 * i])) for i in range(m)]
parent = list(range(n + 1))


def find(x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]
        x = parent[x]
    return x


tree = [[] for _ in range(n + 1)]
in_tree = [False] * m
W = 0
for i in sorted(range(m), key=lambda i: E[i][2]):
    u, v, w = E[i]
    a, b = find(u), find(v)
    if a != b:
        parent[a] = b
        in_tree[i] = True
        W += w
        tree[u].append((v, w))
        tree[v].append((u, w))

# for each pair: largest edge on the tree path (m1) and largest strictly smaller one (m2, -1 if none)
m1 = [None] * (n + 1)
m2 = [None] * (n + 1)
for s in range(1, n + 1):
    a1, a2 = [-1] * (n + 1), [-1] * (n + 1)
    seen = [False] * (n + 1)
    seen[s] = True
    st = [s]
    while st:
        u = st.pop()
        for v, w in tree[u]:
            if not seen[v]:
                seen[v] = True
                x, y = a1[u], a2[u]
                if w > x:
                    a1[v], a2[v] = w, x
                elif w < x:
                    a1[v], a2[v] = x, (w if w > y else y)
                else:
                    a1[v], a2[v] = x, y
                st.append(v)
    m1[s], m2[s] = a1, a2

best = -1
for i in range(m):
    u, v, w = E[i]
    if in_tree[i] or u == v:
        continue
    if w > m1[u][v]:
        c = W - m1[u][v] + w
    elif m2[u][v] >= 0:
        c = W - m2[u][v] + w
    else:
        continue
    if best < 0 or c < best:
        best = c
print(best)
