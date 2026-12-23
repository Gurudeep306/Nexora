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
    st, out, cur = [], [], 1
    while cur or st:
        while cur:                 # go left as far as possible
            st.append(cur)
            cur = L[cur]
        cur = st.pop()
        out.append(val[cur])       # its left side is done
        cur = R[cur]               # then the right subtree
    print(' '.join(map(str, out)))


main()
