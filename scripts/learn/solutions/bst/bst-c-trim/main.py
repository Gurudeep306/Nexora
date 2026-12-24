import sys

sys.setrecursionlimit(10000)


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
    lo, hi = int(data[pos]), int(data[pos + 1])

    def trim(x):
        while x >= 0 and not (lo <= key[x] <= hi):
            x = R[x] if key[x] < lo else L[x]
        if x < 0:
            return -1
        L[x] = trim(L[x])
        R[x] = trim(R[x])
        return x

    root = trim(0)
    if root < 0:
        print('EMPTY')
        return
    out, st = [], [root]
    while st:
        x = st.pop()
        out.append(key[x])
        if R[x] >= 0:
            st.append(R[x])
        if L[x] >= 0:
            st.append(L[x])
    print(' '.join(map(str, out)))


main()
