import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, q = int(data[0]), int(data[1])
    a = list(map(int, data[2:2 + n]))
    d = [0] * (n + 2)
    pos = 2 + n
    for _ in range(q):
        l, r, x = int(data[pos]), int(data[pos + 1]), int(data[pos + 2])
        pos += 3
        d[l] += x                                 # the jump up at l
        d[r + 1] -= x                             # and back down after r
    out, run = [], 0
    for i in range(n):
        run += d[i + 1]
        out.append(a[i] + run)
    print(' '.join(map(str, out)))


main()
