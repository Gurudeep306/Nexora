import sys
from math import sqrt


def main():
    v = sys.stdin.buffer.read().split()
    t = int(v[0])
    out = []
    for s in v[1:1 + t]:
        c = int(s)
        lo, hi = 0.0, float(c)
        for _ in range(100):
            mid = (lo + hi) / 2
            if mid * mid + sqrt(mid) < c:
                lo = mid
            else:
                hi = mid
        out.append(f"{lo:.6f}")
    sys.stdout.write('\n'.join(out) + '\n')


main()
