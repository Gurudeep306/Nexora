import sys

sys.setrecursionlimit(10000)


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    # node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root
    val = [0] * (n + 1)
    L = [0] * (n + 1)
    R = [0] * (n + 1)
    for i in range(1, n + 1):
        val[i] = int(data[3 * i - 2])
        L[i] = int(data[3 * i - 1])
        R[i] = int(data[3 * i])
    pos = 3 * n + 1  # the next unread token
    def invert(x):
        if x == 0:
            return
        L[x], R[x] = R[x], L[x]
        invert(L[x])
        invert(R[x])

    out = []
    def pre(x):
        if x == 0:
            return
        out.append(val[x])
        pre(L[x])
        pre(R[x])

    invert(1)
    pre(1)
    print(' '.join(map(str, out)))


main()
