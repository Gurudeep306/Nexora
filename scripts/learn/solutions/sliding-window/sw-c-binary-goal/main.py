import sys


def at_most(a, g):
    if g < 0:
        return 0
    s = l = count = 0
    for r in range(len(a)):
        s += a[r]
        while s > g:
            s -= a[l]
            l += 1
        count += r - l + 1
    return count


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, g = v[0], v[1]
    a = v[2:2 + n]
    print(at_most(a, g) - at_most(a, g - 1))


main()
