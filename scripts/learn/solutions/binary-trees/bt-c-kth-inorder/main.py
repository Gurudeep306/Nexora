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
    k = int(data[pos])
    seen = 0
    cur = 1
    while cur:
        if L[cur] == 0:
            seen += 1
            if seen == k:
                print(val[cur])
                return
            cur = R[cur]
            continue
        pre = L[cur]
        while R[pre] and R[pre] != cur:
            pre = R[pre]
        if R[pre] == 0:
            R[pre] = cur  # thread back to cur
            cur = L[cur]
        else:
            R[pre] = 0  # left side done: remove the thread
            seen += 1
            if seen == k:
                print(val[cur])
                return
            cur = R[cur]


main()
