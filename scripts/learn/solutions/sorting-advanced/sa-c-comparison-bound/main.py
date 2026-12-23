import sys
from math import factorial


def main():
    v = list(map(int, sys.stdin.read().split()))
    out = []
    for n in v[1:1 + v[0]]:
        f, h = factorial(n), 0
        while (1 << h) < f:
            h += 1
        out.append(str(h))
    print('\n'.join(out))


main()
