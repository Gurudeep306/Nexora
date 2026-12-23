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
    best = 0

    def arm(x):
        nonlocal best
        if x == 0:
            return 0
        la = arm(L[x])
        ra = arm(R[x])
        a = la + 1 if L[x] and val[L[x]] == val[x] else 0
        b = ra + 1 if R[x] and val[R[x]] == val[x] else 0
        best = max(best, a + b)
        return max(a, b)

    arm(1)
    print(best)


main()
