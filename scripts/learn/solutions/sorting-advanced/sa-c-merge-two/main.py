import sys


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    a = v[1:1 + n]
    m = int(v[1 + n])
    b = v[2 + n:2 + n + m]
    a = list(map(int, a))
    b = list(map(int, b))
    out, i, j = [], 0, 0
    while i < n and j < m:
        if a[i] <= b[j]:
            out.append(a[i]); i += 1
        else:
            out.append(b[j]); j += 1
    out.extend(a[i:])
    out.extend(b[j:])
    print(' '.join(map(str, out)))


main()
