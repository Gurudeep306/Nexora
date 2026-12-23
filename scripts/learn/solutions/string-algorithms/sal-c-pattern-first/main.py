import sys
from collections import deque


def main():
    data = sys.stdin.buffer.read().split()
    text, k = data[0], int(data[1])
    pats = data[2:2 + k]
    nxt, fail = [{}], [0]
    term = []                           # node where each pattern ends
    for w in pats:
        u = 0
        for c in w:
            v = nxt[u].get(c)
            if v is None:
                v = len(nxt)
                nxt[u][c] = v
                nxt.append({})
                fail.append(0)
            u = v
        term.append(u)
    order = []                          # nodes in BFS order (by depth)
    q = deque(nxt[0].values())
    while q:
        u = q.popleft()
        order.append(u)
        for c, v in nxt[u].items():
            f = fail[u]
            while f and c not in nxt[f]:
                f = fail[f]
            g = nxt[f].get(c, 0)
            fail[v] = g if g != v else 0
            q.append(v)
    INF = 1 << 60
    first = [INF] * len(nxt)            # earliest text index that ends in each node
    u = 0
    for i, c in enumerate(text):
        while u and c not in nxt[u]:
            u = fail[u]
        u = nxt[u].get(c, 0)
        if first[u] == INF:
            first[u] = i
    for u in reversed(order):           # deepest first: a visit also ends at every link target
        if first[u] < first[fail[u]]:
            first[fail[u]] = first[u]
    out = [str(first[t] - len(w) + 1) if first[t] < INF else '-1' for t, w in zip(term, pats)]
    sys.stdout.write('\n'.join(out) + '\n')


main()
