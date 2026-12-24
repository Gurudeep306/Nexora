import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, q = int(data[0]), int(data[1])
    a = [0] + list(map(int, data[2:2 + n]))
    fw = [0] * (n + 1)                            # Fenwick tree of b[i] = (-1)^(i+1) * a[i]
    for i in range(1, n + 1):                     # O(n) build
        fw[i] += a[i] if i & 1 else -a[i]
        j = i + (i & -i)
        if j <= n:
            fw[j] += fw[i]

    def prefix(i):
        s = 0
        while i > 0:
            s += fw[i]
            i -= i & -i
        return s

    out = []
    pos = 2 + n
    for _ in range(q):
        k, u, v = data[pos], int(data[pos + 1]), int(data[pos + 2])
        pos += 3
        if k == b'1':
            d = (v - a[u]) if u & 1 else (a[u] - v)
            a[u] = v
            i = u
            while i <= n:
                fw[i] += d
                i += i & -i
        else:
            s = prefix(v) - prefix(u - 1)
            out.append(s if u & 1 else -s)        # flip when l is even
    print('\n'.join(map(str, out)))


main()
