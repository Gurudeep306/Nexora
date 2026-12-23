import sys
from collections import Counter


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    pts = [(int(data[1 + 2 * i]), int(data[2 + 2 * i])) for i in range(n)]
    total = 0
    for x, y in pts:
        d = Counter((x - a) * (x - a) + (y - b) * (y - b) for a, b in pts)
        total += sum(c * (c - 1) for c in d.values())     # distance 0 is the point itself: c = 1 adds 0
    print(total)


main()
