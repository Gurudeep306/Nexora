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
    ino, st, cur = [], [], 1
    while cur or st:
        while cur:
            st.append(cur)
            cur = L[cur]
        cur = st.pop()
        ino.append(val[cur])
        cur = R[cur]

    first = second = None
    for i in range(1, n):
        if ino[i - 1] > ino[i]:
            if first is None:
                first = ino[i - 1]
            second = ino[i]
    print(min(first, second), max(first, second))


main()
