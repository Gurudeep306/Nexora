import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n = v[0]
    a = v[1:1 + n]
    l = zeros = best = 0
    for r in range(n):
        if a[r] == 0:
            zeros += 1
        while zeros > 1:
            if a[l] == 0:
                zeros -= 1
            l += 1
        if r - l > best:
            best = r - l
    print(best)


main()
