import sys


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    key, L, R, H = [], [], [], []

    def h(x):
        return H[x] if x >= 0 else 0

    def upd(x):
        H[x] = 1 + max(h(L[x]), h(R[x]))

    def rot_right(y):
        x = L[y]
        L[y] = R[x]
        R[x] = y
        upd(y)
        upd(x)
        return x

    def rot_left(x):
        y = R[x]
        R[x] = L[y]
        L[y] = x
        upd(x)
        upd(y)
        return y

    def insert(x, k):
        if x < 0:
            key.append(k)
            L.append(-1)
            R.append(-1)
            H.append(1)
            return len(key) - 1
        if k < key[x]:
            L[x] = insert(L[x], k)
        else:
            R[x] = insert(R[x], k)
        upd(x)
        bal = h(L[x]) - h(R[x])
        if bal > 1:
            if k > key[L[x]]:
                L[x] = rot_left(L[x])  # left-right: first make it a straight line
            return rot_right(x)
        if bal < -1:
            if k < key[R[x]]:
                R[x] = rot_right(R[x])  # right-left
            return rot_left(x)
        return x

    root = -1
    for t in data[1:1 + n]:
        root = insert(root, int(t))
    out, st = [], [root]
    while st:
        x = st.pop()
        out.append(key[x])
        if R[x] >= 0:
            st.append(R[x])
        if L[x] >= 0:
            st.append(L[x])
    print(H[root])
    print(' '.join(map(str, out)))


main()
