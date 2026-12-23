import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, S = v[0], v[1]
    a = v[2:2 + n]
    s = l = count = 0
    for r in range(n):
        s += a[r]
        while s > S:
            s -= a[l]
            l += 1
        count += r - l + 1
    print(count)


main()
