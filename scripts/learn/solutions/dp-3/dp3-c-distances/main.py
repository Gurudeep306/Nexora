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
    sz = [1] * n
    down = [0] * n
    for u in reversed(order):           # children first
        if u:
            p = par[u]
            sz[p] += sz[u]
            down[p] += down[u] + sz[u]
    ans = [0] * n
    ans[0] = down[0]
    for c in order[1:]:                 # parents first: move the root to c
        ans[c] = ans[par[c]] - sz[c] + (n - sz[c])
    print(' '.join(map(str, ans)))

main()
