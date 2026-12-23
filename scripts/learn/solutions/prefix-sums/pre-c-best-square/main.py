import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    R, C, k = v[0], v[1], v[2]
    P = [[0] * (C + 1) for _ in range(R + 1)]
    p = 3
    for i in range(R):
        row, up, cur = v[p:p + C], P[i], P[i + 1]
        p += C
        for j in range(C):
            cur[j + 1] = row[j] + up[j + 1] + cur[j] - up[j]
    best = None
    for i in range(R - k + 1):
        top, bot = P[i], P[i + k]
        for j in range(C - k + 1):
            s = bot[j + k] - top[j + k] - bot[j] + top[j]
            if best is None or s > best:
                best = s
    print(best)


main()
