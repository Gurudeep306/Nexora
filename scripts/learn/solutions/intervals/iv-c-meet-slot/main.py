import sys


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    A = [(int(v[1 + 2 * i]), int(v[2 + 2 * i])) for i in range(n)]
    p = 1 + 2 * n
    m = int(v[p])
    B = [(int(v[p + 1 + 2 * i]), int(v[p + 2 + 2 * i])) for i in range(m)]
    d = int(v[p + 1 + 2 * m])
    i = j = 0
    while i < n and j < m:
        lo, hi = max(A[i][0], B[j][0]), min(A[i][1], B[j][1])
        if hi - lo >= d:
            print(lo, lo + d)
            return
        if A[i][1] < B[j][1]:
            i += 1
        else:
            j += 1
    print(-1)


main()
