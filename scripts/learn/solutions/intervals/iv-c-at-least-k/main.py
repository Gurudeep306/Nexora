import sys


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    k = int(v[1 + 2 * n])
    M = 0
    d = [0] * (10**6 + 2)
    for i in range(n):
        s, e = int(v[1 + 2 * i]), int(v[2 + 2 * i])
        d[s] += 1
        d[e + 1] -= 1
        if e > M:
            M = e
    run = cnt = 0
    for x in range(M + 1):
        run += d[x]
        if run >= k:
            cnt += 1
    print(cnt)


main()
