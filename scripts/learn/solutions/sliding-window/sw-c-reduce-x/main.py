import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, x = v[0], v[1]
    a = v[2:2 + n]
    target = sum(a) - x
    if target < 0:
        print(-1)
        return
    s = l = 0
    best = 0 if target == 0 else -1
    for r in range(n):
        s += a[r]
        while s > target and l <= r:
            s -= a[l]
            l += 1
        if s == target and r - l + 1 > best:
            best = r - l + 1
    print(-1 if best < 0 else n - best)


main()
