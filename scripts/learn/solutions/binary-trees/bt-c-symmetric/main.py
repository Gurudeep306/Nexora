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
    def mirror(a, b):
        if a == 0 or b == 0:
            return a == b
        if val[a] != val[b]:
            return False
        return mirror(L[a], R[b]) and mirror(R[a], L[b])

    print('YES' if mirror(L[1], R[1]) else 'NO')


main()
