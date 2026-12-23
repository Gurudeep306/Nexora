import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, k = v[0], v[1]
    a = v[2:2 + n]
    cnt = [0] * (k + 1)
    have = l = 0
    best = n + 1
    for r in range(n):
        x = a[r]
        if x <= k:
            if cnt[x] == 0:
                have += 1
            cnt[x] += 1
        while have == k:
            if r - l + 1 < best:
                best = r - l + 1
            y = a[l]
            if y <= k:
                cnt[y] -= 1
                if cnt[y] == 0:
                    have -= 1
            l += 1
    print(-1 if best > n else best)


main()
