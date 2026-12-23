import sys
from bisect import bisect_right


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n = v[0]
    s = []
    out = []
    for x in v[1:1 + n]:
        p = bisect_right(s, x)    # after any equal scores
        s.insert(p, x)
        out.append(p + 1)
    print(' '.join(map(str, out)))


main()
