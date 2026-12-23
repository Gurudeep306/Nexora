import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, c = v[0], v[1]
    D = [0] * 1002
    for i in range(n):
        p, f, t = v[2 + 3 * i:5 + 3 * i]
        D[f] += p
        D[t] -= p
    run = 0
    for x in D:
        run += x
        if run > c:
            print('NO')
            return
    print('YES')


main()
