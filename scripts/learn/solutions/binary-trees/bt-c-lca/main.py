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
    P, Q = int(data[pos]), int(data[pos + 1])

    # returns the LCA's node if both p and q are below x, else whichever of them is below x, else 0
    def lca(x):
        if x == 0:
            return 0
        if val[x] == P or val[x] == Q:
            return x
        a = lca(L[x])
        b = lca(R[x])
        if a and b:
            return x
        return a or b

    print(val[lca(1)])


main()
