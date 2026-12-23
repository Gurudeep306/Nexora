import sys
from math import gcd
from collections import Counter


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    cnt = Counter()
    for i in range(n):
        x, y = int(data[1 + 2 * i]), int(data[2 + 2 * i])
        g = gcd(abs(x), abs(y))
        cnt[(x // g, y // g)] += 1                 # the direction, as a reduced vector
    total = 0
    for (x, y), c in cnt.items():
        total += c * cnt.get((-y, x), 0)           # the direction 90° counter-clockwise
    print(total)


main()
