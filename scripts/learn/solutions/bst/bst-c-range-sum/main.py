import sys


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    key = [int(x) for x in data[1:1 + n]]
    pos = 1 + n  # the next unread token
    # node i holds key[i]; L[i] and R[i] are its children (-1 = none); node 0 is the root
    L = [-1] * n
    R = [-1] * n
    for i in range(1, n):  # insert the keys in input order
        k = key[i]
        cur = 0
        while True:
            if k < key[cur]:
                if L[cur] < 0:
                    L[cur] = i
                    break
                cur = L[cur]
            else:
                if R[cur] < 0:
                    R[cur] = i
                    break
                cur = R[cur]
    q = int(data[pos])
    out = []
    for i in range(q):
        lo, hi = int(data[pos + 1 + 2 * i]), int(data[pos + 2 + 2 * i])
        total, st = 0, [0]
        while st:
            x = st.pop()
            k = key[x]
            if k < lo:
                if R[x] >= 0:
                    st.append(R[x])
            elif k > hi:
                if L[x] >= 0:
                    st.append(L[x])
            else:
                total += k
                if L[x] >= 0:
                    st.append(L[x])
                if R[x] >= 0:
                    st.append(R[x])
        out.append(str(total))
    print('\n'.join(out))


main()
