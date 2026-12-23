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
    cams = 0

    def state(x):
        nonlocal cams
        if x == 0:
            return 2
        a = state(L[x])
        b = state(R[x])
        if a == 0 or b == 0:
            cams += 1
            return 1
        if a == 1 or b == 1:
            return 2
        return 0

    if state(1) == 0:
        cams += 1
    print(cams)


main()
