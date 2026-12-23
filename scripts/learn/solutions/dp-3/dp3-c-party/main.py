import sys

def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n = v[0]
    par = [-1] + [x - 1 for x in v[1:n]]
    f = v[n:2 * n]
    kids = [[] for _ in range(n)]
    for i in range(1, n):
        kids[par[i]].append(i)
    order = [0]                         # BFS order: parents before children
    for u in order:
        order.extend(kids[u])
    take = f[:]
    skip = [0] * n
    for u in reversed(order):           # children before parents
        if u:
            p = par[u]
            take[p] += skip[u]          # u's boss comes: u stays home
            skip[p] += max(take[u], skip[u])   # boss stays home: u is free
    print(max(take[0], skip[0]))

main()
