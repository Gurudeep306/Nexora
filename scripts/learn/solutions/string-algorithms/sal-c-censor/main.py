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
    # longest[u]: the longest pattern that ends at state u (on its own or down its links).
    longest = [0] * len(nxt)
    for t, w in zip(term, pats):
        longest[t] = max(longest[t], len(w))
    for u in order:                     # BFS order: fail[u] is shallower, already done
        longest[u] = max(longest[u], longest[fail[u]])
    n = len(text)
    cover = [0] * (n + 1)               # difference array of hidden letters
    u = 0
    for i, c in enumerate(text):
        while u and c not in nxt[u]:
            u = fail[u]
        u = nxt[u].get(c, 0)
        L = longest[u]
        if L:
            cover[i - L + 1] += 1
            cover[i + 1] -= 1
    out = bytearray(text)
    run = 0
    for i in range(n):
        run += cover[i]
        if run:
            out[i] = 42                 # '*'
    sys.stdout.write(out.decode() + '\n')


main()
