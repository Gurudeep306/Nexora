import sys


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    a = data[1:1 + n]
    out, start, w = [], 0, 1
    while start < n:                           # row widths 1, 2, 4, …
        out.append(b' '.join(a[start:start + w]).decode())
        start += w
        w *= 2
    print('\n'.join(out))


main()
