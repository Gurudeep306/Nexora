import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, L = v[0], v[1]
    w = sorted(v[2:2 + n])
    i, j, boats = 0, n - 1, 0
    while i <= j:
        if w[i] + w[j] <= L:
            i += 1
        j -= 1
        boats += 1
    print(boats)


main()
