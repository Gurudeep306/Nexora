import sys


def main():
    v = sys.stdin.buffer.read().split()
    n, cap = int(v[0]), int(v[1])
    trips = [(int(v[2 + 3 * i]), int(v[3 + 3 * i]), int(v[4 + 3 * i])) for i in range(n)]
    S = max(b for _, _, b in trips)
    d = [0] * (S + 1)
    for p, a, b in trips:
        d[a] += p
        d[b] -= p
    load = 0
    for x in range(S + 1):
        load += d[x]
        if load > cap:
            print('NO')
            return
    print('YES')


main()
