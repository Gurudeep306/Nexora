import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, q = int(data[0]), int(data[1])
    a = [0] + list(map(int, data[2:2 + n]))
    sm = [0] * (4 * n)                            # sum of the range
    tag = [None] * (4 * n)                        # the value the range is set to, or None

    def build(v, l, r):
        if l == r:
            sm[v] = a[l]; return
        m = (l + r) // 2
        build(2 * v, l, m); build(2 * v + 1, m + 1, r)
        sm[v] = sm[2 * v] + sm[2 * v + 1]

    def push(v, l, m, r):
        x = tag[v]
        if x is not None:
            sm[2 * v], tag[2 * v] = x * (m - l + 1), x
            sm[2 * v + 1], tag[2 * v + 1] = x * (r - m), x
            tag[v] = None

    def update(v, l, r, ql, qr, x):
        if qr < l or r < ql: return
        if ql <= l and r <= qr:
            sm[v], tag[v] = x * (r - l + 1), x; return
        m = (l + r) // 2
        push(v, l, m, r)
        update(2 * v, l, m, ql, qr, x); update(2 * v + 1, m + 1, r, ql, qr, x)
        sm[v] = sm[2 * v] + sm[2 * v + 1]

    def query(v, l, r, ql, qr):
        if qr < l or r < ql: return 0
        if ql <= l and r <= qr: return sm[v]
        m = (l + r) // 2
        push(v, l, m, r)
        return query(2 * v, l, m, ql, qr) + query(2 * v + 1, m + 1, r, ql, qr)

    build(1, 1, n)
    out = []
    pos = 2 + n
    for _ in range(q):
        k, l, r = data[pos], int(data[pos + 1]), int(data[pos + 2])
        if k == b'1':
            update(1, 1, n, l, r, int(data[pos + 3])); pos += 4
        else:
            out.append(query(1, 1, n, l, r)); pos += 3
    print('\n'.join(map(str, out)))


main()
