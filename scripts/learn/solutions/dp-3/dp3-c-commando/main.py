import sys

def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, a, b, c = v[0], v[1], v[2], v[3]
    M, Bl = [0], [0]                    # line of j = 0: y = 0
    head = 0
    S = dp = 0
    for i in range(n):
        S += v[4 + i]
        while head + 1 < len(M) and M[head + 1] * S + Bl[head + 1] >= M[head] * S + Bl[head]:
            head += 1
        dp = M[head] * S + Bl[head] + a * S * S + b * S + c   # the highest line at x = S
        m, bb = -2 * a * S, dp + a * S * S - b * S
        while len(M) - head >= 2:       # drop the last line if it is never on top
            m1, b1, m2, b2 = M[-2], Bl[-2], M[-1], Bl[-1]
            if (bb - b1) * (m2 - m1) >= (b2 - b1) * (m - m1):
                M.pop()
                Bl.pop()
            else:
                break
        M.append(m)
        Bl.append(bb)
    print(dp)

main()
