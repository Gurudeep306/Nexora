import sys


def main():
    v = sys.stdin.buffer.read().split()
    t = int(v[0])
    out = []
    for s in v[1:1 + t]:
        x = int(s)
        lo, hi = 0, 10**6
        while lo < hi:
            mid = (lo + hi + 1) // 2
            if mid * mid * mid <= x:
                lo = mid
            else:
                hi = mid - 1
        out.append(lo)
    sys.stdout.write('\n'.join(map(str, out)) + '\n')


main()
