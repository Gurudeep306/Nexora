import sys
from collections import deque


def main():
    data = sys.stdin.buffer.read().split()
    m = int(data[0])
    tok = data[1:1 + m]
    val, L, R = [], [], []

    def make(s):
        val.append(int(s))
        L.append(-1)
        R.append(-1)
        return len(val) - 1

    # rebuild: each parent in the queue takes the next two entries
    q = deque([make(tok[0])])
    i = 1
    while q and i < m:
        p = q.popleft()
        if tok[i] != b'null':
            L[p] = make(tok[i])
            q.append(L[p])
        i += 1
        if i < m and tok[i] != b'null':
            R[p] = make(tok[i])
            q.append(R[p])
        i += 1

    # preorder with an explicit stack (the tree may be deep)
    out, st = [], [0]
    while st:
        x = st.pop()
        out.append(val[x])
        if R[x] >= 0:
            st.append(R[x])
        if L[x] >= 0:
            st.append(L[x])
    print(' '.join(map(str, out)))


main()
