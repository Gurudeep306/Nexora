import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n = v[0]
    a = v[1:1 + n]
    m = v[1 + n]
    b = v[2 + n:2 + n + m]
    target = (n + m - 1) // 2
    i = j = 0
    for _ in range(target + 1):
        if j >= m or (i < n and a[i] <= b[j]):
            x = a[i]; i += 1
        else:
            x = b[j]; j += 1
    print(x)


main()
