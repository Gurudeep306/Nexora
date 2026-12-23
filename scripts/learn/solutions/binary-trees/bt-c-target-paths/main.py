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
    k = int(data[pos])
    path, found = [], []

    def walk(x, rest):
        path.append(val[x])
        rest -= val[x]
        if L[x] == 0 and R[x] == 0 and rest == 0:
            found.append(' '.join(map(str, path)))
        if L[x]:
            walk(L[x], rest)
        if R[x]:
            walk(R[x], rest)
        path.pop()

    walk(1, k)
    print('\n'.join([str(len(found))] + found))


main()
