import sys


def orient(a, b, c):
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])


def convex_hull(points):
    p = sorted(set(points))
    if len(p) < 3:
        return p
    h = []
    for q in p:                                    # lower hull, left to right
        while len(h) >= 2 and orient(h[-2], h[-1], q) <= 0:
            h.pop()
        h.append(q)
    t = len(h) + 1
    for q in reversed(p[:-1]):                     # upper hull, right to left
        while len(h) >= t and orient(h[-2], h[-1], q) <= 0:
            h.pop()
        h.append(q)
    return h[:-1]                                  # the last point repeats the first


def main():
    data = list(map(int, sys.stdin.buffer.read().split()))
    n = data[0]
    h = convex_hull(list(zip(data[1:1 + 2 * n:2], data[2:2 + 2 * n:2])))
    sys.stdout.write(f'{len(h)}\n' + ''.join(f'{x} {y}\n' for x, y in h))


main()
