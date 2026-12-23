import sys
from collections import Counter


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    g = [tuple(map(int, data[1 + r * n:1 + (r + 1) * n])) for r in range(n)]
    rows = Counter(g)
    print(sum(rows.get(col, 0) for col in zip(*g)))


main()
