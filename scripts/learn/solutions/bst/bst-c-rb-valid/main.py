import sys


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    v = [0] * (n + 1)
    red = [False] * (n + 1)
    L = [0] * (n + 1)
    R = [0] * (n + 1)
    for i in range(1, n + 1):
        v[i] = int(data[4 * i - 3])
        red[i] = data[4 * i - 2] == b'R'
        L[i] = int(data[4 * i - 1])
        R[i] = int(data[4 * i])
    if red[1]:
        print('NO')
        return
    # inorder must be strictly increasing
    prev, st, cur = None, [], 1
    while cur or st:
        while cur:
            st.append(cur)
            cur = L[cur]
        cur = st.pop()
        if prev is not None and prev >= v[cur]:
            print('NO')
            return
        prev = v[cur]
        cur = R[cur]
    # children first: reversed (node, right, left) preorder
    ordr, st = [], [1]
    while st:
        x = st.pop()
        ordr.append(x)
        if L[x]:
            st.append(L[x])
        if R[x]:
            st.append(R[x])
    bh = [1] * (n + 1)  # bh[0] = 1: a missing child counts as black
    for x in reversed(ordr):
        if red[x] and ((L[x] and red[L[x]]) or (R[x] and red[R[x]])):
            print('NO')
            return
        if bh[L[x]] != bh[R[x]]:
            print('NO')
            return
        bh[x] = bh[L[x]] + (0 if red[x] else 1)
    print('YES')


main()
