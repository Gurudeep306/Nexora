import sys
from math import gcd


def frac(p, q):
    if q < 0:
        p, q = -p, -q
    g = gcd(abs(p), q)
    p, q = p // g, q // g
    return str(p) if q == 1 else f'{p}/{q}'


def main():
    data = list(map(int, sys.stdin.buffer.read().split()))
    q = data[0]
    out = []
    for i in range(q):
        ax, ay, bx, by, cx, cy, dx, dy = data[1 + 8 * i: 9 + 8 * i]
        ux, uy, vx, vy = bx - ax, by - ay, dx - cx, dy - cy
        den = ux * vy - uy * vx                          # cross(B − A, D − C)
        if den == 0:
            on = ux * (cy - ay) - uy * (cx - ax) == 0    # is C on line AB?
            out.append('SAME' if on else 'PARALLEL')
            continue
        num = (cx - ax) * vy - (cy - ay) * vx            # cross(C − A, D − C)
        # X = A + (num / den)·(B − A), written over the common denominator den
        out.append(frac(ax * den + num * ux, den) + ' ' + frac(ay * den + num * uy, den))
    sys.stdout.write('\n'.join(out) + '\n')


main()
