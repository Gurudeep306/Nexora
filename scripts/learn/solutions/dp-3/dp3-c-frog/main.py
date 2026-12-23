import sys

def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, C = v[0], v[1]
    h = v[2:2 + n]
    M = [0] * n
    B = [0] * n
    M[0], B[0] = -2 * h[0], h[0] * h[0]
    hull = [0]                          # lower hull, slopes falling
    head = 0
    d = 0
    for i in range(1, n):
        x = h[i]
        while head + 1 < len(hull):
            p, q = hull[head], hull[head + 1]
            if M[q] * x + B[q] <= M[p] * x + B[p]:
                head += 1
            else:
                break
        j = hull[head]
        d = x * x + C + M[j] * x + B[j]  # the lowest line at x = h[i]
        M[i], B[i] = -2 * x, d + x * x
        while len(hull) - head >= 2:    # drop the last line if it is never lowest
            a, b = hull[-2], hull[-1]
            if (B[i] - B[a]) * (M[a] - M[b]) <= (B[b] - B[a]) * (M[a] - M[i]):
                hull.pop()
            else:
                break
        hull.append(i)
    print(d)

main()
