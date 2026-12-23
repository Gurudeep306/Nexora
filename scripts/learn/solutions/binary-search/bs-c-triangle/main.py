import sys


def main():
    v = sys.stdin.buffer.read().split()
    t = int(v[0])
    out = []
    for x in v[1:1 + t]:
        s = int(x)
        lo, hi = 0, 2 * 10**9
        while lo < hi:
            mid = (lo + hi) // 2
            if mid * (mid + 1) // 2 >= s:
                hi = mid
            else:
                lo = mid + 1
        out.append(lo)
    sys.stdout.write('\n'.join(map(str, out)) + '\n')


main()
