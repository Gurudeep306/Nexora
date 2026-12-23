import sys
from functools import cmp_to_key


def upper(x, y):
    return y > 0 or (y == 0 and x > 0)           # angle in [0°, 180°)


def before(a, b):
    ha, hb = upper(*a), upper(*b)
    if ha != hb:
        return -1 if ha else 1                  # the upper half comes first
    c = a[0] * b[1] - a[1] * b[0]
    if c != 0:
        return -1 if c > 0 else 1               # b counter-clockwise from a: a first
    da, db = a[0] * a[0] + a[1] * a[1], b[0] * b[0] + b[1] * b[1]
    return (da > db) - (da < db)                # same direction: nearer first


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    p = [(int(data[1 + 2 * i]), int(data[2 + 2 * i])) for i in range(n)]
    p.sort(key=cmp_to_key(before))
    sys.stdout.write(''.join(f'{x} {y}\n' for x, y in p))


main()
