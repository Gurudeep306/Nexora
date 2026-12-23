import sys

sys.setrecursionlimit(10000)


def main():
    data = sys.stdin.buffer.read().split()
    m = int(data[0])
    tok = data[1:1 + m]
    val, L, R = [0], [0], [0]
    p = 0

    def read_node():
        nonlocal p
        t = tok[p]
        p += 1
        if t == b'#':
            return 0
        x = len(val)
        val.append(int(t))
        L.append(0)
        R.append(0)
        L[x] = read_node()
        R[x] = read_node()
        return x

    read_node()
    lines = []
    cur = [1]
    while cur:
        lines.append(' '.join(str(val[x]) for x in cur))
        cur = [c for x in cur for c in (L[x], R[x]) if c]
    print('\n'.join(lines))


main()
