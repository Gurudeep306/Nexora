import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, q = int(data[0]), int(data[1])
    a = [0] + list(map(int, data[2:2 + n]))
    mn = [0] * (4 * n)                            # minimum of the range
    lz = [0] * (4 * n)                            # add the children still owe
    INF = float('inf')

    def build(v, l, r):
        if l == r:
            mn[v] = a[l]; return
        m = (l + r) // 2
        build(2 * v, l, m); build(2 * v + 1, m + 1, r)
        mn[v] = min(mn[2 * v], mn[2 * v + 1])

    def push(v):
        x = lz[v]
        if x:
            for c in (2 * v, 2 * v + 1):
                mn[c] += x; lz[c] += x
            lz[v] = 0

    def update(v, l, r, ql, qr, x):
        if qr < l or r < ql: return
        if ql <= l and r <= qr:                   # the whole node shifts by x
            mn[v] += x; lz[v] += x; return
        push(v)
        m = (l + r) // 2
        update(2 * v, l, m, ql, qr, x); update(2 * v + 1, m + 1, r, ql, qr, x)
        mn[v] = min(mn[2 * v], mn[2 * v + 1])

    def query(v, l, r, ql, qr):
        if qr < l or r < ql: return INF
        if ql <= l and r <= qr: return mn[v]
        push(v)
        m = (l + r) // 2
        return min(query(2 * v, l, m, ql, qr), query(2 * v + 1, m + 1, r, ql, qr))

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
