import sys


def zeros(n):
    z = 0
    while n:
        n //= 5
        z += n
    return z


def main():
    v = sys.stdin.buffer.read().split()
    t = int(v[0])
    out = []
    for s in v[1:1 + t]:
        k = int(s)
        lo, hi = 0, 5 * k
        while lo < hi:
            mid = (lo + hi) // 2
            if zeros(mid) >= k:
                hi = mid
            else:
                lo = mid + 1
        out.append(lo)
    sys.stdout.write('\n'.join(map(str, out)) + '\n')


main()
