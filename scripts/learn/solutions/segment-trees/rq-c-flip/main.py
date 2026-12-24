import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, q, s = int(data[0]), int(data[1]), data[2]
    ones = [0] * (4 * n)                          # switches on in the range
    fl = [0] * (4 * n)                            # pending flip for the children

    def build(v, l, r):
        if l == r:
            ones[v] = s[l - 1] - 48; return       # bytes: '0' is 48
        m = (l + r) // 2
        build(2 * v, l, m); build(2 * v + 1, m + 1, r)
        ones[v] = ones[2 * v] + ones[2 * v + 1]

    def push(v, l, m, r):
        if fl[v]:
            ones[2 * v] = (m - l + 1) - ones[2 * v]; fl[2 * v] ^= 1
            ones[2 * v + 1] = (r - m) - ones[2 * v + 1]; fl[2 * v + 1] ^= 1
            fl[v] = 0

    def flip(v, l, r, ql, qr):
        if qr < l or r < ql: return
        if ql <= l and r <= qr:
            ones[v] = (r - l + 1) - ones[v]; fl[v] ^= 1; return
        m = (l + r) // 2
        push(v, l, m, r)
        flip(2 * v, l, m, ql, qr); flip(2 * v + 1, m + 1, r, ql, qr)
        ones[v] = ones[2 * v] + ones[2 * v + 1]

    def count(v, l, r, ql, qr):
        if qr < l or r < ql: return 0
        if ql <= l and r <= qr: return ones[v]
        m = (l + r) // 2
        push(v, l, m, r)
        return count(2 * v, l, m, ql, qr) + count(2 * v + 1, m + 1, r, ql, qr)

    build(1, 1, n)
    out = []
    pos = 3
    for _ in range(q):
        k, l, r = data[pos], int(data[pos + 1]), int(data[pos + 2])
        pos += 3
        if k == b'1':
            flip(1, 1, n, l, r)
        else:
            out.append(count(1, 1, n, l, r))
    print('\n'.join(map(str, out)))


main()
