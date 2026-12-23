import sys

def main():
    MOD = 10 ** 9 + 7
    data = sys.stdin.buffer.read().split()
    n, m = int(data[0]), int(data[1])
    cnt = [[0] * n for _ in range(n)]
    for e in range(m):
        cnt[int(data[2 + 2 * e]) - 1][int(data[3 + 2 * e]) - 1] += 1
    if n == 1:
        print(1)
        return
    out = [[(k, cnt[j][k]) for k in range(1, n) if cnt[j][k]] for j in range(n)]
    FULL = 1 << n
    last = n - 1
    ways = [[0] * n for _ in range(FULL)]
    ways[1][0] = 1
    for S in range(1, FULL, 2):
        if S >> last & 1 and S != FULL - 1:     # the last city must come last
            continue
        row = ways[S]
        for j in range(n):
            w = row[j]
            if not w:
                continue
            for k, c in out[j]:
                if not S >> k & 1:
                    t = ways[S | 1 << k]
                    t[k] = (t[k] + w * c) % MOD
    print(ways[FULL - 1][last])

main()
