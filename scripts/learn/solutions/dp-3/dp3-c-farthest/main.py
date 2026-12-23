import sys

def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n = v[0]
    par = [-1] + [x - 1 for x in v[1:n]]
    kids = [[] for _ in range(n)]
    for i in range(1, n):
        kids[par[i]].append(i)
    order = [0]
    for u in order:
        order.extend(kids[u])
    d1 = [0] * n
    d2 = [0] * n
    via = [-1] * n
    for u in reversed(order):           # the two longest chains down
        if u:
            p, h = par[u], d1[u] + 1
            if h > d1[p]:
                d2[p], d1[p], via[p] = d1[p], h, u
            elif h > d2[p]:
                d2[p] = h
    up = [0] * n
    for c in order[1:]:                 # the longest path that starts upward
        p = par[c]
        other = d2[p] if via[p] == c else d1[p]   # p's best chain that avoids c
        up[c] = 1 + max(up[p], other)
    print(' '.join(str(max(d1[u], up[u])) for u in range(n)))

main()
