import sys
from math import gcd


def main():
    data = sys.stdin.buffer.read().split()
    n, q = int(data[0]), int(data[1])
    size = 1
    while size < n:
        size *= 2
    t = [0] * (2 * size)                          # gcd of each node's range; 0 is the identity
    for i in range(n):
        t[size + i] = int(data[2 + i])
    for v in range(size - 1, 0, -1):
        t[v] = gcd(t[2 * v], t[2 * v + 1])
    out = []
    pos = 2 + n
    for _ in range(q):
        k, u, v = data[pos], int(data[pos + 1]), int(data[pos + 2])
        pos += 3
        if k == b'1':
            i = size + u - 1
            t[i] = v
            i //= 2
            while i:
                t[i] = gcd(t[2 * i], t[2 * i + 1])
                i //= 2
        else:
            g, lo, hi = 0, size + u - 1, size + v   # half-open [lo, hi), bottom-up
            while lo < hi:
                if lo & 1:
                    g = gcd(g, t[lo]); lo += 1
                if hi & 1:
                    hi -= 1; g = gcd(g, t[hi])
                lo //= 2; hi //= 2
            out.append(g)
    print('\n'.join(map(str, out)))


main()
