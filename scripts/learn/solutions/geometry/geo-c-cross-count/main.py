import sys


def main():
    data = list(map(int, sys.stdin.buffer.read().split()))
    n = data[0]
    s = [data[1 + 4 * i: 5 + 4 * i] for i in range(n)]
    total = 0
    for i in range(n):
        ax, ay, bx, by = s[i]
        ux, uy = bx - ax, by - ay
        lox, hix, loy, hiy = min(ax, bx), max(ax, bx), min(ay, by), max(ay, by)
        for j in range(i + 1, n):
            cx, cy, dx, dy = s[j]
            if max(cx, dx) < lox or min(cx, dx) > hix or max(cy, dy) < loy or min(cy, dy) > hiy:
                continue                                  # the boxes do not touch: no meeting possible
            vx, vy = dx - cx, dy - cy
            d1 = ux * (cy - ay) - uy * (cx - ax)
            d2 = ux * (dy - ay) - uy * (dx - ax)
            d3 = vx * (ay - cy) - vy * (ax - cx)
            d4 = vx * (by - cy) - vy * (bx - cx)
            if ((d1 > 0 > d2) or (d1 < 0 < d2)) and ((d3 > 0 > d4) or (d3 < 0 < d4)):
                total += 1
            elif ((d1 == 0 and lox <= cx <= hix and loy <= cy <= hiy) or (d2 == 0 and lox <= dx <= hix and loy <= dy <= hiy)
                  or (d3 == 0 and min(cx, dx) <= ax <= max(cx, dx) and min(cy, dy) <= ay <= max(cy, dy))
                  or (d4 == 0 and min(cx, dx) <= bx <= max(cx, dx) and min(cy, dy) <= by <= max(cy, dy))):
                total += 1
    print(total)


main()
