import sys

def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, g = v[0], v[1]
    P = [0] * (n + 1)
    for i in range(n):
        P[i + 1] = P[i] + v[2 + i]
    INF = float('inf')
    prev = [INF] * (n + 1)
    prev[0] = 0
    for _ in range(g):
        cur = [INF] * (n + 1)
        stack = [(1, n, 0, n - 1)]
        while stack:
            lo, hi, olo, ohi = stack.pop()
            if lo > hi:
                continue
            mid = (lo + hi) // 2
            Pm = P[mid]
            best, opt = INF, olo
            for j in range(olo, min(mid - 1, ohi) + 1):
                pj = prev[j]
                if pj == INF:
                    continue
                s = Pm - P[j]
                c = pj + s * s          # one day doing tasks j..mid-1
                if c < best:
                    best, opt = c, j
            cur[mid] = best
            stack.append((lo, mid - 1, olo, opt))   # the best split never moves left
            stack.append((mid + 1, hi, opt, ohi))
        prev = cur
    print(prev[n])

main()
