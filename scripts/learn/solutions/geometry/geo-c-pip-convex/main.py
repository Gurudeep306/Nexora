import sys


def main():
    data = list(map(int, sys.stdin.buffer.read().split()))
    n = data[0]
    X, Y = data[1:1 + 2 * n:2], data[2:2 + 2 * n:2]
    q = data[1 + 2 * n]
    base = 2 + 2 * n
    ox, oy = X[0], Y[0]

    def orient_o(i, qx, qy):                       # orient(P_0, P_i, Q)
        return (X[i] - ox) * (qy - oy) - (Y[i] - oy) * (qx - ox)

    out = []
    for k in range(q):
        qx, qy = data[base + 2 * k], data[base + 2 * k + 1]
        a, b = orient_o(1, qx, qy), orient_o(n - 1, qx, qy)
        if a < 0 or b > 0:                         # outside the wedge at P_0
            out.append('OUTSIDE')
            continue
        lo, hi = 1, n - 1                          # find the wedge P_0, P_lo, P_(lo+1) holding Q
        while hi - lo > 1:
            mid = (lo + hi) // 2
            if orient_o(mid, qx, qy) >= 0:
                lo = mid
            else:
                hi = mid
        w = (X[lo + 1] - X[lo]) * (qy - Y[lo]) - (Y[lo + 1] - Y[lo]) * (qx - X[lo])
        if w < 0:
            out.append('OUTSIDE')
        elif w == 0 or (lo == 1 and a == 0) or (lo + 1 == n - 1 and b == 0):
            out.append('BOUNDARY')                 # on the far edge, or on an edge at P_0
        else:
            out.append('INSIDE')
    sys.stdout.write('\n'.join(out) + '\n')


main()
