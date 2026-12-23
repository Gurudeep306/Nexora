import sys

def main():
    MOD = 10 ** 9 + 7
    n, m = map(int, sys.stdin.read().split())
    P = 1 << n
    cur = [0] * P
    cur[0] = 1
    for c in range(m):
        for r in range(n):
            nxt = [0] * P
            bit = 1 << r
            down = bit << 1 if r + 1 < n else 0
            for p in range(P):
                w = cur[p]
                if not w:
                    continue
                if p & bit:                       # already covered
                    nxt[p ^ bit] = (nxt[p ^ bit] + w) % MOD
                    continue
                nxt[p | bit] = (nxt[p | bit] + w) % MOD           # lay it flat
                if down and not p & down:                         # stand it up
                    nxt[p | down] = (nxt[p | down] + w) % MOD
            cur = nxt
    print(cur[0])

main()
