import sys
from collections import Counter


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n = v[0]
    a = v[1:1 + n]
    c = Counter(a)
    order = sorted(c, key=lambda x: (-c[x], x))
    out = []
    for x in order:
        out.extend([x] * c[x])
    print(' '.join(map(str, out)))


main()
