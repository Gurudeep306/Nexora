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
    cur = [1]
    level = 0
    out = []

    while cur:
        level += 1
        row = [str(val[x]) for x in cur]
        if level % 2 == 0:
            row.reverse()
        out.append(' '.join(row))
        nxt = []
        for x in cur:
            if L[x]:
                nxt.append(L[x])
            if R[x]:
                nxt.append(R[x])
        cur = nxt
    print('\n'.join(out))


main()
