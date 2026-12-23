import sys


def orient(a, b, c):
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])


def dist2(a, b):
    return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2


def convex_hull(points):
    p = sorted(set(points))
    if len(p) < 3:
        return p
    h = []
    for q in p:
        while len(h) >= 2 and orient(h[-2], h[-1], q) <= 0:
            h.pop()
        h.append(q)
    t = len(h) + 1
    for q in reversed(p[:-1]):
        while len(h) >= t and orient(h[-2], h[-1], q) <= 0:
            h.pop()
        h.append(q)
    return h[:-1]


def main():
    data = list(map(int, sys.stdin.buffer.read().split()))
    n = data[0]
    h = convex_hull(list(zip(data[1:1 + 2 * n:2], data[2:2 + 2 * n:2])))
    k = len(h)
    if k <= 2:
        print(dist2(h[0], h[-1]))
        return
    best, j = 0, 1
    for i in range(k):
        i2 = (i + 1) % k
        # move the caliper while the next corner is farther from edge i → i2
        while orient(h[i], h[i2], h[(j + 1) % k]) > orient(h[i], h[i2], h[j]):
            j = (j + 1) % k
        best = max(best, dist2(h[i], h[j]), dist2(h[i2], h[j]))
    print(best)


main()
