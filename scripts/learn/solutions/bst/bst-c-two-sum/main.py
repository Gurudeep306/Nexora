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
    srt, st, cur = [], [], 0  # inorder: the keys in increasing order
    while cur >= 0 or st:
        while cur >= 0:
            st.append(cur)
            cur = L[cur]
        cur = st.pop()
        srt.append(key[cur])
        cur = R[cur]

    q = int(data[pos])
    out = []
    for t in data[pos + 1:pos + 1 + q]:
        x = int(t)
        i, j, ok = 0, n - 1, False
        while i < j:
            s = srt[i] + srt[j]
            if s == x:
                ok = True
                break
            if s < x:
                i += 1
            else:
                j -= 1
        out.append('YES' if ok else 'NO')
    print('\n'.join(out))


main()
