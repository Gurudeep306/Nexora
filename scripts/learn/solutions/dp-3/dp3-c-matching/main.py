import sys

def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n = v[0]
    kids = [[] for _ in range(n)]
    for i in range(1, n):
        kids[v[i] - 1].append(i)
    order = [0]
    for u in order:
        order.extend(kids[u])
    free = [0] * n                      # u left free
    anyv = [0] * n                      # no condition on u
    for u in reversed(order):
        base = sum(anyv[c] for c in kids[u])
        free[u] = base
        best = base
        for c in kids[u]:               # pair u with c, which must be free
            t = base - anyv[c] + free[c] + 1
            if t > best:
                best = t
        anyv[u] = best
    print(anyv[0])

main()
