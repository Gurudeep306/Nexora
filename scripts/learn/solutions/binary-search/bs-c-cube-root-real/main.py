import sys


def main():
    v = sys.stdin.buffer.read().split()
    t = int(v[0])
    out = []
    for s in v[1:1 + t]:
        x = int(s)
        y = -x if x < 0 else x
        lo, hi = 0.0, max(1.0, float(y))
        for _ in range(100):
            mid = (lo + hi) / 2
            if mid * mid * mid < y:
                lo = mid
            else:
                hi = mid
        out.append(f"{-lo if x < 0 else lo:.6f}")
    sys.stdout.write('\n'.join(out) + '\n')


main()
