import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n = v[0]
    a = v[1:1 + n]
    m = v[1 + n]
    b = v[2 + n:2 + n + m]
    out, i, j = [], 0, 0
    while i < n and j < m:
        if a[i] < b[j]:
            i += 1
        elif a[i] > b[j]:
            j += 1
        else:
            out.append(a[i]); i += 1; j += 1
    print(' '.join(map(str, out)) if out else 'NONE')


main()
