import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
e = [(int(data[2 + 3 * i]), int(data[3 + 3 * i]), -int(data[4 + 3 * i])) for i in range(m)]  # negated
INF = float('inf')
d = [INF] * (n + 1)
d[1] = 0
for _ in range(n - 1):
    changed = False
    for u, v, w in e:
        if d[u] != INF and d[u] + w < d[v]:
            d[v] = d[u] + w
            changed = True
    if not changed:
        break
adj = [[] for _ in range(n + 1)]
radj = [[] for _ in range(n + 1)]
for u, v, w in e:
    adj[u].append(v)
    radj[v].append(u)


def spread(seeds, g):
    mark = [False] * (n + 1)
    st = []
    for x in seeds:
        if not mark[x]:
            mark[x] = True
            st.append(x)
    while st:
        u = st.pop()
        for v in g[u]:
            if not mark[v]:
                mark[v] = True
                st.append(v)
    return mark


unlimited = spread([v for u, v, w in e if d[u] != INF and d[u] + w < d[v]], adj)  # fed by a positive loop
to_n = spread([n], radj)
print(-1 if any(unlimited[v] and to_n[v] for v in range(1, n + 1)) else -d[n])
