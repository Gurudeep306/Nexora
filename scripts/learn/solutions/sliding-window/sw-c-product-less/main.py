import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, k = v[0], v[1]
    a = v[2:2 + n]
    if k <= 1:
        print(0)
        return
    prod = 1
    l = count = 0
    for r in range(n):
        prod *= a[r]
        while prod >= k:
            prod //= a[l]
            l += 1
        count += r - l + 1
    print(count)


main()
