import sys


def orient(a, b, c):
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])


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
    best = 0
    if k >= 3:
        for i in range(k):
            m = (i + 2) % k
            for step in range(1, k - 1):
                j = (i + step) % k
                if m == j:
                    m = (m + 1) % k
                # for the chord i–j, move m forward while the triangle grows
                while (m + 1) % k != i and orient(h[i], h[j], h[(m + 1) % k]) >= orient(h[i], h[j], h[m]):
                    m = (m + 1) % k
                best = max(best, orient(h[i], h[j], h[m]))
    print(best)


main()
