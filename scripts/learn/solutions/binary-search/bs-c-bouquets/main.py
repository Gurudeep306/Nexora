import sys


def main():
    v = sys.stdin.buffer.read().split()
    n, m, k = int(v[0]), int(v[1]), int(v[2])
    b = list(map(int, v[3:3 + n]))
    if m * k > n:
        print(-1)
        return

    def made(day):
        cnt = run = 0
        for x in b:
            if x <= day:
                run += 1
                if run == k:
                    cnt += 1
                    run = 0
            else:
                run = 0
        return cnt

    lo, hi = min(b), max(b)
    while lo < hi:
        mid = (lo + hi) // 2
        if made(mid) >= m:
            hi = mid
        else:
            lo = mid + 1
    print(lo)


main()
