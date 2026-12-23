import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n = v[0]
    a = v[1:1 + n]
    m = sum(a)
    if m == 0:
        print(0)
        return
    z = a[:m].count(0)
    best = z
    for s in range(1, n):
        if a[(s + m - 1) % n] == 0:
            z += 1
        if a[s - 1] == 0:
            z -= 1
        if z < best:
            best = z
    print(best)


main()
