import sys


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    a = [int(x) for x in data[1:1 + n]]
    rank = {v: i + 1 for i, v in enumerate(sorted(set(a)))}
    m = len(rank)
    fen = [0] * (m + 1)  # Fenwick tree over ranks 1..m
    out = []
    for x in a:
        r = rank[x]
        c, j = 0, r - 1
        while j > 0:  # marks strictly below rank r
            c += fen[j]
            j -= j & -j
        j = r
        while j <= m:
            fen[j] += 1
            j += j & -j
        out.append(c)
    print(' '.join(map(str, out)))


main()
