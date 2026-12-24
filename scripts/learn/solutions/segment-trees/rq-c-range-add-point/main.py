import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, q = int(data[0]), int(data[1])
    N = n + 1
    fw = [0] * (N + 1)                            # Fenwick tree over the differences

    def add(i, d):
        while i <= N:
            fw[i] += d
            i += i & -i

    prev = 0
    for i in range(1, n + 1):
        x = int(data[1 + i])
        add(i, x - prev)                          # d[i] = a[i] - a[i - 1]
        prev = x
    out = []
    pos = 2 + n
    for _ in range(q):
        if data[pos] == b'1':
            l, r, x = int(data[pos + 1]), int(data[pos + 2]), int(data[pos + 3])
            pos += 4
            add(l, x)                             # the jump up at l
            add(r + 1, -x)                        # and back down after r
        else:
            i = int(data[pos + 1])
            pos += 2
            s = 0
            while i > 0:
                s += fw[i]
                i -= i & -i
            out.append(s)
    print('\n'.join(map(str, out)))


main()
