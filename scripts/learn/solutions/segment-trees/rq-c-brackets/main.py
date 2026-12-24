import sys


def merge(L, R):                                  # (pairs, open, close)
    m = min(L[1], R[2])                           # left's open brackets close the right's
    return (L[0] + R[0] + m, L[1] + R[1] - m, L[2] + R[2] - m)


def main():
    data = sys.stdin.buffer.read().split()
    s, q = data[0], int(data[1])
    n, size = len(s), 1
    while size < n:
        size *= 2
    Z = (0, 0, 0)
    t = [Z] * (2 * size)
    OPEN, CLOSE = (0, 1, 0), (0, 0, 1)
    for i in range(n):
        t[size + i] = OPEN if s[i] == 40 else CLOSE   # bytes: '(' is 40
    for v in range(size - 1, 0, -1):
        t[v] = merge(t[2 * v], t[2 * v + 1])
    out = []
    for k in range(q):
        l, r = int(data[2 + 2 * k]), int(data[3 + 2 * k])
        left, right = Z, Z                        # results from the two sides, kept in order
        lo, hi = size + l - 1, size + r
        while lo < hi:
            if lo & 1:
                left = merge(left, t[lo]); lo += 1
            if hi & 1:
                hi -= 1; right = merge(t[hi], right)
            lo //= 2; hi //= 2
        out.append(2 * merge(left, right)[0])
    print('\n'.join(map(str, out)))


main()
