import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, q = int(data[0]), int(data[1])
    # Bottom-up segment tree: leaves at size .. size + n - 1, node v covers its two children.
    size = 1
    while size < n:
        size *= 2
    INF = float('inf')
    t = [INF] * (2 * size)
    for i in range(n):
        t[size + i] = int(data[2 + i])
    for v in range(size - 1, 0, -1):
        t[v] = min(t[2 * v], t[2 * v + 1])
    out = []
    pos = 2 + n
    for _ in range(q):
        k, u, v = data[pos], int(data[pos + 1]), int(data[pos + 2])
        pos += 3
        if k == b'1':
            i = size + u - 1
            t[i] = v
            i //= 2
            while i:                              # recompute the ancestors
                t[i] = min(t[2 * i], t[2 * i + 1])
                i //= 2
        else:
            lo, hi, best = size + u - 1, size + v, INF   # half-open [lo, hi)
            while lo < hi:
                if lo & 1:                        # lo is a right child: take it, step past it
                    best = min(best, t[lo]); lo += 1
                if hi & 1:                        # hi - 1 is a left boundary node: take it
                    hi -= 1; best = min(best, t[hi])
                lo //= 2; hi //= 2
            out.append(best)
    print('\n'.join(map(str, out)))


main()
