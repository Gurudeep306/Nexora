import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n = v[0]
    a = v[1:1 + n]
    swaps = 0
    for i in range(n - 1):
        rest = a[i:]
        m = i + rest.index(min(rest))   # index() finds the leftmost minimum
        if m != i:
            a[i], a[m] = a[m], a[i]
            swaps += 1
    print(swaps)


main()
