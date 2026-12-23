import sys


def orient(a, b, c):
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])


def boundary(p):
    """Points of the sorted list p on its hull's boundary (corners and points along edges)."""
    on = set()
    for seq in (p, p[::-1]):                   # lower chain, then upper chain
        h = []
        for q in seq:
            while len(h) >= 2 and orient(h[-2], h[-1], q) < 0:   # pop only on a right turn
                h.pop()
            h.append(q)
        on.update(h)
    return on


def main():
    data = list(map(int, sys.stdin.buffer.read().split()))
    n = data[0]
    rest = sorted(set(zip(data[1:1 + 2 * n:2], data[2:2 + 2 * n:2])))
    layers = 0
    while rest:
        layers += 1
        if len(rest) <= 2 or all(orient(rest[0], rest[-1], q) == 0 for q in rest):
            break                              # one line: the last layer
        on = boundary(rest)
        rest = [q for q in rest if q not in on]   # stays sorted
    print(layers)


main()
