import sys

def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n = v[0]
    jobs = sorted(((v[2 + 2 * i], v[1 + 2 * i]) for i in range(n)), reverse=True)   # (profit, deadline), richest first
    par = list(range(n + 1))
    total = 0
    for p, d in jobs:
        h = min(d, n)
        while par[h] != h:              # latest free hour ≤ d (0 = none)
            par[h] = par[par[h]]
            h = par[h]
        if h:
            total += p
            par[h] = h - 1              # hour h is now used
    print(total)

main()
