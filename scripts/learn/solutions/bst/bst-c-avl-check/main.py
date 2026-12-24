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
    if any(ino[i - 1] >= ino[i] for i in range(1, n)):
        print('NO')
        return
    ordr, st = [], [1]
    while st:
        x = st.pop()
        ordr.append(x)
        if L[x]:
            st.append(L[x])
        if R[x]:
            st.append(R[x])
    h = [0] * (n + 1)
    for x in reversed(ordr):  # children before parents
        hl, hr = h[L[x]], h[R[x]]
        if abs(hl - hr) > 1:
            print('NO')
            return
        h[x] = 1 + max(hl, hr)
    print('YES')


main()
