import sys

def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    d = [[int(data[1 + i * n + j]) for j in range(n)] for i in range(n)]
    if n == 1:
        print(0)
        return
    INF = float('inf')
    FULL = 1 << n
    best = [[INF] * n for _ in range(FULL)]
    best[1][0] = 0                              # at city 0, visited {0}
    for S in range(1, FULL, 2):                 # masks that contain city 0
        row = best[S]
        free = [k for k in range(1, n) if not S >> k & 1]
        for j in range(n):
            b = row[j]
            if b == INF:
                continue
            dj = d[j]
            for k in free:                      # fly to a new city k
                t = best[S | 1 << k]
                c = b + dj[k]
                if c < t[k]:
                    t[k] = c
    print(min(best[FULL - 1][j] + d[j][0] for j in range(1, n)))

main()
