import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, m = int(data[0]), int(data[1])
    size = 1
    while size < n:
        size *= 2
    t = [0] * (2 * size)                          # maximum free rooms in each node's range
    for i in range(n):
        t[size + i] = int(data[2 + i])
    for v in range(size - 1, 0, -1):
        t[v] = max(t[2 * v], t[2 * v + 1])
    out = []
    for j in range(m):
        r = int(data[2 + n + j])
        if t[1] < r:
            out.append(0)
            continue
        v = 1
        while v < size:                           # leftmost child that fits
            v = 2 * v if t[2 * v] >= r else 2 * v + 1
        out.append(v - size + 1)
        t[v] -= r
        v //= 2
        while v:
            t[v] = max(t[2 * v], t[2 * v + 1])
            v //= 2
    print(' '.join(map(str, out)))


main()
