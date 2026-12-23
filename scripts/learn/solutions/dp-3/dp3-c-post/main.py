import sys

def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, k = v[0], v[1]
    x = v[2:2 + n]
    P = [0] * (n + 1)
    for i in range(n):
        P[i + 1] = P[i] + x[i]
    INF = float('inf')
    prev = [INF] * (n + 1)
    prev[0] = 0
    for _ in range(k):
        cur = [INF] * (n + 1)
        stack = [(1, n, 0, n - 1)]
        while stack:
            lo, hi, olo, ohi = stack.pop()
            if lo > hi:
                continue
            i = (lo + hi) // 2
            best, opt = INF, olo
            for j in range(olo, min(i - 1, ohi) + 1):
                pj = prev[j]
                if pj == INF:
                    continue
                m = (j + i - 1) // 2    # villages j..i-1 share an office at their median
                c = pj + x[m] * (m - j) - (P[m] - P[j]) + (P[i] - P[m + 1]) - x[m] * (i - 1 - m)
                if c < best:
                    best, opt = c, j
            cur[i] = best
            stack.append((lo, i - 1, olo, opt))
            stack.append((i + 1, hi, opt, ohi))
        prev = cur
    print(prev[n])

main()
