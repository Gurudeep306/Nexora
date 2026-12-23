import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, q = int(data[0]), int(data[1])
    N = n + 1
    B1 = [0] * (N + 1)                            # d[j]
    B2 = [0] * (N + 1)                            # d[j] * j

    def upd(b, i, v):
        while i <= N:
            b[i] += v
            i += i & -i

    def pre(b, i):
        s = 0
        while i > 0:
            s += b[i]
            i -= i & -i
        return s

    def range_add(l, r, x):
        upd(B1, l, x); upd(B1, r + 1, -x)
        upd(B2, l, x * l); upd(B2, r + 1, -x * (r + 1))

    def S(i):                                     # a[1] + ... + a[i]
        return (i + 1) * pre(B1, i) - pre(B2, i)

    for i in range(1, n + 1):
        range_add(i, i, int(data[1 + i]))
    out = []
    pos = 2 + n
    for _ in range(q):
        t, l, r = data[pos], int(data[pos + 1]), int(data[pos + 2])
        if t == b'1':
            range_add(l, r, int(data[pos + 3]))
            pos += 4
        else:
            out.append(S(r) - S(l - 1))
            pos += 3
    print('\n'.join(map(str, out)))


main()
