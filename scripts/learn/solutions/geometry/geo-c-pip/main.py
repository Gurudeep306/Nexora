import sys


def locate(xs, ys, qx, qy):
    n = len(xs)
    inside = False
    for i in range(n):
        ax, ay = xs[i], ys[i]
        bx, by = xs[(i + 1) % n], ys[(i + 1) % n]
        o = (bx - ax) * (qy - ay) - (by - ay) * (qx - ax)
        if o == 0 and min(ax, bx) <= qx <= max(ax, bx) and min(ay, by) <= qy <= max(ay, by):
            return 'BOUNDARY'
        # exactly one end strictly above Q, and the edge passes to the right of Q
        if (ay > qy) != (by > qy) and (o > 0) == (by > ay):
            inside = not inside
    return 'INSIDE' if inside else 'OUTSIDE'


def main():
    data = list(map(int, sys.stdin.buffer.read().split()))
    n = data[0]
    xs, ys = data[1:1 + 2 * n:2], data[2:2 + 2 * n:2]
    q = data[1 + 2 * n]
    base = 2 + 2 * n
    out = [locate(xs, ys, data[base + 2 * i], data[base + 2 * i + 1]) for i in range(q)]
    sys.stdout.write('\n'.join(out) + '\n')


main()
