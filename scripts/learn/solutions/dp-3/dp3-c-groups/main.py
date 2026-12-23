import sys

def main():
    v = list(map(int, sys.stdin.read().split()))
    n, m = v[0], v[1]
    adj = [0] * n
    for e in range(m):
        a, b = v[2 + 2 * e] - 1, v[3 + 2 * e] - 1
        adj[a] |= 1 << b
        adj[b] |= 1 << a
    FULL = 1 << n
    ok = [False] * FULL
    ok[0] = True
    for S in range(1, FULL):
        low = S & -S
        rest = S ^ low
        ok[S] = ok[rest] and (adj[low.bit_length() - 1] & rest) == rest   # knows everyone else
    best = [0] * FULL
    for S in range(1, FULL):
        low = S & -S
        rest = S ^ low
        b = n + 1
        sub = rest
        while True:                             # the group of the lowest student
            g = sub | low
            if ok[g]:
                c = best[S ^ g] + 1
                if c < b:
                    b = c
            if not sub:
                break
            sub = (sub - 1) & rest
        best[S] = b
    print(best[FULL - 1])

main()
