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
    seen = {0: 1}
    cnt = 0

    def walk(x, run):
        nonlocal cnt
        run += val[x]
        cnt += seen.get(run - k, 0)
        seen[run] = seen.get(run, 0) + 1
        if L[x]:
            walk(L[x], run)
        if R[x]:
            walk(R[x], run)
        seen[run] -= 1

    walk(1, 0)
    print(cnt)


main()
