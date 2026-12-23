import sys

def main():
    MOD = 10 ** 9 + 7
    v = list(map(int, sys.stdin.buffer.read().split()))
    n = v[0]
    par = [-1] + [x - 1 for x in v[1:n]]
    kids = [[] for _ in range(n)]
    for i in range(1, n):
        kids[par[i]].append(i)
    order = [0]
    for u in order:
        order.extend(kids[u])
    white = [1] * n
    black = [1] * n
    for u in reversed(order):
        if u:
            p = par[u]
            white[p] = white[p] * (white[u] + black[u]) % MOD   # white parent: child is free
            black[p] = black[p] * white[u] % MOD                # black parent: child is white
    print((white[0] + black[0]) % MOD)

main()
