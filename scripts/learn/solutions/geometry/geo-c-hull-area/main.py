import sys


def orient(a, b, c):
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])


def convex_hull(points):
    p = sorted(set(points))
    if len(p) < 3:
        return p
    h = []
    for q in p:                                    # lower hull
        while len(h) >= 2 and orient(h[-2], h[-1], q) <= 0:
            h.pop()
        h.append(q)
    t = len(h) + 1
    for q in reversed(p[:-1]):                     # upper hull
        while len(h) >= t and orient(h[-2], h[-1], q) <= 0:
            h.pop()
        h.append(q)
    return h[:-1]


def main():
    data = list(map(int, sys.stdin.buffer.read().split()))
    n = data[0]
    h = convex_hull(list(zip(data[1:1 + 2 * n:2], data[2:2 + 2 * n:2])))
    k = len(h)
    s = sum(h[i][0] * h[(i + 1) % k][1] - h[(i + 1) % k][0] * h[i][1] for i in range(k)) if k >= 3 else 0
    print(f'{s // 2}.5' if s % 2 else s // 2)     # s ≥ 0: the hull is counter-clockwise


main()
