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
    x, y = int(data[pos]), int(data[pos + 1])
    par = [0] * (n + 1)
    dep = [0] * (n + 1)
    st = [1]
    while st:
        u = st.pop()
        for c in (L[u], R[u]):
            if c:
                par[c] = u
                dep[c] = dep[u] + 1
                st.append(c)
    a = val.index(x, 1)
    b = val.index(y, 1)
    print('YES' if dep[a] == dep[b] and par[a] != par[b] else 'NO')


main()
