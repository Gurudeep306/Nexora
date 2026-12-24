import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, q = int(data[0]), int(data[1])
    a = list(map(int, data[2:2 + n]))
    mx, mn = [a], [a]
    k = 1
    while 1 << k <= n:
        h = 1 << (k - 1)
        px, pn = mx[-1], mn[-1]
        mx.append(list(map(max, px, px[h:])))
        mn.append(list(map(min, pn, pn[h:])))
        k += 1
    out = []
    pos = 2 + n
    for _ in range(q):
        l, r = int(data[pos]) - 1, int(data[pos + 1]) - 1
        pos += 2
        k = (r - l + 1).bit_length() - 1
        s = r - (1 << k) + 1
        x, y = mx[k][l], mx[k][s]
        u, v = mn[k][l], mn[k][s]
        out.append((x if x > y else y) - (u if u < v else v))
    print('\n'.join(map(str, out)))


main()
