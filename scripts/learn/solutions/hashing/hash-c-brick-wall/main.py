import sys
from collections import Counter


def main():
    data = sys.stdin.buffer.read().split()
    r = int(data[0])
    p = 1
    edges = Counter()
    for _ in range(r):
        c = int(data[p])
        x = 0
        for w in data[p + 1:p + c]:          # every brick but the last
            x += int(w)
            edges[x] += 1
        p += 1 + c
    print(r - (max(edges.values()) if edges else 0))


main()
