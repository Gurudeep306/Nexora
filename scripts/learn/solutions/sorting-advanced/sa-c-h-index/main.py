import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n = v[0]
    cnt = [0] * (n + 1)
    for c in v[1:1 + n]:
        cnt[min(c, n)] += 1
    at_least = 0
    for h in range(n, -1, -1):
        at_least += cnt[h]
        if at_least >= h:
            print(h)
            return


main()
