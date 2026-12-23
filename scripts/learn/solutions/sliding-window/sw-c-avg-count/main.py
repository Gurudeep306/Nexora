import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, k, t = v[0], v[1], v[2]
    a = v[3:3 + n]
    need = k * t
    s = sum(a[:k])
    cnt = 1 if s >= need else 0
    for r in range(k, n):
        s += a[r] - a[r - k]
        if s >= need:
            cnt += 1
    print(cnt)


main()
