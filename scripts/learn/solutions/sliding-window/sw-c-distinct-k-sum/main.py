import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, k = v[0], v[1]
    a = v[2:2 + n]
    cnt = [0] * 100001
    distinct = s = 0
    best = -1
    for r in range(n):
        x = a[r]
        if cnt[x] == 0:
            distinct += 1
        cnt[x] += 1
        s += x
        if r >= k:
            d = a[r - k]
            cnt[d] -= 1
            if cnt[d] == 0:
                distinct -= 1
            s -= d
        if r >= k - 1 and distinct == k and s > best:
            best = s
    print(best)


main()
