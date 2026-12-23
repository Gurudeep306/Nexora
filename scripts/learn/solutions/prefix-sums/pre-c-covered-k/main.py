import sys
from itertools import accumulate


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, k = v[0], v[1]
    D = [0] * (10**6 + 2)
    for i in range(n):
        D[v[2 + 2 * i]] += 1
        D[v[3 + 2 * i] + 1] -= 1
    print(sum(1 for run in accumulate(D) if run >= k))


main()
