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
    best = None

    def arm(x):
        nonlocal best
        if x == 0:
            return 0
        a = max(0, arm(L[x]))
        b = max(0, arm(R[x]))
        cur = val[x] + a + b
        if best is None or cur > best:
            best = cur
        return val[x] + max(a, b)

    arm(1)
    print(best)


main()
