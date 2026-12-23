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
    cnt = [0] * len(nxt)
    u = 0
    for c in text:
        while u and c not in nxt[u]:
            u = fail[u]
        u = nxt[u].get(c, 0)
        cnt[u] += 1                     # one visit per text position
    for u in reversed(order):           # deepest first: pass visits down the links
        cnt[fail[u]] += cnt[u]
    sys.stdout.write('\n'.join('YES' if cnt[t] else 'NO' for t in term) + '\n')


main()
