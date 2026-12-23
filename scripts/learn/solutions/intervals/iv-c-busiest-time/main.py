import sys


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    S = sorted(int(v[1 + 2 * i]) for i in range(n))
    E = sorted(int(v[2 + 2 * i]) for i in range(n))
    cnt = best = at = j = 0
    for s in S:
        while E[j] <= s:
            j += 1
            cnt -= 1
        cnt += 1
        if cnt > best:
            best, at = cnt, s
    print(best, at)


main()
