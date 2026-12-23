import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, q = int(data[0]), int(data[1])
    a = [0] + list(map(int, data[2:2 + n]))
    t = [0] * (4 * n)                             # maximum of each node's range

    def build(v, lo, hi):
        if lo == hi:
            t[v] = a[lo]; return
        m = (lo + hi) // 2
        build(2 * v, lo, m); build(2 * v + 1, m + 1, hi)
        t[v] = max(t[2 * v], t[2 * v + 1])

    def update(v, lo, hi, i, x):
        if lo == hi:
            t[v] = x; return
        m = (lo + hi) // 2
        if i <= m: update(2 * v, lo, m, i, x)
        else: update(2 * v + 1, m + 1, hi, i, x)
        t[v] = max(t[2 * v], t[2 * v + 1])

    def find(v, lo, hi, l, x):                    # smallest i >= l in lo..hi with a[i] >= x
        if hi < l or t[v] < x: return -1          # nothing here can qualify
        if lo == hi: return lo
        m = (lo + hi) // 2
        r = find(2 * v, lo, m, l, x)              # left first: positions in order
        return r if r != -1 else find(2 * v + 1, m + 1, hi, l, x)

    build(1, 1, n)
    out = []
    pos = 2 + n
    for _ in range(q):
        k, u, v = data[pos], int(data[pos + 1]), int(data[pos + 2])
        pos += 3
        if k == b'1':
            update(1, 1, n, u, v)
        else:
            out.append(find(1, 1, n, u, v))
    print('\n'.join(map(str, out)))


main()
