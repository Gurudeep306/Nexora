import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, k = v[0], v[1]
    a = v[2:2 + n]
    i, j = 0, 1
    while j < n:
        if i == j:
            j += 1
            continue
        d = a[j] - a[i]
        if d == k:
            print('YES')
            return
        if d < k:
            j += 1
        else:
            i += 1
    print('NO')


main()
