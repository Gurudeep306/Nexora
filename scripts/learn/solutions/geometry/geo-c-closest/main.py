import sys
import heapq


def dist2(a, b):
    return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2


def closest(p):
    """p sorted by x. Returns (smallest squared distance, p sorted by y)."""
    if len(p) <= 3:
        best = min((dist2(p[i], p[j]) for i in range(len(p)) for j in range(i + 1, len(p))), default=float('inf'))
        return best, sorted(p, key=lambda q: q[1])
    m = len(p) // 2
    midx = p[m][0]
    b1, left = closest(p[:m])
    b2, right = closest(p[m:])
    best = min(b1, b2)
    by_y = list(heapq.merge(left, right, key=lambda q: q[1]))   # merge the halves by y
    strip = []
    for q in by_y:
        if (q[0] - midx) ** 2 >= best:
            continue                              # too far from the split line
        for s in reversed(strip):
            if (q[1] - s[1]) ** 2 >= best:
                break                             # the rest of the strip is even lower
            best = min(best, dist2(q, s))
        strip.append(q)
    return best, by_y


def main():
    data = list(map(int, sys.stdin.buffer.read().split()))
    n = data[0]
    p = sorted(zip(data[1:1 + 2 * n:2], data[2:2 + 2 * n:2]))
    print(closest(p)[0])


main()
