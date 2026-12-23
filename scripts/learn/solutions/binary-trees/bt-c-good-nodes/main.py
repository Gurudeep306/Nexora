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
    def count_good(x, best):
        if x == 0:
            return 0
        good = 1 if val[x] >= best else 0
        b2 = max(best, val[x])
        return good + count_good(L[x], b2) + count_good(R[x], b2)

    print(count_good(1, float('-inf')))


main()
