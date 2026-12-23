import sys
from bisect import insort


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n = v[0]
    s = []
    out = []
    for x in v[1:1 + n]:
        insort(s, x)
        out.append(s[(len(s) - 1) // 2])
    print(' '.join(map(str, out)))


main()
