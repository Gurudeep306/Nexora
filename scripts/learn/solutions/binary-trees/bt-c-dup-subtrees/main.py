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
    ids = {}
    sid = [0] * (n + 1)
    cnt = [0] * (n + 2)

    def go(x):
        if x == 0:
            return
        go(L[x])
        go(R[x])
        key = (sid[L[x]], val[x], sid[R[x]])
        if key not in ids:
            ids[key] = len(ids) + 1
        sid[x] = ids[key]
        cnt[sid[x]] += 1

    go(1)
    print(sum(1 for c in cnt if c >= 2))


main()
