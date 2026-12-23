import sys


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    S = sorted(int(v[1 + 2 * i]) for i in range(n))
    E = sorted(int(v[2 + 2 * i]) for i in range(n))
    cnt = best = j = 0
    at = S[0]
    for x in S:
        while E[j] < x:
            j += 1
            cnt -= 1
        cnt += 1
        if cnt > best:
            best, at = cnt, x
    print(best, at)


main()
