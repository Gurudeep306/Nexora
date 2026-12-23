import sys


def main():
    v = sys.stdin.buffer.read().split()
    r, c, k = int(v[0]), int(v[1]), int(v[2])
    M = [list(map(int, v[3 + i * c:3 + (i + 1) * c])) for i in range(r)]

    def count_le(x):
        i, j, cnt = r - 1, 0, 0
        while i >= 0 and j < c:
            if M[i][j] <= x:
                cnt += i + 1
                j += 1
            else:
                i -= 1
        return cnt

    lo, hi = M[0][0], M[-1][-1]
    while lo < hi:
        mid = (lo + hi) // 2
        if count_le(mid) >= k:
            hi = mid
        else:
            lo = mid + 1
    print(lo)


main()
