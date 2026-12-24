import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, q = int(data[0]), int(data[1])
    fw = [0] * (n + 1)                            # Fenwick tree, 1-based
    for i in range(1, n + 1):                     # O(n) build: push each entry to its parent
        fw[i] += int(data[1 + i])
        j = i + (i & -i)
        if j <= n:
            fw[j] += fw[i]
    out = []
    pos = 2 + n
    for _ in range(q):
        t, u, v = data[pos], int(data[pos + 1]), int(data[pos + 2])
        pos += 3
        if t == b'1':
            i = u
            while i <= n:
                fw[i] += v
                i += i & -i
        else:
            s, i = 0, v
            while i > 0:
                s += fw[i]
                i -= i & -i
            i = u - 1
            while i > 0:
                s -= fw[i]
                i -= i & -i
            out.append(s)
    print('\n'.join(map(str, out)))


main()
