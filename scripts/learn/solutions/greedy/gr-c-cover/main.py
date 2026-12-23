import sys

def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, T = v[0], v[1]
    c = sorted((v[2 + 2 * i], v[3 + 2 * i]) for i in range(n))   # by start
    covered = used = k = 0
    while covered < T:
        best = covered
        while k < n and c[k][0] <= covered:
            best = max(best, c[k][1])
            k += 1
        if best == covered:          # nothing crosses covered
            print(-1)
            return
        covered = best
        used += 1
    print(used)

main()
