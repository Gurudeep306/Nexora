import sys

sys.setrecursionlimit(10000)


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    pre = data[1:1 + n]
    ino = data[1 + n:1 + 2 * n]
    where = {v: i for i, v in enumerate(ino)}
    out = []
    p = 0

    def build(lo, hi):
        nonlocal p
        if lo > hi:
            return
        root = pre[p]
        p += 1
        m = where[root]
        build(lo, m - 1)
        build(m + 1, hi)
        out.append(root.decode())

    build(0, n - 1)
    print(' '.join(out))


main()
