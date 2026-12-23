import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, q = v[0], v[1]
    X = [0] * (n + 1)
    for i in range(n):
        X[i + 1] = X[i] ^ v[2 + i]
    out = []
    p = 2 + n
    for _ in range(q):
        out.append(X[v[p + 1] + 1] ^ X[v[p]])
        p += 2
    print('\n'.join(map(str, out)))


main()
