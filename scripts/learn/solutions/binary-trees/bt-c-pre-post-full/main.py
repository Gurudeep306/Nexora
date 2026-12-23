import sys

sys.setrecursionlimit(10000)


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    pre = data[1:1 + n]
    post = data[1 + n:1 + 2 * n]
    where = {v: i for i, v in enumerate(post)}
    out = []

    def build(a, b, c):
        if a > b:
            return
        if a == b:
            out.append(pre[a].decode())
            return
        k = where[pre[a + 1]] - c + 1
        build(a + 1, a + k, c)
        out.append(pre[a].decode())
        build(a + k + 1, b, c + k)

    build(0, n - 1, 0)
    print(' '.join(out))


main()
