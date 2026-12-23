import sys
from collections import Counter


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, k = v[0], v[1]
    seen = Counter({0: 1})
    x = cnt = 0
    for a in v[2:2 + n]:
        x ^= a
        cnt += seen[x ^ k]
        seen[x] += 1
    print(cnt)


main()
