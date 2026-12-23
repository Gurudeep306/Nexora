import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, a = v[0], v[1:1 + v[0]]
    best = 0
    stack = [(0, n - 1, 1)]
    while stack:
        lo, hi, d = stack.pop()
        if lo >= hi:
            continue
        best = max(best, d)
        p, i = a[hi], lo - 1
        for j in range(lo, hi):
            if a[j] <= p:
                i += 1
                a[i], a[j] = a[j], a[i]
        a[i + 1], a[hi] = a[hi], a[i + 1]
        stack.append((i + 2, hi, d + 1))
        stack.append((lo, i, d + 1))
    print(best)


main()
