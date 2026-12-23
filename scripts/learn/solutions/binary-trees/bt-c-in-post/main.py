import sys

sys.setrecursionlimit(10000)


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    ino = data[1:1 + n]
    post = data[1 + n:1 + 2 * n]
    where = {v: i for i, v in enumerate(ino)}
    lc = [-1] * n
    rc = [-1] * n
    p = n - 1

    def build(lo, hi):
        nonlocal p
        if lo > hi:
            return -1
        m = where[post[p]]
        p -= 1
        rc[m] = build(m + 1, hi)
        lc[m] = build(lo, m - 1)
        return m

    out = []

    def preorder(x):
        if x < 0:
            return
        out.append(ino[x].decode())
        preorder(lc[x])
        preorder(rc[x])

    preorder(build(0, n - 1))
    print(' '.join(out))


main()
