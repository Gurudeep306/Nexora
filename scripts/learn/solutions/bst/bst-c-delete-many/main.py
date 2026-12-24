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
    root = 0

    def erase(x):
        nonlocal root
        z, pz = root, -1
        while key[z] != x:
            pz = z
            z = L[z] if x < key[z] else R[z]
        if L[z] >= 0 and R[z] >= 0:
            s, ps = R[z], z  # successor: right once, then left all the way
            while L[s] >= 0:
                ps, s = s, L[s]
            key[z] = key[s]
            if ps == z:
                R[z] = R[s]
            else:
                L[ps] = R[s]
            return
        c = L[z] if L[z] >= 0 else R[z]
        if pz < 0:
            root = c
        elif L[pz] == z:
            L[pz] = c
        else:
            R[pz] = c

    def preorder():
        if root < 0:
            return 'EMPTY'
        out, st = [], [root]
        while st:
            x = st.pop()
            out.append(key[x])
            if R[x] >= 0:
                st.append(R[x])
            if L[x] >= 0:
                st.append(L[x])
        return ' '.join(map(str, out))

    def height():
        if root < 0:
            return 0
        best, st = 0, [(root, 1)]
        while st:
            x, d = st.pop()
            best = max(best, d)
            if L[x] >= 0:
                st.append((L[x], d + 1))
            if R[x] >= 0:
                st.append((R[x], d + 1))
        return best

    q = int(data[pos])
    for t in data[pos + 1:pos + 1 + q]:
        erase(int(t))
    print(height())
    print(preorder())


main()
