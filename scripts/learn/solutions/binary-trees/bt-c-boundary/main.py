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
    def leaf(x):
        return L[x] == 0 and R[x] == 0

    out = [val[1]]
    if not leaf(1):
        x = L[1]
        while x and not leaf(x):
            out.append(val[x])
            x = L[x] if L[x] else R[x]

        def leaves(x):
            if x == 0:
                return
            if leaf(x):
                out.append(val[x])
                return
            leaves(L[x])
            leaves(R[x])

        leaves(1)
        right = []
        x = R[1]
        while x and not leaf(x):
            right.append(val[x])
            x = R[x] if R[x] else L[x]
        out += right[::-1]
    print(' '.join(map(str, out)))


main()
