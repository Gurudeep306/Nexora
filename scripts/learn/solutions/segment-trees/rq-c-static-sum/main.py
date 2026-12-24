import sys
from itertools import accumulate


def main():
    data = sys.stdin.buffer.read().split()
    n, q = int(data[0]), int(data[1])
    P = [0] + list(accumulate(map(int, data[2:2 + n])))   # P[i] = a[1] + ... + a[i]
    out = []
    pos = 2 + n
    for _ in range(q):
        l, r = int(data[pos]), int(data[pos + 1])
        pos += 2
        out.append(P[r] - P[l - 1])
    print('\n'.join(map(str, out)))


main()
