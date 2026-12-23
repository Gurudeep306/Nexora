import sys


def orient(ax, ay, bx, by, cx, cy):
    return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax)


def on_seg(ax, ay, bx, by, px, py):
    """P is on segment AB (assuming it is on the line AB)."""
    return min(ax, bx) <= px <= max(ax, bx) and min(ay, by) <= py <= max(ay, by)


def meet(ax, ay, bx, by, cx, cy, dx, dy):
    d1 = orient(ax, ay, bx, by, cx, cy)
    d2 = orient(ax, ay, bx, by, dx, dy)
    d3 = orient(cx, cy, dx, dy, ax, ay)
    d4 = orient(cx, cy, dx, dy, bx, by)
    if ((d1 > 0 > d2) or (d1 < 0 < d2)) and ((d3 > 0 > d4) or (d3 < 0 < d4)):
        return True                                # a proper crossing
    return ((d1 == 0 and on_seg(ax, ay, bx, by, cx, cy)) or (d2 == 0 and on_seg(ax, ay, bx, by, dx, dy))
            or (d3 == 0 and on_seg(cx, cy, dx, dy, ax, ay)) or (d4 == 0 and on_seg(cx, cy, dx, dy, bx, by)))


def main():
    data = list(map(int, sys.stdin.buffer.read().split()))
    q = data[0]
    out = []
    for i in range(q):
        out.append('YES' if meet(*data[1 + 8 * i: 9 + 8 * i]) else 'NO')
    sys.stdout.write('\n'.join(out) + '\n')


main()
