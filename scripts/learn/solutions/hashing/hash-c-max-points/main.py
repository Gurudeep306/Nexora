import sys
from math import gcd
from collections import Counter


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    pts = [(int(data[1 + 2 * i]), int(data[2 + 2 * i])) for i in range(n)]
    if n <= 2:
        print(n)
        return
    best = 0
    for i, (px, py) in enumerate(pts):
        c = Counter()
        for j, (qx, qy) in enumerate(pts):
            if i == j:
                continue
            dx, dy = qx - px, qy - py
            g = gcd(dx, dy)
            dx, dy = dx // g, dy // g
            if dx < 0 or (dx == 0 and dy < 0):
                dx, dy = -dx, -dy
            c[(dx, dy)] += 1
        best = max(best, 1 + max(c.values()))
    print(best)


main()
