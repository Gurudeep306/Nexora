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
    h0, st = 0, [(0, 1)]
    while st:
        x, d = st.pop()
        h0 = max(h0, d)
        if L[x] >= 0:
            st.append((L[x], d + 1))
        if R[x] >= 0:
            st.append((R[x], d + 1))

    srt, st, cur = [], [], 0  # inorder: the keys in increasing order
    while cur >= 0 or st:
        while cur >= 0:
            st.append(cur)
            cur = L[cur]
        cur = st.pop()
        srt.append(key[cur])
        cur = R[cur]

    # rebuild: middle as root; each range remembers its depth
    h1, out, st = 0, [], [(0, n - 1, 1)]
    while st:
        lo, hi, d = st.pop()
        if lo > hi:
            continue
        m = (lo + hi) // 2
        h1 = max(h1, d)
        out.append(srt[m])
        st.append((m + 1, hi, d + 1))
        st.append((lo, m - 1, d + 1))
    print(h0, h1)
    print(' '.join(map(str, out)))


main()
