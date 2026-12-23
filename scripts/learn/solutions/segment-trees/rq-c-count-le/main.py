import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, q = int(data[0]), int(data[1])
    a = [0] + list(map(int, data[2:2 + n]))
    pos = sorted(range(1, n + 1), key=a.__getitem__)
    qs = list(map(int, data[2 + n:2 + n + 3 * q]))
    L, R, X = qs[0::3], qs[1::3], qs[2::3]
    fw = [0] * (n + 1)
    ans = [0] * q
    p = 0
    for k in sorted(range(q), key=X.__getitem__):
        while p < n and a[pos[p]] <= X[k]:        # switch on every value <= x
            i = pos[p]
            while i <= n:
                fw[i] += 1
                i += i & -i
            p += 1
        s, i = 0, R[k]
        while i > 0:
            s += fw[i]
            i -= i & -i
        i = L[k] - 1
        while i > 0:
            s -= fw[i]
            i -= i & -i
        ans[k] = s
    print('\n'.join(map(str, ans)))


main()
