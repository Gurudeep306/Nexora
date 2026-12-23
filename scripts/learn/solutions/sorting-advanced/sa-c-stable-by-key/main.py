import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, a = v[0], v[1:1 + v[0]]
    k = max(a)
    start = [0] * (k + 2)
    for x in a:
        start[x + 1] += 1
    for x in range(1, k + 2):
        start[x] += start[x - 1]
    out = [0] * n
    for i, x in enumerate(a):
        out[start[x]] = i + 1
        start[x] += 1
    print(' '.join(map(str, out)))


main()
