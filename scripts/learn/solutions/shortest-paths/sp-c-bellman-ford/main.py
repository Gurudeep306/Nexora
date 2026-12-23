import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
e = [(int(data[2 + 3 * i]), int(data[3 + 3 * i]), int(data[4 + 3 * i])) for i in range(m)]
INF = float('inf')
d = [INF] * (n + 1)
d[1] = 0
for _ in range(n - 1):  # at most n - 1 rounds
    changed = False
    for u, v, w in e:
        if d[u] != INF and d[u] + w < d[v]:
            d[v] = d[u] + w
            changed = True
    if not changed:
        break
adj = [[] for _ in range(n + 1)]
for u, v, w in e:
    adj[u].append(v)
neg = [False] * (n + 1)
st = []
for u, v, w in e:  # still improving: a negative cycle feeds v
    if d[u] != INF and d[u] + w < d[v] and not neg[v]:
        neg[v] = True
        st.append(v)
while st:  # and everything v can reach
    u = st.pop()
    for v in adj[u]:
        if not neg[v]:
            neg[v] = True
            st.append(v)
print(' '.join('-INF' if neg[v] else 'INF' if d[v] == INF else str(d[v]) for v in range(1, n + 1)))
