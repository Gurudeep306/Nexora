import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n = v[0]
    a = v[1:1 + n]
    inside = [False] * 10001
    s = best = l = 0
    for r in range(n):
        x = a[r]
        while inside[x]:
            inside[a[l]] = False
            s -= a[l]
            l += 1
        inside[x] = True
        s += x
        if s > best:
            best = s
    print(best)


main()
