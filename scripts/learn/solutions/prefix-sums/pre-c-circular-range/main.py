import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, q = int(data[0]), int(data[1])
    P = [0]
    for x in data[2:2 + n]:
        P.append(P[-1] + int(x))
    out = []
    p = 2 + n
    for _ in range(q):
        l, r = int(data[p]), int(data[p + 1])
        p += 2
        out.append(P[r + 1] - P[l] if l <= r else P[n] - P[l] + P[r + 1])
    print('\n'.join(map(str, out)))


main()
