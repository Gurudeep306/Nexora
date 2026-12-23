import sys
from collections import defaultdict


def main():
    v = sys.stdin.buffer.read().split()
    n, k = int(v[0]), int(v[1])
    seen = defaultdict(int)
    seen[0] = 1                    # the empty start
    P = cnt = 0
    for x in v[2:2 + n]:
        P += int(x)
        cnt += seen.get(P - k, 0)  # earlier totals that leave exactly k
        seen[P] += 1
    print(cnt)


main()
