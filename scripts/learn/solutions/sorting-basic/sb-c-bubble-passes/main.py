import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n = v[0]
    a = v[1:1 + n]
    if n == 1:
        print(0)
        return
    order = sorted(range(n), key=lambda i: a[i])   # Python's sort is stable
    d = max(i - p for p, i in enumerate(order))
    print(min(d + 1, n - 1))


main()
