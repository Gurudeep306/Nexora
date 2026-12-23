import sys


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    L, R = [], []
    for i in range(n):
        p, r = int(v[1 + 2 * i]), int(v[2 + 2 * i])
        L.append(p - r)
        R.append(p + r)
    L.sort()
    R.sort()
    cnt = best = j = 0
    at = L[0]
    for x in L:
        while R[j] < x:
            j += 1
            cnt -= 1
        cnt += 1
        if cnt > best:
            best, at = cnt, x
    print(best, at)


main()
