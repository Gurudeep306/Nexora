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
    # a children-first order: reversed (node, right, left) preorder
    ordr, st = [], [1]
    while st:
        x = st.pop()
        ordr.append(x)
        if L[x]:
            st.append(L[x])
        if R[x]:
            st.append(R[x])
    ok = [False] * (n + 1)
    sz = [0] * (n + 1)
    mn = [0] * (n + 1)
    mx = [0] * (n + 1)
    best = 0
    for x in reversed(ordr):
        l, r = L[x], R[x]
        ok[x] = (not l or (ok[l] and mx[l] < val[x])) and (not r or (ok[r] and mn[r] > val[x]))
        sz[x] = 1 + sz[l] + sz[r]
        mn[x] = min(mn[l], val[x]) if l else val[x]
        mx[x] = max(mx[r], val[x]) if r else val[x]
        if ok[x]:
            best = max(best, sz[x])
    print(best)


main()
