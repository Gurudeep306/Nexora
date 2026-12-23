import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, p = v[0], v[1]
    a = v[2:2 + n]
    x = a[p]
    ans = sum(1 for y in a if y < x) + sum(1 for y in a[:p] if y == x)
    print(ans)


main()
