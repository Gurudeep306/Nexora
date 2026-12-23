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
    inn = [1] * n                       # guard at u
    out = [0] * n                       # no guard at u
    for u in reversed(order):
        if u:
            p = par[u]
            inn[p] += min(inn[u], out[u])   # p watches the path to u
            out[p] += inn[u]                # u must watch it
    print(min(inn[0], out[0]))

main()
