import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, q = int(data[0]), int(data[1])
    a = [0] + list(map(int, data[2:2 + n]))
    sm = [0] * (4 * n)                            # sum of the range
    sv = [None] * (4 * n)                         # pending set value, or None
    ad = [0] * (4 * n)                            # pending add

    def set_all(v, ln, x):
        sm[v] = x * ln; sv[v] = x; ad[v] = 0

    def add_all(v, ln, x):
        sm[v] += x * ln
        if sv[v] is not None: sv[v] += x          # fold an add into a pending set
        else: ad[v] += x

    def push(v, l, m, r):
        if sv[v] is not None:
            set_all(2 * v, m - l + 1, sv[v]); set_all(2 * v + 1, r - m, sv[v]); sv[v] = None
        if ad[v]:
            add_all(2 * v, m - l + 1, ad[v]); add_all(2 * v + 1, r - m, ad[v]); ad[v] = 0

    def build(v, l, r):
        if l == r:
            sm[v] = a[l]; return
        m = (l + r) // 2
        build(2 * v, l, m); build(2 * v + 1, m + 1, r)
        sm[v] = sm[2 * v] + sm[2 * v + 1]

    def update(v, l, r, ql, qr, kind, x):
        if qr < l or r < ql: return
        if ql <= l and r <= qr:
            (add_all if kind == b'1' else set_all)(v, r - l + 1, x); return
        m = (l + r) // 2
        push(v, l, m, r)
        update(2 * v, l, m, ql, qr, kind, x); update(2 * v + 1, m + 1, r, ql, qr, kind, x)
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
        if k == b'3':
            out.append(query(1, 1, n, l, r)); pos += 3
        else:
            update(1, 1, n, l, r, k, int(data[pos + 3])); pos += 4
    print('\n'.join(map(str, out)))


main()
