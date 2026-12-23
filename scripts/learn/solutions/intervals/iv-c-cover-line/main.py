import sys


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    iv = sorted((int(v[1 + 2 * i]), int(v[2 + 2 * i])) for i in range(n))
    L = int(v[1 + 2 * n])
    reach, used, i = 0, 0, 0
    while reach < L:
        best = reach
        while i < n and iv[i][0] <= reach:
            best = max(best, iv[i][1])
            i += 1
        if best == reach:
            print(-1)
            return
        reach = best
        used += 1
    print(used)


main()
