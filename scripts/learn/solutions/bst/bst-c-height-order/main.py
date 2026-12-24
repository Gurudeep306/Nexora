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
    depth = [1] * n
    st = [0]
    while st:  # parents before children: depth = parent's depth + 1
        x = st.pop()
        for c in (L[x], R[x]):
            if c >= 0:
                depth[c] = depth[x] + 1
                st.append(c)
    h = max(depth)
    cnt = [0] * (h + 1)
    for d in depth:
        cnt[d] += 1
    print(h)
    print(' '.join(map(str, cnt[1:])))


main()
