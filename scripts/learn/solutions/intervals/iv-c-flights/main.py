import sys


def main():
    v = sys.stdin.buffer.read().split()
    n, k = int(v[0]), int(v[1])
    d = [0] * (n + 2)
    for i in range(k):
        a, b, c = int(v[2 + 3 * i]), int(v[3 + 3 * i]), int(v[4 + 3 * i])
        d[a] += c
        d[b + 1] -= c
    out, run = [], 0
    for i in range(1, n + 1):
        run += d[i]
        out.append(run)
    print(' '.join(map(str, out)))


main()
