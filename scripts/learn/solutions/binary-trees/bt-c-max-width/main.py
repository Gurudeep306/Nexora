import sys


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
    cur = [(1, 0)]
    best = 0
    while cur:
        first = cur[0][1]
        best = max(best, cur[-1][1] - first + 1)
        nxt = []
        for x, s in cur:
            s -= first
            if L[x]:
                nxt.append((L[x], 2 * s))
            if R[x]:
                nxt.append((R[x], 2 * s + 1))
        cur = nxt
    print(best)


main()
