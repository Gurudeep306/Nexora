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
    items = []
    q = [(1, 0, 0)]
    for x, c, r in q:  # the list grows while we walk it: a queue
        items.append((c, r, val[x]))
        if L[x]:
            q.append((L[x], c - 1, r + 1))
        if R[x]:
            q.append((R[x], c + 1, r + 1))
    items.sort()
    lines, row = [], []
    for i, (c, r, v) in enumerate(items):
        row.append(str(v))
        if i + 1 == len(items) or items[i + 1][0] != c:
            lines.append(' '.join(row))
            row = []
    print('\n'.join(lines))


main()
