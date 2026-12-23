import sys
from collections import Counter


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n = v[0]
    D = Counter()
    for i in range(n):
        D[v[1 + 2 * i]] += 1
        D[v[2 + 2 * i]] -= 1
    run = best = 0
    for t in sorted(D):             # only the times where something happens
        run += D[t]
        if run > best:
            best = run
    print(best)


main()
