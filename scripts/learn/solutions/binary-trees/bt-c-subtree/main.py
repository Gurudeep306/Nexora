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
    m = int(data[pos])
    pos += 1
    val2 = [0] * (m + 1)
    L2 = [0] * (m + 1)
    R2 = [0] * (m + 1)
    for i in range(1, m + 1):
        val2[i], L2[i], R2[i] = int(data[pos]), int(data[pos + 1]), int(data[pos + 2])
        pos += 3

    def same(x, y):
        if x == 0 or y == 0:
            return x == y
        if val[x] != val2[y]:
            return False
        return same(L[x], L2[y]) and same(R[x], R2[y])

    print('YES' if any(same(x, 1) for x in range(1, n + 1)) else 'NO')


main()
