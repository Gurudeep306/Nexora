import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, m, q = int(data[0]), int(data[1]), int(data[2])
    P = [[0] * (m + 1) for _ in range(n + 1)]
    pos = 3
    for i in range(1, n + 1):
        row, up = P[i], P[i - 1]
        run = 0                                    # sum of row i up to column j
        for j in range(1, m + 1):
            run += int(data[pos]); pos += 1
            row[j] = up[j] + run
    out = []
    for _ in range(q):
        r1, c1, r2, c2 = (int(x) for x in data[pos:pos + 4])
        pos += 4
        out.append(P[r2][c2] - P[r1 - 1][c2] - P[r2][c1 - 1] + P[r1 - 1][c1 - 1])
    print('\n'.join(map(str, out)))


main()
