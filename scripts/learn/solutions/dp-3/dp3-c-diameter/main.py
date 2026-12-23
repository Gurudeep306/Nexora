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
    a = [0] * n                         # the two longest chains down from each node
    b = [0] * n
    best = 0
    for u in reversed(order):
        if a[u] + b[u] > best:          # the path that turns at u
            best = a[u] + b[u]
        if u:
            p, x = par[u], a[u] + 1
            if x > a[p]:
                b[p], a[p] = a[p], x
            elif x > b[p]:
                b[p] = x
    print(best)

main()
