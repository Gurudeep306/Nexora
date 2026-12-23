import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, k = v[0], v[1]
    a = v[2:2 + n]
    total = sum(a)
    w = n - k
    if w == 0:
        print(total)
        return
    s = sum(a[:w])
    low = s
    for r in range(w, n):
        s += a[r] - a[r - w]
        if s < low:
            low = s
    print(total - low)


main()
