import sys


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    key = [int(x) for x in data[1:1 + n]]
    L = [-1] * n
    R = [-1] * n
    P = [-1] * n
    red = [False] * n
    root = -1

    def rot_left(x):  # its right child y takes its place
        nonlocal root
        y = R[x]
        R[x] = L[y]
        if L[y] >= 0:
            P[L[y]] = x
        P[y] = P[x]
        if P[x] < 0:
            root = y
        elif x == L[P[x]]:
            L[P[x]] = y
        else:
            R[P[x]] = y
        L[y] = x
        P[x] = y

    def rot_right(x):  # its left child y takes its place
        nonlocal root
        y = L[x]
        L[x] = R[y]
        if R[y] >= 0:
            P[R[y]] = x
        P[y] = P[x]
        if P[x] < 0:
            root = y
        elif x == R[P[x]]:
            R[P[x]] = y
        else:
            L[P[x]] = y
        R[y] = x
        P[x] = y

    for z in range(n):
        y, x = -1, root
        while x >= 0:
            y = x
            x = L[x] if key[z] < key[x] else R[x]
        P[z] = y
        if y < 0:
            root = z
        elif key[z] < key[y]:
            L[y] = z
        else:
            R[y] = z
        red[z] = True
        while P[z] >= 0 and red[P[z]]:
            p = P[z]
            g = P[p]
            if p == L[g]:
                u = R[g]
                if u >= 0 and red[u]:  # red uncle: recolour, move up
                    red[p] = red[u] = False
                    red[g] = True
                    z = g
                else:
                    if z == R[p]:  # zig-zag: make it a straight line
                        z = p
                        rot_left(z)
                        p = P[z]
                    red[p] = False  # straight line: recolour and rotate
                    red[g] = True
                    rot_right(g)
            else:
                u = L[g]
                if u >= 0 and red[u]:
                    red[p] = red[u] = False
                    red[g] = True
                    z = g
                else:
                    if z == L[p]:
                        z = p
                        rot_right(z)
                        p = P[z]
                    red[p] = False
                    red[g] = True
                    rot_left(g)
        red[root] = False

    out, st = [], [root]
    while st:
        x = st.pop()
        out.append(f'{key[x]}{"R" if red[x] else "B"}')
        if R[x] >= 0:
            st.append(R[x])
        if L[x] >= 0:
            st.append(L[x])
    print(' '.join(out))


main()
