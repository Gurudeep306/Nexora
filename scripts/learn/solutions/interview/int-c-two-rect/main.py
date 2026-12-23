import sys


def main():
    ax1, ay1, ax2, ay2, bx1, by1, bx2, by2 = map(int, sys.stdin.read().split()[:8])
    a = (ax2 - ax1) * (ay2 - ay1)
    b = (bx2 - bx1) * (by2 - by1)
    w = max(0, min(ax2, bx2) - max(ax1, bx1))  # overlap, or 0
    h = max(0, min(ay2, by2) - max(ay1, by1))
    print(a + b - w * h)


main()
