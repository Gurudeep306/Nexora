import sys


def merge(L, R):                                  # (sum, pre, suf, best)
    return (L[0] + R[0], max(L[1], L[0] + R[1]), max(R[2], R[0] + L[2]), max(L[3], R[3], L[2] + R[1]))


def main():
    data = sys.stdin.buffer.read().split()
    n, q = int(data[0]), int(data[1])
    t = [None] * (4 * n)

    def build(v, l, r):
        if l == r:
            x = int(data[1 + l]); t[v] = (x, x, x, x); return
        m = (l + r) // 2
        build(2 * v, l, m); build(2 * v + 1, m + 1, r)
        t[v] = merge(t[2 * v], t[2 * v + 1])

    def update(v, l, r, i, x):
        if l == r:
            t[v] = (x, x, x, x); return
        m = (l + r) // 2
        if i <= m: update(2 * v, l, m, i, x)
        else: update(2 * v + 1, m + 1, r, i, x)
        t[v] = merge(t[2 * v], t[2 * v + 1])

    def query(v, l, r, ql, qr):                   # ql..qr overlaps l..r
        if ql <= l and r <= qr: return t[v]
        m = (l + r) // 2
        if qr <= m: return query(2 * v, l, m, ql, qr)
        if ql > m: return query(2 * v + 1, m + 1, r, ql, qr)
        return merge(query(2 * v, l, m, ql, qr), query(2 * v + 1, m + 1, r, ql, qr))   # left before right

    build(1, 1, n)
    out = []
    pos = 2 + n
    for _ in range(q):
        k, u, v = data[pos], int(data[pos + 1]), int(data[pos + 2])
        pos += 3
        if k == b'1':
            update(1, 1, n, u, v)
        else:
            out.append(query(1, 1, n, u, v)[3])
    print('\n'.join(map(str, out)))


main()
