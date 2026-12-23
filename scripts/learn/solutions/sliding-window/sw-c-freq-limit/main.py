import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, k = v[0], v[1]
    a = v[2:2 + n]
    cnt = {}
    l = best = 0
    for r in range(n):
        x = a[r]
        cnt[x] = cnt.get(x, 0) + 1
        while cnt[x] > k:
            cnt[a[l]] -= 1
            l += 1
        if r - l + 1 > best:
            best = r - l + 1
    print(best)


main()
