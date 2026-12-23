import sys
from collections import Counter


def main():
    data = sys.stdin.read().split()
    n, k = int(data[0]), int(data[1])
    a = [int(x) for x in data[2:2 + n]]
    # 2^20 recursive calls are slow in Python, so build "how many groups have each sum",
    # one player at a time (in or out): the same choices, merged by sum
    sums = Counter({0: 1})
    for x in a:
        nxt = Counter(sums)
        for t, c in sums.items():
            nxt[t + x] += c
        sums = nxt
    print(sums[k] - (1 if k == 0 else 0))  # the empty group does not count


main()
